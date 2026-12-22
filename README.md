# Yogish Reddy Dwarampudi — portfolio

**Live Demo:** https://yogishreddyportfolio.onrender.com/

The Next.js frontend and FastAPI service deploy separately. The verified professional profile in backend/knowledge/documents.json supersedes older profile notes in AGENTS.md. Update the page data and downloadable résumé when facts change.

## Frontend

Run npm ci, npm run lint, npm run build and npm start from frontend. NEXT_PUBLIC_CHAT_URL defaults to the Render API /chat endpoint. Set it at build time for a different deployment.

## Backend

From backend install requirements.txt and configure GEMINI_API_KEY on the server. GEMINI_MODEL optionally selects the generation model. Run uvicorn main:app locally or bind to the hosting platform's port.

After changing knowledge/documents.json run python build_index.py from backend. Commit the refreshed index with the documents. The service checks for stale content. Run python -m unittest test_portfolio for offline checks and python -m eval.eval_retriever for live retrieval evaluation.

Query rewriting resolves follow-ups. The retriever combines Gemini cosine similarity (0.70 minimum for semantic-only results) with document keywords. Common questions select retrieved documents directly. Otherwise Gemini selects source IDs and the server streams only the corresponding verified passages, with numbered citations, over NDJSON. An empty selection means the information is undocumented. A generation outage signals an error for retry.

The bundled 768-dimensional index is sufficient for 22 documents. For shared PostgreSQL search, configure PORTFOLIO_VECTOR_URL for a dedicated database with pgvector available. Run python sync_vectors.py after indexing to replace the portfolio_documents table contents transactionally. If the database is unavailable or out of sync the service uses the bundled vectors. No database is required for the default deployment.

## Role-specific résumés

The homepage presents one general résumé and leads with enterprise experience. The five role-specific PDFs remain available by direct URL for targeted applications. The résumé generator uses frontend/data/roles.json. Each entry selects work bullets and independent projects by ID from resumes/base.html. The Dwarampudi entry controls the main PDF. The renderer checks all six layouts for overflow before writing files. From the repository root, run node resumes/render.cjs with playwright-core installed and Chrome available. Verify one page per file and review the PDFs in frontend/public before publishing. These build tools are unnecessary on Render.

### Recruiter interview checks

From backend run python -m eval.recruiter http://127.0.0.1:8000/chat against a running service. The interview checks 20 prompts including follow-ups, citations and missing information. It is a regression suite, not a prediction of accuracy on new questions. Common screening topics retrieve approved excerpts by ID. Other questions use semantic and keyword search, with Gemini selecting only IDs from retrieved passages. Keep excerpts and role summaries consistent with their parent documents. They are metadata and do not change the embedded text.

### Updating profile highlights

The assistant searches 22 embedded topic documents and five keyword-based records in `backend/knowledge/highlights.json`. For changing facts, `current_content` replaces the indexed passage in answers while preserving its original retrieval vector. Keep topic keywords and excerpts current. When rebuilding with Gemini, promote the current passages to `content`, remove the overrides and refresh the index together. Run the offline tests before publishing.

### Offline retrieval dashboard

From `backend`, run `python -m eval.offline_report > retrieval.html` and open the HTML locally. No API key is needed.
The report exits with a nonzero status for missing expected sources in the top three, unrelated prompts returning results, or named projects losing first place under simulated competition. Keyword hit at one is informational. The existing live evaluation remains separate.
