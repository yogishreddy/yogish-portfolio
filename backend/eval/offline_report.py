"""Generate a self-contained retrieval report without any provider or database calls."""
from html import escape
import json
import os
from pathlib import Path
from unittest.mock import patch

os.environ.setdefault("GEMINI_API_KEY", "offline-evaluation")
import retriever


NAMES = {
    "RecoverAI": "recoverai", "RedLine": "redline", "Paytm Khata": "khata",
    "MCP Security Gateway": "mcp",
}


def evaluate():
    fixtures = json.loads(Path(__file__).with_name("questions.json").read_text())
    rows = []
    with patch.object(retriever, "embed_query", return_value=[]), \
         patch.object(retriever, "similarities", return_value={}) as scores:
        def check(group, question, expected):
            hits = [doc["id"] for doc in retriever.retrieve(question, top_k=3)]
            if expected:
                rank = next((i for i, hit in enumerate(hits, 1) if hit in expected), None)
            else:
                rank = None
            rows.append((group, question, expected, hits, rank))

        for item in fixtures:
            check("Keywords", item["question"], item["expected_documents"])
        for name, key in NAMES.items():
            check("Keywords", f"How does {name} work?", [key])
        for question in ("What is the lunar orbital period?", "Describe redlined paragraphs.",
                         "How do I tune a piano?", "What is a coral reef?"):
            check("No match", question, [])
        scores.return_value = {doc["id"]: .90 for doc in retriever.indexed_documents}
        for name, key in NAMES.items():
            check("Competition", f"Which tools power {name}?", [key])
    return rows


def render(rows):
    positive = [row for row in rows if row[0] == "Keywords"]
    cards = [
        ("Keyword hit at 1", sum(r[-1] == 1 for r in positive), len(positive)),
        ("Keyword hit at 3", sum(bool(r[-1]) for r in positive), len(positive)),
        ("No match", sum(not r[3] for r in rows if r[0] == "No match"),
         sum(r[0] == "No match" for r in rows)),
        ("Named project first", sum(r[-1] == 1 for r in rows if r[0] == "Competition"),
         sum(r[0] == "Competition" for r in rows)),
    ]
    page = """<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Portfolio retrieval | Offline evaluation</title>
<style>
body{font:16px/1.55 system-ui;color:#173247;background:#f3f7f8;margin:4vw auto;width:min(1120px,92%)}
h1{line-height:1.1;letter-spacing:-.04em}p{max-width:78ch}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
article{background:#123549;padding:18px;color:white;border-radius:10px}
b{display:block;color:#85efd5;font-size:30px}div{overflow:auto}table{width:100%;border-collapse:collapse;background:white}
td,th{text-align:left;padding:12px;border-bottom:1px solid #dae4e6}th{background:#dbeae9}
.fail{background:#ffe2da}button{margin:20px 6px 20px 0;border:1px solid #44706d;padding:10px;border-radius:6px;
background:white;color:#173247;cursor:pointer}button[aria-pressed=true]{background:#11655b;color:white}
</style><main><small>YOGISH REDDY DWARAMPUDI / OFFLINE EVALUATION</small>
<h1>Portfolio retrieval</h1>
<p>Keyword checks measure the first relevant source. No-match questions expect zero results.
Competition assigns every embedded document a simulated score of 0.90 and requires the named project to rank first.
These fixtures measure retrieval only. No live embeddings or generated answers were evaluated.</p><section>"""
    for label, count, total in cards:
        page += f"<article>{label}<b>{count} / {total}</b></article>"
    page += "</section>"
    for label in ("All", "Keywords", "No match", "Competition", "Failures"):
        page += f'<button aria-pressed="{str(label == "All").lower()}">{label}</button>'
    page += """<div><table><thead><tr><th>Check</th><th>Question</th><th>Expected</th>
<th>Retrieved in order</th><th>Result</th></tr></thead><tbody>"""
    failures = 0
    for group, question, expected, hits, rank in rows:
        ok = rank == 1 if group == "Competition" else bool(rank) if expected else not hits
        failures += not ok
        result = f"Rank {rank}" if rank else "Pass" if ok else "Fail"
        cells = [group, question, ", ".join(expected) or "None", ", ".join(hits) or "None", result]
        page += '<tr class="{}">'.format("pass" if ok else "fail")
        page += "".join(f"<td>{escape(c)}</td>" for c in cells) + "</tr>"
    page += """</tbody></table></div><p id="count" aria-live="polite"></p></main>
<script>
const buttons = document.querySelectorAll('button');
for(const button of buttons) button.onclick = () => {
  const filter = button.textContent;
  for(const b of buttons) b.setAttribute('aria-pressed', String(b === button));
  let visible = 0;
  for(const row of document.querySelectorAll('tbody tr')){
    row.hidden = !(filter === 'All' || filter === row.cells[0].textContent ||
                   (filter === 'Failures' && row.className === 'fail'));
    if(!row.hidden) visible++;
  }
  document.querySelector('#count').textContent = visible + ' checks shown';
};
</script></html>"""
    return page, failures


if __name__ == "__main__":
    html, failures = render(evaluate())
    print(html)
    raise SystemExit(int(bool(failures)))
