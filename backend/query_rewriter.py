import re

import provider
from screening import project_ids


def rewrite_query(question, history):

    # Resolve only narrow follow-ups against the most recent user turn.
    # Never infer the topic from the assistant's own suggestions.
    if re.fullmatch(
        r"(?:is (?:it|that|this) (?:live|deployed|complete|done)|has it shipped|"
        r"does it (?:move real money|make real calls|use real payments|send messages))"
        r"(?: yet)?[?.!]*", question.strip(), re.I
    ):
        previous = next((m["content"] for m in reversed(history) if m["role"] == "user"), "")
        projects = project_ids(previous)
        sre = re.search(r"\b(?:jenkins|sre)\b.*\b(?:agent|analyzer|prototype)\b", previous, re.I)
        if len(projects) + bool(sre) != 1:
            return ""
        if question.strip().lower().startswith("does"):
            subject = projects[0] if projects else None
            if "calls" in question.lower():
                relevant = {"redline"}
            elif "messages" in question.lower():
                relevant = {"recoverai"}
            else:
                relevant = {"recoverai", "khata"}
            if subject not in relevant:
                return ""
        if sre:
            return "Is the Jenkins analysis agent deployed?"
        names = {"mcp": "MCP gateway", "portfolio": "portfolio agent", "shorts": "daily shorts"}
        return f"{names.get(projects[0], projects[0])} {question}"

    history_text = "\n".join(
        f"{message['role']}: {message['content']}" for message in history
    ) or "No previous conversation."

    prompt = f"""
You are a query rewriting component for a portfolio AI assistant.

Rewrite the user's current question into a concise, standalone,
retrieval-friendly search query.

Use conversation history to resolve references when previous
conversation exists.

When no conversation history exists, optimize the current question
for semantic retrieval without changing its meaning.
such as:
- they
- this
- that
- what about
- why
- how
- those
- the project
- the technology

Preserve important:
- entities
- topics
- technologies
- project names
- organizations
- time periods
- relationships

Do not answer the question.

Do not invent information.

If the current question is already a good retrieval query,
you may return it unchanged.

Conversation history:

{history_text}

Current question:

{question}

Return ONLY the rewritten search query.
"""

    response = provider.generate(
        contents=prompt,
    )

    return response.text.strip()


if __name__ == "__main__":

    test_questions = [
        "What projects did Yogish complete during college?",
        "What are Yogish's completed college projects?",
        "Yogish college projects completed",
        "What did Yogish build with PHP?",
    ]

    for question in test_questions:

        print("\n" + "=" * 60)
        print("Original question:")
        print(question)

        rewritten = rewrite_query(question, [])

        print("\nRewritten query:")
        print(rewritten)