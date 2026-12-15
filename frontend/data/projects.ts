import { github } from "./profile";

export const projects = [
  {
    id: "portfolio",
    title: "AI-Powered Portfolio Assistant",
    status: "Completed · Live",
    summary:
      "Answers recruiter questions with citations from 22 professional documents.",
    design:
      "To keep answers grounded across follow-ups, FastAPI rewrites the query, ranks Gemini embeddings by cosine similarity and filters weak matches. The assistant selects evidence and streams cited passages to Next.js.",
    stack:
      "Next.js · FastAPI · Python · PostgreSQL / pgvector · Gemini API · Render",
    repo: github + "/yogish-portfolio",
    demo: true,
  },
  {
    id: "violet",
    title: "Violet Companion",
    status: "Completed",
    summary:
      "A cross-platform desktop voice assistant with an interactive 3D avatar.",
    design:
      "Rust exposes system commands to React through Tauri IPC. Three-VRM renders the avatar while Groq Whisper transcribes speech. Gemini generates replies and local Kokoro-82M handles speech synthesis to keep conversations responsive.",
    stack:
      "Rust · Tauri · React · TypeScript · Three-VRM · Groq Whisper · Gemini API · Kokoro-82M",
  },
  {
    id: "shorts",
    title: "Daily Shorts Automation",
    status: "Completed",
    summary: "Turns trending topics into narrated, captioned short videos.",
    design:
      "Python orchestrates trend discovery, Gemini scripting, Edge-TTS narration and Wan 2.1 clip generation. FFmpeg assembles the edit. Automated checks flag black or frozen frames. The pipeline has 21 passing tests.",
    stack: "Python · GitHub Actions · Gemini API · Edge-TTS · FFmpeg · Wan 2.1",
  },
  {
    id: "sre",
    title: "AI SRE / Jenkins Log Analysis Agent",
    status: "In development",
    summary:
      "An independent prototype for investigating failed builds with human oversight.",
    design:
      "The proposed workflow would classify failures, cite log lines supporting each root-cause hypothesis and route suggested remediation to a human for approval.",
    stack:
      "Planned stack · Python · LangGraph · FastAPI · Gemini API · Docker · Jenkins · SonarQube",
  },
];
