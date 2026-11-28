import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from fastapi.testclient import TestClient
from main import app
c = TestClient(app)

def test_flow():
    r = c.post("/api/chat", json={"message": "Mere employer ne teen mahine se salary nahi di", "lang": "hn"}).json()
    assert r["step"] == 1
    r = c.post("/api/chat", json={"message": "job chhod di", "lang": "hn", "step": 1, "slots": r["slots"]}).json()
    assert r["step"] == 2
    r = c.post("/api/chat", json={"message": "haan slip hai", "lang": "hn", "step": 2, "slots": r["slots"]}).json()
    assert r["step"] == 3 and r["sources"]

def test_unrelated_asks_clarification():
    r = c.post("/api/chat", json={"message": "weather today", "lang": "en"}).json()
    assert r["step"] == 0 and not r["sources"]

def test_complaint_never_submits():
    assert c.post("/api/complaint", json={"name": "A"}).json()["submitted"] is False
