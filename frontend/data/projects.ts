import { github } from "./profile";

export const projects = [
  {
    "id": "recoverai",
    "proof": "4 interactive payment scenarios",
    "title": "RecoverAI · Payment recovery agent",
    "status": "Razorpay Test Mode",
    "summary": "When a bank timeout leaves a debit uncertain, the agent waits. Demo payments and outreach are simulated. No money moves or WhatsApp messages go out.",
    "design": "I built a LangGraph workflow that verifies signed webhooks, filters duplicates and rechecks payment status under a database lock before suggesting a retry. If the model fails, the workflow falls back to rules.",
    "stack": "Python · FastAPI · LangGraph · Gemini · PostgreSQL",
    "repo": "https://github.com/yogishreddy/recoverai",
    "demo": "https://recoverai-7a88.onrender.com/"
  },
  {
    "id": "portfolio",
    "proof": "26/26 offline regression cases",
    "title": "AI Portfolio Agent · Cited answers",
    "status": "Working MVP · In development",
    "summary": "Ask follow-up questions about my work and check the cited passages. AI-assisted improvements included follow-up handling, retrieval ranking and failure checks.",
    "design": "FastAPI combines keyword search with 768-dimensional Gemini embeddings where available. The model selects source IDs and the server streams cited passages. With model calls disabled, results improved from 20/26 to 26/26 on fixed cases covering citations, follow-ups and missing evidence. These checks do not measure live accuracy.",
    "stack": "Next.js · FastAPI · Gemini · Optional pgvector",
    "repo": "https://github.com/yogishreddy/yogish-portfolio",
    "demo": "#assistant"
  },
  {
    "id": "redline",
    "proof": "Guided browser simulation",
    "title": "RedLine · Platelet donor coordination",
    "status": "Team prototype · Fictional cases",
    "summary": "I added a guided simulation to an existing workflow. Scripted conversations show how a backup donor is booked after a cancellation. The public demo makes no calls.",
    "design": "I added a protected operator mode for consent-based testing with a single phone number. The browser simulation runs separately and shows alternate outcomes for Bengaluru platelet requests. It is not a clinical service.",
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
    title: "Daily Shorts · Video production pipeline",
    status: "In development · Private repository",
    summary:
      "I connected topic discovery, scripting and narration to an FFmpeg video pipeline.",
    design:
      "An assembly test checks the output duration and samples scene colours to catch repeated frames in test footage. It doesn’t verify daily uploads or the quality of generated clips.",
    stack: "Python · GitHub Actions · Edge-TTS · FFmpeg",
  },
  {
    "id": "khata",
    "title": "Paytm Khata · Voice ledger",
    "status": "Hackathon finalist · Bengaluru",
    "summary": "A merchant reviews how a simulated receipt splits between a purchase and old dues. Use fictional data only. There is no live Paytm connection.",
    "design": "I worked on voice entry and merchant review with Bobby Nandigam on BoliLedger. The merchant confirms the projected balance before both entries post together. End-to-end voice accuracy is unverified. Demo codes are visible.",
    "stack": "Node.js · PostgreSQL · Python · PWA",
    "repo": "https://github.com/yogishreddy/Paytm-Khata",
    "demo": "https://paytm-khata.onrender.com/"
  },
  {
    id: "violet",
    title: "Violet · Windows voice assistant",
    status: "Desktop prototype",
    summary:
      "I built a Windows assistant that accepts speech or typed commands. It asks for approval before switching windows or clicking a named button.",
    design:
      "The default voice path uses local Whisper, Qwen and Kokoro. Gemini and Groq are optional cloud modes. Windows controls require the desktop build.",
    stack: "Rust · Tauri · React · TypeScript",
  },
  {
    id: "sre",
    title: "Jenkins Build Failure Analysis Agent",
    status: "In development · Agent planned",
    summary:
      "I set up local Jenkins builds and experimented with Docker images and SonarQube. The analysis agent is still at the design stage.",
    design:
      "I plan to classify failures, cite log lines for each suspected cause and ask a person to review suggested fixes.",
    stack: "Planned stack · Python · LangGraph · FastAPI · Gemini",
  },
];
