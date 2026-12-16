
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    chat,
    services,
    benefits,
    documents,
    institutions,
    auth,
)

app = FastAPI(
    title="Kyzmat AI",
    description="AI Assistant for Government Services of Kyrgyzstan",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(chat.router)
app.include_router(services.router)
app.include_router(benefits.router)
app.include_router(documents.router)
app.include_router(institutions.router)
app.include_router(auth.router)



@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "success",
        "message": "Kyzmat AI Backend is running"
    }


@app.get("/", tags=["Home"])
def home():
    return {
        "message": "Welcome to Kyzmat AI"
    }
