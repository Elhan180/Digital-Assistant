import asyncio
import json
import re
from pathlib import Path
from google import genai
from google.genai import types
from app.core.config import settings

KB_PATH = Path(__file__).resolve().parent.parent / "data" / "knowledge_base.json"

EN_KG_ALIASES = {
    "passport": "паспорт",
    "id card": "паспорт id",
    "international passport": "загранпаспорт",
    "benefit": "пособие балага суйунчу",
    "benefits": "пособие балага суйунчу",
    "allowance": "пособие",
    "registration": "прописка регистрация",
    "residence": "прописка регистрация",
    "family": "состав семьи",
    "certificate": "справка",
    "income": "доход справка о доходах",
    "tax": "налоговая инн",
    "pin": "инн пин",
    "car": "авто автомобиль машина",
    "vehicle": "авто автомобиль машина",
    "driving": "права водительское",
    "license": "права водительское",
    "licence": "права водительское",
    "fine": "штраф",
    "жөлөкпул": "пособие балага суйунчу",
    "каттоо": "прописка регистрация",
    "маалымкат": "справка",
    "унаа": "авто автомобиль",
    "айдоочулук": "права водительское",
    "салык": "налоговая инн",
}

def load_knowledge_base() -> list[dict]:
    if not KB_PATH.exists():
        return []
    with open(KB_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

def search_knowledge_base(query: str, kb: list[dict], top_k: int = 3) -> list[dict]:
    q = query.lower()
    expanded_terms = [q]
    for alias, ru_term in EN_KG_ALIASES.items():
        if alias in q:
            expanded_terms.append(ru_term)
    expanded_query = " ".join(expanded_terms)

    words = [w for w in re.findall(r"[а-яёa-z0-9үөң-]+", expanded_query) if len(w) > 2]
    scored = []

    for item in kb:
        score = 0
        for kw in item.get("keywords", []):
            if kw.lower() in expanded_query:
                score += 5
        text_blob = f"{item.get('service_name', '')} {' '.join(item.get('documents', []))}".lower()
        for w in words:
            if w in text_blob:
                score += 1
        if score > 0:
            scored.append((score, item))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [item for _, item in scored[:top_k]]

def get_language_rule(language: str) -> str:
    if language == "en":
        return (
            "CRITICAL LANGUAGE RULE: You MUST write the entire 'answer' strictly in fluent, natural English. "
            "Translate all document names, steps, fees, and legal references from the Russian knowledge base into clear English."
        )
    if language == "kg":
        return (
            "МААНИЛҮҮ ТИЛ ЭРЕЖЕСИ: Жоопту ('answer') ТОЛУГУ МЕНЕН таза кыргыз тилинде жаз. "
            "Базадагы орусча документтердин аталыштарын жана нускамаларды кыргыз тилине которуп бер."
        )
    return "ВАЖНО: Пиши весь ответ ('answer') на русском языке."

async def process_message(
    message: str,
    city: str | None = None,
    district: str | None = None,
    language: str = "ru",
) -> dict:
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    actions = {
        "service_search": "search_government_services",
        "benefit_check": "check_benefit_eligibility",
        "document_check": "validate_document",
        "document_explain": "explain_document",
        "institution_search": "search_institutions",
        "general_question": "general_assistance",
    }

    kb = load_knowledge_base()
    matched_docs = search_knowledge_base(message, kb)

    if matched_docs:
        context_block = json.dumps(matched_docs, ensure_ascii=False, indent=2)
    else:
        context_block = "No exact article found in the local regulations database."

    location_context = f"User location: {city or ''}, {district or ''}." if (city or district) else ""
    lang_rule = get_language_rule(language)

    prompt = f"""
You are KYZMAT AI, an official digital AI consultant for public services in the Kyrgyz Republic (Public Service Centres / Tunduk / SRS / MLSP / STS / Unaa).
{lang_rule}

HYBRID GROUNDING RULES:
1. If a matching service is provided in the KNOWLEDGE BASE below, rely primarily on it: use the exact fees (in KGS/som), processing times, required documents, and legal basis without inventing numbers. Mention the relevant templates from `catalog_templates` and include a Legal Basis section from `legal_basis`.
2. If no exact article is found in the knowledge base (e.g., traffic fines, marriage registration, general questions), act as a helpful Kyrgyzstan public services consultant: explain the general procedure clearly, and at the very end add a short polite note (in the user's language) stating that this is a general reference and exact fees/details should be verified on portal.tunduk.kg or via call center 119.
3. Never guess exact fees or law numbers if you are not sure.

{location_context}

KNOWLEDGE BASE (KYRGYZSTAN REGULATIONS):
{context_block}

Also classify the user intent into one of:
service_search, benefit_check, document_check, document_explain, institution_search, general_question

Return ONLY valid JSON without markdown fences:
{{
  "intent": "one_category",
  "confidence": 0.95,
  "answer": "your structured, helpful response in the required language",
  "sources": ["law or official portal name"]
}}

User message: {message}
"""

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    try:
        last_error = None
        for attempt in range(3):
            try:
                response = await client.aio.models.generate_content(
                    model="gemini-3.5-flash-lite",
                    contents=prompt,
                    config=types.GenerateContentConfig(temperature=0.1),
                )
                content = response.text or ""
                content = re.sub(r"^```(?:json)?\s*|\s*```$", "", content.strip(), flags=re.IGNORECASE)
                data = json.loads(content)

                intent = data.get("intent", "general_question")
                if intent not in actions:
                    intent = "general_question"

                return {
                    "answer": data.get("answer", "Could not generate response."),
                    "intent": intent,
                    "confidence": float(data.get("confidence", 0.9)),
                    "sources": data.get("sources", []),
                    "related_services": [d["service_name"] for d in matched_docs],
                    "actions": [actions[intent]],
                }
            except Exception as e:
                last_error = e
                if "503" in str(e) and attempt < 2:
                    await asyncio.sleep(1.5)
                    continue
                raise last_error
    finally:
        await client.aio.aclose()

async def analyze_document_file(
    file_bytes: bytes,
    mime_type: str,
    mode: str,
    prompt_text: str,
    city: str | None = None,
    district: str | None = None,
    language: str = "ru",
) -> dict:
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    lang_rule = get_language_rule(language)

    task_instruction = (
        "Mode: DOCUMENT CHECK. Check image/scan readability and quality, identify the document type, "
        "verify whether mandatory fields, stamps, and signatures are filled, and list any errors or missing details for Kyrgyzstan state bodies."
        if mode == "check"
        else "Mode: DOCUMENT EXPLANATION. Identify what this document is and explain its purpose, rights, obligations, and next steps in plain language for a citizen/resident in Kyrgyzstan."
    )

    location_context = f"\nUser location: {city or ''}, {district or ''}." if (city or district) else ""

    full_prompt = f"""
You are KYZMAT AI, a digital assistant for public services in the Kyrgyz Republic.
{lang_rule}
{task_instruction}
{location_context}
Security rule: do not repeat full passport numbers or sensitive personal IDs in the answer; simply state whether the field is filled properly.

User request: {prompt_text}
"""

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    try:
        last_error = None
        for attempt in range(3):
            try:
                response = await client.aio.models.generate_content(
                    model="gemini-3.5-flash-lite",
                    contents=[
                        types.Part.from_bytes(data=file_bytes, mime_type=mime_type),
                        full_prompt,
                    ],
                    config=types.GenerateContentConfig(temperature=0.1),
                )
                return {
                    "answer": response.text or "Could not recognize the document. Please upload a clearer image.",
                    "intent": "document_check" if mode == "check" else "document_explain",
                    "confidence": 0.95,
                    "sources": [],
                    "related_services": [],
                    "actions": ["validate_document" if mode == "check" else "explain_document"],
                }
            except Exception as e:
                last_error = e
                if "503" in str(e) and attempt < 2:
                    await asyncio.sleep(1.5)
                    continue
                raise last_error
    finally:
        await client.aio.aclose()
