from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import random

from ..database import get_db
from ..models import ESanjeevaniDoctor, ESanjeevaniConsultation, Mother
from ..schemas import (
    ESanjeevaniDoctorCreate,
    ESanjeevaniDoctorResponse,
    ESanjeevaniConsultationCreate,
    ESanjeevaniConsultationResponse,
    ESanjeevaniConsultationComplete
)

router = APIRouter(prefix="/api/esanjeevani", tags=["esanjeevani"])

DEFAULT_DOCTORS = [
    {
        "name": "Dr. Sneha Kulkarni",
        "qualification": "MBBS, MS (Obstetrics & Gynecology), DGO",
        "specialty": "Senior Obstetrician & High-Risk Pregnancy Specialist",
        "registration_no": "MCI-48192-MOHFW",
        "hospital_hub": "District Telemedicine Hub, Rangareddy",
        "languages": "Hindi, Telugu, English",
        "rating": 4.9,
        "experience_years": 14,
        "is_online": True,
        "status": "AVAILABLE",
        "active_queue_count": 1,
        "avatar_initials": "SK",
        "consultations_completed": 1640
    },
    {
        "name": "Dr. Rajeshwar Varma",
        "qualification": "MBBS, MD (OB-GYN), Fellowship in Fetal Medicine",
        "specialty": "Fetal Medicine & Gestational Hypertension Specialist",
        "registration_no": "MCI-39012-MOHFW",
        "hospital_hub": "AIIMS Telemedicine Center & Maternal Hub",
        "languages": "Hindi, English, Urdu",
        "rating": 4.8,
        "experience_years": 16,
        "is_online": True,
        "status": "AVAILABLE",
        "active_queue_count": 2,
        "avatar_initials": "RV",
        "consultations_completed": 2100
    },
    {
        "name": "Dr. Priya Ananth",
        "qualification": "MBBS, DGO, DNB (Obstetrics & Gynecology)",
        "specialty": "Rural Maternal Health & Nutrition Specialist",
        "registration_no": "MCI-51820-MOHFW",
        "hospital_hub": "Telangana State eSanjeevani Hub, Hyderabad",
        "languages": "Hindi, English, Telugu, Kannada",
        "rating": 4.9,
        "experience_years": 11,
        "is_online": True,
        "status": "AVAILABLE",
        "active_queue_count": 0,
        "avatar_initials": "PA",
        "consultations_completed": 980
    },
    {
        "name": "Dr. Farhana Begum",
        "qualification": "MBBS, MS (OB-GYN)",
        "specialty": "Obstetrician & Maternal Anemia Specialist",
        "registration_no": "MCI-44211-MOHFW",
        "hospital_hub": "Sub-District Hospital Maternity Tele-Desk",
        "languages": "Hindi, Telugu, English",
        "rating": 4.8,
        "experience_years": 13,
        "is_online": True,
        "status": "AVAILABLE",
        "active_queue_count": 1,
        "avatar_initials": "FB",
        "consultations_completed": 1420
    }
]

def ensure_default_doctors(db: Session):
    """Ensure verified on-duty gynecologists are available in database."""
    count = db.query(ESanjeevaniDoctor).count()
    if count == 0:
        for doc_data in DEFAULT_DOCTORS:
            doc = ESanjeevaniDoctor(**doc_data)
            db.add(doc)
        db.commit()

@router.get("/doctors", response_model=List[ESanjeevaniDoctorResponse])
def get_doctors(
    specialty: Optional[str] = None,
    online_only: bool = True,
    db: Session = Depends(get_db)
):
    ensure_default_doctors(db)
    query = db.query(ESanjeevaniDoctor)
    if online_only:
        query = query.filter(ESanjeevaniDoctor.is_online == True)
    if specialty:
        query = query.filter(ESanjeevaniDoctor.specialty.ilike(f"%{specialty}%"))
    return query.order_by(ESanjeevaniDoctor.rating.desc()).all()

