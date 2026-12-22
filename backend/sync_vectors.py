"""Optional pgvector deployment. Run after build_index.py with PORTFOLIO_VECTOR_URL."""
import json
import os
from pathlib import Path

import psycopg


if __name__ == "__main__":
    data = json.loads(Path(__file__).with_name("knowledge").joinpath("index.json").read_text(encoding="utf8"))
    if any(row["embedding"] is None for row in data):
        raise RuntimeError("Run a full build_index.py before syncing vectors")
    with psycopg.connect(os.environ["PORTFOLIO_VECTOR_URL"]) as conn:
        conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
        conn.execute("""CREATE TABLE IF NOT EXISTS portfolio_documents (
            id text PRIMARY KEY, content text NOT NULL, embedding vector(768) NOT NULL
        )""")
        conn.execute("DELETE FROM portfolio_documents")
        with conn.cursor() as cursor:
            cursor.executemany(
                "INSERT INTO portfolio_documents VALUES (%s, %s, %s::vector)",
                [(d["id"], d["content"], json.dumps(d["embedding"])) for d in data],
            )
