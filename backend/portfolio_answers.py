"""Direct answers to common questions, grounded in the public portfolio documents."""

import json
import re
from pathlib import Path


DOCUMENTS = {
    item["id"]: item["title"]
    for item in json.loads(
        (Path(__file__).resolve().parent / "knowledge" / "documents.json").read_text(encoding="utf-8")
    )
}

WORK_HIGHLIGHTS = json.loads(
    (Path(__file__).resolve().parent / "knowledge" / "work-highlights.json").read_text(encoding="utf-8")
)


DOCUMENTS.update({item["title"]: item["title"] for item in WORK_HIGHLIGHTS})


def matching_highlights(question):
    words = set(re.findall(r"[a-z0-9]+", question.lower()))
    return [
        {**item, "similarity": None}
        for item in WORK_HIGHLIGHTS
        if words.intersection(item["terms"])
    ]


ANSWERS = [
    (
        ("what does yogish do at accenture", "tell me about his accenture experience", "what is his current role"),
        "Yogish joined Accenture in September 2024 as an Associate Software Engineer and joined the CloudBees CI / Jenkins platform team in May 2025. He supports an environment spanning around 9 lines of business, 300+ controllers and about 3,000 builds per day. His work includes troubleshooting pipelines and agents, scanning Jenkins logs with Python, automating agent vulnerability remediation, and supporting platform upgrades.",
        ("experience-accenture", "accenture-responsibilities", "skills-programming"),
    ),
    (
        ("what has yogish built with ai", "what ai projects has yogish built", "what ai projects is yogish currently building"),
        "Yogish completed Violet Companion, a Rust and Tauri desktop application combining Gemini conversation, Whisper transcription and local Kokoro speech synthesis. He implemented Daily Shorts Automation, which combines Python, Edge-TTS, FFmpeg and automated video quality checks. He also built the AI Portfolio Agent on this site. It uses Next.js, FastAPI and Gemini, with retrieval from a portfolio knowledge base, follow-up context and streamed responses. His AI SRE Platform is in early development. The local Jenkins setup and build experiments are in place, and the incident investigation agent is planned.",
        ("Violet Companion", "Daily Shorts Automation", "project-ai-portfolio", "project-ai-sre"),
    ),
    (
        ("what has yogish implemented in his ai sre project", "what is the status of the ai sre project", "is the ai sre agent deployed"),
        "Yogish set up Jenkins locally, tested builds, experimented with Docker images and performed SonarQube security testing. The incident investigation agent is still planned. Its intended scope includes analyzing CI/CD failures, gathering evidence and assisting with safe remediation.",
        ("project-ai-sre",),
    ),
    (
        ("what certifications does yogish have", "what certifications does he have", "what are yogish s certifications"),
        "Yogish holds Google Cloud Professional Data Engineer, Google Cloud Professional Machine Learning Engineer and GitHub Copilot certifications.",
        ("certifications",),
    ),
]


def direct_answer(question):
    normalized = " ".join(re.findall(r"[a-z0-9]+", question.lower()))
    for aliases, answer, document_ids in ANSWERS:
        if normalized in aliases:
            return answer, [DOCUMENTS[document_id] for document_id in document_ids]
    if normalized == "how does yogish review jenkins plugins":
        item = WORK_HIGHLIGHTS[0]
        return item["content"], [item["title"]]
    return None
