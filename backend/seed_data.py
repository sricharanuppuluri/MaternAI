"""
MaternAI Seed Data
Populates realistic maternal and ASHA records for demonstration.
"""
import sys
import os
from datetime import datetime, timedelta

# Ensure backend root is on path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine, Base
from app.models import ASHAWorker, Mother, ANCVisit, EmergencyAlert, KickLog, ESanjeevaniDoctor, ESanjeevaniConsultation

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Clear existing data if any
    db.query(EmergencyAlert).delete()
    db.query(KickLog).delete()
    db.query(ANCVisit).delete()
    db.query(ESanjeevaniConsultation).delete()
    db.query(ESanjeevaniDoctor).delete()
    db.query(Mother).delete()
    db.query(ASHAWorker).delete()
    db.commit()

    print("Seeding ASHA workers...")
    asha1 = ASHAWorker(
        name="Sunita Devi",
        phone="9876543210",
        village="Chandanagar",
        sub_center="Gopanpally Primary Health Sub-Center",
        district="Rangareddy"
    )
    asha2 = ASHAWorker(
        name="Rajeshwari Amma",
        phone="9876543211",
        village="Nallagandla",
        sub_center="Tellapur Primary Health Sub-Center",
        district="Rangareddy"
    )
    db.add_all([asha1, asha2])
    db.commit()
    db.refresh(asha1)
    db.refresh(asha2)

    today = datetime.utcnow().date()

    print("Seeding Pregnant Mothers...")
    # 1. Normal risk mother (24 weeks)
    lmp_1 = (today - timedelta(weeks=24)).strftime("%Y-%m-%d")
    edd_1 = (today - timedelta(weeks=24) + timedelta(days=280)).strftime("%Y-%m-%d")
    m1 = Mother(
        name="Ananya Sharma",
        phone="9811122201",
        age=24,
        village="Chandanagar",
        blood_group="B+",
        lmp_date=lmp_1,
        edd_date=edd_1,
        gravida=1,
        parity=0,
        asha_id=asha1.id,
        risk_level="NORMAL",
        risk_reasons="All vitals normal; healthy fetal growth.",
        emergency_contact_name="Ramesh Sharma (Husband)",
        emergency_contact_phone="9811122299",
        ifa_tablets_taken=45,
        calcium_tablets_taken=40
    )

    # 2. High risk mother (Preeclampsia, 32 weeks)
    lmp_2 = (today - timedelta(weeks=32)).strftime("%Y-%m-%d")
    edd_2 = (today - timedelta(weeks=32) + timedelta(days=280)).strftime("%Y-%m-%d")
    m2 = Mother(
        name="Pooja Patel",
        phone="9811122202",
        age=29,
        village="Chandanagar",
        blood_group="O+",
        lmp_date=lmp_2,
        edd_date=edd_2,
        gravida=2,
        parity=1,
        asha_id=asha1.id,
        risk_level="HIGH",
        risk_reasons="Preeclampsia (BP: 148/96 mmHg with Urine Protein 2+); Reported Danger Sign: Visual Disturbance / Blurring",
        emergency_contact_name="Sanjay Patel (Husband)",
        emergency_contact_phone="9811122298",
        ifa_tablets_taken=60,
        calcium_tablets_taken=50
    )

    # 3. Moderate risk mother (Moderate Anemia, 16 weeks)
    lmp_3 = (today - timedelta(weeks=16)).strftime("%Y-%m-%d")
    edd_3 = (today - timedelta(weeks=16) + timedelta(days=280)).strftime("%Y-%m-%d")
    m3 = Mother(
        name="Meena Kumari",
        phone="9811122203",
        age=21,
        village="Chandanagar",
        blood_group="A+",
        lmp_date=lmp_3,
        edd_date=edd_3,
        gravida=1,
        parity=0,
        asha_id=asha1.id,
        risk_level="MODERATE",
        risk_reasons="Moderate Anemia (Hb: 8.6 g/dL); Double dose IFA prescribed",
        emergency_contact_name="Mahesh (Husband)",
        emergency_contact_phone="9811122297",
        ifa_tablets_taken=15,
        calcium_tablets_taken=10
    )

    # 4. Due very soon (38 weeks - 14 days remaining!)
    lmp_4 = (today - timedelta(weeks=38)).strftime("%Y-%m-%d")
    edd_4 = (today - timedelta(weeks=38) + timedelta(days=280)).strftime("%Y-%m-%d")
    m4 = Mother(
        name="Kavita Reddy",
        phone="9811122204",
        age=26,
        village="Chandanagar",
        blood_group="AB+",
        lmp_date=lmp_4,
        edd_date=edd_4,
        gravida=1,
        parity=0,
        asha_id=asha1.id,
        risk_level="NORMAL",
        risk_reasons="Full term pregnancy, delivery expected shortly.",
        emergency_contact_name="Vikram Reddy (Husband)",
        emergency_contact_phone="9811122296",
        ifa_tablets_taken=100,
        calcium_tablets_taken=95
    )

    db.add_all([m1, m2, m3, m4])
    db.commit()
    db.refresh(m1)
    db.refresh(m2)
    db.refresh(m3)
    db.refresh(m4)

    print("Seeding ANC Visits...")
    # Visits for Ananya (Normal)
    v1 = ANCVisit(
        mother_id=m1.id,
        visit_number=1,
        visit_date=(today - timedelta(weeks=12)).strftime("%Y-%m-%d"),
        gestational_age_weeks=12,
        weight_kg=52.0,
        bp_systolic=116,
        bp_diastolic=76,
        hemoglobin_g_dl=12.1,
        blood_glucose_mg_dl=94.0,
        urine_protein="NIL",
        fundal_height_cm=12.0,
        fetal_heart_rate=142,
        symptoms="None",
        risk_score=0.0,
        risk_category="NORMAL",
        risk_findings="All vitals normal",
        referred_to_phc=False,
        asha_notes="Mother is active and taking IFA regularly."
    )
    v2 = ANCVisit(
        mother_id=m1.id,
        visit_number=2,
        visit_date=(today - timedelta(weeks=4)).strftime("%Y-%m-%d"),
        gestational_age_weeks=20,
        weight_kg=55.5,
        bp_systolic=118,
        bp_diastolic=78,
        hemoglobin_g_dl=11.8,
        blood_glucose_mg_dl=98.0,
        urine_protein="NIL",
        fundal_height_cm=20.0,
        fetal_heart_rate=140,
        symptoms="Mild leg fatigue in evening",
        risk_score=0.0,
        risk_category="NORMAL",
        risk_findings="All vitals normal",
        referred_to_phc=False,
        asha_notes="Baby kicks felt regularly."
    )

    # Visits for Pooja (High Risk Preeclampsia)
    v3 = ANCVisit(
        mother_id=m2.id,
        visit_number=3,
        visit_date=(today - timedelta(days=2)).strftime("%Y-%m-%d"),
        gestational_age_weeks=32,
        weight_kg=64.0,
        bp_systolic=148,
        bp_diastolic=96,
        hemoglobin_g_dl=10.5,
        blood_glucose_mg_dl=110.0,
        urine_protein="2+",
        fundal_height_cm=31.0,
        fetal_heart_rate=148,
        symptoms="severe headache, blurred vision, swelling in feet",
        risk_score=7.5,
        risk_category="HIGH",
        risk_findings="Preeclampsia (BP: 148/96 mmHg with Urine Protein 2+); Reported Danger Sign: Visual Disturbance / Blurring",
        referred_to_phc=True,
        asha_notes="Urgent referral made to Gopanpally PHC Medical Officer."
    )

    # Visit for Meena (Moderate Anemia)
    v4 = ANCVisit(
        mother_id=m3.id,
        visit_number=1,
        visit_date=(today - timedelta(days=5)).strftime("%Y-%m-%d"),
        gestational_age_weeks=16,
        weight_kg=48.0,
        bp_systolic=110,
        bp_diastolic=70,
        hemoglobin_g_dl=8.6,
        blood_glucose_mg_dl=88.0,
        urine_protein="NIL",
        fundal_height_cm=16.0,
        fetal_heart_rate=138,
        symptoms="General tiredness, loss of appetite",
        risk_score=2.0,
        risk_category="MODERATE",
        risk_findings="Moderate Anemia (Hb: 8.6 g/dL)",
        referred_to_phc=False,
        asha_notes="Advised double dose IFA and jaggery-chana diet."
    )

    db.add_all([v1, v2, v3, v4])

    print("Seeding Kick logs...")
    k1 = KickLog(
        mother_id=m1.id,
        log_date=today.strftime("%Y-%m-%d"),
        duration_minutes=60,
        kick_count=8,
        is_concerning=False,
        notes="Active after breakfast"
    )
    k2 = KickLog(
        mother_id=m2.id,
        log_date=today.strftime("%Y-%m-%d"),
        duration_minutes=120,
        kick_count=4,
        is_concerning=True,
        notes="Low movement observed, instructed to hydrate and recheck"
    )
    db.add_all([k1, k2])

    print("Seeding Emergency Alert...")
    alert1 = EmergencyAlert(
        mother_id=m2.id,
        asha_id=asha1.id,
        alert_type="CRITICAL_VITALS",
        latitude=17.4933,
        longitude=78.3150,
        message="Critical Danger Flag during ANC #3: Preeclampsia Detected (BP 148/96, Urine Protein 2+). PHC referral dispatched.",
        status="ACTIVE"
    )
    db.add(alert1)

    print("Seeding eSanjeevani Doctors & Teleconsultations...")
    doc1 = ESanjeevaniDoctor(
        name="Dr. Sneha Kulkarni",
        qualification="MBBS, MS (Obstetrics & Gynecology), DGO",
        specialty="Senior Obstetrician & High-Risk Pregnancy Specialist",
        registration_no="MCI-48192-MOHFW",
        hospital_hub="District Telemedicine Hub, Rangareddy",
        languages="Hindi, Telugu, English",
        rating=4.9,
        experience_years=14,
        is_online=True,
        status="AVAILABLE",
        active_queue_count=1,
        avatar_initials="SK",
        consultations_completed=1640
    )
    doc2 = ESanjeevaniDoctor(
        name="Dr. Rajeshwar Varma",
        qualification="MBBS, MD (OB-GYN), Fellowship in Fetal Medicine",
        specialty="Fetal Medicine & Gestational Hypertension Specialist",
        registration_no="MCI-39012-MOHFW",
        hospital_hub="AIIMS Telemedicine Center & Maternal Hub",
        languages="Hindi, English, Urdu",
        rating=4.8,
        experience_years=16,
        is_online=True,
        status="AVAILABLE",
        active_queue_count=2,
        avatar_initials="RV",
        consultations_completed=2100
    )
    doc3 = ESanjeevaniDoctor(
        name="Dr. Priya Ananth",
        qualification="MBBS, DGO, DNB (Obstetrics & Gynecology)",
        specialty="Rural Maternal Health & Nutrition Specialist",
        registration_no="MCI-51820-MOHFW",
        hospital_hub="Telangana State eSanjeevani Hub, Hyderabad",
        languages="Hindi, English, Telugu, Kannada",
        rating=4.9,
        experience_years=11,
        is_online=True,
        status="AVAILABLE",
        active_queue_count=0,
        avatar_initials="PA",
        consultations_completed=980
    )
    doc4 = ESanjeevaniDoctor(
        name="Dr. Farhana Begum",
        qualification="MBBS, MS (OB-GYN)",
        specialty="Obstetrician & Maternal Anemia Specialist",
        registration_no="MCI-44211-MOHFW",
        hospital_hub="Sub-District Hospital Maternity Tele-Desk",
        languages="Hindi, Telugu, English",
        rating=4.8,
        experience_years=13,
        is_online=True,
        status="AVAILABLE",
        active_queue_count=1,
        avatar_initials="FB",
        consultations_completed=1420
    )
    db.add_all([doc1, doc2, doc3, doc4])
    db.commit()
    db.refresh(doc1)
    db.refresh(doc2)

    # Seed a completed teleconsultation record for High-Risk Mother Pooja Patel (m2)
    cons1 = ESanjeevaniConsultation(
        token_number="ESAN-2026-4019",
        mother_id=m2.id,
        doctor_id=doc1.id,
        consultation_type="HIGH_RISK_REFERRAL",
        status="COMPLETED",
        patient_chief_complaint="Elevated BP (148/96), Mild visual blurring and bilateral hand swelling at 32 weeks.",
        gestational_age_weeks=32,
        clinical_summary="Gravida 2, Parity 1. BP 148/96 mmHg, Urine Protein 2+, Hb 10.4 g/dL. Referred by ASHA Sunita Devi.",
        doctor_diagnosis="Gestational Hypertension with Impending Preeclampsia (Class II)",
        doctor_notes="Patient reviewed via eSanjeevani video OPD. Advised strict blood pressure monitoring twice daily. Emergency red flags explained to patient and spouse.",
        prescription_medications="1. Tab. Labetalol 100 mg - 1 tablet BD (twice daily after meals)\n2. Tab. Calcium 500mg + Vit D3 - 1 tablet BD\n3. Cap. Iron Folic Acid (IFA) - Continue daily at 10 AM",
        dietary_lifestyle_advice="Strict left-lateral bed rest. Restrict dietary raw salt (no pickles, papad). Consume 2.5 to 3 liters of water. Watch for epigastric pain or persistent headache.",
        next_followup_date="Repeat BP & Urine Protein at PHC in 48 hours (or immediate SOS emergency visit)",
        meeting_room_id="esan-room-4019",
        created_at=datetime.utcnow() - timedelta(days=2),
        completed_at=datetime.utcnow() - timedelta(days=2, hours=-1)
    )

    # Seed a completed routine teleconsultation record for Normal Mother Ananya Sharma (m1)
    cons2 = ESanjeevaniConsultation(
        token_number="ESAN-2026-2184",
        mother_id=m1.id,
        doctor_id=doc3.id,
        consultation_type="INSTANT_OPD",
        status="COMPLETED",
        patient_chief_complaint="Review of 20-week Anomaly Ultrasound Scan & advice on leg cramps during night.",
        gestational_age_weeks=20,
        clinical_summary="Primigravida (Week 24 now). BP 118/76 mmHg, Hb 11.5 g/dL. All baseline parameters normal.",
        doctor_diagnosis="Healthy Singleton Intrauterine Pregnancy. Mild physiological nocturnal calf cramps.",
        doctor_notes="Level-II anomaly ultrasound scan reviewed - normal fetal anatomy and active movements. Reassured mother regarding physiological leg cramps.",
        prescription_medications="1. Continue Tab. Iron Folic Acid (IFA) 1 tab daily with citrus water\n2. Tab. Calcium Carbonate 500mg 1 tab OD after dinner with warm milk\n3. Gentle calf muscle stretching before sleep",
        dietary_lifestyle_advice="Include bananas, tender coconut water, and sesame seeds for potassium and magnesium. Stay well hydrated.",
        next_followup_date="Next routine checkup on PMSMA 9th at Gopanpally Sub-Center.",
        meeting_room_id="esan-room-2184",
        created_at=datetime.utcnow() - timedelta(days=7),
        completed_at=datetime.utcnow() - timedelta(days=7, hours=-1)
    )
    db.add_all([cons1, cons2])

    db.commit()
    db.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed()
