from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from ..database import get_db
from ..models import ASHAWorker, Mother, EmergencyAlert
from ..schemas import ASHAWorkerCreate, ASHAWorkerResponse, MotherResponse, LoginRequest

router = APIRouter(prefix="/api/asha", tags=["asha"])

@router.post("/login", response_model=ASHAWorkerResponse)
def login_asha(req: LoginRequest, db: Session = Depends(get_db)):
    clean_phone = req.phone.strip().replace(" ", "").replace("-", "")
    asha = db.query(ASHAWorker).filter(ASHAWorker.phone.ilike(f"%{clean_phone}%")).first()
    if not asha:
        raise HTTPException(
            status_code=404, 
            detail="No ASHA worker found with this phone number. Please verify your registered number."
        )
    return asha

@router.get("", response_model=List[ASHAWorkerResponse])
def list_ashas(db: Session = Depends(get_db)):
    return db.query(ASHAWorker).all()

@router.post("", response_model=ASHAWorkerResponse)
def create_asha(asha_in: ASHAWorkerCreate, db: Session = Depends(get_db)):
    existing = db.query(ASHAWorker).filter(ASHAWorker.phone == asha_in.phone).first()
    if existing:
        return existing
    asha = ASHAWorker(
        name=asha_in.name,
        phone=asha_in.phone,
        village=asha_in.village,
        sub_center=asha_in.sub_center or "Primary Health Sub-Center",
        district=asha_in.district or "Rangareddy"
    )
    db.add(asha)
    db.commit()
    db.refresh(asha)
    return asha

@router.get("/{asha_id}/dashboard")
def get_asha_dashboard(asha_id: int, db: Session = Depends(get_db)):
    asha = db.query(ASHAWorker).filter(ASHAWorker.id == asha_id).first()
    if not asha:
        raise HTTPException(status_code=404, detail="ASHA worker not found")

    mothers = db.query(Mother).filter(Mother.asha_id == asha_id).all()
    
    total_count = len(mothers)
    high_risk_count = sum(1 for m in mothers if m.risk_level == "HIGH")
    moderate_risk_count = sum(1 for m in mothers if m.risk_level == "MODERATE")
    normal_count = sum(1 for m in mothers if m.risk_level == "NORMAL")

    # Due for delivery within 15 days
    today = datetime.utcnow().date()
    near_delivery = []
    for m in mothers:
        try:
            edd_date = datetime.strptime(m.edd_date, "%Y-%m-%d").date()
            diff_days = (edd_date - today).days
            if 0 <= diff_days <= 15:
                near_delivery.append({
                    "id": m.id,
                    "name": m.name,
                    "village": m.village,
                    "edd_date": m.edd_date,
                    "days_remaining": diff_days,
                    "risk_level": m.risk_level
                })
        except Exception:
            pass

    # Active emergency alerts
    active_alerts = db.query(EmergencyAlert).filter(
        EmergencyAlert.asha_id == asha_id,
        EmergencyAlert.status == "ACTIVE"
    ).count()

    return {
        "asha_worker": {
            "id": asha.id,
            "name": asha.name,
            "phone": asha.phone,
            "village": asha.village,
            "sub_center": asha.sub_center,
            "district": asha.district
        },
        "stats": {
            "total_mothers": total_count,
            "high_risk": high_risk_count,
            "moderate_risk": moderate_risk_count,
            "normal": normal_count,
            "due_soon": len(near_delivery),
            "active_sos_alerts": active_alerts
        },
        "due_for_delivery_soon": near_delivery,
        "mothers": [
            {
                "id": m.id,
                "name": m.name,
                "phone": m.phone,
                "age": m.age,
                "village": m.village,
                "lmp_date": m.lmp_date,
                "edd_date": m.edd_date,
                "risk_level": m.risk_level,
                "risk_reasons": m.risk_reasons,
                "emergency_contact_phone": m.emergency_contact_phone,
                "ifa_tablets_taken": m.ifa_tablets_taken,
                "calcium_tablets_taken": m.calcium_tablets_taken
            }
            for m in mothers
        ]
    }
