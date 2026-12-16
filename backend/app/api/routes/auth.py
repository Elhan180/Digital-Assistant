from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.database.db import init_db, create_user, authenticate_user

init_db()

router = APIRouter(prefix="/api/auth", tags=["Auth"])

class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=4, max_length=128)

class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=1, max_length=128)

@router.post("/register")
def register(payload: RegisterRequest):
    user = create_user(payload.full_name, payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже зарегистрирован")
    return {"status": "success", "user": user}

@router.post("/login")
def login(payload: LoginRequest):
    user = authenticate_user(payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    return {"status": "success", "user": user}
