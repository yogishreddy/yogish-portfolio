import { github } from "./profile";

export const projects = [
  {
    id: "portfolio",
    title: "Portfolio Q&A Assistant with Source Citations",
    status: "Completed · Live",
    summary:
      "Recruiters can ask follow-up questions and check answers against 22 professional documents.",
    design:
      "To keep answers grounded across follow-ups, FastAPI rewrites the query, ranks Gemini embeddings by cosine similarity and filters weak matches. The assistant selects evidence and streams cited passages to Next.js.",
    stack:
      "Next.js · FastAPI · Python · PostgreSQL / pgvector · Gemini API · Render",
    repo: github + "/yogish-portfolio",
    demo: true,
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
    id: "shorts",
    title: "Daily Shorts — Automated Video Production Pipeline",
    status: "Completed",
    summary: "Turns trending topics into narrated, captioned short videos.",
    design:
      "Python orchestrates trend discovery, Gemini scripting, Edge-TTS narration and Wan 2.1 clip generation. FFmpeg assembles the edit. Automated checks flag black or frozen frames. The pipeline has 21 passing tests.",
    stack: "Python · GitHub Actions · Gemini API · Edge-TTS · FFmpeg · Wan 2.1",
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
