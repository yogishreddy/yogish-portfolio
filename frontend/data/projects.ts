import { github } from "./profile";

export const projects = [
  {
    "id": "recoverai",
    "proof": "4 interactive payment scenarios",
    "title": "RecoverAI · Payment recovery agent",
    "status": "Razorpay test mode",
    "summary": "A LangGraph agent checks whether a payment cleared while it was deciding to retry. If the bank status is unclear, it waits.",
    "design": "I built a LangGraph workflow that verifies signed webhooks, filters duplicates and checks payment status again under a database lock. When a debit is uncertain, the agent must wait.",
    "stack": "Python · FastAPI · LangGraph · Gemini · PostgreSQL",
    "repo": "https://github.com/yogishreddy/recoverai",
    "demo": "https://recoverai-7a88.onrender.com/"
  },
  {
    "id": "portfolio",
    "proof": "20-prompt recruiter regression suite",
    "title": "AI Portfolio Agent · Cited answers",
    "status": "Live on this page",
    "summary": "Ask a follow-up about my work. The assistant retrieves supporting passages and shows numbered citations for each answer.",
    "design": "I combined keyword search with 768-dimensional Gemini embeddings. The model selects source IDs and FastAPI streams verified passages. A 20-prompt regression suite checks recruiter questions and follow-ups.",
    "stack": "Next.js · FastAPI · Gemini · pgvector",
    "repo": "https://github.com/yogishreddy/yogish-portfolio",
    "demo": "#assistant"
  },
  {
    "id": "redline",
    "proof": "141 automated tests · 14 test calls",
    "title": "RedLine · Blood and platelet coordination",
    "status": "Voice prototype · 8 demo scenarios",
    "summary": "When a donor cancels, RedLine releases the booking and contacts a backup. The Bengaluru prototype handles single-donor and random-donor platelets.",
    "design": "After a voice agent guessed missing answers, I enforced three ordered screening steps. The workflow requires centre confirmation before closing a case. Validation included 141 automated tests and 14 controlled calls.",
    "stack": "Python · FastAPI · Bolna · SQLite",
    "repo": "https://github.com/yogishreddy/RedLine",
    "demo": "https://redline-ai.onrender.com/"
  },
  {
    "id": "mcp",
    "title": "MCP Security Gateway",
    "status": "Local prototype",
    "summary": "An AI tool can propose a ticket update. A person approves the exact change.",
    "design": "Each approval is tied to the caller, ticket revision and proposed status. One transaction applies the change, consumes the approval and records the audit event.",
    "stack": "Python · Model Context Protocol · SQLite",
    "repo": "https://github.com/yogishreddy/mcp-security-gateway"
  },
  {
    id: "shorts",
    title: "Daily Shorts — Automated Video Production Pipeline",
    status: "Completed",
    summary: "Turns trending topics into narrated, captioned short videos.",
    design:
      "Python orchestrates trend discovery, Gemini scripting, Edge-TTS narration and Wan 2.1 clip generation. FFmpeg assembles the edit. Automated checks flag black or frozen frames. The pipeline has 21 passing tests.",
    repo: github + "/daily-shorts-bot",
    stack: "Python · GitHub Actions · Gemini API · Edge-TTS · FFmpeg · Wan 2.1",
  },
  {
    "id": "khata",
    "title": "Paytm Khata · Voice ledger",
    "status": "Hackathon finalist · Bengaluru",
    "summary": "A shopkeeper can split a payment between new purchases and previous dues in Telugu, Hindi or English.",
    "design": "I built this with Bobby Nandigam on BoliLedger. The merchant confirms each entry before posting. The collections agent can suggest follow-ups but cannot change the ledger.",
    "stack": "Node.js · PostgreSQL · Python · PWA",
    "repo": "https://github.com/yogishreddy/Paytm-Khata",
    "demo": "https://paytm-khata.onrender.com/"
  },
  {
    id: "violet",
    title: "Violet — Desktop Voice Assistant with a 3D Avatar",
    status: "Completed",
    summary:
      "Speak to an animated avatar and hear its replies in real time on your desktop.",
    design:
      "Rust exposes system commands to React through Tauri IPC. Three-VRM renders the avatar while Groq Whisper transcribes speech. Gemini generates replies and local Kokoro-82M handles speech synthesis to keep conversations responsive.",
    stack:
      "Rust · Tauri · React · TypeScript · Three-VRM · Groq Whisper · Gemini API · Kokoro-82M",
  },
  {
    id: "sre",
    title: "Jenkins Build Failure Analysis Agent",
    status: "In development",
    summary:
      "A prototype designed to trace failures to specific lines in Jenkins logs.",
    design:
      "The proposed workflow would classify failures, cite log lines supporting each root-cause hypothesis and route suggested remediation to a human for approval.",
    stack:
      "Planned stack · Python · LangGraph · FastAPI · Gemini API · Docker · Jenkins · SonarQube",
  },
];
