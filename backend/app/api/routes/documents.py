
from fastapi import APIRouter, UploadFile, File, Form, HTTPException

router = APIRouter(prefix="/api/documents", tags=["Documents"])

MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png"
]


@router.post("/check")
async def check_document(
    file: UploadFile = File(...),
    document_type: str | None = Form(None)
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPEG and PNG files are allowed"
        )

    content = await file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 5 MB"
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    # OCR будет реализован следующим этапом
    return {
        "filename": file.filename,
        "document_type": document_type,
        "extracted_text": None,
        "is_complete": None,
        "issues": [],
        "status": "ocr_pending",
        "message": "File received. OCR processing is not implemented yet."
    }


@router.post("/explain")
async def explain_document(
    file: UploadFile = File(...),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format"
        )

    content = await file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 5 MB"
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    return {
        "filename": file.filename,
        "explanation": None,
        "key_points": [],
        "status": "ai_pending",
        "message": "File received. AI explanation is not implemented yet."
    }
