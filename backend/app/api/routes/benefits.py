
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/api/benefits", tags=["Benefits"])


class Applicant(BaseModel):
    age: int | None = None
    family_size: int | None = None
    monthly_income: float | None = None


class BenefitRequest(BaseModel):
    benefit_type: str
    applicant: Applicant


@router.post("/check")
def check_benefit(request: BenefitRequest):
    applicant = request.applicant

    missing = []

    if applicant.age is None:
        missing.append("age")

    if applicant.family_size is None:
        missing.append("family_size")

    if applicant.monthly_income is None:
        missing.append("monthly_income")

    return {
        "benefit_type": request.benefit_type,
        "eligible": None,
        "status": "needs_review",
        "missing_information": missing,
        "matched_criteria": [],
        "explanation": (
            "Необходимо проверить информацию "
            "по официальным критериям пособия."
        )
    }
