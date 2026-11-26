import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import MotherPortal from './pages/MotherPortal';
import AshaDashboard from './pages/AshaDashboard';
import SOSModal from './components/SOSModal';
import { fetchEmergencyAlerts } from './services/api';

export default function App() {
  // Restore logged in session from localStorage if present
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('maternai_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });

  const [userRole, setUserRole] = useState(() => {
    try {
      return localStorage.getItem('maternai_role') || null;
    } catch (e) {
      return null;
    }
  });

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('maternai_lang') || 'en';
    } catch (e) {
      return 'en';
    }
  });

  const handleSetLang = (newLang) => {
    setLang(newLang);
    try {
      localStorage.setItem('maternai_lang', newLang);
    } catch (e) { }
  };

  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    checkAlerts();
    const interval = setInterval(checkAlerts, 10000);
    return () => clearInterval(interval);
  }, [userRole, currentUser]);

  const checkAlerts = async () => {
    try {
      const ashaId = userRole === 'asha' && currentUser ? currentUser.id : null;
      const alerts = await fetchEmergencyAlerts(ashaId);
      const active = alerts.filter((a) => a.status === 'ACTIVE');
      setAlertCount(active.length);
    } catch (e) {
      // Ignore polling errors when offline
    }
  };

  const handleLoginSuccess = (role, userData) => {
    setUserRole(role);
    setCurrentUser(userData);
    localStorage.setItem('maternai_role', role);
    localStorage.setItem('maternai_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentUser(null);
    localStorage.removeItem('maternai_role');
    localStorage.removeItem('maternai_user');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        currentUser={currentUser}
        userRole={userRole}
        onLogout={handleLogout}
        lang={lang}
        setLang={handleSetLang}
        onOpenSOS={() => setIsSOSOpen(true)}
        alertCount={alertCount}
      />

      <main style={{ flex: 1, paddingBottom: '3rem' }}>
        {!currentUser ? (
          <LoginPage onLoginSuccess={handleLoginSuccess} lang={lang} />
        ) : userRole === 'mother' ? (
          <MotherPortal currentUser={currentUser} lang={lang} onOpenSOS={() => setIsSOSOpen(true)} />
        ) : (
          <AshaDashboard currentUser={currentUser} lang={lang} onOpenSOS={() => setIsSOSOpen(true)} />
        )}
      </main>

      {/* Global SOS Emergency Modal */}
      <SOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        mother={userRole === 'mother' ? currentUser : null}
        lang={lang}
        onAlertSent={() => {
          checkAlerts();
        }}
      />

      {/* Clean Accessible Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '1.5rem',
        fontSize: '0.8rem',
        color: '#64748b',
        borderTop: '1px solid #e2e8f0',
        background: 'white'
      }}>
        <div>
          <strong>MaternAI</strong> — Bridging Frontline Maternal Care with AI & Empowering ASHA Workers
        </div>
        <div style={{ marginTop: '0.35rem', color: '#94a3b8' }}>
          Aligned with WHO ANC Guidelines, MoHFW PMSMA & Janani Suraksha Yojana (JSY)
        </div>
      </footer>
    </div>
  );
}
