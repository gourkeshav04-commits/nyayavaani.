"""Optional LLM layer. Without ANTHROPIC_API_KEY the API uses the retrieved text directly."""
import os

LANG = {"hi": "Hindi (Devanagari)", "hn": "Hinglish (Hindi in Roman script)", "en": "English"}

def generate(question: str, lang: str, sources: list, slots: dict):
    key = os.getenv("ANTHROPIC_API_KEY")
    if not key:
        return None
    import anthropic
    ctx = "\n".join(f'[{i+1}] {s["title"]}: {s["text"]["en"]}' for i, s in enumerate(sources))
    system = (
        "You are NyayaVaani, a plain-language legal information assistant for India. "
        f"Reply in {LANG.get(lang, 'English')}, in at most 5 short sentences suitable for speech. "
        "Use ONLY the numbered sources. Never invent laws, sections, cases or contact details. "
        "If the sources are insufficient, say so and suggest NALSA (15100). "
        "Say this is general information, not legal advice."
    )
    msg = anthropic.Anthropic(api_key=key).messages.create(
        model=os.getenv("NV_MODEL", "claude-sonnet-4-6"), max_tokens=500, system=system,
        messages=[{"role": "user", "content": f"Sources:\n{ctx}\n\nUser situation: {slots}\nQuestion: {question}"}])
    return msg.content[0].text
