"""Lazy boundary for the three external model calls. Offline checks replace this boundary."""
import os
from functools import lru_cache


@lru_cache(maxsize=1)
def client():
    from dotenv import load_dotenv
    from google import genai
    from google.genai import types

    load_dotenv()
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not configured")
    # The browser aborts at 90 s. Bound each SDK call and avoid nested retries.
    return genai.Client(
        api_key=key,
        http_options=types.HttpOptions(timeout=15000, retry_options=types.HttpRetryOptions(attempts=1)),
    )


def generate(**kwargs):
    models = client().models
    return models.generate_content(
        model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite"), **kwargs
    )


def embed(query):
    return client().models.embed_content(
        model="gemini-embedding-2", contents=query, config={"output_dimensionality": 768}
    ).embeddings[0].values
