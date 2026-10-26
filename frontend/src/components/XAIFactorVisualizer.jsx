import React from 'react';
import { 
  Activity, ShieldAlert, AlertTriangle, ShieldCheck, 
  HelpCircle, ChevronRight, Stethoscope, FileText, CheckCircle2,
  Info, Sparkles, X, HeartPulse, Scale
} from 'lucide-react';

export default function XAIFactorVisualizer({ 
  isOpen = true, 
  onClose, 
  riskData, 
  motherName = "Expectant Mother",
  lang = 'en' 
}) {
  if (!isOpen || !riskData) return null;

  const score = riskData.risk_score || 0;
  const category = (riskData.risk_category || 'NORMAL').toUpperCase();
  const factors = riskData.factor_breakdown || [
    { id: 'bp', name: 'Blood Pressure & Preeclampsia', value: '120/80 mmHg', percentage: 0, status: 'NORMAL', directive: 'Target 120/80 mmHg' },
    { id: 'anemia', name: 'Hemoglobin & Anemia', value: '12.0 g/dL', percentage: 0, status: 'NORMAL', directive: 'Adequate hemoglobin' },
    { id: 'sugar', name: 'Blood Glucose & GDM', value: '90 mg/dL', percentage: 0, status: 'NORMAL', directive: 'Normal glycemia' },
    { id: 'fhr', name: 'Fetal Heart Rate', value: '140 bpm', percentage: 0, status: 'NORMAL', directive: 'Reassuring 110-160 bpm' },
    { id: 'symptoms', name: 'Danger Symptoms', value: 'None reported', percentage: 0, status: 'NORMAL', directive: 'No red flags' },
    { id: 'maternal', name: 'Obstetric Modifiers', value: 'Standard profile', percentage: 0, status: 'NORMAL', directive: 'Routine follow-up' }
  ];

  const categoryColor = category === 'HIGH' ? '#dc2626' : (category === 'MODERATE' ? '#d97706' : '#16a34a');
  const categoryBg = category === 'HIGH' ? '#fef2f2' : (category === 'MODERATE' ? '#fffbeb' : '#f0fdf4');
  const categoryBorder = category === 'HIGH' ? '#fecaca' : (category === 'MODERATE' ? '#fde68a' : '#bbf7d0');

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1200 }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '680px', width: '92vw', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem', borderRadius: '20px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
            }}>
              <Sparkles size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                Explainable AI (XAI) Risk Breakdown
              </h3>
              <p style={{ margin: '0.2rem 0 0', color: '#64748b', fontSize: '0.84rem' }}>
                Clinical factor attribution for <strong>{motherName}</strong>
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

        {/* Top Summary Banner */}
        <div style={{
          background: categoryBg,
          border: `1.5px solid ${categoryBorder}`,
          borderRadius: '16px',
          padding: '1.2rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{
                background: categoryColor,
                color: 'white',
                fontWeight: '800',
                fontSize: '0.75rem',
                padding: '3px 10px',
                borderRadius: '9999px',
                textTransform: 'uppercase'
              }}>
                {category} RISK CLASSIFICATION
              </span>
              <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: '600' }}>
                MoHFW PMSMA Algorithm
              </span>
            </div>
            <div style={{ fontSize: '0.92rem', color: '#334155', fontWeight: '600', marginTop: '0.35rem' }}>
              {riskData.findings || "All parameters evaluated within physiological norms."}
            </div>
          </div>

          <div style={{ textAlign: 'center', background: 'white', padding: '0.6rem 1.1rem', borderRadius: '12px', border: `1px solid ${categoryBorder}` }}>
            <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Composite Score</div>
            <div style={{ fontSize: '1.65rem', fontWeight: '900', color: categoryColor }}>
              {score} <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>/ 10</span>
            </div>
          </div>
        </div>

        {/* Factor Breakdown Bars */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Scale size={17} color="#4f46e5" />
              <span>Factor Contribution Weights</span>
            </h4>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Percentage of total clinical risk
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {factors.map((f) => {
              const barColor = f.status === 'CRITICAL' ? '#dc2626' : (f.status === 'WARNING' ? '#d97706' : '#10b981');
              const barBg = f.status === 'CRITICAL' ? '#fef2f2' : (f.status === 'WARNING' ? '#fffbeb' : '#f0fdf4');
              const pct = f.percentage || 0;

              return (
                <div 
                  key={f.id}
                  style={{
                    background: '#f8fafc',
                    borderRadius: '12px',
                    padding: '0.85rem 1rem',
                    border: '1px solid #e2e8f0',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <div>
                      <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>{f.name}</strong>
                      <span style={{ fontSize: '0.82rem', color: '#475569', marginLeft: '0.5rem', fontWeight: '600' }}>
                        ({f.value})
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: '800',
                        color: barColor,
                        background: barBg,
                        padding: '2px 8px',
                        borderRadius: '6px'
                      }}>
                        {f.status} {pct > 0 && `• +${pct}%`}
                      </span>
                    </div>
                  </div>

                  {/* Progress Meter */}
                  <div style={{ height: '7px', background: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '0.4rem' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.max(4, pct)}%`,
                      background: barColor,
                      borderRadius: '9999px',
                      transition: 'width 0.5s ease'
                    }}></div>
                  </div>

                  <div style={{ fontSize: '0.76rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Info size={12} color="#94a3b8" />
                    <span>{f.directive}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Directives */}
        {riskData.actions && riskData.actions.length > 0 && (
          <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '1rem 1.15rem', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
            <h5 style={{ margin: '0 0 0.5rem', fontSize: '0.86rem', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Stethoscope size={15} color="#e11d48" />
              <span>Recommended Frontline Protocols</span>
            </h5>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.82rem', color: '#334155', lineHeight: '1.6' }}>
              {riskData.actions.map((act, i) => (
                <li key={i}>{act}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button className="btn btn-primary" onClick={onClose} style={{ fontSize: '0.88rem' }}>
            <CheckCircle2 size={16} />
            <span>Acknowledge & Close</span>
          </button>
        </div>
      </div>
    </div>
  );
}
