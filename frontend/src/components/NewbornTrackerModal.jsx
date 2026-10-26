import React, { useState } from 'react';
import { 
  Baby, ShieldCheck, Calendar, Heart, Clock, 
  CheckCircle2, X, Plus, AlertCircle, Sparkles, Smile, Milk
} from 'lucide-react';

export default function NewbornTrackerModal({ isOpen, onClose, mother, lang = 'en' }) {
  if (!isOpen || !mother) return null;

  const [immunizations, setImmunizations] = useState([
    { id: 'bcg', name: 'BCG (Tuberculosis)', due: 'At Birth', given: true, date: '2026-10-18', center: 'Chandanagar PHC' },
    { id: 'hepb0', name: 'Hepatitis B (Birth Dose)', due: 'Within 24 Hours', given: true, date: '2026-10-18', center: 'Chandanagar PHC' },
    { id: 'opv0', name: 'OPV-0 (Oral Polio Vaccine)', due: 'At Birth', given: true, date: '2026-10-18', center: 'Chandanagar PHC' },
    { id: 'penta1', name: 'Pentavalent-1 (DPT + HepB + Hib)', due: '6 Weeks', given: false, date: 'Due: 30 Nov 2026', center: 'Scheduled at Sub-Center' },
    { id: 'opv1', name: 'OPV-1', due: '6 Weeks', given: false, date: 'Due: 30 Nov 2026', center: 'Scheduled at Sub-Center' },
    { id: 'rota1', name: 'Rotavirus-1', due: '6 Weeks', given: false, date: 'Due: 30 Nov 2026', center: 'Scheduled at Sub-Center' },
    { id: 'pcv1', name: 'PCV-1 (Pneumococcal)', due: '6 Weeks', given: false, date: 'Due: 30 Nov 2026', center: 'Scheduled at Sub-Center' },
    { id: 'penta2', name: 'Pentavalent-2', due: '10 Weeks', given: false, date: 'Due: 28 Dec 2026', center: 'Scheduled at Sub-Center' },
    { id: 'mr1', name: 'MR-1 (Measles-Rubella) & Vit-A', due: '9 Months', given: false, date: 'Due: Jul 2027', center: 'Scheduled at Sub-Center' }
  ]);

  const toggleVaccine = (id) => {
    setImmunizations(prev => prev.map(v => {
      if (v.id === id) {
        return {
          ...v,
          given: !v.given,
          date: !v.given ? new Date().toISOString().split('T')[0] : 'Scheduled at Sub-Center'
        };
      }
      return v;
    }));
  };

  const completedCount = immunizations.filter(v => v.given).length;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1250 }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '720px', width: '94vw', maxHeight: '92vh', overflowY: 'auto', padding: '1.75rem', borderRadius: '20px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              boxShadow: '0 4px 12px rgba(244, 63, 94, 0.3)'
            }}>
              👶
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                Postpartum & Newborn Care Tracker
              </h3>
              <p style={{ margin: '0.2rem 0 0', color: '#64748b', fontSize: '0.84rem' }}>
                Universal Immunization Programme (UIP) & Lactation Management for <strong>{mother.name}</strong>
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="btn btn-secondary" 
            style={{ borderRadius: '50%', width: '36px', height: '36px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Baby Info Strip */}
        <div style={{ background: '#fff1f2', border: '1.5px solid #fecdd3', borderRadius: '16px', padding: '1.15rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#be123c', fontWeight: '800', textTransform: 'uppercase' }}>Infant Record</div>
            <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#881337', marginTop: '0.15rem' }}>
              Baby Girl (Baby of {mother.name})
            </div>
            <div style={{ fontSize: '0.82rem', color: '#9f1239', marginTop: '0.2rem' }}>
              Birth Weight: <strong>3.15 kg</strong> • Delivery: <strong>Normal Institutional</strong> • PHC Chandanagar
            </div>
          </div>

          <div style={{ background: 'white', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid #fecdd3', textAlign: 'center' }}>
            <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: '700' }}>VACCINATION PROGRESS</div>
            <div style={{ fontSize: '1.3rem', fontWeight: '900', color: '#e11d48' }}>
              {completedCount} / {immunizations.length}
            </div>
          </div>
        </div>

        {/* Breastfeeding & Recovery Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '1.25rem' }}>
          <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '800', color: '#15803d', fontSize: '0.86rem' }}>
              <Milk size={16} />
              <span>Exclusive Breastfeeding</span>
            </div>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: '#166534', lineHeight: '1.5' }}>
              Feed on demand (every 2-3 hours). No honey, water, or ghutti for the first 6 months. Colostrum is baby's first natural vaccine!
            </p>
          </div>

          <div style={{ background: '#eff6ff', padding: '1rem', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '800', color: '#1d4ed8', fontSize: '0.86rem' }}>
              <Heart size={16} />
              <span>Mother Postpartum Recovery</span>
            </div>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: '#1e40af', lineHeight: '1.5' }}>
              Continue iron & calcium tablets for 6 months postpartum. Watch for high fever, foul lochia discharge, or severe sadness/anxiety.
            </p>
          </div>
        </div>

        {/* Immunization Checklist */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: '800', color: '#0f172a' }}>
              💉 National UIP Immunization Schedule
            </h4>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Tap checkmark to record vaccination
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {immunizations.map((vac) => (
              <div 
                key={vac.id}
                onClick={() => toggleVaccine(vac.id)}
                style={{
                  background: vac.given ? '#f0fdf4' : '#f8fafc',
                  border: `1.5px solid ${vac.given ? '#bbf7d0' : '#e2e8f0'}`,
                  borderRadius: '12px',
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.88rem', color: vac.given ? '#15803d' : '#0f172a' }}>
                      {vac.name}
                    </strong>
                    <span style={{ fontSize: '0.72rem', background: '#e2e8f0', color: '#475569', padding: '1px 6px', borderRadius: '4px', fontWeight: '700' }}>
                      {vac.due}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '0.2rem' }}>
                    {vac.date} • {vac.center}
                  </div>
                </div>

                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: vac.given ? '#16a34a' : 'white',
                  border: `2px solid ${vac.given ? '#16a34a' : '#cbd5e1'}`,
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {vac.given && <CheckCircle2 size={18} />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <button className="btn btn-primary" onClick={onClose} style={{ fontSize: '0.86rem' }}>
            <CheckCircle2 size={16} />
            <span>Save & Close</span>
          </button>
        </div>
      </div>
    </div>
  );
}
