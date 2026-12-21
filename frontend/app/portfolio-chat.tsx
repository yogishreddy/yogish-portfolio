"use client";

import { useEffect, useRef, useState } from "react";

type Source = { title: string };
type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  failed?: boolean;
};
type Event =
  | { type: "token"; content: string }
  | { type: "sources"; sources: Source[] }
  | { type: "error" | "done" };

const questions = [
  "Give me a 30-second pitch on Yogish.",
  "How does RecoverAI work?",
  "Which hackathons did Yogish attend?",
  "What certifications does Yogish have?",
  "What does Yogish do at Accenture?",
  "What has Yogish built with AI?",
  "What makes Yogish a fit for platform engineering?",
  "How can I reach him and download his résumé?",
];

const endpoint =
  process.env.NEXT_PUBLIC_CHAT_URL || "https://yogishreddy.onrender.com/chat";

const resumeUrl =
  "https://yogishreddyportfolio.onrender.com/Yogish-Reddy-Dwarampudi.pdf";

function Answer({ content }: { content: string }) {
  const [before, after] = content.split(resumeUrl);
  if (after === undefined) return content;
  return (
    <>
      {before}
      <a href="/Yogish-Reddy-Dwarampudi.pdf" download>
        Download PDF
      </a>
      {after}
    </>
  );
}

export default function PortfolioChat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function openDemo() {
      if (location.hash === "#assistant") dialog.current?.showModal();
    }
    openDemo();
    window.addEventListener("hashchange", openDemo);
    return () => window.removeEventListener("hashchange", openDemo);
  }, []);
  const transcript = useRef<HTMLDivElement>(null);
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages]);

  async function ask(value: string) {
    const message = value.trim();
    if (!message || active.current) return;

    const controller = new AbortController();
    active.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 90_000);
    const history = messages
      .filter((item, index) => !item.failed && !messages[index + 1]?.failed)
      .slice(-10)
      .map(({ role, content }) => ({ role, content: content.slice(0, 8000) }));

    setLoading(true);
    setQuestion("");
    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
      { role: "assistant", content: "" },
    ]);

    let answer = "";
    let sources: Source[] = [];
    let completed = false;
    const update = (reply: Message) =>
      setMessages((previous) => [...previous.slice(0, -1), reply]);

    function consume(line: string) {
      if (!line.trim()) return;
      const event: Event = JSON.parse(line);
      switch (event.type) {
        case "token":
          answer += event.content;
          update({ role: "assistant", content: answer });
          break;
        case "sources":
          sources = event.sources;
          break;
        case "done":
          completed = true;
          break;
        case "error":
          throw new Error("Chat service error");
      }
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body)
        throw new Error("Chat service unavailable");

      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "";
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const lines = (buffer + value).split("\n");
          buffer = lines.pop() ?? "";
          lines.forEach(consume);
        }
        consume(buffer);
      } finally {
        await reader.cancel().catch(() => undefined);
        reader.releaseLock();
      }
      if (!completed || !answer.trim()) throw new Error("Incomplete response");
      update({ role: "assistant", content: answer, sources });
    } catch {
      update({
        role: "assistant",
        content:
          "The assistant couldn't finish that reply. Your question is ready to retry.",
        failed: true,
      });
      setQuestion(message);
    } finally {
      window.clearTimeout(timeout);
      active.current = null;
      setLoading(false);
    }
  }

  return (
    <>
      <button
        className="button ask"
        onClick={() => dialog.current?.showModal()}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M21 11a9 9 0 0 1-12 8.5L3 21l1.5-6A9 9 0 1 1 21 11Z" />
          <path d="M7 11h2m2 0h2m2 0h2" />
        </svg>
        Ask AI
      </button>
      <dialog
        ref={dialog}
        aria-label="Portfolio assistant"
        onClose={() => {
          if (location.hash === "#assistant")
            window.history.replaceState(null, "", "#projects");
        }}
      >
        <div className="chat">
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <div className="chat-heading">
            <span aria-hidden="true">✦</span>
            <h3>Ask Yogish’s AI</h3>
          </div>
          {messages.length === 0 && (
            <div className="suggestions" aria-label="Suggested questions">
              {questions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => void ask(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
          {messages.length > 0 && (
            <div
              className="transcript"
              ref={transcript}
              tabIndex={0}
              aria-label="Conversation"
            >
              {messages.map((item, index) => (
                <div className={`reply ${item.role}`} key={index}>
                  <strong>
                    {item.role === "user" ? "You" : "Portfolio AI"}
                  </strong>
                  <p>
                    {item.role === "assistant" && item.content ? (
                      <Answer content={item.content} />
                    ) : (
                      item.content || "Working on your answer…"
                    )}
                  </p>
                  {!!item.sources?.length && (
                    <details>
                      <summary>Sources consulted</summary>
                      <ol>
                        {item.sources.map((source) => (
                          <li key={source.title}>{source.title}</li>
                        ))}
                      </ol>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="sr-only" role="status">
            {loading
              ? "Working on your answer."
              : messages[messages.length - 1]?.content}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(question);
            }}
          >
            <label htmlFor="ai-question">Your question</label>
            <div className="composer">
              <input
                id="ai-question"
                value={question}
                maxLength={600}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about experience, projects or skills"
                disabled={loading}
              />
              <button
                className="button primary"
                disabled={loading || !question.trim()}
                type="submit"
              >
                {loading ? "Waiting…" : "Send"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
