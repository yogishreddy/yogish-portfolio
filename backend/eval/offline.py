"""Score fixed cases against the offline stream. No model answers are supplied."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf8"))


def check(events, refs, docs, unknown):
    # Check exact cited passage boundaries, not just presence of a bracket.
    if not events or events[0]["type"] != "sources" or events[-1]["type"] != "done":
        return False
    if any(e["type"] != "token" for e in events[1:-1]):
        return False
    sources = events[0]["sources"]
    text = "".join(e["content"] for e in events[1:-1])
    if not refs:
        return not sources and text == unknown
    if len(sources) != len(refs):
        return False
    blocks = []
    for i, (ref, source) in enumerate(zip(refs, sources), 1):
        key, _, field = ref.partition(".")
        doc = docs[key]
        if source["title"] != doc["title"]:
            return False
        passage = doc["excerpts"][field] if field else doc["content"]
        if source["similarity"] is None:
            blocks.append(f"{passage} [{i}]")
        else:
            blocks.append(f"{doc['title']} [{i}]\n{passage}")
    return text == "\n\n".join(blocks)


def evaluate(stream, retrieve, docs, unknown):
    cases = read("cases.json")
    history, results = {}, {}
    for case in cases:
        previous = history[case["after"]] if "after" in case else []
        events = [json.loads(line) for line in stream(case["q"], previous)]
        key = case["id"]
        if key in results:
            raise ValueError("Duplicate case ID")
        answer = "".join(e["content"] for e in events if e["type"] == "token")
        history[key] = previous + [
            {"role": "user", "content": case["q"]},
            {"role": "assistant", "content": answer},
        ]
        results[key] = check(events, case["refs"], docs, unknown)
    groups = {"all": cases, "citation": [c for c in cases if c["refs"]],
              "no_evidence": [c for c in cases if not c["refs"]],
              "follow_up": [c for c in cases if "after" in c]}
    scores = {k: [sum(results[c["id"]] for c in group), len(group)]
              for k, group in groups.items()}
    scores["failed"] = [k for k, ok in results.items() if not ok]
    ranks = []
    misses = []
    for case in read("questions.json"):
        expected = set(case["expected_documents"])
        top = [r["id"] for r in retrieve(case["question"], top_k=3)]
        if not expected or not expected.issubset(docs):
            raise ValueError("Invalid retrieval labels")
        if not expected.intersection(top[:1]) or not expected.issubset(top):
            misses.append({"case": len(ranks) + 1, "expected": sorted(expected), "actual": top})
        ranks.append((bool(expected.intersection(top[:1])), bool(expected.intersection(top)),
                      len(expected.intersection(top)) / len(expected)))
    scores["retrieval"] = {
        "n": len(ranks),
        "hit@1": sum(r[0] for r in ranks),
        "hit@3": sum(r[1] for r in ranks),
        "recall@3": sum(r[2] for r in ranks) / len(ranks),
        "misses": misses,
    }
    return scores


def run():
    from unittest.mock import patch

    import agent
    import provider
    import retriever

    # Stop at the SDK boundary, before loading dotenv or touching a database.
    with patch.object(provider, "client", side_effect=RuntimeError("offline")):
        return evaluate(agent.stream, retriever.retrieve,
                        {doc["id"]: doc for doc in retriever.documents}, agent.UNKNOWN)


if __name__ == "__main__":
    import logging
    logging.basicConfig(level=logging.ERROR)
    report = run()
    print(json.dumps(report, indent=2))
    retrieval = report["retrieval"]
    if report["failed"] or retrieval["misses"]:
        raise SystemExit(1)
