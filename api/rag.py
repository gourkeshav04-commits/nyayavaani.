"""Small RAG retriever. Char n-gram TF-IDF tolerates Hinglish spelling variants.
Swap for embeddings + a vector DB (pgvector, Qdrant) when the corpus grows."""
import json, pathlib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

KB_PATH = pathlib.Path(__file__).parent / "kb" / "seed.json"

class Retriever:
    def __init__(self, path=KB_PATH):
        self.docs = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
        corpus = [f'{d["title"]} {d["keywords"]} {d["text"]["en"]} {d["text"]["hn"]}' for d in self.docs]
        self.vec = TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4), lowercase=True)
        self.mat = self.vec.fit_transform(corpus)

    def search(self, query: str, k: int = 3, min_score: float = 0.12):
        """Returns [(doc, score)]. Empty list means: do not answer, ask for clarification."""
        sims = cosine_similarity(self.vec.transform([query]), self.mat)[0]
        ranked = sorted(zip(self.docs, sims), key=lambda x: -x[1])
        return [(d, float(s)) for d, s in ranked[:k] if s >= min_score]
