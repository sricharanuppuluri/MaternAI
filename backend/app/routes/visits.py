from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ..database import get_db
from ..models import ANCVisit, Mother, EmergencyAlert
from ..schemas import ANCVisitCreate, ANCVisitResponse
from ..services.triage import evaluate_anc_risk

router = APIRouter(prefix="/api/visits", tags=["visits"])

@router.post("", response_model=ANCVisitResponse)
def log_anc_visit(visit_in: ANCVisitCreate, db: Session = Depends(get_db)):
    mother = db.query(Mother).filter(Mother.id == visit_in.mother_id).first()
    if not mother:
        raise HTTPException(status_code=404, detail="Mother record not found")

    # Run AI Clinical Risk Triage Engine
    triage_result = evaluate_anc_risk(
        bp_systolic=visit_in.bp_systolic,
        bp_diastolic=visit_in.bp_diastolic,
        hemoglobin_g_dl=visit_in.hemoglobin_g_dl,
        blood_glucose_mg_dl=visit_in.blood_glucose_mg_dl,
        urine_protein=visit_in.urine_protein or "NIL",
        fetal_heart_rate=visit_in.fetal_heart_rate,
        symptoms_text=visit_in.symptoms or "",
        gestational_age_weeks=visit_in.gestational_age_weeks or 12,
        age=mother.age,
        gravida=mother.gravida
    )

    visit = ANCVisit(
        mother_id=visit_in.mother_id,
        visit_number=visit_in.visit_number,
        visit_date=datetime.utcnow().strftime("%Y-%m-%d"),
        gestational_age_weeks=visit_in.gestational_age_weeks or 12,
        weight_kg=visit_in.weight_kg,
        bp_systolic=visit_in.bp_systolic,
        bp_diastolic=visit_in.bp_diastolic,
        hemoglobin_g_dl=visit_in.hemoglobin_g_dl,
        blood_glucose_mg_dl=visit_in.blood_glucose_mg_dl,
        urine_protein=visit_in.urine_protein or "NIL",
        fundal_height_cm=visit_in.fundal_height_cm,
        fetal_heart_rate=visit_in.fetal_heart_rate,
        symptoms=visit_in.symptoms or "",
        risk_score=triage_result["risk_score"],
        risk_category=triage_result["risk_category"],
        risk_findings=triage_result["findings"],
        referred_to_phc=triage_result["referred_to_phc"],
        next_followup_date=visit_in.next_followup_date or "",
        asha_notes=visit_in.asha_notes or ""
    )
    db.add(visit)

    # Update Mother's current risk level and next checkup date
    mother.risk_level = triage_result["risk_category"]
    mother.risk_reasons = triage_result["findings"]
    if visit_in.next_followup_date:
        mother.next_checkup_date = visit_in.next_followup_date

    # If critical danger flags are identified, create an automated emergency alert
    if triage_result["danger_flags"]:
        alert = EmergencyAlert(
            mother_id=mother.id,
            asha_id=mother.asha_id,
            alert_type="CRITICAL_VITALS",
            message=f"Critical Danger Flag during ANC #{visit_in.visit_number}: {', '.join(triage_result['danger_flags'])}. {triage_result['findings']}",
            status="ACTIVE"
        )
        db.add(alert)

    db.commit()
    db.refresh(visit)
    return visit

@router.get("/mother/{mother_id}", response_model=List[ANCVisitResponse])
def get_mother_visits(mother_id: int, db: Session = Depends(get_db)):
    return db.query(ANCVisit).filter(ANCVisit.mother_id == mother_id).order_by(ANCVisit.visit_number.asc()).all()

@router.post("/predict")
def predict_risk(data: dict, db: Session = Depends(get_db)):
    mother_id = data.get("mother_id")
    mother = None
    if mother_id:
        mother = db.query(Mother).filter(Mother.id == mother_id).first()

    age = data.get("age", mother.age if mother else 25)
    gravida = data.get("gravida", mother.gravida if mother else 1)

    result = evaluate_anc_risk(
        bp_systolic=data.get("bp_systolic"),
        bp_diastolic=data.get("bp_diastolic"),
        hemoglobin_g_dl=data.get("hemoglobin_g_dl"),
        blood_glucose_mg_dl=data.get("blood_glucose_mg_dl"),
        urine_protein=data.get("urine_protein", "NIL"),
        fetal_heart_rate=data.get("fetal_heart_rate"),
        symptoms_text=data.get("symptoms", ""),
        gestational_age_weeks=data.get("gestational_age_weeks", 20),
        age=age,
        gravida=gravida
    )

    if mother:
        mother.risk_level = result["risk_category"]
        mother.risk_reasons = result["findings"]
        db.commit()

    return result

