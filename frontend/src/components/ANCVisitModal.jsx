import React, { useState } from 'react';
import { X, Stethoscope, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import { translations } from '../translations/translations';
import { logANCVisit } from '../services/api';

export default function ANCVisitModal({ isOpen, onClose, mother, lang = 'en', onVisitSaved }) {
  const t = translations[lang] || translations.en;

  const [visitNumber, setVisitNumber] = useState(2);
  const [gestationalWeeks, setGestationalWeeks] = useState(24);
  const [weight, setWeight] = useState(56);
  const [bpSystolic, setBpSystolic] = useState(120);
  const [bpDiastolic, setBpDiastolic] = useState(80);
  const [hemoglobin, setHemoglobin] = useState(11.5);
  const [bloodSugar, setBloodSugar] = useState(95);
  const [urineProtein, setUrineProtein] = useState('NIL');
  const [fetalHeartRate, setFetalHeartRate] = useState(140);
  const [symptoms, setSymptoms] = useState([]);
  const [nextFollowupDate, setNextFollowupDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 28);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [triageResult, setTriageResult] = useState(null);

  if (!isOpen || !mother) return null;

  const toggleSymptom = (sym) => {
    if (symptoms.includes(sym)) {
      setSymptoms(symptoms.filter((s) => s !== sym));
    } else {
      setSymptoms([...symptoms, sym]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        mother_id: mother.id,
        visit_number: parseInt(visitNumber),
        gestational_age_weeks: parseInt(gestationalWeeks),
        weight_kg: parseFloat(weight) || null,
        bp_systolic: parseInt(bpSystolic) || null,
        bp_diastolic: parseInt(bpDiastolic) || null,
        hemoglobin_g_dl: parseFloat(hemoglobin) || null,
        blood_glucose_mg_dl: parseFloat(bloodSugar) || null,
        urine_protein: urineProtein,
        fetal_heart_rate: parseInt(fetalHeartRate) || null,
        symptoms: symptoms.join(', '),
        next_followup_date: nextFollowupDate,
        asha_notes: notes
      };
      const result = await logANCVisit(payload);
      setTriageResult(result);
      if (onVisitSaved) onVisitSaved(result);
    } catch (err) {
      alert("Failed to log visit: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '650px' }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#64748b'
          }}
        >
          <X size={24} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: '#e0e7ff',
            color: '#4338ca',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Stethoscope size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem' }}>{t.ancFormTitle}</h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
              Mother: <strong>{mother.name}</strong> ({mother.village}) • LMP: {mother.lmp_date}
            </p>
          </div>
        </div>

        {triageResult ? (
          <div style={{
            background: triageResult.risk_category === 'HIGH' ? '#fef2f2' : (triageResult.risk_category === 'MODERATE' ? '#fffbeb' : '#f0fdf4'),
            border: `1px solid ${triageResult.risk_category === 'HIGH' ? '#fecaca' : (triageResult.risk_category === 'MODERATE' ? '#fde68a' : '#bbf7d0')}`,
            borderRadius: '14px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            {triageResult.risk_category === 'HIGH' ? (
              <ShieldAlert size={48} color="#dc2626" style={{ margin: '0 auto 0.5rem' }} />
            ) : (
              <CheckCircle size={48} color="#16a34a" style={{ margin: '0 auto 0.5rem' }} />
            )}

            <h3 style={{
              color: triageResult.risk_category === 'HIGH' ? '#b91c1c' : (triageResult.risk_category === 'MODERATE' ? '#b45309' : '#15803d'),
              marginBottom: '0.5rem'
            }}>
              AI Risk Triage: {triageResult.risk_category} RISK (Score: {triageResult.risk_score}/10)
            </h3>

            <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '1rem' }}>
              <strong>Clinical Findings:</strong> {triageResult.risk_findings}
            </p>

            {triageResult.referred_to_phc && (
              <div style={{ background: '#dc2626', color: 'white', padding: '0.6rem 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '700', marginBottom: '1rem' }}>
                ⚠️ IMMEDIATE REFERRAL TRIGGERED: Escort mother to nearest PHC/FRU for medical officer review.
              </div>
            )}

            <button className="btn btn-primary" onClick={onClose}>
              Done / Return to Dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                  {t.visitNumber}
                </label>
                <select
                  value={visitNumber}
                  onChange={(e) => setVisitNumber(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value={1}>ANC 1 (First Trimester / Registration)</option>
                  <option value={2}>ANC 2 (14-26 Weeks)</option>
                  <option value={3}>ANC 3 (28-34 Weeks)</option>
                  <option value={4}>ANC 4 (36 Weeks to Term)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                  {t.gestationalWeeks}
                </label>
                <input
                  type="number"
                  value={gestationalWeeks}
                  onChange={(e) => setGestationalWeeks(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            {/* Vitals Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                  Blood Pressure (Systolic / Diastolic)
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="number"
                    placeholder="120"
                    value={bpSystolic}
                    onChange={(e) => setBpSystolic(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                  <span>/</span>
                  <input
                    type="number"
                    placeholder="80"
                    value={bpDiastolic}
                    onChange={(e) => setBpDiastolic(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                  {t.hemoglobin}
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="11.5"
                  value={hemoglobin}
                  onChange={(e) => setHemoglobin(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                  {t.weight}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                  {t.bloodSugar}
                </label>
                <input
                  type="number"
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                  {t.urineProtein}
                </label>
                <select
                  value={urineProtein}
                  onChange={(e) => setUrineProtein(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value="NIL">NIL / Negative</option>
                  <option value="TRACE">Trace</option>
                  <option value="1+">1+</option>
                  <option value="2+">2+ (High)</option>
                  <option value="3+">3+ (Severe)</option>
                </select>
              </div>
            </div>

            {/* Observed Danger Signs Checkboxes */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.4rem' }}>
                {t.dangerSymptoms}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                {[
                  { id: 'severe headache', label: 'Severe Headache' },
                  { id: 'blurred vision', label: 'Blurred Vision' },
                  { id: 'swelling', label: 'Facial / Hand Swelling' },
                  { id: 'bleeding', label: 'Vaginal Bleeding (Urgent)' },
                  { id: 'fluid leak', label: 'Water Leaking (PROM)' },
                  { id: 'decreased movement', label: 'Reduced Baby Movement' }
                ].map((sym) => (
                  <label
                    key={sym.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      background: symptoms.includes(sym.id) ? '#fee2e2' : '#f8fafc',
                      padding: '0.4rem 0.6rem',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      border: `1px solid ${symptoms.includes(sym.id) ? '#fca5a5' : '#e2e8f0'}`
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={symptoms.includes(sym.id)}
                      onChange={() => toggleSymptom(sym.id)}
                    />
                    <span>{sym.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Schedule Follow-up Checkup & Notes */}
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1e293b' }}>
                  📅 Schedule Next Follow-up Checkup Date
                </label>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() + 14);
                      setNextFollowupDate(d.toISOString().split('T')[0]);
                    }}
                    style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    +2 Weeks
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() + 28);
                      setNextFollowupDate(d.toISOString().split('T')[0]);
                    }}
                    style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    +4 Weeks
                  </button>
                </div>
              </div>
              <input
                type="date"
                value={nextFollowupDate}
                onChange={(e) => setNextFollowupDate(e.target.value)}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '0.75rem' }}
              />

              <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1e293b', display: 'block', marginBottom: '0.25rem' }}>
                📝 ASHA Clinical Notes & Observations
              </label>
              <textarea
                rows="2"
                placeholder="Dietary counsel given, verified IFA tablet consumption, scheduled next home check..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1', resize: 'vertical' }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '0.85rem' }}
            >
              {loading ? "Evaluating AI Risk Triage..." : t.calculateAndSave}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
