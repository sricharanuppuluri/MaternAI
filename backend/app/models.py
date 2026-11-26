from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class ASHAWorker(Base):
    __tablename__ = "asha_workers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(20), unique=True, nullable=False)
    village = Column(String(100), nullable=False)
    sub_center = Column(String(100), default="Primary Health Sub-Center")
    district = Column(String(100), default="Rangareddy")
    created_at = Column(DateTime, default=datetime.utcnow)

    mothers = relationship("Mother", back_populates="asha_worker")
    alerts = relationship("EmergencyAlert", back_populates="asha_worker")

class Mother(Base):
    __tablename__ = "mothers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    age = Column(Integer, nullable=False)
    village = Column(String(100), nullable=False)
    blood_group = Column(String(10), default="O+")
    lmp_date = Column(String(20), nullable=False)  # YYYY-MM-DD
    edd_date = Column(String(20), nullable=False)  # YYYY-MM-DD
    gravida = Column(Integer, default=1)  # Total pregnancies
    parity = Column(Integer, default=0)   # Carried to viable age
    asha_id = Column(Integer, ForeignKey("asha_workers.id"), nullable=True)
    risk_level = Column(String(20), default="NORMAL") # NORMAL, MODERATE, HIGH
    risk_reasons = Column(Text, default="")
    next_checkup_date = Column(String(20), default="")
    emergency_contact_name = Column(String(100), default="")
    emergency_contact_phone = Column(String(20), default="")
    ifa_tablets_taken = Column(Integer, default=0)
    calcium_tablets_taken = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    asha_worker = relationship("ASHAWorker", back_populates="mothers")
    visits = relationship("ANCVisit", back_populates="mother", cascade="all, delete-orphan")
    kick_logs = relationship("KickLog", back_populates="mother", cascade="all, delete-orphan")
    alerts = relationship("EmergencyAlert", back_populates="mother", cascade="all, delete-orphan")
    diet_logs = relationship("DailyDietLog", back_populates="mother", cascade="all, delete-orphan")
    esanjeevani_consultations = relationship("ESanjeevaniConsultation", back_populates="mother", cascade="all, delete-orphan")

class DailyDietLog(Base):
    __tablename__ = "daily_diet_logs"

    id = Column(Integer, primary_key=True, index=True)
    mother_id = Column(Integer, ForeignKey("mothers.id"), nullable=False)
    log_date = Column(String(20), default=lambda: datetime.utcnow().strftime("%Y-%m-%d"))
    breakfast = Column(Text, default="")
    lunch = Column(Text, default="")
    dinner = Column(Text, default="")
    snacks = Column(Text, default="")
    water_glasses = Column(Integer, default=8)
    had_iron_rich_food = Column(Boolean, default=False)
    had_protein = Column(Boolean, default=False)
    had_calcium = Column(Boolean, default=False)
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    mother = relationship("Mother", back_populates="diet_logs")

class ANCVisit(Base):
    __tablename__ = "anc_visits"

    id = Column(Integer, primary_key=True, index=True)
    mother_id = Column(Integer, ForeignKey("mothers.id"), nullable=False)
    visit_number = Column(Integer, nullable=False) # 1, 2, 3, 4
    visit_date = Column(String(20), default=lambda: datetime.utcnow().strftime("%Y-%m-%d"))
    gestational_age_weeks = Column(Integer, default=12)
    weight_kg = Column(Float, nullable=True)
    bp_systolic = Column(Integer, nullable=True) # e.g. 120
    bp_diastolic = Column(Integer, nullable=True) # e.g. 80
    hemoglobin_g_dl = Column(Float, nullable=True) # e.g. 11.2
    blood_glucose_mg_dl = Column(Float, nullable=True) # e.g. 100
    urine_protein = Column(String(20), default="NIL") # NIL, TRACE, 1+, 2+, 3+
    fundal_height_cm = Column(Float, nullable=True)
    fetal_heart_rate = Column(Integer, nullable=True) # bpm, e.g. 140
    symptoms = Column(Text, default="") # comma-separated danger signs or symptoms
    risk_score = Column(Float, default=0.0)
    risk_category = Column(String(20), default="NORMAL") # NORMAL, MODERATE, HIGH
    risk_findings = Column(Text, default="")
    referred_to_phc = Column(Boolean, default=False)
    next_followup_date = Column(String(20), default="")
    asha_notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    mother = relationship("Mother", back_populates="visits")

