# Portfolio evidence evaluation

Run these from the backend directory. Python 3.10 or newer is recommended. The first three commands require only the standard library. The last one uses the existing FastAPI, Pydantic, HTTP test client and requests packages.

    python -S -m compileall -q -l . eval
    python -S -m unittest test_offline
    python -S -m eval.offline
    python -m unittest discover

Run the first three checks after checkout. They require no package installation or model configuration. The automated workflow remains local pending GitHub workflow permissions. The HTTP adapter and recruiter suite run locally with the last command. Importing test_ollama no longer posts to localhost. Running it as a script, eval.recruiter or eval.eval_retriever is a separate live operation and can trigger model requests.

## What is measured

* cases.json specifies the question, expected source IDs in order and optional prior turn ID. A suffix such as scale.ownership identifies an approved excerpt. Each follow-up replays the earlier user message and the actual assembled assistant reply. A topic change and negative follow-ups are included.
* The scorer parses the same newline-delimited events used by /chat. It requires one opening source list, only tokens in the middle and a final done. For cited answers it checks titles in order and exact passage text with the matching numbered markers. For no-evidence cases it requires zero sources and the exact public fallback. Errors never count as abstentions.
* The evaluator replaces the provider client with an exception before any SDK or database access. It exercises deterministic routing, keyword retrieval and local query rewriting. It supplies no canned answers. A separate test checks cosine self-similarity on a bundled vector and a synthetic threshold boundary.
* questions.json tests the retriever directly. Hit@k counts questions with any expected document in the first k. Recall@3 averages the fraction of expected documents returned per question. Each current question has one relevant ID, so Hit@3 divided by the question count equals Recall@3. Tied scores prefer specific documents over the general project directory.
* The JSON answer counts are [passed, total]. A failed answer, missing top-one hit or incomplete top-three recall exits nonzero. Misses identify the case or retrieval row. Add a case for a new failure before changing its routing. Keep the source labels independent of model output.

## Local measurements, 2026-12-22

The starting point was the uncommitted working tree based on a2edc38, including prior portfolio edits. The initial 15 tests passed. Before editing the runtime, the new scorer called main.events through ChatRequest with dotenv and the SDK client patched out, embedding and generation calls raising offline errors, and the vector URL disabled. The starting snapshot was not a separate commit. These are recorded observations, not results for clean HEAD.

| Same answer fixtures | Before | After |
| --- | ---: | ---: |
| All cases | 20/26 | 26/26 |
| Exact citations and passages | 14/18 | 18/18 |
| No evidence or restricted | 6/8 | 8/8 |
| Follow-ups, overlapping both groups | 4/8 | 8/8 |

The original misses were test-mode, ledger-status, calls, ticket, adoption and revenue. Four follow-ups lost their subject. Two unsupported business questions returned general project information.

| Keyword retrieval | Hit@1 | Hit@3 | Recall@3 |
| --- | ---: | ---: | ---: |
| Original 14 before | 13/14 | 14/14 | 1.0 |
| Same 14 after ranking change, before factual corrections | 14/14 | 14/14 | 1.0 |
| Current 14 after factual corrections | 14/14 | 14/14 | 1.0 |

The original FFmpeg query ranked the project overview above Daily Shorts. Two labels needed factual correction. Terraform now retrieves professional experience, with no assumed ownership. A CloudWatch question replaces the incorrect Ansible experience label. A separate regression requires abstention on Ansible. The fixed cases informed development. Exact text matches do not independently establish factual truth, relevance on unseen questions, Gemini behavior, production latency or real user impact.

## Operation and limitations

main.py handles HTTP validation and delegates to agent.py. The UI already sends at most ten history messages. Longer requests now receive HTTP 422. Short status and payment or call questions use the last user topic if unambiguous. Unresolved short references abstain. Other contextual queries can still need the model. Provider failures during rewriting or selection produce an error event for the UI to retry. An embedding error falls back to keywords. With no candidates the assistant returns its undocumented response, which can include retrieval misses.

provider.py initializes the SDK only when required. Each SDK call uses a 15-second timeout and one attempt. Optional database connections and statements have separate four-second limits. These are per-operation settings, not an end-to-end latency guarantee. The agent logger at INFO records selection duration in milliseconds, source count and outcome without prompts or history. Warnings identify fallback paths. Health reports local document and keyword-only counts and does not probe providers or validate credentials.

The initial local review covered 26 documents. Integration with the newer main branch retained the hackathon record, named-project ranking and retrieval dashboard. The combined set has 16 reusable 768-dimensional vectors, six keyword-only topics and five keyword-only highlights. The gateway ID is now mcp in both the fixtures and highlights. The same 26 answer cases are used. Run python -S build_index.py --offline to reuse exact title, category and content matches. Do not sync a partial index. A full refresh and semantic evaluation require a separate authorized model run. The local CI checks do not measure live embedding, generation or database quality.
