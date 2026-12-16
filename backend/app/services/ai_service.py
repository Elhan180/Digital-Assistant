import asyncio
import json
import re
from pathlib import Path
from google import genai
from google.genai import types
from app.core.config import settings

KB_PATH = Path(__file__).resolve().parent.parent / "data" / "knowledge_base.json"


def load_knowledge_base() -> list[dict]:
    if not KB_PATH.exists():
        return []
    with open(KB_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def search_knowledge_base(query: str, kb: list[dict], top_k: int = 3) -> list[dict]:
    q = query.lower()
    words = [w for w in re.findall(r"[а-яёa-z0-9үөң-]+", q) if len(w) > 2]
    scored = []

    for item in kb:
        score = 0
        for kw in item.get("keywords", []):
            if kw.lower() in q:
                score += 5
        text_blob = f"{item.get('service_name', '')} {' '.join(item.get('documents', []))}".lower()
        for w in words:
            if w in text_blob:
                score += 1
        if score > 0:
            scored.append((score, item))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [item for _, item in scored[:top_k]]


async def process_message(message: str, city: str | None = None, district: str | None = None) -> dict:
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
        context_block = "В локальной базе регламентов не найдено точной статьи по этому запросу."

    location_context = ""
    if city or district:
        location_context = f"Локация пользователя: {city or ''}, {district or ''}."

    prompt = f"""
Ты — KYZMAT AI, официальный цифровой ИИ-консультант по государственным услугам Кыргызской Республики.
Отвечай строго на том же языке, на котором написан вопрос пользователя (русский, кыргызский или английский).

ЖЕСТКИЕ ПРАВИЛА ПРОТИВ ВЫДУМОК (GROUNDING):
ПРАВИЛА ОТВЕТА (ГИБРИДНЫЙ РЕЖИМ):
1. Если в блоке «БАЗА ЗНАНИЙ» найдена подходящая услуга — опирайся в первую очередь на неё: бери суммы, сроки, список документов и законы строго оттуда, не меняя цифры. Обязательно укажи подходящие бланки из `catalog_templates` и блок «Нормативная база» из `legal_basis`.
2. Если в базе знаний нет точной статьи по этому вопросу (например, вопрос про штрафы «Безопасный город», регистрацию брака, налоговый режим, график ЦОНов или общую консультацию) — отвечай как грамотный консультант по госуслугам Кыргызстана: объясни общий порядок действий и подскажи официальный портал (portal.tunduk.kg, srs.gov.kg, sti.gov.kg) или колл-центр (119).
3. Если точная сумма пошлины, штраф или номер статьи закона тебе доподлинно не известны — не угадывай цифры, а прямо напиши, что актуальный тариф нужно уточнить на официальном портале или в ЦОН.
4. На обычные приветствия и уточняющие вопросы отвечай вежливо, кратко и по делу.
   - Дай пошаговую инструкцию (куда идти / онлайн через Түндүк, список документов, сроки и стоимость).
   - Обязательно укажи подходящие шаблоны из поля `catalog_templates` (чтобы пользователь мог скачать их в разделе «Каталог документов» на сайте).
   - В конце ответа добавь блок «Нормативная база» со ссылкой на закон из поля `legal_basis`.

{location_context}

БАЗА ЗНАНИЙ (ОФИЦИАЛЬНЫЕ РЕГЛАМЕНТЫ КР):
{context_block}

Также определи одну категорию запроса из списка:
service_search, benefit_check, document_check, document_explain, institution_search, general_question

Верни ответ СТРОГО в формате валидного JSON без лишнего текста:
{{
  "intent": "одна_из_категорий",
  "confidence": 0.95,
  "answer": "твой структурированный ответ пользователю со ссылкой на закон и бланк из каталога",
  "sources": ["название закона или портала из базы"]
}}

Вопрос пользователя: {message}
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
                    "answer": data.get("answer", "Извините, не удалось сформировать ответ."),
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
) -> dict:
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    task_instruction = (
        "Режим: ПРОВЕРКА ДОКУМЕНТА. Проверь читаемость и качество фото/скана, "
        "укажи тип документа, проверь, заполнены ли обязательные поля, есть ли печати/подписи, "
        "и перечисли возможные ошибки или недостающие детали для подачи в госорганы КР."
        if mode == "check"
        else "Режим: ОБЪЯСНЕНИЕ ДОКУМЕНТА. Определи, что это за документ, "
        "и объясни его суть, права, обязанности и дальнейшие шаги простыми словами для гражданина КР."
    )

    location_context = f"\nЛокация пользователя: {city or ''}, {district or ''}." if (city or district) else ""

    full_prompt = f"""
Ты — KYZMAT AI, цифровой помощник по государственным услугам Кыргызской Республики.
Отвечай на том же языке, на котором написан запрос пользователя (русский, кыргызский или английский).
{task_instruction}
{location_context}
Важно: не сохраняй и не дублируй в ответе полный номер паспорта или банковские данные в целях безопасности, просто укажи, заполнено ли поле корректно.

Запрос пользователя: {prompt_text}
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
                    "answer": response.text or "Не удалось распознать документ. Попробуйте загрузить более четкое фото.",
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
