from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from ..database import get_db
from ..models import Mother, ASHAWorker, KickLog, ANCVisit, DailyDietLog
from ..schemas import MotherCreate, MotherResponse, KickLogCreate, KickLogResponse, LoginRequest, DailyDietLogCreate, DailyDietLogResponse

router = APIRouter(prefix="/api/mothers", tags=["mothers"])

@router.post("/login", response_model=MotherResponse)
def login_mother(req: LoginRequest, db: Session = Depends(get_db)):
    clean_phone = req.phone.strip().replace(" ", "").replace("-", "")
    mother = db.query(Mother).filter(Mother.phone.ilike(f"%{clean_phone}%")).first()
    if not mother:
        raise HTTPException(
            status_code=404, 
            detail="No registered mother found with this phone number. Please check the number or register as a new mother."
        )
    return mother

def calculate_edd(lmp_str: str) -> str:
    """Calculate Estimated Due Date (LMP + 280 days / 40 weeks)"""
    try:
        lmp = datetime.strptime(lmp_str, "%Y-%m-%d")
        edd = lmp + timedelta(days=280)
        return edd.strftime("%Y-%m-%d")
    except Exception:
        return ""

@router.post("", response_model=MotherResponse)
def register_mother(mother_in: MotherCreate, db: Session = Depends(get_db)):
    edd = calculate_edd(mother_in.lmp_date)
    
    # Check if ASHA worker exists if provided
    if mother_in.asha_id:
        asha = db.query(ASHAWorker).filter(ASHAWorker.id == mother_in.asha_id).first()
        if not asha:
            # Assign to default first ASHA worker if exists
            asha = db.query(ASHAWorker).first()
            mother_in.asha_id = asha.id if asha else None

    mother = Mother(
        name=mother_in.name,
        phone=mother_in.phone,
        age=mother_in.age,
        village=mother_in.village,
        blood_group=mother_in.blood_group or "O+",
        lmp_date=mother_in.lmp_date,
        edd_date=edd,
        gravida=mother_in.gravida or 1,
        parity=mother_in.parity or 0,
        asha_id=mother_in.asha_id,
        emergency_contact_name=mother_in.emergency_contact_name or "",
        emergency_contact_phone=mother_in.emergency_contact_phone or mother_in.phone,
        risk_level="NORMAL",
        risk_reasons="Initial registration, pending ANC visit",
        ifa_tablets_taken=0,
        calcium_tablets_taken=0
    )
    db.add(mother)
    db.commit()
    db.refresh(mother)
    return mother

@router.get("", response_model=List[MotherResponse])
def list_mothers(village: str = None, risk: str = None, db: Session = Depends(get_db)):
    query = db.query(Mother)
    if village:
        query = query.filter(Mother.village.ilike(f"%{village}%"))
    if risk:
        query = query.filter(Mother.risk_level == risk.upper())
    return query.order_by(Mother.created_at.desc()).all()

@router.get("/{mother_id}", response_model=MotherResponse)
def get_mother(mother_id: int, db: Session = Depends(get_db)):
    mother = db.query(Mother).filter(Mother.id == mother_id).first()
    if not mother:
        raise HTTPException(status_code=404, detail="Mother record not found")
    return mother

@router.post("/{mother_id}/tablets")
def update_tablets(mother_id: int, ifa_increment: int = 0, calcium_increment: int = 0, db: Session = Depends(get_db)):
    mother = db.query(Mother).filter(Mother.id == mother_id).first()
    if not mother:
        raise HTTPException(status_code=404, detail="Mother record not found")
    mother.ifa_tablets_taken += ifa_increment
    mother.calcium_tablets_taken += calcium_increment
    db.commit()
    return {
        "mother_id": mother.id,
        "ifa_tablets_taken": mother.ifa_tablets_taken,
        "calcium_tablets_taken": mother.calcium_tablets_taken
    }

