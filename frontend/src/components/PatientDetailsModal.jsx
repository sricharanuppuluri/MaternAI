import React, { useState, useEffect } from 'react';
import { 
  X, User, Phone, MapPin, Calendar, Heart, ShieldAlert, FileText, 
  CheckCircle2, Clock, Utensils, Coffee, Sun, Moon, Apple, Droplet, Sparkles, AlertCircle 
} from 'lucide-react';
import RiskBadge from './RiskBadge';
import { fetchMotherVisits, fetchKicks, fetchMotherDietLogs } from '../services/api';

export default function PatientDetailsModal({ isOpen, onClose, mother, lang = 'en' }) {
  const [visits, setVisits] = useState([]);
  const [kicks, setKicks] = useState([]);
  const [dietLogs, setDietLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && mother) {
      loadData();
    }
  }, [isOpen, mother]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [v, k, d] = await Promise.all([
        fetchMotherVisits(mother.id),
        fetchKicks(mother.id),
        fetchMotherDietLogs(mother.id)
      ]);
      setVisits(v || []);
      setKicks(k || []);
      setDietLogs(d || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !mother) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '720px', borderTop: '5px solid #059669' }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
        >
          <X size={24} />
        </button>

        {/* Patient Profile Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#dcfce7', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={26} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', color: '#0f172a' }}>{mother.name}</h2>
              <div style={{ fontSize: '0.82rem', color: '#64748b', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                <span>Age: <strong>{mother.age} yrs</strong></span>
                <span>Village: <strong>{mother.village}</strong></span>
                <span>Blood: <strong>{mother.blood_group || 'O+'}</strong></span>
                <span>Gravida/Parity: <strong>G{mother.gravida || 1}P{mother.parity || 0}</strong></span>
              </div>
            </div>
          </div>

          <RiskBadge level={mother.risk_level} lang={lang} />
        </div>

        {/* AI Clinical Risk Status & Prediction Summary */}
        <div style={{
          background: mother.risk_level === 'HIGH' ? '#fef2f2' : (mother.risk_level === 'MODERATE' ? '#fffbeb' : '#f0fdf4'),
          border: `1px solid ${mother.risk_level === 'HIGH' ? '#fecaca' : (mother.risk_level === 'MODERATE' ? '#fde68a' : '#bbf7d0')}`,
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.25rem'
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>
            AI Health Risk Assessment & Clinical Predictions
          </div>
          <div style={{ fontWeight: '700', fontSize: '0.95rem', color: mother.risk_level === 'HIGH' ? '#b91c1c' : (mother.risk_level === 'MODERATE' ? '#b45309' : '#15803d'), marginTop: '0.2rem' }}>
            {mother.risk_reasons || "All vitals and danger signs within normal range."}
          </div>
        </div>

        {/* Obstetric Dates & Medication Adherence */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Last Period (LMP)</div>
            <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>{mother.lmp_date}</div>
          </div>
          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Expected Delivery (EDD)</div>
            <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#e11d48' }}>{mother.edd_date}</div>
          </div>
          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>IFA Tablets Taken</div>
            <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#e11d48' }}>{mother.ifa_tablets_taken} / 180</div>
          </div>
          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Calcium Tablets Taken</div>
            <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0284c7' }}>{mother.calcium_tablets_taken} / 180</div>
          </div>
        </div>

        {/* Antenatal Checkups History Table */}
        <div style={{ marginBottom: '1.25rem' }}>
          <h4 style={{ fontSize: '0.92rem', color: '#1e293b', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileText size={16} color="#059669" />
            <span>Antenatal Checkups (ANC) Timeline ({visits.length} Visits Logged)</span>
          </h4>

          {visits.length === 0 ? (
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
              No recorded ANC visits yet for this mother.
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table" style={{ fontSize: '0.82rem' }}>
                <thead>
                  <tr>
                    <th>Visit #</th>
                    <th>Date</th>
                    <th>BP</th>
                    <th>Hb</th>
                    <th>Weight</th>
                    <th>Protein</th>
                    <th>AI Score</th>
                  </tr>
                </thead>
                <tbody>
                  {visits.map((v) => (
                    <tr key={v.id}>
                      <td style={{ fontWeight: '700' }}>ANC #{v.visit_number}</td>
                      <td>{v.visit_date}</td>
                      <td>{v.bp_systolic}/{v.bp_diastolic}</td>
                      <td>{v.hemoglobin_g_dl} g/dL</td>
                      <td>{v.weight_kg} kg</td>
                      <td>{v.urine_protein}</td>
                      <td>
                        <RiskBadge level={v.risk_category} lang={lang} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Daily Food Intake & Nutrition Records (Shared from Mother Side Portal) */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h4 style={{ fontSize: '0.92rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Utensils size={16} color="#e11d48" />
              <span>{lang === 'hi' ? "दैनिक आहार एवं पोषण रिकॉर्ड (माता द्वारा दर्ज)" : "Daily Food Intake & Nutrition Record (Logged by Mother)"}</span>
            </h4>
            <span style={{ fontSize: '0.74rem', background: '#fff1f2', color: '#e11d48', padding: '2px 8px', borderRadius: '9999px', fontWeight: '800', border: '1px solid #fecdd3' }}>
              {dietLogs.length} {lang === 'hi' ? "दिन दर्ज" : "Days Logged"}
            </span>
          </div>

          {dietLogs.length === 0 ? (
            <div style={{ background: '#fff7ed', border: '1px dashed #fed7aa', padding: '1rem', borderRadius: '10px', textAlign: 'center', fontSize: '0.84rem', color: '#9a3412' }}>
              <Utensils size={20} color="#ea580c" style={{ margin: '0 auto 0.35rem' }} />
              <div><strong>{lang === 'hi' ? "अभी कोई दैनिक आहार रिकॉर्ड नहीं है।" : "No daily meal records logged by mother yet."}</strong></div>
              <div style={{ fontSize: '0.78rem', color: '#b45309', marginTop: '0.2rem' }}>
                {lang === 'hi' 
                  ? "अगली गृह भेंट में माता को अपने पोर्टल से नाश्ता, दोपहर व रात का भोजन दर्ज करने की सलाह दें।" 
                  : "Advise mother during your next home visit to record Breakfast, Lunch & Dinner in her Mother Portal."}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '320px', overflowY: 'auto', paddingRight: '4px' }}>
              {dietLogs.map((log) => {
                const mealsCount = [log.breakfast, log.lunch, log.dinner].filter(m => m && m.trim().length > 0).length;
                return (
                  <div key={log.id} style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '0.85rem 1rem',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                  }}>
                    {/* Day header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: '800', fontSize: '0.88rem', color: '#0f172a' }}>
                          📅 {log.log_date}
                        </span>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: '800',
                          padding: '1px 7px',
                          borderRadius: '9999px',
                          background: mealsCount === 3 ? '#dcfce7' : '#fef3c7',
                          color: mealsCount === 3 ? '#15803d' : '#b45309'
                        }}>
                          {mealsCount}/3 {lang === 'hi' ? 'भोजन' : 'Meals'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.72rem', background: '#e0f2fe', color: '#0369a1', padding: '1px 6px', borderRadius: '4px', fontWeight: '700' }}>
                          💧 {log.water_glasses || 8} gl
                        </span>
                        {log.had_iron_rich_food && (
                          <span style={{ fontSize: '0.72rem', background: '#fee2e2', color: '#b91c1c', padding: '1px 6px', borderRadius: '4px', fontWeight: '700' }}>
                            🥬 {lang === 'hi' ? 'आयरन' : 'Iron'}
                          </span>
                        )}
                        {log.had_protein && (
                          <span style={{ fontSize: '0.72rem', background: '#dbeafe', color: '#1d4ed8', padding: '1px 6px', borderRadius: '4px', fontWeight: '700' }}>
                            🥚 {lang === 'hi' ? 'प्रोटीन' : 'Protein'}
                          </span>
                        )}
                        {log.had_calcium && (
                          <span style={{ fontSize: '0.72rem', background: '#ede9fe', color: '#6d28d9', padding: '1px 6px', borderRadius: '4px', fontWeight: '700' }}>
                            🥛 {lang === 'hi' ? 'कैल्शियम' : 'Calcium'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Meals 3-column / grid breakdown */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.5rem', fontSize: '0.8rem' }}>
                      {/* Breakfast */}
                      <div style={{ background: '#f8fafc', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                        <div style={{ fontWeight: '800', color: '#b45309', fontSize: '0.74rem', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Coffee size={12} />
                          <span>{lang === 'hi' ? "सुबह का नाश्ता:" : "Breakfast:"}</span>
                        </div>
                        <div style={{ color: log.breakfast ? '#1e293b' : '#94a3b8' }}>
                          {log.breakfast || (lang === 'hi' ? "दर्ज नहीं" : "Not logged")}
                        </div>
                      </div>

                      {/* Lunch */}
                      <div style={{ background: '#f8fafc', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                        <div style={{ fontWeight: '800', color: '#15803d', fontSize: '0.74rem', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Sun size={12} />
                          <span>{lang === 'hi' ? "दोपहर का भोजन:" : "Lunch:"}</span>
                        </div>
                        <div style={{ color: log.lunch ? '#1e293b' : '#94a3b8' }}>
                          {log.lunch || (lang === 'hi' ? "दर्ज नहीं" : "Not logged")}
                        </div>
                      </div>

                      {/* Dinner */}
                      <div style={{ background: '#f8fafc', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                        <div style={{ fontWeight: '800', color: '#4338ca', fontSize: '0.74rem', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Moon size={12} />
                          <span>{lang === 'hi' ? "रात का भोजन:" : "Dinner:"}</span>
                        </div>
                        <div style={{ color: log.dinner ? '#1e293b' : '#94a3b8' }}>
                          {log.dinner || (lang === 'hi' ? "दर्ज नहीं" : "Not logged")}
                        </div>
                      </div>
                    </div>

                    {/* Snacks & Notes if present */}
                    {(log.snacks || log.notes) && (
                      <div style={{ marginTop: '0.45rem', fontSize: '0.76rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '2px', background: '#fffbeb', padding: '0.4rem 0.6rem', borderRadius: '6px' }}>
                        {log.snacks && (
                          <div><strong>🍎 {lang === 'hi' ? 'नाश्ता/फल:' : 'Snacks/Fluids:'}</strong> {log.snacks}</div>
                        )}
                        {log.notes && (
                          <div><strong>📝 {lang === 'hi' ? 'माता की टिप्पणी:' : 'Maternal Note:'}</strong> {log.notes}</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Fetal Kick History */}
        {kicks.length > 0 && (
          <div style={{ marginBottom: '1.25rem' }}>
            <h4 style={{ fontSize: '0.88rem', color: '#1e293b', marginBottom: '0.4rem' }}>
              Recent Fetal Kick Records
            </h4>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {kicks.slice(0, 4).map((k) => (
                <div key={k.id} style={{ background: k.is_concerning ? '#fef2f2' : '#f8fafc', border: `1px solid ${k.is_concerning ? '#fecaca' : '#e2e8f0'}`, borderRadius: '8px', padding: '0.4rem 0.6rem', fontSize: '0.78rem' }}>
                  <strong>{k.kick_count} kicks</strong> ({k.duration_minutes}m) • {k.log_date}
                </div>
              ))}
            </div>
          </div>
        )}

        <button className="btn btn-secondary" onClick={onClose} style={{ width: '100%', padding: '0.75rem' }}>
          Close Patient Details
        </button>
      </div>
    </div>
  );
}
