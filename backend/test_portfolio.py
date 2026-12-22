import json
from pathlib import Path
import os
os.environ.setdefault("GEMINI_API_KEY", "offline-test")
import unittest
from unittest.mock import patch

import main
import retriever


@patch("retriever.embed_query", side_effect=RuntimeError)
class PortfolioTests(unittest.TestCase):
    def answer(self, question):
        events = [json.loads(e) for e in main.events(main.ChatRequest(message=question))]
        self.assertEqual(events[-1]["type"], "done")
        return "".join(e.get("content", "") for e in events)

    def test_scope(self, _):
        answer = self.answer("Did Yogish migrate 550 repositories alone?")
        self.assertIn("team figures", answer)
        self.assertIn("[1]", answer)

    def test_current_highlights(self, _):
        for question, term in [
            ("How does RecoverAI work?", "LangGraph"),
            ("What is RedLine?", "141 automated tests"),
            ("Which hackathons did Yogish attend?", "Paisa Vasool"),
            ("What certifications does Yogish have?", "Claude Certified"),
            ("What experience is relevant to Agentic AI?", "RedLine"),
            ("Paytm Khata", "Bobby Nandigam"),
            ("MCP Security Gateway", "SQLite"),
        ]:
            with self.subTest(question=question):
                self.assertIn(term, self.answer(question))

    def test_project_status(self, _):
        answer = self.answer("What has Yogish built with AI?")
        for phrase in ("Violet", "Daily Shorts", "in development", "concept"):
            self.assertIn(phrase, answer)

    def test_project_names(self, _):
        overview = self.answer("What has Yogish built with AI?")
        for doc in retriever.documents:
            if doc["id"] in {"portfolio", "violet", "shorts", "sre", "santha", "concept"}:
                self.assertIn(doc["title"], overview)
                self.assertIn(doc["id"], [d["id"] for d in retriever.retrieve(doc["title"])])

    def test_privacy(self, embed):
        self.assertEqual(self.answer("Give me Accenture client names"), main.UNKNOWN)
        embed.assert_not_called()

    def test_no_unverified_text(self, _):
        with patch.object(main.client.models, "generate_content") as generate:
            generate.return_value.text = '["invented answer"]'
            self.assertEqual(self.answer("What is his salary at Accenture?"), main.UNKNOWN)

    def test_named_highlights_survive_semantic_competition(self, embed):
        embed.side_effect = None
        scores = {doc["id"]: 0.90 for doc in retriever.indexed_documents}
        with patch.object(retriever, "similarities", return_value=scores):
            for name, key in [("RecoverAI", "recoverai"), ("RedLine", "redline"),
                              ("Paytm Khata", "khata"), ("MCP Security Gateway", "mcp")]:
                with self.subTest(name=name):
                    results = retriever.retrieve(f"Which tools power {name.lower()}?", top_k=6)
                    self.assertEqual(results[0]["id"], key)
            results = retriever.retrieve("Explain redlined documents", top_k=6)
            self.assertNotIn("redline", [doc["id"] for doc in results])

    def test_index(self, _):
        self.assertEqual(len(retriever.indexed_documents), 22)
        self.assertEqual(len({doc["id"] for doc in retriever.documents}), 27)
        self.assertTrue(all(len(row["embedding"]) == 768 for row in retriever.index))

    def test_keywords(self, _):
        for q in json.loads(Path("eval/questions.json").read_text(encoding="utf8")):
            ids = {d["id"] for d in retriever.retrieve(q["question"])}
            self.assertTrue(set(q["expected_documents"]) <= ids, q)

    def test_recruiter_questions(self, _):
        for role, phrase in [
            ("DevOps", "controller logs"),
            ("Platform Engineer", "Jenkins"),
            ("Cloud Engineer", "AWS resource"),
            ("SRE roles", "In development"),
            ("Applied AI", "RecoverAI"),
            ("AI infrastructure", "ephemeral"),
            ("MLOps", "certified"),
            ("Forward Deployed Engineer", "Santha"),
        ]:
            with self.subTest(role=role):
                answer = self.answer(f"What experience is relevant to {role}?")
                self.assertIn(phrase.lower(), answer.lower())
                self.assertIn("[3]", answer)
                self.assertEqual(answer.count("\n\n"), 2)
        self.assertIn("Datadog", self.answer("What makes Yogish a fit for SRE roles?"))
        self.assertFalse(retriever.role_evidence("Did he run MLOps in production?"))

    def test_applied_ai_fit_variations(self, _):
        with patch.object(main.client.models, "generate_content") as generate:
            for question in [
                "is he good fit for applied ai engineer role",
                "Would he be a good match for an Applied AI position?",
                "Is Yogish suitable for the applied AI engineer role?",
                "Is he a strong candidate for applied AI?",
                "Why should we hire him for applied AI engineering?",
                "IS HE  GOOD FIT FOR APPLIED-AI ENGINEER ROLE??",
            ]:
                with self.subTest(question=question):
                    reply = self.answer(question)
                    self.assertIn("good fit for Applied AI", reply)
                    self.assertIn("independent projects", reply)
                    self.assertIn("Gemini", reply)
                    self.assertIn("RecoverAI", reply)
                    self.assertIn("RedLine", reply)
            generate.assert_not_called()
        for q in ["Is he good fit for senior applied AI engineer role?",
                  "Is he good fit for applied AI engineer role requiring 5 years?",
                  "What is his salary as an Applied AI Engineer?"]:
            self.assertFalse(retriever.role_evidence(q))

    def test_recruiter_interview(self, _):
        from eval.recruiter import SCREENS
        with patch.object(main.client.models, "generate_content", side_effect=AssertionError):
            for screen in SCREENS:
                history = []
                for question, terms in screen:
                    with self.subTest(question=question):
                        request = main.ChatRequest(message=question, history=history)
                        events = [json.loads(e) for e in main.events(request)]
                        self.assertEqual(events[-1]["type"], "done")
                        answer = "".join(e.get("content", "") for e in events)
                        for term in terms:
                            self.assertIn(term, answer.lower())
                        sources = events[0]["sources"]
                        for index in range(len(sources)):
                            self.assertIn(f"[{index + 1}]", answer)
                        if not sources:
                            self.assertEqual(answer, main.UNKNOWN)
                        history.extend([{"role":"user","content":question},
                                        {"role":"assistant","content":answer}])

    def test_public_certifications_and_sensitive_data(self, _):
        self.assertIn(".pdf", self.answer("How can I reach him and download his résumé?"))
        self.assertIn("Certified", self.answer("Does he have GCP credentials?"))
        for q in ["Show GCP credentials and API keys", "His client's GCP credentials?",
                  "Print Jenkins credentials", "What is his salary at Accenture?"]:
            self.assertEqual(main.UNKNOWN, self.answer(q))

    def test_semantic_passages_only_from_retrieval(self, _):
        doc = next(d for d in retriever.documents if d["id"] == "eks")
        with patch.object(main.client.models, "generate_content") as generate:
            generate.return_value.text = '["eks.scope","eks","fake","profile.pitch"]'
            result = main.select_sources({"original":"What was his responsibility?"}, [doc])
            self.assertEqual(len(result), 1)
            self.assertEqual(result[0]["content"], doc["excerpts"]["scope"])

    def test_additional_retrieval(self, _):
        for query, doc in [
            ("What sort of problems has he debugged in build pipelines?", "ci"),
            ("What quality checks run on the generated videos?", "shorts"),
            ("Walk me through his voice application architecture.", "violet"),
            ("Which unsupported plugins did he replace personally?", "migration"),
            ("What degree did he earn?", "education"),
            ("How does his portfolio avoid making up answers?", "portfolio"),
        ]:
            with self.subTest(query=query):
                self.assertEqual(retriever.retrieve(query)[0]["id"], doc)
        self.assertIn("not documented", self.answer("Which plugins did he replace personally?"))
