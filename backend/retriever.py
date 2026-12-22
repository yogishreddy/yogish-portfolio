import re
import logging
import json
import math
import os
from pathlib import Path

import provider


# Load knowledge index
# --------------------------------------------------

with (Path(__file__).resolve().parent / "knowledge" / "index.json").open(encoding="utf-8") as file:
    index = json.load(file)


# --------------------------------------------------
# Cosine similarity
# --------------------------------------------------

def cosine_similarity(vector_a, vector_b):

    dot_product = sum(
        a * b for a, b in zip(vector_a, vector_b)
    )

    magnitude_a = math.sqrt(
        sum(a * a for a in vector_a)
    )

    magnitude_b = math.sqrt(
        sum(b * b for b in vector_b)
    )

    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0

    return dot_product / (magnitude_a * magnitude_b)


# --------------------------------------------------
# Embed query
# --------------------------------------------------

def embed_query(query):

    return provider.embed(query)


documents = json.loads(Path(__file__).with_name("knowledge").joinpath("documents.json").read_text(encoding="utf8"))


def identity(doc):
    return (doc["id"], doc["title"], doc["category"], doc["content"])


if list(map(identity, documents)) != list(map(identity, index)):
    raise RuntimeError("Run build_index.py to refresh portfolio embeddings")


# Keep the embedded source texts intact for pgvector synchronization.
# Only current passages are offered to the answer selector.
indexed_documents = documents
documents = [{**doc, "content": doc.get("current_content", doc["content"])}
             for doc in indexed_documents]
documents.extend(json.loads(Path(__file__).with_name("knowledge").joinpath(
    "highlights.json").read_text(encoding="utf8")))


def valid_vector(vector):
    return (isinstance(vector, list) and len(vector) == 768
            and all(type(x) in (int, float) and math.isfinite(x) for x in vector)
            and any(vector))


if any(row["embedding"] is not None and not valid_vector(row["embedding"]) for row in index):
    raise RuntimeError("Invalid portfolio vector")


def similarities(vector):
    if not valid_vector(vector):
        raise ValueError("Invalid query vector")
    # Only use the database if explicitly configured and synchronized.
    url = os.getenv("PORTFOLIO_VECTOR_URL")
    if url:
        try:
            import psycopg
            with psycopg.connect(url, connect_timeout=4, options="-c statement_timeout=4000") as conn:
                rows = conn.execute(
                    "SELECT id, content, 1 - (embedding <=> %s::vector) FROM portfolio_documents",
                    (json.dumps(vector),),
                ).fetchall()
                if all(score is not None and math.isfinite(score) for _, _, score in rows) and sorted(
                    (key, text) for key, text, _ in rows
                ) == sorted(
                    (d["id"], d["content"]) for d in indexed_documents
                ):
                    return {key: score for key, _, score in rows}
            logging.warning("Vector store out of sync, using bundled cosine index")
        except Exception:
            logging.warning("Vector store unavailable, using bundled cosine index")
    return {d["id"]: cosine_similarity(vector, d["embedding"]) for d in index if d["embedding"] is not None}


# Role overviews retrieve complementary evidence. Specific factual questions
# still use normal ranking and selection, even when a job title is mentioned.
ROLE_EVIDENCE = {
    r"platform|devops": ("ci", "automation", "scale"),
    r"cloud": ("eks", "automation", "migration"),
    r"sre|site reliability": ("ops", "eks", "sre"),
    r"applied ai|applied artificial intelligence|ai application|agentic ai|ai": ("recoverai", "portfolio", "redline"),
    r"ai infrastructure|mlops|ml ops": ("eks", "portfolio", "certs"),
    r"forward[ -]deployed|fde": ("automation", "santha", "portfolio"),
}


def role_evidence(query):
    # Normalize informal wording without turning specific factual questions
    # (salary, seniority, production experience) into general endorsements.
    query = " ".join(query.lower().replace("-", " ").split()).strip(" ?!.")
    person = r"(?:he|yogish(?: reddy(?: dwarampudi)?)?|this candidate)"
    fit = r"(?:a )?(?:(?:good|great|strong|right|suitable) )?(?:fit|match|candidate)"
    intent = (
        rf"(?:(?:is {person}|would {person} be|do you think {person} is) "
        rf"(?:{fit}|suitable|qualified|well suited) (?:for|as)|"
        rf"what makes (?:yogish|him) {fit} for|"
        rf"(?:would|does) {person} (?:be a fit for|fit|suit)|"
        r"(?:would|do|should) (?:you|we|i) (?:recommend|shortlist|hire|interview|consider) (?:him|yogish) (?:for|as)|"
        r"what experience is relevant to|why (?:should (?:we|i) )?(?:hire|consider) (?:him|yogish) for|"
        r"(?:show |describe )?(?:yogish['’]s |his )?experience (?:for|in))"
    )
    for role, ids in ROLE_EVIDENCE.items():
        title = rf"(?:{role})(?: engineer(?:ing)?)?(?: roles?| positions?| openings?| jobs?)?"
        if re.fullmatch(rf"{intent} (?:(?:a|an|the|our) )?{title}", query):
            return ids
    return ()


def retrieve_excerpts(references):
    """Fetch approved fields by document ID for high-confidence recruiter intents."""
    by_id = {doc["id"]: doc for doc in documents}
    selected = []
    for key, field in references:
        doc = by_id[key]
        passage = doc[field] if field in ("content", "role_summary") else doc["excerpts"][field]
        selected.append({**doc, "content": passage, "similarity": None})
    return selected


def retrieve(query, top_k=3):
    preferred = role_evidence(query)
    try:
        scores = similarities(embed_query(query))
    except Exception:
        logging.warning("Embedding unavailable, using keyword retrieval")
        scores = {}
    results = []
    for doc in documents:
        hits = sum(bool(re.search(r"(?<!\w)" + re.escape(term) + r"s?(?!\w)", query, re.I))
                   for term in doc["keywords"].split("|"))
        similarity = scores.get(doc["id"], 0)
        if doc["id"] == "automation" and "accenture" in query.lower():
            hits += 1
        if doc["id"] in preferred:
            hits += 1
            bonus = 3 - preferred.index(doc["id"])
        else:
            bonus = 0
        if hits or similarity >= 0.70:
            results.append({**doc, "similarity": similarity,
                            "score": bonus + similarity + min(hits, 3) * 0.15})
    # A named project can lack an embedding. Keep it in the candidate set
    # without changing cosine scores or overriding explicit role evidence.
    def rank(doc):
        named = doc["category"] == "project" and bool(re.search(
            r"(?<!\w)" + re.escape(doc["title"]) + r"(?!\w)", query, re.I
        ))
        return doc["id"] in preferred, named, doc["score"], doc["id"] != "projects"

    return sorted(results, key=rank, reverse=True)[:top_k]
