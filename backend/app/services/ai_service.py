
from app.services.intent_service import detect_intent


async def process_message(message: str) -> dict:
    classification = await detect_intent(message)

    intent = classification["intent"]

    actions = {
        "service_search": "search_government_services",
        "benefit_check": "check_benefit_eligibility",
        "document_check": "validate_document",
        "document_explain": "explain_document",
        "institution_search": "search_institutions",
        "general_question": "general_assistance"
    }

    messages = {
        "service_search": "Я помогу найти нужную государственную услугу.",
        "benefit_check": "Давайте проверим условия получения пособия.",
        "document_check": "Загрузите документ для предварительной проверки.",
        "document_explain": "Загрузите документ, и я объясню его содержание простым языком.",
        "institution_search": "Я помогу найти подходящее государственное учреждение.",
        "general_question": "Здравствуйте! Я помощник KYZMAT AI. Чем могу помочь?"
    }

    return {
        "answer": messages[intent],
        "intent": intent,
        "confidence": classification["confidence"],
        "sources": [],
        "related_services": [],
        "actions": [actions[intent]]
    }
