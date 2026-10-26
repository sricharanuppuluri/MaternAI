import React, { useState } from 'react';
import { X, UserPlus, Stethoscope } from 'lucide-react';
import { translations } from '../translations/translations';
import { registerAsha } from '../services/api';

export default function RegisterAshaModal({ isOpen, onClose, lang = 'en', onRegistered }) {
  const t = translations[lang] || translations.en;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('Chandanagar');
  const [subCenter, setSubCenter] = useState('Chandanagar PHC Sub-Center');
  const [district, setDistrict] = useState('Rangareddy');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name,
        phone,
        village,
        sub_center: subCenter,
        district
      };
      const result = await registerAsha(payload);
      if (onRegistered) onRegistered(result);
      onClose();
    } catch (err) {
      alert("Failed to register ASHA worker: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '520px', borderTop: '5px solid #059669' }}>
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
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: '#dcfce7',
            color: '#059669',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Stethoscope size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', color: '#064e3b' }}>
              {lang === 'hi' ? "नई आशा कार्यकर्ता पंजीकरण" : "Register as ASHA Worker"}
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
              {lang === 'hi' ? "स्वास्थ्य उप-केंद्र अधिकृत लॉगिन हेतु खाता बनाएं" : "Create official account for maternal health tracking"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '0.85rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
              {lang === 'hi' ? "पूरा नाम *" : "Full Name *"}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Meera Devi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ marginBottom: '0.85rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
              {lang === 'hi' ? "मोबाइल नंबर *" : "Mobile Phone Number *"}
            </label>
            <input
              type="tel"
              required
              placeholder="98XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                {lang === 'hi' ? "गांव / वार्ड *" : "Village / Ward *"}
              </label>
              <input
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                {lang === 'hi' ? "जिला" : "District"}
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
              {lang === 'hi' ? "प्राथमिक स्वास्थ्य उप-केंद्र (PHC / Sub-Center)" : "Sub-Center / PHC Name"}
            </label>
            <input
              type="text"
              value={subCenter}
              onChange={(e) => setSubCenter(e.target.value)}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.8rem', background: 'linear-gradient(135deg, #059669, #10b981)' }}
          >
            {loading ? (lang === 'hi' ? "पंजीकरण हो रहा है..." : "Registering...") : (lang === 'hi' ? "आशा पंजीकरण पूरा करें" : "Complete Registration")}
          </button>
        </form>
      </div>
    </div>
  );
}
