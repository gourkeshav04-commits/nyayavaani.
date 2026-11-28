import re
from datetime import date
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from rag import Retriever
import llm

app = FastAPI(title="NyayaVaani API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
retriever = Retriever()

WAGE = re.compile(r"salary|sailry|tankh|vetan|wage|paisa|paise|unpaid|मजदूरी|वेतन|सैलरी|तनख्वाह|पैसे", re.I)
LEFT = re.compile(r"chhod|chod|left|resign|quit|nikal|छोड़|no longer", re.I)
NO = re.compile(r"\b(nahi|no|nope|none)\b|नहीं", re.I)
COMPLAINT = re.compile(r"complaint|shikayat|draft|मसौदा|शिकायत", re.I)

TXT = {
 "q1": {"hi": "समझ गया। क्या आप अभी उसी कंपनी में काम कर रहे हैं, या नौकरी छोड़ चुके हैं?",
        "hn": "Samajh gaya. Kya aap abhi us company mein kaam kar rahe hain ya aapne job chhod di hai?",
        "en": "I understand. Are you still working there, or have you left the job?"},
 "q2": {"hi": "ठीक है। क्या आपके पास सैलरी स्लिप, बैंक स्टेटमेंट या कोई मैसेज जैसा सबूत है?",
        "hn": "Theek hai. Kya aapke paas salary slip, bank statement ya koi message jaisa saboot hai?",
        "en": "Okay. Do you have any proof, like salary slips, bank statements or messages?"},
 "unclear": {"hi": "माफ़ कीजिए, मैं अभी सिर्फ़ वेतन न मिलने जैसे मामलों में मदद कर सकता हूँ। कृपया थोड़ा और बताएँ, या NALSA 15100 पर बात करें।",
             "hn": "Maaf kijiye, abhi main sirf salary na milne jaise mamlon mein madad kar sakta hoon. Thoda aur bataiye ya NALSA 15100 par baat kijiye.",
             "en": "Sorry, I can only help with cases like unpaid wages right now. Tell me a little more, or call NALSA on 15100."},
 "close": {"hi": " यह सामान्य जानकारी है, कानूनी सलाह नहीं।", "hn": " Yeh general jaankari hai, legal salah nahi.", "en": " This is general information, not legal advice."},
}

class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    lang: str = "hn"
    step: int = 0
    slots: dict = {}

def src(hits):
    return [{"t": d["title"], "u": d["url"]} for d, _ in hits]

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/api/chat")
def chat(b: ChatIn):
    lang = b.lang if b.lang in ("hi", "hn", "en") else "hn"
    slots, step, m = dict(b.slots), b.step, b.message
    out = lambda reply, sources=None, action=None: {"reply": reply, "sources": sources or [], "step": step, "slots": slots, "action": action}
    if COMPLAINT.search(m):
        return out({"hi": "ठीक है, शिकायत वाले पेज पर चलते हैं।", "hn": "Theek hai, complaint wale page par chalte hain.", "en": "Okay, opening the complaint page."}[lang], action="complaint")
    if step == 0:
        if not WAGE.search(m):
            return out(TXT["unclear"][lang])
        slots["problem"] = m; step = 1
        return out(TXT["q1"][lang])
    if step == 1:
        slots["status"] = "left the job" if LEFT.search(m) else "still working"; step = 2
        return out(TXT["q2"][lang])
    if step == 2:
        slots["proof"] = "none yet" if NO.search(m) else m; step = 3
        hits = retriever.search("salary wage unpaid evidence proof", k=2)
    else:
        hits = retriever.search(m)
    if not hits:
        return out(TXT["unclear"][lang])  # uncertain retrieval -> clarify, never guess
    text = llm.generate(m, lang, [d for d, _ in hits], slots)
    if not text:
        text = " ".join(d["text"][lang] for d, _ in hits) + TXT["close"][lang]
    return out(text, src(hits))

class ComplaintIn(BaseModel):
    name: str = ""; address: str = ""; employer: str = ""; employer_address: str = ""
    role: str = ""; months: str = ""; wage: str = ""; since: str = ""; proof: str = ""; left_job: bool = False

@app.post("/api/complaint")
def complaint(c: ComplaintIn):
    f = lambda v: v.strip() or "[to be filled]"
    status = "I have left the job." if c.left_job else "I am still working there."
    body = (f"To,\nThe Labour Commissioner / Labour Enforcement Officer,\n[District office]\n\nSubject: Complaint for non-payment of wages\n\n"
            f"Respected Sir/Madam,\n\nI, {f(c.name)}, resident of {f(c.address)}, worked as {f(c.role)} with {f(c.employer)}, {f(c.employer_address)}, since {f(c.since)}.\n\n"
            f"My monthly wage is Rs.{f(c.wage)}. My wages for {f(c.months)} month(s) have not been paid. {status}\n\n"
            f"Proof available with me: {f(c.proof)}.\n\nI request you to direct the employer to pay my pending wages and inform me of the next steps.\n\n"
            f"Yours faithfully,\n{f(c.name)}\nDate: {date.today():%d/%m/%Y}\n\n(Draft prepared with NyayaVaani. General information, not legal advice. Review before submitting.)")
    return {"draft": body, "submitted": False}
