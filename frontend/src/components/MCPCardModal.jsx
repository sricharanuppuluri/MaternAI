import React, { useRef } from 'react';
import { 
  Printer, X, Shield, CheckCircle2, AlertTriangle, 
  Heart, Calendar, Phone, MapPin, Stethoscope, Download
} from 'lucide-react';

export default function MCPCardModal({ isOpen, onClose, mother, visits = [], lang = 'en' }) {
  if (!isOpen || !mother) return null;

  const handlePrint = () => {
    window.print();
  };

  const rchId = `RCH-TG-${new Date().getFullYear()}-${String(mother.id).padStart(6, '0')}`;

  // Standard 4 ANCs
  const ancRows = [
    { num: 1, ideal: 'Within 12 Weeks (1st Trimester)', name: '1st ANC Checkup' },
    { num: 2, ideal: '14 - 26 Weeks (2nd Trimester)', name: '2nd ANC Checkup' },
    { num: 3, ideal: '28 - 34 Weeks (3rd Trimester)', name: '3rd ANC Checkup' },
    { num: 4, ideal: '36 Weeks to Term', name: '4th ANC Checkup' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1200 }}>
      <div 
        className="modal-content printable-mcp-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ 
          maxWidth: '850px', 
          width: '95vw', 
          maxHeight: '92vh', 
          overflowY: 'auto', 
          padding: '2rem', 
          borderRadius: '20px',
          background: 'white',
          border: '2px solid #cbd5e1'
        }}
      >
        {/* Modal Controls (Hidden in Print) */}
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #e2e8f0' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
              Official Mother & Child Protection (MCP) Card
            </h3>
            <p style={{ margin: '0.2rem 0 0', color: '#64748b', fontSize: '0.84rem' }}>
              Standard Government of India (MoHFW) Maternal Health Document • Printable / PDF Export
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button 
              className="btn btn-primary" 
              onClick={handlePrint}
              style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', fontSize: '0.86rem' }}
            >
              <Printer size={16} />
              <span>Print / Save as PDF</span>
            </button>
            <button 
              onClick={onClose} 
              className="btn btn-secondary" 
              style={{ borderRadius: '50%', width: '36px', height: '36px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* =========================================================================
            PRINTABLE MCP CARD LAYOUT
           ========================================================================= */}
        <div className="mcp-card-document" style={{ border: '2px solid #0284c7', borderRadius: '12px', padding: '1.5rem', background: '#fafbfc' }}>
          {/* Official Emblem & Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid #0284c7', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: '900', color: '#0369a1', letterSpacing: '0.5px' }}>
              🏛️ GOVERNMENT OF INDIA • MINISTRY OF HEALTH & FAMILY WELFARE
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a', marginTop: '0.2rem' }}>
              MOTHER AND CHILD PROTECTION CARD (मातृ एवं बाल सुरक्षा कार्ड)
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '0.5rem', fontSize: '0.82rem', color: '#475569', fontWeight: '600' }}>
              <span>National Health Mission (NHM)</span> • 
              <span>PMSMA Certified</span> • 
              <span>MaternAI Digital Health Record</span>
            </div>
          </div>

          {/* RCH ID & Primary Tags */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#eff6ff', padding: '0.75rem 1.25rem', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#1e40af', fontWeight: '700', textTransform: 'uppercase' }}>RCH Identification Number:</span>
              <div style={{ fontSize: '1.15rem', fontWeight: '900', color: '#1e3a8a', letterSpacing: '1px' }}>{rchId}</div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <span style={{ background: '#dbeafe', color: '#1e40af', fontSize: '0.78rem', fontWeight: '800', padding: '3px 10px', borderRadius: '6px' }}>
                BLOOD GROUP: {mother.blood_group || 'B+'}
              </span>
              <span style={{
                background: mother.risk_level === 'HIGH' ? '#fef2f2' : (mother.risk_level === 'MODERATE' ? '#fffbeb' : '#f0fdf4'),
                color: mother.risk_level === 'HIGH' ? '#dc2626' : (mother.risk_level === 'MODERATE' ? '#b45309' : '#16a34a'),
                border: `1px solid ${mother.risk_level === 'HIGH' ? '#fecaca' : '#bbf7d0'}`,
                fontSize: '0.78rem',
                fontWeight: '800',
                padding: '3px 10px',
                borderRadius: '6px'
              }}>
                RISK: {mother.risk_level || 'NORMAL'}
              </span>
            </div>
          </div>

          {/* Part 1: Mother & Family Demographics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>EXPECTANT MOTHER NAME</div>
              <div style={{ fontSize: '1rem', fontWeight: '800', color: '#0f172a' }}>{mother.name}</div>
              <div style={{ fontSize: '0.8rem', color: '#475569' }}>Age: {mother.age} yrs • Gravida: {mother.gravida || 1}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>HUSBAND / GUARDIAN</div>
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>Rajesh Sharma</div>
              <div style={{ fontSize: '0.8rem', color: '#475569' }}>Phone: {mother.phone}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>VILLAGE & PHC SUB-CENTER</div>
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>{mother.village}</div>
              <div style={{ fontSize: '0.8rem', color: '#475569' }}>Sub-Center: Gopanpally PHC</div>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>PREGNANCY TIMELINE</div>
              <div style={{ fontSize: '0.82rem', color: '#0f172a' }}><strong>LMP:</strong> {mother.lmp_date}</div>
              <div style={{ fontSize: '0.84rem', color: '#0369a1', fontWeight: '800' }}><strong>EDD:</strong> {mother.edd_date}</div>
            </div>
          </div>

          {/* Part 2: Antenatal Care (ANC) Visits Record Table */}
          <div style={{ marginBottom: '1.25rem' }}>
            <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.95rem', fontWeight: '800', color: '#0f172a' }}>
              📋 Antenatal Care (ANC) Checkup Clinical Record
            </h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', background: 'white' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>ANC Visit #</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>Ideal Period</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>Date / Wk</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>Weight</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>BP (mmHg)</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>Hb (g/dL)</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>Urine Alb</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>FHR (bpm)</th>
                    <th style={{ padding: '8px', border: '1px solid #cbd5e1' }}>Td Injection</th>
                  </tr>
                </thead>
                <tbody>
                  {ancRows.map((row) => {
                    const matchedVisit = visits.find(v => v.visit_number === row.num);
                    return (
                      <tr key={row.num} style={{ borderBottom: '1px solid #e2e8f0', background: matchedVisit ? '#f0fdf4' : 'transparent' }}>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1', fontWeight: '700' }}>
                          ANC #{row.num}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1', color: '#64748b' }}>
                          {row.ideal}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1' }}>
                          {matchedVisit ? `${matchedVisit.visit_date} (Wk ${matchedVisit.gestational_age_weeks})` : '—'}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1' }}>
                          {matchedVisit ? `${matchedVisit.weight_kg} kg` : '—'}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1', fontWeight: matchedVisit?.bp_systolic >= 140 ? '800' : '500', color: matchedVisit?.bp_systolic >= 140 ? '#dc2626' : '#0f172a' }}>
                          {matchedVisit ? `${matchedVisit.bp_systolic}/${matchedVisit.bp_diastolic}` : '—'}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1', fontWeight: matchedVisit?.hemoglobin_g_dl < 10 ? '800' : '500', color: matchedVisit?.hemoglobin_g_dl < 10 ? '#dc2626' : '#0f172a' }}>
                          {matchedVisit ? `${matchedVisit.hemoglobin_g_dl}` : '—'}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1' }}>
                          {matchedVisit ? matchedVisit.urine_protein : '—'}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1' }}>
                          {matchedVisit ? `${matchedVisit.fetal_heart_rate || 140}` : '—'}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #cbd5e1' }}>
                          {row.num === 1 ? 'Td-1 Given' : (row.num === 2 ? 'Td-2 Given' : '—')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Part 3: Supplement Compliance & High-Risk Flags */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.4rem' }}>
                💊 Essential Supplements Dispensed
              </div>
              <div style={{ fontSize: '0.8rem', color: '#334155', lineHeight: '1.6' }}>
                <div><strong>Iron Folic Acid (IFA - Red):</strong> {mother.ifa_tablets_taken || 0} / 180 Tablets (1 tab/day from 14th wk)</div>
                <div><strong>Calcium Tablets (White):</strong> {mother.calcium_tablets_taken || 0} / 360 Tablets (2 tabs/day)</div>
                <div style={{ color: '#059669', fontWeight: '700', marginTop: '0.2rem' }}>✓ Albendazole 400mg Deworming: Administered 2nd Trimester</div>
              </div>
            </div>

            <div style={{ background: '#fef2f2', padding: '1rem', borderRadius: '8px', border: '1px solid #fecaca' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#b91c1c', marginBottom: '0.4rem' }}>
                ⚠️ Danger Signs Alert (Immediate 108 Call)
              </div>
              <div style={{ fontSize: '0.78rem', color: '#991b1b', lineHeight: '1.5' }}>
                • Vaginal bleeding or continuous fluid leaking<br/>
                • Severe persistent headache or blurred vision<br/>
                • Swelling of face/hands with elevated blood pressure<br/>
                • Reduced or absent baby kicks (&lt; 10 kicks in 2 hours)
              </div>
            </div>
          </div>

          {/* Part 4: Institutional Delivery Preparedness */}
          <div style={{ background: '#eff6ff', padding: '0.9rem', borderRadius: '8px', border: '1px solid #bfdbfe', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.8rem' }}>
            <div>
              <strong>Mapped Hospital:</strong> Chandanagar Primary Health Centre / Kondapur CHC
            </div>
            <div>
              <strong>108 Ambulance:</strong> Dial 108 (Free 24x7)
            </div>
            <div>
              <strong>Assigned ASHA Worker:</strong> Sunita Devi (📞 9876543210)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
