import argparse
import json
import os

parser = argparse.ArgumentParser()
parser.add_argument("--offline", action="store_true", help="Reuse exact matches and leave revised records keyword-only")
args = parser.parse_args()

if args.offline:
    with open("knowledge/index.json", encoding="utf-8") as file:
        cached = {row["id"]: row for row in json.load(file)}
else:
    from dotenv import load_dotenv
    from google import genai
    from google.genai import types

    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")
    client = genai.Client(api_key=api_key)


with open("knowledge/documents.json", "r", encoding="utf-8") as file:
    documents = json.load(file)


index = []


for document in documents:
    if args.offline:
        old = cached.get(document["id"])
        embedding = None
        if old and all(old[k] == document[k] for k in ("title", "category", "content")):
            embedding = old["embedding"]
        if embedding is None:
            print(f"Keyword only: {document['title']}")
    else:
        print(f"Embedding: {document['title']}")
        result = client.models.embed_content(
            model="gemini-embedding-2",
            contents=f"Title: {document['title']}\nCategory: {document['category']}\n\n{document['content']}",
            config=types.EmbedContentConfig(output_dimensionality=768),
        )
        embedding = result.embeddings[0].values

    index.append(
        {
            "id": document["id"],
            "title": document["title"],
            "category": document["category"],
            "content": document["content"],
            "embedding": embedding,
        }
    )


with open("knowledge/index.json", "w", encoding="utf-8") as file:
    json.dump(index, file)


print(f"\nIndexed {len(index)} documents.")