@router.get("/doctors/{doctor_id}", response_model=ESanjeevaniDoctorResponse)
def get_doctor(doctor_id: int, db: Session = Depends(get_db)):
    ensure_default_doctors(db)
    doctor = db.query(ESanjeevaniDoctor).filter(ESanjeevaniDoctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor

@router.post("/doctors", response_model=ESanjeevaniDoctorResponse)
def create_doctor(doc_in: ESanjeevaniDoctorCreate, db: Session = Depends(get_db)):
    doctor = ESanjeevaniDoctor(**doc_in.model_dump())
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return doctor

@router.get("/consultations/mother/{mother_id}", response_model=List[ESanjeevaniConsultationResponse])
def get_mother_consultations(mother_id: int, db: Session = Depends(get_db)):
    ensure_default_doctors(db)
    consultations = db.query(ESanjeevaniConsultation)\
        .filter(ESanjeevaniConsultation.mother_id == mother_id)\
        .order_by(ESanjeevaniConsultation.created_at.desc())\
        .all()
    return consultations

@router.get("/consultations/{consultation_id}", response_model=ESanjeevaniConsultationResponse)
def get_consultation(consultation_id: int, db: Session = Depends(get_db)):
    consultation = db.query(ESanjeevaniConsultation)\
        .filter(ESanjeevaniConsultation.id == consultation_id)\
        .first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation record not found")
    return consultation

@router.post("/consultations", response_model=ESanjeevaniConsultationResponse)
def create_consultation(data: ESanjeevaniConsultationCreate, db: Session = Depends(get_db)):
    ensure_default_doctors(db)
    mother = db.query(Mother).filter(Mother.id == data.mother_id).first()
    if not mother:
        raise HTTPException(status_code=404, detail="Mother not found")

    # Select doctor if not assigned
    doctor = None
    if data.doctor_id:
        doctor = db.query(ESanjeevaniDoctor).filter(ESanjeevaniDoctor.id == data.doctor_id).first()
    
    if not doctor:
        doctor = db.query(ESanjeevaniDoctor).filter(ESanjeevaniDoctor.status == "AVAILABLE").first()
        if not doctor:
            doctor = db.query(ESanjeevaniDoctor).first()

    # Generate eSanjeevani Token (MoHFW standard token code)
    token_suffix = random.randint(1000, 9999)
    token_number = f"ESAN-2026-{token_suffix}"

    # Auto construct clinical summary if not supplied
    clinical_summary = data.clinical_summary
    if not clinical_summary:
        clinical_summary = f"Mother: {mother.name}, Age: {mother.age}, Village: {mother.village}. " \
                           f"Gestational Age: {data.gestational_age_weeks} Weeks. Risk Level: {mother.risk_level}. " \
                           f"EDD: {mother.edd_date}. Danger/Flags: {mother.risk_reasons or 'None'}."

    meeting_room_id = f"esan-room-{token_suffix}"

    consultation = ESanjeevaniConsultation(
        token_number=token_number,
        mother_id=data.mother_id,
        doctor_id=doctor.id if doctor else None,
        consultation_type=data.consultation_type or "INSTANT_OPD",
        status="WAITING" if data.consultation_type == "INSTANT_OPD" else "SCHEDULED",
        patient_chief_complaint=data.patient_chief_complaint or "Routine Obstetric Evaluation & Consultation",
        gestational_age_weeks=data.gestational_age_weeks or 24,
        clinical_summary=clinical_summary,
        meeting_room_id=meeting_room_id,
        scheduled_at=data.scheduled_at or "",
        created_at=datetime.utcnow()
    )

    db.add(consultation)
    db.commit()
    db.refresh(consultation)
    return consultation

@router.post("/consultations/{consultation_id}/join", response_model=ESanjeevaniConsultationResponse)
def join_consultation(consultation_id: int, db: Session = Depends(get_db)):
    consultation = db.query(ESanjeevaniConsultation).filter(ESanjeevaniConsultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    consultation.status = "IN_PROGRESS"
    db.commit()
    db.refresh(consultation)
    return consultation

@router.post("/consultations/{consultation_id}/complete", response_model=ESanjeevaniConsultationResponse)
def complete_consultation(
    consultation_id: int,
    comp_data: ESanjeevaniConsultationComplete,
    db: Session = Depends(get_db)
):
    consultation = db.query(ESanjeevaniConsultation).filter(ESanjeevaniConsultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    consultation.status = "COMPLETED"
    consultation.completed_at = datetime.utcnow()
    consultation.doctor_diagnosis = comp_data.doctor_diagnosis or "Gestational Evaluation & Antenatal Advice"
    consultation.doctor_notes = comp_data.doctor_notes or "Patient assessed via eSanjeevani Teleconsultation. Stable vitals."
    consultation.prescription_medications = comp_data.prescription_medications or "1. Tab Iron Folic Acid (IFA) 1 tab daily OD after lunch with lemon water\n2. Tab Calcium 500mg + Vit D3 1 tab BD after meals"
    consultation.dietary_lifestyle_advice = comp_data.dietary_lifestyle_advice or "Left lateral recumbent posture during sleep. High-protein green leafy diet. Regular hydration (3 Liters daily). Immediate hospital visit if headache, blurring of vision or vaginal bleeding occurs."
    consultation.next_followup_date = comp_data.next_followup_date or "Next routine ANC visit in 2 weeks or on next PMSMA 9th."

    # Update doctor completed count
    if consultation.doctor_id:
        doc = db.query(ESanjeevaniDoctor).filter(ESanjeevaniDoctor.id == consultation.doctor_id).first()
        if doc:
            doc.consultations_completed += 1

    db.commit()
    db.refresh(consultation)
    return consultation

@router.post("/consultations/{consultation_id}/cancel", response_model=ESanjeevaniConsultationResponse)
def cancel_consultation(consultation_id: int, db: Session = Depends(get_db)):
    consultation = db.query(ESanjeevaniConsultation).filter(ESanjeevaniConsultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    consultation.status = "CANCELLED"
    db.commit()
    db.refresh(consultation)
    return consultation
