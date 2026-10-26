import React from 'react';
import { HeartHandshake, Baby, Stethoscope, AlertCircle, Globe, LogOut, User } from 'lucide-react';
import { translations } from '../translations/translations';

export default function Navbar({ 
  currentUser, 
  userRole, 
  onLogout, 
  lang, 
  setLang, 
  onOpenSOS, 
  alertCount = 0 
}) {
  const t = translations[lang] || translations.en;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <div className="brand-badge" onClick={() => { if (!currentUser) onLogout(); }}>
          <div className="brand-logo-icon">
            <HeartHandshake size={24} />
          </div>
          <div>
            <div className="brand-title">{t.brand}</div>
            <div className="brand-subtitle">{t.tagline}</div>
          </div>
        </div>

        {/* Center: Logged In User Pill or Role Indicator */}
        {currentUser && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            background: userRole === 'mother' ? '#fff1f2' : '#f0fdf4',
            border: `1px solid ${userRole === 'mother' ? '#fecdd3' : '#bbf7d0'}`,
            padding: '0.4rem 1rem',
            borderRadius: '9999px'
          }}>
            {userRole === 'mother' ? (
              <Baby size={18} color="#e11d48" />
            ) : (
              <Stethoscope size={18} color="#059669" />
            )}
            <div style={{ fontSize: '0.85rem' }}>
              <span className="hide-on-mobile" style={{ color: '#64748b', marginRight: '4px' }}>{t.loggedInAs}</span>
              <strong style={{ color: userRole === 'mother' ? '#9f1239' : '#064e3b' }}>
                {currentUser.name.split(' ')[0]}
              </strong>
              <span style={{
                marginLeft: '6px',
                fontSize: '0.72rem',
                fontWeight: '700',
                padding: '2px 8px',
                borderRadius: '9999px',
                background: userRole === 'mother' ? '#ffe4e6' : '#dcfce7',
                color: userRole === 'mother' ? '#be123c' : '#15803d',
                textTransform: 'uppercase'
              }}>
                {userRole === 'mother' ? 'Mother' : 'ASHA'}
              </span>
            </div>

            {userRole === 'asha' && alertCount > 0 && (
              <span style={{
                background: '#ef4444',
                color: 'white',
                fontSize: '0.7rem',
                fontWeight: '800',
                padding: '2px 8px',
                borderRadius: '9999px',
                marginLeft: '6px'
              }}>
                {alertCount} SOS
              </span>
            )}
          </div>
        )}

        {/* Right Actions: Lang Switcher, SOS & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Globe size={16} color="#64748b" />
            <select
              className="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
          </div>

          {/* Emergency SOS button - ONLY available for logged in mothers */}
          {userRole === 'mother' && (
            <button className="sos-header-btn" onClick={onOpenSOS}>
              <AlertCircle size={18} />
              <span>{t.emergencySOS}</span>
            </button>
          )}

          {currentUser && (
            <button
              onClick={onLogout}
              className="btn btn-secondary"
              style={{
                fontSize: '0.8rem',
                padding: '0.45rem 0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#64748b',
                cursor: 'pointer'
              }}
              title={t.logout}
            >
              <LogOut size={15} />
              <span>{t.logout}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