@router.post("/{mother_id}/kicks", response_model=KickLogResponse)
def log_kicks(mother_id: int, kick_in: KickLogCreate, db: Session = Depends(get_db)):
    mother = db.query(Mother).filter(Mother.id == mother_id).first()
    if not mother:
        raise HTTPException(status_code=404, detail="Mother record not found")
    
    # Abnormal if less than 10 kicks in 2 hours (120 mins) or less than 5 kicks in 1 hour
    is_concerning = False
    if kick_in.duration_minutes >= 120 and kick_in.kick_count < 10:
        is_concerning = True
    elif kick_in.duration_minutes >= 60 and kick_in.kick_count < 4:
        is_concerning = True

    kick_log = KickLog(
        mother_id=mother_id,
        duration_minutes=kick_in.duration_minutes or 60,
        kick_count=kick_in.kick_count,
        is_concerning=is_concerning,
        notes=kick_in.notes or ""
    )
    db.add(kick_log)
    db.commit()
    db.refresh(kick_log)
    return kick_log

@router.get("/{mother_id}/kicks", response_model=List[KickLogResponse])
def get_kicks(mother_id: int, db: Session = Depends(get_db)):
    return db.query(KickLog).filter(KickLog.mother_id == mother_id).order_by(KickLog.created_at.desc()).limit(20).all()

@router.post("/{mother_id}/diet", response_model=DailyDietLogResponse)
def log_diet(mother_id: int, diet_in: DailyDietLogCreate, db: Session = Depends(get_db)):
    mother = db.query(Mother).filter(Mother.id == mother_id).first()
    if not mother:
        raise HTTPException(status_code=404, detail="Mother record not found")
    
    target_date = diet_in.log_date or datetime.utcnow().strftime("%Y-%m-%d")
    
    # Check if a log already exists for this date
    existing_log = db.query(DailyDietLog).filter(
        DailyDietLog.mother_id == mother_id,
        DailyDietLog.log_date == target_date
    ).first()

    if existing_log:
        if diet_in.breakfast is not None and diet_in.breakfast != "":
            existing_log.breakfast = diet_in.breakfast
        if diet_in.lunch is not None and diet_in.lunch != "":
            existing_log.lunch = diet_in.lunch
        if diet_in.dinner is not None and diet_in.dinner != "":
            existing_log.dinner = diet_in.dinner
        if diet_in.snacks is not None and diet_in.snacks != "":
            existing_log.snacks = diet_in.snacks
        if diet_in.water_glasses is not None:
            existing_log.water_glasses = diet_in.water_glasses
        if diet_in.had_iron_rich_food is not None:
            existing_log.had_iron_rich_food = diet_in.had_iron_rich_food
        if diet_in.had_protein is not None:
            existing_log.had_protein = diet_in.had_protein
        if diet_in.had_calcium is not None:
            existing_log.had_calcium = diet_in.had_calcium
        if diet_in.notes is not None and diet_in.notes != "":
            existing_log.notes = diet_in.notes
        
        db.commit()
        db.refresh(existing_log)
        return existing_log
    else:
        new_log = DailyDietLog(
            mother_id=mother_id,
            log_date=target_date,
            breakfast=diet_in.breakfast or "",
            lunch=diet_in.lunch or "",
            dinner=diet_in.dinner or "",
            snacks=diet_in.snacks or "",
            water_glasses=diet_in.water_glasses if diet_in.water_glasses is not None else 8,
            had_iron_rich_food=diet_in.had_iron_rich_food or False,
            had_protein=diet_in.had_protein or False,
            had_calcium=diet_in.had_calcium or False,
            notes=diet_in.notes or ""
        )
        db.add(new_log)
        db.commit()
        db.refresh(new_log)
        return new_log

@router.get("/{mother_id}/diet", response_model=List[DailyDietLogResponse])
def get_diet_logs(mother_id: int, db: Session = Depends(get_db)):
    return db.query(DailyDietLog).filter(
        DailyDietLog.mother_id == mother_id
    ).order_by(DailyDietLog.log_date.desc(), DailyDietLog.created_at.desc()).limit(30).all()

@router.get("/{mother_id}/diet/today")
def get_today_diet(mother_id: int, db: Session = Depends(get_db)):
    today_str = datetime.utcnow().strftime("%Y-%m-%d")
    log = db.query(DailyDietLog).filter(
        DailyDietLog.mother_id == mother_id,
        DailyDietLog.log_date == today_str
    ).first()
    if not log:
        return None
    return log

