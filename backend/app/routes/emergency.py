from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ..database import get_db
from ..models import EmergencyAlert, Mother, ASHAWorker
from ..schemas import EmergencyAlertCreate, EmergencyAlertResponse

router = APIRouter(prefix="/api/emergency", tags=["emergency"])

@router.post("/sos", response_model=EmergencyAlertResponse)
def trigger_sos(sos_in: EmergencyAlertCreate, db: Session = Depends(get_db)):
    mother = db.query(Mother).filter(Mother.id == sos_in.mother_id).first()
    if not mother:
        raise HTTPException(status_code=404, detail="Mother record not found")

    alert = EmergencyAlert(
        mother_id=mother.id,
        asha_id=mother.asha_id,
        alert_type=sos_in.alert_type or "SOS_BUTTON",
        latitude=sos_in.latitude,
        longitude=sos_in.longitude,
        message=sos_in.message or f"EMERGENCY SOS triggered by {mother.name} ({mother.village})! Immediate assistance required.",
        status="ACTIVE"
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)

    return EmergencyAlertResponse(
        id=alert.id,
        mother_id=alert.mother_id,
        asha_id=alert.asha_id,
        alert_type=alert.alert_type,
        latitude=alert.latitude,
        longitude=alert.longitude,
        status=alert.status,
        message=alert.message,
        timestamp=alert.timestamp,
        mother_name=mother.name,
        mother_phone=mother.phone,
        mother_village=mother.village
    )

@router.get("/alerts", response_model=List[EmergencyAlertResponse])
def get_emergency_alerts(asha_id: int = None, status: str = None, db: Session = Depends(get_db)):
    query = db.query(EmergencyAlert, Mother).join(Mother, EmergencyAlert.mother_id == Mother.id)
    if asha_id:
        query = query.filter(EmergencyAlert.asha_id == asha_id)
    if status:
        query = query.filter(EmergencyAlert.status == status.upper())
    
    results = query.order_by(EmergencyAlert.timestamp.desc()).limit(50).all()
    
    response_list = []
    for alert, mother in results:
        response_list.append(EmergencyAlertResponse(
            id=alert.id,
            mother_id=alert.mother_id,
            asha_id=alert.asha_id,
            alert_type=alert.alert_type,
            latitude=alert.latitude,
            longitude=alert.longitude,
            status=alert.status,
            message=alert.message,
            timestamp=alert.timestamp,
            mother_name=mother.name,
            mother_phone=mother.phone,
            mother_village=mother.village
        ))
    return response_list

@router.post("/alerts/{alert_id}/acknowledge")
def acknowledge_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(EmergencyAlert).filter(EmergencyAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = "ACKNOWLEDGED"
    db.commit()
    return {"status": "ACKNOWLEDGED", "alert_id": alert_id}

@router.post("/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: int, notes: str = "", db: Session = Depends(get_db)):
    alert = db.query(EmergencyAlert).filter(EmergencyAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = "RESOLVED"
    db.commit()
    return {"status": "RESOLVED", "alert_id": alert_id}
