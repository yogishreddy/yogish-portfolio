import re
import logging
import json
import math
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types




load_dotenv()


# --------------------------------------------------
# Gemini configuration
# --------------------------------------------------

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is not configured")


client = genai.Client(api_key=GEMINI_API_KEY)


# --------------------------------------------------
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

    result = client.models.embed_content(
        model="gemini-embedding-2",
        contents=query,
        config=types.EmbedContentConfig(
            output_dimensionality=768
        ),
    )

    return result.embeddings[0].values


# --------------------------------------------------
documents = json.loads(Path(__file__).with_name("knowledge").joinpath("documents.json").read_text(encoding="utf8"))
if [(d["id"], d["content"]) for d in documents] != [(d["id"], d["content"]) for d in index]:
    raise RuntimeError("Run build_index.py to refresh portfolio embeddings")


def similarities(vector):
    # Only use the database if explicitly configured and synchronized.
    url = os.getenv("PORTFOLIO_VECTOR_URL")
    if url:
        try:
            import psycopg
            with psycopg.connect(url, connect_timeout=4) as conn:
                rows = conn.execute(
                    "SELECT id, content, 1 - (embedding <=> %s::vector) FROM portfolio_documents",
                    (json.dumps(vector),),
                ).fetchall()
                if sorted((key, text) for key, text, _ in rows) == sorted(
                    (d["id"], d["content"]) for d in documents
                ):
                    return {key: score for key, _, score in rows}
        except Exception:
            logging.warning("Using bundled cosine index")
    return {d["id"]: cosine_similarity(vector, d["embedding"]) for d in index}


def retrieve(query, top_k=3):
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
        if hits or similarity >= 0.70:
            results.append({**doc, "similarity": similarity,
                            "score": similarity + min(hits, 3) * 0.15})
    return sorted(results, key=lambda d: d["score"], reverse=True)[:top_k]
