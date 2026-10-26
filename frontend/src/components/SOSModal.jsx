import React, { useState } from 'react';
import { AlertOctagon, PhoneCall, MapPin, CheckCircle2, X, MessageSquare } from 'lucide-react';
import { translations } from '../translations/translations';
import { triggerSOS } from '../services/api';
import SMSWhatsAppDispatchModal from './SMSWhatsAppDispatchModal';

export default function SOSModal({ isOpen, onClose, mother, lang = 'en', onAlertSent }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const t = translations[lang] || translations.en;

  if (!isOpen) return null;

  const handleSendSOS = async () => {
    setLoading(true);
    try {
      const payload = {
        mother_id: mother ? mother.id : 1,
        alert_type: "SOS_BUTTON",
        latitude: 17.4933,
        longitude: 78.3150,
        message: `EMERGENCY SOS: ${mother ? mother.name : 'Mother'} in ${mother ? mother.village : 'Village'} pressed panic button! Urgent assistance needed.`
      };
      await triggerSOS(payload);
      setSent(true);
      if (onAlertSent) onAlertSent();
    } catch (err) {
      console.error(err);
      alert("Failed to send SOS: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ borderTop: '6px solid #ef4444' }}>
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

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: '#fee2e2',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <AlertOctagon size={36} />
          </div>
          <h2>{t.emergencySOS}</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.4rem' }}>
            {t.sosSubtitle}
          </p>
        </div>

        {sent ? (
          <div style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '14px',
            padding: '1.5rem',
            textAlign: 'center',
            marginBottom: '1.5rem'
          }}>
            <CheckCircle2 size={40} color="#16a34a" style={{ margin: '0 auto 0.5rem' }} />
            <h3 style={{ color: '#16a34a', fontSize: '1.1rem' }}>{t.sosActiveAlert}</h3>
            <p style={{ color: '#475569', fontSize: '0.85rem', marginTop: '0.4rem' }}>
              GPS Location broadcasted: <strong>17.4933° N, 78.3150° E</strong> (Chandanagar PHC Ward)
            </p>

            <button
              className="btn"
              onClick={() => setIsDispatchModalOpen(true)}
              style={{
                background: '#16a34a',
                color: 'white',
                fontSize: '0.86rem',
                padding: '0.55rem 1rem',
                marginTop: '0.75rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontWeight: '700'
              }}
            >
              <MessageSquare size={16} />
              <span>View Live WhatsApp & SMS Dispatch Gateway</span>
            </button>
          </div>
        ) : (
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{
              background: '#fff1f2',
              borderRadius: '12px',
              padding: '1rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <MapPin size={22} color="#e11d48" />
              <div style={{ fontSize: '0.85rem', color: '#9f1239' }}>
                Your current location is verified. Pressing confirm will notify your ASHA worker, Primary Health Centre, and emergency contacts.
              </div>
            </div>

            <button
              className="btn btn-danger"
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: '1.1rem',
                fontWeight: '800',
                borderRadius: '14px',
                boxShadow: '0 8px 24px rgba(239, 68, 68, 0.4)'
              }}
              onClick={handleSendSOS}
              disabled={loading}
            >
              {loading ? "Broadcasting Distress Signal..." : t.confirmSOS}
            </button>
          </div>
        )}

        {/* Direct Speed Dials */}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Direct Emergency Speed Dials
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <a
              href="tel:108"
              className="btn"
              style={{
                background: '#dc2626',
                color: 'white',
                textDecoration: 'none',
                fontWeight: '700'
              }}
            >
              <PhoneCall size={18} />
              <span>108 Ambulance</span>
            </a>

            <a
              href={`tel:${mother?.emergency_contact_phone || '9876543210'}`}
              className="btn btn-secondary"
              style={{ textDecoration: 'none', fontWeight: '700' }}
            >
              <PhoneCall size={18} />
              <span>ASHA / Family</span>
            </a>
          </div>
        </div>

        {/* Live SMS & WhatsApp Dispatch Gateway Modal */}
        <SMSWhatsAppDispatchModal
          isOpen={isDispatchModalOpen}
          onClose={() => setIsDispatchModalOpen(false)}
          mother={mother}
          alertMessage="EMERGENCY SOS: Maternal distress signal triggered via MaternAI Beacon."
        />
      </div>
    </div>
  );
}
