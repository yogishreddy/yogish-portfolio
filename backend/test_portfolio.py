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

    def test_index(self, _):
        self.assertEqual(len(retriever.documents), 22)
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
            ("Applied AI", "Kokoro"),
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
