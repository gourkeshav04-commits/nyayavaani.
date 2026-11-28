# Architecture

```
Browser (web/)                         FastAPI (api/)
 mic -> Web Speech API (STT) -> text -> POST /api/chat
                                          intent + slot steps (main.py)
                                          retrieve (rag.py, TF-IDF over kb/seed.json)
                                          no hit -> ask clarification (no guessing)
                                          optional LLM, grounded on sources only (llm.py)
 <- reply + sources -> speechSynthesis (TTS)
 complaint form -> POST /api/complaint -> editable draft (never auto-submitted)
```
The web app works fully offline of the API: `web/js/app.js` contains the same flow as a fallback.

## Roadmap
- Replace TF-IDF with multilingual embeddings + pgvector/Qdrant; ingest India Code and NALSA pages with citations to section level.
- Cloud STT/TTS for Indian languages (browser engines vary by device); add noise suppression and VAD.
- Real OCR (Tesseract or a cloud OCR) for the document screen.
- Auth, encrypted per-user storage, consent log, delete-my-data endpoint.
- Lawyer review of every knowledge-base entry; set `verified: true` only after review.

## Limits
The seeded knowledge base is a sample and is NOT verified legal content. This is legal information, not legal advice.
