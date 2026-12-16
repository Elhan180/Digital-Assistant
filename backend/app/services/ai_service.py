from google import genai
from app.core.config import settings
from app.services.intent_service import detect_intent


async def process_message(message: str, city: str | None = None, district: str | None = None) -> dict:
    classification = await detect_intent(message)
    intent = classification["intent"]

    actions = {
        "service_search": "search_government_services",
        "benefit_check": "check_benefit_eligibility",
        "document_check": "validate_document",
        "document_explain": "explain_document",
        "institution_search": "search_institutions",
        "general_question": "general_assistance",
    }

    location_context = ""
    if city or district:
        location_context = f"\nЛокация пользователя: {city or ''}, {district or ''}."

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    try:
        prompt = f"""
Ты — KYZMAT AI, официальный цифровой ИИ-консультант по государственным услугам Кыргызской Республики (ЦОН, Түндүк, ГРС, Соцфонд, Налоговая служба, МВД/ГУОБДД, Минтруд и др.).
Отвечай на том же языке, на котором задан вопрос пользователя (русский, кыргызский или английский).
Давай четкий, структурированный и практичный ответ: какие документы нужны, куда обращаться (онлайн через Түндүк или офлайн в ЦОН/ведомство), сроки и важные нюансы.
Если указан город или район пользователя, учитывай это в рекомендациях. Не выдумывай несуществующие законы, пиши простым и понятным языком.
{location_context}
Определенная категория запроса: {intent}

Вопрос пользователя: {message}
"""
        response = await client.aio.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
        )
        answer_text = response.text or "Извините, не удалось сформировать ответ. Попробуйте уточнить вопрос."
    finally:
        await client.aio.aclose()

    return {
        "answer": answer_text,
        "intent": intent,
        "confidence": classification["confidence"],
        "sources": [],
        "related_services": [],
        "actions": [actions[intent]],
    }
