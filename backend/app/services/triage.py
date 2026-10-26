"""
MaternAI Clinical Risk Triage Engine
Based on WHO and MoHFW (Ministry of Health & Family Welfare, India)
Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA) & Dakshata guidelines.
"""
from typing import Dict, Any, List

def evaluate_anc_risk(
    bp_systolic: int = None,
    bp_diastolic: int = None,
    hemoglobin_g_dl: float = None,
    blood_glucose_mg_dl: float = None,
    urine_protein: str = "NIL",
    fetal_heart_rate: int = None,
    symptoms_text: str = "",
    gestational_age_weeks: int = 12,
    age: int = 25,
    gravida: int = 1
) -> Dict[str, Any]:
    score = 0.0
    findings: List[str] = []
    actions: List[str] = []
    danger_flags: List[str] = []

    bp_score = 0.0
    hb_score = 0.0
    sugar_score = 0.0
    fhr_score = 0.0
    symptom_score = 0.0
    maternal_score = 0.0

    # 1. Blood Pressure & Hypertensive Disorders (Preeclampsia)
    if bp_systolic and bp_diastolic:
        if bp_systolic >= 160 or bp_diastolic >= 110:
            bp_score = 5.0
            findings.append(f"Severe Hypertension (BP: {bp_systolic}/{bp_diastolic} mmHg)")
            danger_flags.append("Hypertensive Crisis / Impending Eclampsia")
            actions.append("Immediate referral to First Referral Unit (FRU) / District Hospital for emergency antihypertensive management.")
        elif bp_systolic >= 140 or bp_diastolic >= 90:
            protein_positive = urine_protein and urine_protein.upper() not in ["NIL", "NEGATIVE", "NONE"]
            if protein_positive:
                bp_score = 4.5
                findings.append(f"Preeclampsia (BP: {bp_systolic}/{bp_diastolic} mmHg with Urine Protein {urine_protein})")
                danger_flags.append("Preeclampsia Detected")
                actions.append("Escalate to Medical Officer at PHC. Rest, monitor BP twice daily, assess for signs of eclampsia.")
            else:
                bp_score = 2.5
                findings.append(f"Gestational Hypertension (BP: {bp_systolic}/{bp_diastolic} mmHg)")
                actions.append("Repeat BP check after 4 hours of rest; counsel on low salt and warning signs.")

    # 2. Hemoglobin & Anemia in Pregnancy
    if hemoglobin_g_dl is not None:
        if hemoglobin_g_dl < 7.0:
            hb_score = 4.5
            findings.append(f"Severe Anemia (Hb: {hemoglobin_g_dl} g/dL)")
            danger_flags.append("Critical Low Hemoglobin")
            actions.append("Urgent PHC referral for IV Iron Sucrose or packed red cell transfusion.")
        elif hemoglobin_g_dl < 10.0:
            hb_score = 2.0
            findings.append(f"Moderate Anemia (Hb: {hemoglobin_g_dl} g/dL)")
            actions.append("Prescribe therapeutic double-dose IFA tablets; dietary counseling (jaggery, green leafy vegetables, amla).")
        elif hemoglobin_g_dl < 11.0:
            hb_score = 0.5
            findings.append(f"Mild Anemia (Hb: {hemoglobin_g_dl} g/dL)")
            actions.append("Continue daily IFA prophylaxis; recheck in 4 weeks.")

    # 3. Blood Glucose & Gestational Diabetes Mellitus (GDM)
    if blood_glucose_mg_dl is not None:
        if blood_glucose_mg_dl >= 200.0:
            sugar_score = 4.0
            findings.append(f"Severe Hyperglycemia (Blood Sugar: {blood_glucose_mg_dl} mg/dL)")
            danger_flags.append("Uncontrolled Gestational Diabetes")
            actions.append("Immediate PHC/FRU referral for insulin evaluation.")
        elif blood_glucose_mg_dl >= 140.0:
            sugar_score = 2.5
            findings.append(f"Elevated Blood Glucose / GDM Risk ({blood_glucose_mg_dl} mg/dL)")
            actions.append("Refer to Medical Officer for OGTT confirmation and diabetic dietary plan.")

    # 4. Fetal Heart Rate (FHR) - after 20 weeks
    if fetal_heart_rate is not None and gestational_age_weeks >= 20:
        if fetal_heart_rate < 110 or fetal_heart_rate > 160:
            fhr_score = 4.5
            findings.append(f"Abnormal Fetal Heart Rate ({fetal_heart_rate} bpm)")
            danger_flags.append("Fetal Distress Suspected")
            actions.append("Immediate ultrasound and CTG monitoring at nearest CHC/Hospital.")

    # 5. Danger Signs & Symptoms Assessment
    symptoms_lower = symptoms_text.lower() if symptoms_text else ""
    critical_symptoms = [
        ("bleeding", "Vaginal Bleeding / Antepartum Hemorrhage", 5.0),
        ("convulsion", "Convulsions / Fits (Eclampsia)", 5.0),
        ("seizure", "Seizure (Eclampsia)", 5.0),
        ("fluid leak", "Premature Rupture of Membranes (PROM)", 4.0),
        ("water break", "Premature Rupture of Membranes (PROM)", 4.0),
        ("severe headache", "Severe Persistent Headache (Preeclampsia symptom)", 3.0),
        ("blurred vision", "Visual Disturbance / Blurring", 3.0),
        ("swelling", "Generalized / Facial Edema", 1.5),
        ("fever", "High Grade Fever / Chills (Infection)", 2.0),
        ("decreased movement", "Decreased Fetal Movement", 3.5),
        ("no movement", "Absent Fetal Movement", 5.0),
    ]

    for keyword, label, weight in critical_symptoms:
        if keyword in symptoms_lower:
            symptom_score += weight
            findings.append(f"Reported Danger Sign: {label}")
            if weight >= 3.5:
                danger_flags.append(label)

    # 6. Obstetric & Maternal Risk Modifiers
    if age and (age < 18 or age >= 35):
        maternal_score += 1.0
        findings.append(f"High-Risk Maternal Age ({age} years)")

    if gravida and gravida >= 5:
        maternal_score += 1.0
        findings.append(f"Grand Multipara (Gravida {gravida})")

    score = bp_score + hb_score + sugar_score + fhr_score + symptom_score + maternal_score

    # Condition-specific risk predictions
    preeclampsia_risk = "Low"
    if bp_systolic and bp_diastolic:
        if bp_systolic >= 160 or bp_diastolic >= 110 or (bp_systolic >= 140 and urine_protein and urine_protein.upper() not in ["NIL", "NEGATIVE", "NONE"]):
            preeclampsia_risk = "High"
        elif bp_systolic >= 140 or bp_diastolic >= 90:
            preeclampsia_risk = "Medium"

    anemia_risk = "Low"
    if hemoglobin_g_dl is not None:
        if hemoglobin_g_dl < 7.0:
            anemia_risk = "High"
        elif hemoglobin_g_dl < 10.0:
            anemia_risk = "Medium"
        elif hemoglobin_g_dl < 11.0:
            anemia_risk = "Low"

    gdm_risk = "Low"
    if blood_glucose_mg_dl is not None:
        if blood_glucose_mg_dl >= 200.0:
            gdm_risk = "High"
        elif blood_glucose_mg_dl >= 140.0:
            gdm_risk = "Medium"

    # Final Categorization
    if score >= 4.0 or len(danger_flags) > 0 or preeclampsia_risk == "High" or anemia_risk == "High":
        category = "HIGH"
        risk_label = "High Risk"
        referred = True
    elif score >= 2.0 or preeclampsia_risk == "Medium" or anemia_risk == "Medium" or gdm_risk == "Medium":
        category = "MODERATE"
        risk_label = "Medium Risk"
        referred = False
    else:
        category = "NORMAL"
        risk_label = "Low Risk"
        referred = False

    # Calculate Explainable AI (XAI) dynamic factor contributions
    total_raw_points = bp_score + hb_score + sugar_score + fhr_score + symptom_score + maternal_score
    denom = max(total_raw_points, 1.0)

    factor_breakdown = [
        {
            "id": "bp",
            "name": "Blood Pressure & Preeclampsia",
            "value": f"{bp_systolic}/{bp_diastolic} mmHg (Protein: {urine_protein})" if (bp_systolic and bp_diastolic) else "120/80 mmHg (Normal)",
            "score": bp_score,
            "percentage": round((bp_score / denom) * 100) if total_raw_points > 0 else 0,
            "status": "CRITICAL" if bp_score >= 4.0 else ("WARNING" if bp_score > 0 else "NORMAL"),
            "directive": "Immediate FRU referral" if bp_score >= 4.0 else ("Monitor twice daily" if bp_score > 0 else "Normal pressure (120/80 target)")
        },
        {
            "id": "anemia",
            "name": "Hemoglobin & Anemia",
            "value": f"{hemoglobin_g_dl} g/dL" if hemoglobin_g_dl is not None else "12.0 g/dL (Adequate)",
            "score": hb_score,
            "percentage": round((hb_score / denom) * 100) if total_raw_points > 0 else 0,
            "status": "CRITICAL" if hb_score >= 4.0 else ("WARNING" if hb_score > 0 else "NORMAL"),
            "directive": "IV Iron / Blood transfusion protocol" if hb_score >= 4.0 else ("Therapeutic double IFA dose" if hb_score > 0 else "Healthy Hb (≥ 11.0 g/dL)")
        },
        {
            "id": "sugar",
            "name": "Blood Glucose & GDM",
            "value": f"{blood_glucose_mg_dl} mg/dL" if blood_glucose_mg_dl is not None else "90 mg/dL (Normal)",
            "score": sugar_score,
            "percentage": round((sugar_score / denom) * 100) if total_raw_points > 0 else 0,
            "status": "CRITICAL" if sugar_score >= 4.0 else ("WARNING" if sugar_score > 0 else "NORMAL"),
            "directive": "Insulin therapy & OGTT confirmation" if sugar_score >= 4.0 else ("Dietary counseling" if sugar_score > 0 else "Normal fasting glycemia")
        },
        {
            "id": "fhr",
            "name": "Fetal Heart Rate & Doppler",
            "value": f"{fetal_heart_rate} bpm" if fetal_heart_rate is not None else "140 bpm (Healthy)",
            "score": fhr_score,
            "percentage": round((fhr_score / denom) * 100) if total_raw_points > 0 else 0,
            "status": "CRITICAL" if fhr_score >= 4.0 else "NORMAL",
            "directive": "Immediate ultrasound & CTG" if fhr_score >= 4.0 else "Within reassuring range (110-160 bpm)"
        },
        {
            "id": "symptoms",
            "name": "Reported Danger Symptoms",
            "value": symptoms_text if symptoms_text else "None reported",
            "score": symptom_score,
            "percentage": round((symptom_score / denom) * 100) if total_raw_points > 0 else 0,
            "status": "CRITICAL" if symptom_score >= 3.5 else ("WARNING" if symptom_score > 0 else "NORMAL"),
            "directive": "Emergency red-flag triage" if symptom_score >= 3.5 else ("Symptomatic monitoring" if symptom_score > 0 else "No acute danger symptoms")
        },
        {
            "id": "maternal",
            "name": "Maternal Age & Obstetric Factors",
            "value": f"Age: {age} yrs, Gravida: {gravida}",
            "score": maternal_score,
            "percentage": round((maternal_score / denom) * 100) if total_raw_points > 0 else 0,
            "status": "WARNING" if maternal_score > 0 else "NORMAL",
            "directive": "Close surveillance for adolescent / advanced age" if maternal_score > 0 else "Standard obstetric surveillance"
        }
    ]

    return {
        "risk_score": round(min(score, 10.0), 1),
        "risk_category": category,
        "risk_label": risk_label,
        "preeclampsia_risk": preeclampsia_risk,
        "anemia_risk": anemia_risk,
        "gdm_risk": gdm_risk,
        "findings": "; ".join(findings) if findings else "All vitals within normal parameters.",
        "actions": actions,
        "danger_flags": danger_flags,
        "referred_to_phc": referred,
        "factor_breakdown": factor_breakdown
    }
