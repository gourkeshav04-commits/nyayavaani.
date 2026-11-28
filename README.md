# NyayaVaani: Your Voice. Your Rights. Your Access to Justice.

Voice-first, multilingual (Hindi / Hinglish / English) legal information assistant for Indian citizens. Demo case: three months of unpaid wages.

**Flow:** speak -> transcript -> follow-up questions -> sourced explanation (RAG) -> spoken reply -> complaint draft (edit, copy, print) -> legal aid contacts.

## Run
```bash
# 1) Frontend (works alone, offline engine + browser speech; use Chrome)
cd web && python3 -m http.server 5173      # open http://localhost:5173

# 2) Optional backend
cd api && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# then set window.NV_API = "http://localhost:8000" in web/config.js
# optional: export ANTHROPIC_API_KEY=... for LLM answers grounded on retrieved sources

pytest api/tests
```

## Structure
```
web/   index.html, css/styles.css, js/app.js, config.js
api/   main.py (endpoints), rag.py (retrieval), llm.py (grounded LLM), kb/seed.json, tests/
docs/  ARCHITECTURE.md
```

## Responsible-AI rules built in
- Answers come only from retrieved sources; no hit -> clarification, not a guess.
- Low speech confidence -> "Did I understand you correctly?" before answering.
- Consent before saving anything; one-click delete of history.
- Complaints are drafts for the user to review. Nothing is submitted automatically.

## Status and limits
Prototype. Knowledge base is a small seeded sample, **not lawyer-verified**; check against indiacode.nic.in and nalsa.gov.in. OCR is simulated. Not legal advice.

## License
MIT
