"""Dependency-free regression checks for the actual evidence and streaming logic."""
import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch

import agent
import provider
import retriever
from eval.offline import check, read, run


class OfflineTests(unittest.TestCase):
    def setUp(self):
        # No SDK initialization even if a new route starts requesting a model.
        guard = patch.object(provider, "client", side_effect=RuntimeError("offline"))
        self.client = guard.start()
        self.addCleanup(guard.stop)

    def events(self, question, history=()):
        return [json.loads(line) for line in agent.stream(question, history)]

    def test_corpus_and_fixture_coverage(self):
        docs = retriever.documents
        self.assertEqual(len(docs), len({d["id"] for d in docs}))
        self.assertEqual(len(docs), len({d["title"] for d in docs}))
        self.assertTrue(all(d["keywords"] and d["content"] for d in docs))
        self.assertGreaterEqual(len(read("questions.json")), 14)
        for row in retriever.index:
            if row["embedding"] is None:
                self.assertTrue(row["category"] == "project" or row["id"] in {"labs", "production"})
        with self.assertLogs(level="WARNING"):
            result = run()
        for group, minimum in {"all": 26, "citation": 18, "follow_up": 8, "no_evidence": 8}.items():
            passed, total = result[group]
            self.assertGreaterEqual(total, minimum)
            self.assertEqual(passed, total, result["failed"])

    def test_wrong_citations_and_missing_completion_fail(self):
        docs = {d["id"]: d for d in retriever.documents}
        refs = ["scale.ownership", "migration.contribution"]
        events = self.events("Did he migrate 550 repositories alone?")
        self.assertTrue(check(events, refs, docs, agent.UNKNOWN))
        self.assertFalse(check(events[:-1], refs, docs, agent.UNKNOWN))
        self.assertFalse(check(events, refs[::-1], docs, agent.UNKNOWN))
        text = "".join(e["content"] for e in events[1:-1])
        for wrong in (text.replace("[2]", "[1]"), text + " extra", text.replace("[1]", "")):
            bad = [events[0], {"type":"token", "content":wrong}, events[-1]]
            self.assertFalse(check(bad, refs, docs, agent.UNKNOWN))
        self.assertFalse(check([{"type":"error"}], [], docs, agent.UNKNOWN))

    def test_ambiguous_or_stale_topic(self):
        for topic in ("RecoverAI and RedLine", "Jenkins analysis agent and Paytm Khata", "His degree"):
            history = [{"role":"user", "content":"RecoverAI"},
                       {"role":"user", "content":topic},
                       {"role":"assistant", "content":"RedLine"}]
            self.assertTrue(check(self.events("Is it live?", history), [], {}, agent.UNKNOWN))
        self.client.assert_not_called()

    def test_updated_skills(self):
        self.assertTrue(check(self.events("What did he do with Ansible?"), [], {}, agent.UNKNOWN))
        answer = self.events("Has he used Terraform professionally?")
        self.assertIn("Terraform at Accenture", "".join(e.get("content", "") for e in answer))
        self.assertNotIn("ansible", json.dumps(retriever.documents).lower())

    def test_selection_fails_closed(self):
        results = [dict(next(d for d in retriever.documents if d["id"] == "eks"), similarity=0.8)]
        for invalid in ("not json", '{"eks":true}', '"eks"', '["eks", 1]', 'null'):
            with self.subTest(invalid=invalid), patch.object(provider, "generate",
                    return_value=SimpleNamespace(text=invalid)), self.assertLogs("agent", "WARNING"):
                self.assertIsNone(agent.select_sources({"original":"scope?"}, results))
        with patch.object(provider, "generate", return_value=SimpleNamespace(
                text='["profile", "eks.scope", "eks", "unsafe"]')):
            selected = agent.select_sources({"original":"scope?"}, results)
        self.assertEqual([d["content"] for d in selected], [results[0]["excerpts"]["scope"]])

    def test_model_failure_is_not_an_abstention(self):
        with self.assertLogs("agent", "INFO") as logs:
            for history in ([], [{"role":"user", "content":"sensitive-history"}]):
                events = self.events("sensitive-marker Datadog?", history)
                self.assertEqual(events, [{"type":"error"}])
            self.events("Tell me about RedLine")
            self.events("What is his salary?")
        text = " ".join(logs.output)
        for expected in ("outcome=answered", "outcome=unavailable", "outcome=abstained",
                         "selection_ms=", "sources=1"):
            self.assertIn(expected, text)
        self.assertNotIn("sensitive", text)
        self.assertNotIn("RedLine", text)

    def test_rewrite_cannot_bypass_restrictions(self):
        with patch.object(provider, "generate", return_value=SimpleNamespace(text="client names")):
            events = self.events("What about those?", [{"role":"user", "content":"work"}])
        self.assertTrue(check(events, [], {}, agent.UNKNOWN))
        self.client.assert_not_called()

    def test_local_cosine_and_cutoff(self):
        row = next(r for r in retriever.index if r["id"] == "education")
        with patch.dict("os.environ", {"PORTFOLIO_VECTOR_URL":""}):
            scores = retriever.similarities(row["embedding"])
        self.assertAlmostEqual(scores["education"], 1.0)
        self.assertNotIn(None, scores.values())
        with patch.object(provider, "embed", return_value=row["embedding"]), patch.object(
                retriever, "similarities", return_value={"education":0.70, "ci":0.699}):
            self.assertEqual([r["id"] for r in retriever.retrieve("xyzzy")], ["education"])

    def test_unsupported_project_follow_up(self):
        history = [{"role": "user", "content": "What is the MCP security gateway?"}]
        self.assertTrue(check(self.events("Does it move real money?", history), [], {}, agent.UNKNOWN))
        self.client.assert_not_called()

    def test_invalid_vectors(self):
        for vector in ([], [1.0], [0.0] * 768, [float("nan")] * 768, [float("inf")] * 768):
            with self.assertRaises(ValueError):
                retriever.similarities(vector)

    def test_database_fallback(self):
        from unittest.mock import MagicMock

        vector = next(row["embedding"] for row in retriever.index if row["id"] == "education")
        db = MagicMock()
        connection = db.connect.return_value.__enter__.return_value
        connection.execute.return_value.fetchall.return_value = [("education", "stale", 0.2)]
        with patch.dict("os.environ", {"PORTFOLIO_VECTOR_URL": "offline"}), patch.dict(
                "sys.modules", {"psycopg": db}), self.assertLogs(level="WARNING"):
            self.assertAlmostEqual(retriever.similarities(vector)["education"], 1.0)
            db.connect.side_effect = TimeoutError
            self.assertAlmostEqual(retriever.similarities(vector)["education"], 1.0)
        self.assertEqual(db.connect.call_count, 2)