class KickLog(Base):
    __tablename__ = "kick_logs"

    id = Column(Integer, primary_key=True, index=True)
    mother_id = Column(Integer, ForeignKey("mothers.id"), nullable=False)
    log_date = Column(String(20), default=lambda: datetime.utcnow().strftime("%Y-%m-%d"))
    duration_minutes = Column(Integer, default=60)
    kick_count = Column(Integer, nullable=False)
    is_concerning = Column(Boolean, default=False)
    notes = Column(String(255), default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    mother = relationship("Mother", back_populates="kick_logs")

class EmergencyAlert(Base):
    __tablename__ = "emergency_alerts"

    id = Column(Integer, primary_key=True, index=True)
    mother_id = Column(Integer, ForeignKey("mothers.id"), nullable=False)
    asha_id = Column(Integer, ForeignKey("asha_workers.id"), nullable=True)
    alert_type = Column(String(50), default="SOS_BUTTON") # SOS_BUTTON, CRITICAL_VITALS, FETAL_DISTRESS
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    status = Column(String(20), default="ACTIVE") # ACTIVE, ACKNOWLEDGED, RESOLVED
    message = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    mother = relationship("Mother", back_populates="alerts")
    asha_worker = relationship("ASHAWorker", back_populates="alerts")

class ESanjeevaniDoctor(Base):
    __tablename__ = "esanjeevani_doctors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    qualification = Column(String(100), nullable=False)
    specialty = Column(String(100), nullable=False)
    registration_no = Column(String(50), default="MCI-48192-MOHFW")
    hospital_hub = Column(String(150), default="District Telemedicine Hub & Maternity Center")
    languages = Column(String(100), default="Hindi, English")
    rating = Column(Float, default=4.9)
    experience_years = Column(Integer, default=12)
    is_online = Column(Boolean, default=True)
    status = Column(String(20), default="AVAILABLE")  # AVAILABLE, BUSY, OFFLINE
    active_queue_count = Column(Integer, default=1)
    avatar_initials = Column(String(10), default="DR")
    consultations_completed = Column(Integer, default=1250)
    created_at = Column(DateTime, default=datetime.utcnow)

    consultations = relationship("ESanjeevaniConsultation", back_populates="doctor")

class ESanjeevaniConsultation(Base):
    __tablename__ = "esanjeevani_consultations"

    id = Column(Integer, primary_key=True, index=True)
    token_number = Column(String(50), unique=True, index=True, nullable=False)
    mother_id = Column(Integer, ForeignKey("mothers.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("esanjeevani_doctors.id"), nullable=True)
    consultation_type = Column(String(50), default="INSTANT_OPD") # INSTANT_OPD, SCHEDULED_OPD, HIGH_RISK_REFERRAL
    status = Column(String(20), default="WAITING") # WAITING, IN_PROGRESS, COMPLETED, CANCELLED
    patient_chief_complaint = Column(Text, default="")
    gestational_age_weeks = Column(Integer, default=24)
    clinical_summary = Column(Text, default="")
    doctor_diagnosis = Column(Text, default="")
    doctor_notes = Column(Text, default="")
    prescription_medications = Column(Text, default="")
    dietary_lifestyle_advice = Column(Text, default="")
    next_followup_date = Column(String(20), default="")
    meeting_room_id = Column(String(50), default="")
    scheduled_at = Column(String(50), default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    mother = relationship("Mother", back_populates="esanjeevani_consultations")
    doctor = relationship("ESanjeevaniDoctor", back_populates="consultations")
