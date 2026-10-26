from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class LoginRequest(BaseModel):
    phone: str

class ASHAWorkerBase(BaseModel):
    name: str
    phone: str
    village: str
    sub_center: Optional[str] = "Primary Health Sub-Center"
    district: Optional[str] = "Rangareddy"

class ASHAWorkerCreate(ASHAWorkerBase):
    pass

class ASHAWorkerResponse(ASHAWorkerBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class MotherBase(BaseModel):
    name: str
    phone: str
    age: int
    village: str
    blood_group: Optional[str] = "O+"
    lmp_date: str # YYYY-MM-DD
    gravida: Optional[int] = 1
    parity: Optional[int] = 0
    asha_id: Optional[int] = None
    emergency_contact_name: Optional[str] = ""
    emergency_contact_phone: Optional[str] = ""

class MotherCreate(MotherBase):
    pass

class MotherResponse(MotherBase):
    id: int
    edd_date: str
    risk_level: str
    risk_reasons: Optional[str] = ""
    ifa_tablets_taken: int
    calcium_tablets_taken: int
    created_at: datetime
    asha_worker: Optional[ASHAWorkerResponse] = None

    class Config:
        from_attributes = True

class ANCVisitCreate(BaseModel):
    mother_id: int
    visit_number: int
    gestational_age_weeks: Optional[int] = 12
    weight_kg: Optional[float] = None
    bp_systolic: Optional[int] = None
    bp_diastolic: Optional[int] = None
    hemoglobin_g_dl: Optional[float] = None
    blood_glucose_mg_dl: Optional[float] = None
    urine_protein: Optional[str] = "NIL"
    fundal_height_cm: Optional[float] = None
    fetal_heart_rate: Optional[int] = None
    symptoms: Optional[str] = ""
    next_followup_date: Optional[str] = "2026-11-15"
    asha_notes: Optional[str] = ""

class ANCVisitResponse(ANCVisitCreate):
    id: int
    visit_date: str
    risk_score: float
    risk_category: str
    risk_findings: str
    referred_to_phc: bool
    created_at: datetime

    class Config:
        from_attributes = True

class KickLogCreate(BaseModel):
    mother_id: int
    duration_minutes: Optional[int] = 60
    kick_count: int
    notes: Optional[str] = ""

class KickLogResponse(KickLogCreate):
    id: int
    log_date: str
    is_concerning: bool
    created_at: datetime

    class Config:
        from_attributes = True

class EmergencyAlertCreate(BaseModel):
    mother_id: int
    alert_type: Optional[str] = "SOS_BUTTON"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    message: Optional[str] = "Emergency SOS triggered by mother"

class EmergencyAlertResponse(BaseModel):
    id: int
    mother_id: int
    asha_id: Optional[int] = None
    alert_type: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    message: str
    timestamp: datetime
    mother_name: Optional[str] = None
    mother_phone: Optional[str] = None
    mother_village: Optional[str] = None

    class Config:
        from_attributes = True

class ChatMessageRequest(BaseModel):
    message: str
    language: Optional[str] = "en" # "en", "hi", "te"
    gestational_week: Optional[int] = 20

class ChatMessageResponse(BaseModel):
    reply: str
    language: str
    tips: Optional[List[str]] = []
    warning_flag: Optional[bool] = False

class DailyDietLogCreate(BaseModel):
    log_date: Optional[str] = None # YYYY-MM-DD
    breakfast: Optional[str] = ""
    lunch: Optional[str] = ""
    dinner: Optional[str] = ""
    snacks: Optional[str] = ""
    water_glasses: Optional[int] = 8
    had_iron_rich_food: Optional[bool] = False
    had_protein: Optional[bool] = False
    had_calcium: Optional[bool] = False
    notes: Optional[str] = ""

class DailyDietLogResponse(BaseModel):
    id: int
    mother_id: int
    log_date: str
    breakfast: Optional[str] = ""
    lunch: Optional[str] = ""
    dinner: Optional[str] = ""
    snacks: Optional[str] = ""
    water_glasses: Optional[int] = 8
    had_iron_rich_food: Optional[bool] = False
    had_protein: Optional[bool] = False
    had_calcium: Optional[bool] = False
    notes: Optional[str] = ""
    created_at: datetime

    class Config:
        from_attributes = True

