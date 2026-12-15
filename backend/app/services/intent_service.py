
import json
import re
from google import genai

from app.core.config import settings


ALLOWED_INTENTS = {
    "service_search",
    "benefit_check",
    "document_check",
    "document_explain",
    "institution_search",
    "general_question"
}


async def detect_intent(message: str) -> dict:
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    try:
        response = await client.aio.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=f"""
Classify the user's message for KYZMAT AI,
an assistant for government services in Kyrgyzstan.

Choose exactly one intent:
service_search
benefit_check
document_check
document_explain
institution_search
general_question

Return ONLY valid JSON:
{{
    "intent": "one_allowed_intent",
    "confidence": 0.0,
    "reason": "short explanation"
}}

User message: {message}
"""
        )

        content = response.text

        if not content:
            raise ValueError("Empty response from Gemini")

        # Remove Markdown code fences if present
        content = re.sub(
            r"^```(?:json)?\s*|\s*```$",
            "",
            content.strip(),
            flags=re.IGNORECASE
        )

        result = json.loads(content)

        if result.get("intent") not in ALLOWED_INTENTS:
            raise ValueError("Invalid intent")

        confidence = float(result.get("confidence", 0))

        return {
            "intent": result["intent"],
            "confidence": max(0, min(1, confidence)),
            "reason": str(result.get("reason", ""))
        }

    finally:
        await client.aio.aclose()
