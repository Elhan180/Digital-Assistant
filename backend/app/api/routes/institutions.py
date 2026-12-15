
from fastapi import APIRouter

router = APIRouter(
    prefix="/api/institutions",
    tags=["Institutions"]
)

INSTITUTIONS = [
    {
        "id": 1,
        "name": "ЦОН",
        "type": "Государственное учреждение",
        "city": "Бишкек",
        "district": None,
        "address": None,
        "phone": None,
        "latitude": None,
        "longitude": None
    },
    {
        "id": 2,
        "name": "Орган социальной защиты",
        "type": "Социальное учреждение",
        "city": "Бишкек",
        "district": None,
        "address": None,
        "phone": None,
        "latitude": None,
        "longitude": None
    }
]


@router.get("/")
def get_institutions(
    city: str | None = None,
    district: str | None = None
):
    results = INSTITUTIONS

    if city:
        results = [
            item for item in results
            if item["city"].lower() == city.lower()
        ]

    if district:
        results = [
            item for item in results
            if item["district"]
            and item["district"].lower() == district.lower()
        ]

    return results
