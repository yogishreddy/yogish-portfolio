# Yogish Reddy Dwarampudi — portfolio

**Live Demo:** https://yogishreddyportfolio.onrender.com/

The Next.js frontend and FastAPI service deploy separately. The verified professional profile in backend/knowledge/documents.json supersedes older profile notes in AGENTS.md. Update the page data and downloadable résumé when facts change.

## Frontend

Run npm ci, npm run lint, npm run build and npm start from frontend. NEXT_PUBLIC_CHAT_URL defaults to the Render API /chat endpoint. Set it at build time for a different deployment.

## Backend

From backend install requirements.txt and configure GEMINI_API_KEY on the server. GEMINI_MODEL optionally selects the generation model. Run uvicorn main:app locally or bind to the hosting platform's port.

After changing knowledge/documents.json run python build_index.py from backend. Commit the refreshed index with the documents. The service checks for stale content. Run python -m unittest test_portfolio for offline checks and python -m eval.eval_retriever for live retrieval evaluation.

Query rewriting resolves follow-ups. The retriever combines Gemini cosine similarity (0.70 minimum for semantic-only results) with document keywords. Common questions select retrieved documents directly. Otherwise Gemini selects source IDs and the server streams only the corresponding verified passages, with numbered citations, over NDJSON. An empty selection means the information is undocumented. A generation outage signals an error for retry.

Run `python -S build_index.py --offline` to reuse exact matches and mark changed records keyword-only. See [offline benchmark and limitations](backend/eval/README.md). For shared PostgreSQL search, configure PORTFOLIO_VECTOR_URL for a dedicated database with pgvector available. Run python sync_vectors.py after indexing to replace the portfolio_documents table contents transactionally. If the database is unavailable or out of sync the service uses the bundled vectors. No database is required for the default deployment.

## Role-specific résumés

The homepage serves the approved Applied AI PDF at /Yogish-Reddy-Dwarampudi.pdf and the DevOps alternative at /Yogish-Reddy-platform.pdf. Legacy applied-ai and mlops links serve Applied AI. Legacy cloud and forward-deployed links serve DevOps. The older template and render.cjs are historical and will overwrite the approved PDFs if run. Update the approved source documents separately and verify the exported PDFs before replacing public assets.

### Recruiter interview checks

From backend run python -m eval.recruiter http://127.0.0.1:8000/chat against a running service. The interview checks 20 prompts including follow-ups, citations and missing information. It is a regression suite, not a prediction of accuracy on new questions. Common screening topics retrieve approved excerpts by ID. Other questions use semantic and keyword search, with Gemini selecting only IDs from retrieved passages. Keep excerpts and role summaries consistent with their parent documents. They are metadata and do not change the embedded text.

### Updating profile highlights

The assistant searches 22 topic documents (16 with reusable embeddings and six keyword-only) and five keyword-based records in `backend/knowledge/highlights.json`. For changing facts, `current_content` replaces the indexed passage in answers while preserving its original retrieval vector. Keep topic keywords and excerpts current. When rebuilding with Gemini, promote the current passages to `content`, remove the overrides and refresh the index together. Run the offline tests before publishing.

### Offline retrieval dashboard

From `backend`, run `python -m eval.offline_report > retrieval.html` and open the HTML locally. No API key is needed.
The report exits with a nonzero status for missing expected sources in the top three, unrelated prompts returning results, or named projects losing first place under simulated competition. Keyword hit at one is informational. The existing live evaluation remains separate.
