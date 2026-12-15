
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/services", tags=["Government Services"])

# Временные данные для MVP
GOVERNMENT_SERVICES = [
    {
        "id": 1,
        "name": "Получение паспорта",
        "category": "Документы",
        "description": "Оформление паспорта гражданина Кыргызской Республики.",
        "documents": [
            "Свидетельство о рождении или прежний паспорт"
        ],
        "instructions": [
            "Подготовить необходимые документы",
            "Обратиться в соответствующее учреждение",
            "Подать заявление"
        ],
        "official_source": None,
        "last_verified": None
    },
    {
        "id": 2,
        "name": "Регистрация по месту жительства",
        "category": "Регистрация",
        "description": "Оформление регистрации гражданина по месту проживания.",
        "documents": [],
        "instructions": [
            "Подготовить документы",
            "Обратиться в уполномоченный орган"
        ],
        "official_source": None,
        "last_verified": None
    },
    {
        "id": 3,
        "name": "Оформление свидетельства о рождении",
        "category": "Семья",
        "description": "Государственная регистрация рождения ребенка.",
        "documents": [],
        "instructions": [
            "Подготовить необходимые документы",
            "Обратиться в орган регистрации актов гражданского состояния"
        ],
        "official_source": None,
        "last_verified": None
    }
]


@router.get("/")
def get_services(category: str | None = None):
    if category:
        return [
            service for service in GOVERNMENT_SERVICES
            if service["category"].lower() == category.lower()
        ]

    return GOVERNMENT_SERVICES


@router.get("/{service_id}")
def get_service(service_id: int):
    for service in GOVERNMENT_SERVICES:
        if service["id"] == service_id:
            return service

    raise HTTPException(
        status_code=404,
        detail="Government service not found"
    )
