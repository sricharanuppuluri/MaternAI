import React, { useState } from 'react';
import { Baby, Stethoscope, Phone, Sparkles, UserPlus, HeartHandshake, ArrowLeft } from 'lucide-react';
import { translations } from '../translations/translations';
import { loginMother, loginAsha } from '../services/api';
import RegisterMotherModal from '../components/RegisterMotherModal';
import RegisterAshaModal from '../components/RegisterAshaModal';

export default function LoginPage({ onLoginSuccess, lang = 'en' }) {
  const t = translations[lang] || translations.en;

  // Selected role: null (Role Selection), 'mother' (Mother Login), or 'asha' (ASHA Login)
  const [selectedRole, setSelectedRole] = useState(null);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegisterMotherOpen, setIsRegisterMotherOpen] = useState(false);
  const [isRegisterAshaOpen, setIsRegisterAshaOpen] = useState(false);

  const handleLogin = async (phoneToUse = null) => {
    const targetPhone = phoneToUse || phone;
    if (!targetPhone.trim()) {
      setError(lang === 'hi' ? "कृपया मोबाइल नंबर दर्ज करें।" : "Please enter your mobile phone number.");
      return;
    }
    setLoading(true);
    setError('');

    try {
      if (selectedRole === 'mother') {
        const data = await loginMother(targetPhone);
        onLoginSuccess('mother', data);
      } else {
        const data = await loginAsha(targetPhone);
        onLoginSuccess('asha', data);
      }
    } catch (err) {
      setError(err.message || (lang === 'hi' ? "लॉगिन विफल। कृपया सही नंबर दर्ज करें।" : "Login failed. Please check your number or register."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '820px', margin: '2.5rem auto', padding: '0 1rem' }}>
      {/* Brand Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #e11d48, #f43f5e)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 0.75rem',
          boxShadow: '0 8px 20px -4px rgba(225, 29, 72, 0.35)'
        }}>
          <HeartHandshake size={32} />
        </div>
        <h1 style={{ fontSize: '2.1rem', color: '#0f172a', marginBottom: '0.25rem' }}>
          {t.brand}
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
          {lang === 'hi' ? "माताओं और आशा कार्यकर्ताओं का डिजिटल स्वास्थ्य मंच" : "Connecting Pregnant Women & ASHA Frontline Workers with AI Care"}
        </p>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#dc2626',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          fontSize: '0.88rem',
          maxWidth: '560px',
          margin: '0 auto 1.5rem',
          textAlign: 'center'
        }}>
          {error}
        </div>
      )}

      {/* STEP 1: INITIAL ROLE SELECTION SCREEN */}
      {!selectedRole && (
        <div>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.3rem', color: '#334155' }}>
              {lang === 'hi' ? "कृपया अपनी भूमिका चुनें:" : "Please select your role to proceed:"}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {/* Card 1: Mother Role Button */}
            <div
              className="glass-panel"
              style={{
                padding: '2.25rem 2rem',
                borderTop: '6px solid #f43f5e',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#ffe4e6',
                color: '#e11d48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}>
                <Baby size={34} />
              </div>
              <h2 style={{ fontSize: '1.35rem', color: '#881337', marginBottom: '0.5rem' }}>
                {lang === 'hi' ? "गर्भवती माता" : "Pregnant Mother"}
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '1.75rem', lineHeight: 1.5 }}>
                {lang === 'hi' ? "शिशु का विकास, किक ट्रैकर, पोषण सलाह और आपातकालीन SOS" : "Weekly baby milestones, kick counter, nutrition guide & emergency SOS"}
              </p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSelectedRole('mother');
                  setError('');
                  setPhone('');
                }}
                style={{ width: '100%', padding: '0.85rem', fontSize: '0.95rem' }}
              >
                <span>{lang === 'hi' ? "माता लॉगिन →" : "Login as Mother →"}</span>
              </button>
            </div>

            {/* Card 2: ASHA Worker Role Button */}
            <div
              className="glass-panel"
              style={{
                padding: '2.25rem 2rem',
                borderTop: '6px solid #059669',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#dcfce7',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}>
                <Stethoscope size={34} />
              </div>
              <h2 style={{ fontSize: '1.35rem', color: '#064e3b', marginBottom: '0.5rem' }}>
                {lang === 'hi' ? "आशा कार्यकर्ता" : "ASHA Worker"}
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '1.75rem', lineHeight: 1.5 }}>
                {lang === 'hi' ? "मातृत्व रजिस्टर, उच्च जोखिम ANC जांच और आपातकालीन अलर्ट" : "Field maternal registry, high-risk triage & ANC visit checkups"}
              </p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSelectedRole('asha');
                  setError('');
                  setPhone('');
                }}
                style={{ width: '100%', padding: '0.85rem', fontSize: '0.95rem', background: 'linear-gradient(135deg, #059669, #10b981)' }}
              >
                <span>{lang === 'hi' ? "आशा लॉगिन →" : "Login as ASHA Worker →"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: MOTHER LOGIN VIEW (Asks Login Details, Demo Login, Register as Mother) */}
      {selectedRole === 'mother' && (
        <div className="glass-panel" style={{ padding: '2.25rem', maxWidth: '520px', margin: '0 auto', borderTop: '6px solid #f43f5e' }}>
          <button
            onClick={() => {
              setSelectedRole(null);
              setError('');
              setPhone('');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'none',
              border: 'none',
              color: '#64748b',
              fontWeight: '600',
              cursor: 'pointer',
              marginBottom: '1.5rem',
              fontSize: '0.85rem'
            }}
          >
            <ArrowLeft size={16} />
            <span>{lang === 'hi' ? "← भूमिका चयन पर वापस जाएं" : "← Back to Selection"}</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#ffe4e6', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Baby size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', color: '#881337' }}>
                {lang === 'hi' ? "गर्भवती माता लॉगिन" : "Mother Sign In"}
              </h2>
              <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                {lang === 'hi' ? "लॉगिन विवरण, डेमो लॉगिन या नया पंजीकरण" : "Enter details, quick demo, or new registration"}
              </div>
            </div>
          </div>

          {/* 1. Enter Login Details Form */}
          <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} style={{ marginBottom: '1.25rem' }}>
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                {lang === 'hi' ? "मोबाइल नंबर दर्ज करें:" : "Enter Registered Mobile Number:"}
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '0.45rem 0.75rem' }}>
                <Phone size={16} color="#64748b" />
                <input
                  type="tel"
                  placeholder="e.g. 9811122201"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.95rem', width: '100%' }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem' }}
            >
              {loading ? (lang === 'hi' ? "सत्यापित हो रहा है..." : "Signing In...") : (lang === 'hi' ? "माता पोर्टल में प्रवेश करें" : "Sign In to Mother Portal")}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0', color: '#94a3b8', fontSize: '0.8rem' }}>
            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
            <span style={{ padding: '0 0.75rem', textTransform: 'uppercase', fontWeight: '700' }}>{lang === 'hi' ? "या" : "OR"}</span>
            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
          </div>

          {/* 2. Demo Login Button */}
          <button
            onClick={() => handleLogin('9811122201')}
            disabled={loading}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
              border: '2px solid #fecdd3',
              borderRadius: '12px',
              padding: '0.85rem',
              color: '#be123c',
              fontWeight: '700',
              fontSize: '0.92rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '1rem',
              boxShadow: '0 2px 8px rgba(244, 63, 94, 0.1)'
            }}
          >
            <Sparkles size={18} color="#e11d48" />
            <span>{lang === 'hi' ? "⚡ डेमो माता लॉगिन (अनन्या शर्मा - 24 सप्ताह)" : "⚡ Quick Demo Login as Mother"}</span>
          </button>

          {/* 3. Register as New Mother Button */}
          <div style={{ textAlign: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
            <button
              onClick={() => setIsRegisterMotherOpen(true)}
              style={{ background: 'none', border: 'none', color: '#e11d48', fontWeight: '700', cursor: 'pointer', fontSize: '0.88rem' }}
            >
              <UserPlus size={15} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              {lang === 'hi' ? "+ नई गर्भवती माता के रूप में पंजीकरण करें" : "+ Register as New Expectant Mother"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: ASHA WORKER LOGIN VIEW (Asks Login Details, Demo Login, Register as ASHA) */}
      {selectedRole === 'asha' && (
        <div className="glass-panel" style={{ padding: '2.25rem', maxWidth: '520px', margin: '0 auto', borderTop: '6px solid #059669' }}>
          <button
            onClick={() => {
              setSelectedRole(null);
              setError('');
              setPhone('');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'none',
              border: 'none',
              color: '#64748b',
              fontWeight: '600',
              cursor: 'pointer',
              marginBottom: '1.5rem',
              fontSize: '0.85rem'
            }}
          >
            <ArrowLeft size={16} />
            <span>{lang === 'hi' ? "← भूमिका चयन पर वापस जाएं" : "← Back to Selection"}</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#dcfce7', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Stethoscope size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', color: '#064e3b' }}>
                {lang === 'hi' ? "आशा कार्यकर्ता लॉगिन" : "ASHA Worker Sign In"}
              </h2>
              <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                {lang === 'hi' ? "लॉगिन विवरण, डेमो लॉगिन या नया पंजीकरण" : "Enter details, quick demo, or new registration"}
              </div>
            </div>
          </div>

          {/* 1. Enter Login Details Form */}
          <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} style={{ marginBottom: '1.25rem' }}>
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                {lang === 'hi' ? "आशा मोबाइल नंबर दर्ज करें:" : "Enter Registered ASHA Mobile Number:"}
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '0.45rem 0.75rem' }}>
                <Phone size={16} color="#64748b" />
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.95rem', width: '100%' }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem', background: 'linear-gradient(135deg, #059669, #10b981)' }}
            >
              {loading ? (lang === 'hi' ? "सत्यापित हो रहा है..." : "Signing In...") : (lang === 'hi' ? "आशा डैशबोर्ड में प्रवेश करें" : "Sign In to ASHA Dashboard")}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0', color: '#94a3b8', fontSize: '0.8rem' }}>
            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
            <span style={{ padding: '0 0.75rem', textTransform: 'uppercase', fontWeight: '700' }}>{lang === 'hi' ? "या" : "OR"}</span>
            <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></div>
          </div>

          {/* 2. Demo Login Button */}
          <button
            onClick={() => handleLogin('9876543210')}
            disabled={loading}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
              border: '2px solid #bbf7d0',
              borderRadius: '12px',
              padding: '0.85rem',
              color: '#166534',
              fontWeight: '700',
              fontSize: '0.92rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '1rem',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.1)'
            }}
          >
            <Sparkles size={18} color="#059669" />
            <span>{lang === 'hi' ? "⚡ डेमो आशा लॉगिन (सुनीता देवी - PHC)" : "⚡ Quick Demo Login as ASHA Worker"}</span>
          </button>

          {/* 3. Register as New ASHA Button */}
          <div style={{ textAlign: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
            <button
              onClick={() => setIsRegisterAshaOpen(true)}
              style={{ background: 'none', border: 'none', color: '#059669', fontWeight: '700', cursor: 'pointer', fontSize: '0.88rem' }}
            >
              <UserPlus size={15} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              {lang === 'hi' ? "+ नई आशा कार्यकर्ता के रूप में पंजीकरण करें" : "+ Register as New ASHA Worker"}
            </button>
          </div>
        </div>
      )}

      {/* Register Modal for Mother */}
      <RegisterMotherModal
        isOpen={isRegisterMotherOpen}
        onClose={() => setIsRegisterMotherOpen(false)}
        lang={lang}
        onRegistered={(newMother) => {
          onLoginSuccess('mother', newMother);
        }}
      />

      {/* Register Modal for ASHA Worker */}
      <RegisterAshaModal
        isOpen={isRegisterAshaOpen}
        onClose={() => setIsRegisterAshaOpen(false)}
        lang={lang}
        onRegistered={(newAsha) => {
          onLoginSuccess('asha', newAsha);
        }}
      />
    </div>
  );
}
