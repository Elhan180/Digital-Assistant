from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel, Field

from app.services.ai_service import process_message, analyze_document_file

router = APIRouter(
    prefix="/api/chat",
    tags=["AI Chat"]
)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    city: str | None = None
    district: str | None = None
    language: str = "ru"
    session_id: str | None = None

@router.post("/")
async def chat(request: ChatRequest):
    try:
        result = await process_message(
            message=request.message,
            city=request.city,
            district=request.district,
            language=request.language,
        )
        result["session_id"] = request.session_id
        return result
    except Exception as e:
        print("CHAT ERROR:", repr(e))

    raise HTTPException(
        status_code=503,
        detail="AI service is temporarily unavailable"
    )

@router.post("/document")
async def chat_document(
    file: UploadFile = File(...),
    message: str = Form("Проверь этот документ"),
    mode: str = Form("check"),
    language: str = Form("ru"),
    city: str | None = Form(None),
    district: str | None = Form(None),
    session_id: str | None = Form(None),
):
    try:
        file_bytes = await file.read()
        mime_type = file.content_type or "image/jpeg"
        result = await analyze_document_file(
            file_bytes=file_bytes,
            mime_type=mime_type,
            mode=mode,
            prompt_text=message,
            city=city,
            district=district,
            language=language,
        )
        result["session_id"] = session_id
        return result
    except Exception as e:
        print("DOCUMENT ERROR:", repr(e))

    raise HTTPException(
        status_code=503,
        detail="Document analysis is temporarily unavailable"
    )
