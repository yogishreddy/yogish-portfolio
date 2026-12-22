"""Manual HTTP smoke check. Importing this module never sends a request."""
import json
import requests

if __name__ == "__main__":
    response = requests.post(
        "http://localhost:8000/chat",
        json={
            "message": "What is the AI SRE Platform?",
            "history": [],
        },
        stream=True,
        timeout=90,
    )

    response.raise_for_status()

    for line in response.iter_lines():
        if line:
            data = json.loads(line.decode("utf-8"))
            print(data)
