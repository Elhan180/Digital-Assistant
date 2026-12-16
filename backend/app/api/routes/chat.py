from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.ai_service import process_message

router = APIRouter(
    prefix="/api/chat",
    tags=["AI Chat"]
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    city: str | None = None
    district: str | None = None
    session_id: str | None = None


@router.post("/")
async def chat(request: ChatRequest):
    try:
        result = await process_message(
            message=request.message,
            city=request.city,
            district=request.district,
        )

        result["session_id"] = request.session_id

        return result
    except Exception as e:
        print("CHAT ERROR:", repr(e))

    raise HTTPException(
        status_code=503,
        detail="AI service is temporarily unavailable"
    )
