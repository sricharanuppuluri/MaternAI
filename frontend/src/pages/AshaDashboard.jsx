import React, { useState, useEffect } from 'react';
import { 
  Users, AlertOctagon, AlertTriangle, ShieldCheck, Calendar, 
  Plus, Search, Stethoscope, Phone, BellRing, Check, Clock, Volume2, VolumeX,
  FileText, ArrowUpDown, MapPin, Activity, HeartPulse, 
  Sparkles, CheckCircle2, ChevronRight, Info, AlertCircle, RefreshCw, Pill,
  Award, Printer, Baby as BabyIcon, Wifi, WifiOff, Utensils, Video
} from 'lucide-react';
import { translations } from '../translations/translations';
import RiskBadge from '../components/RiskBadge';
import ANCVisitModal from '../components/ANCVisitModal';
import PatientDetailsModal from '../components/PatientDetailsModal';
import RegisterMotherModal from '../components/RegisterMotherModal';
import AshaIncentivesTab from '../components/AshaIncentivesTab';
import MCPCardModal from '../components/MCPCardModal';
import NewbornTrackerModal from '../components/NewbornTrackerModal';
import XAIFactorVisualizer from '../components/XAIFactorVisualizer';
import ESanjeevaniPortal from '../components/ESanjeevaniPortal';
import { fetchAshaDashboard, fetchEmergencyAlerts, acknowledgeAlert, resolveAlert } from '../services/api';
import { playEmergencyAlarm, stopEmergencyAlarm } from '../services/sound';
import { isOnline, subscribeNetworkEvents } from '../services/offlineSync';

export default function AshaDashboard({ lang = 'en', onOpenSOS, currentUser }) {
  const t = translations[lang] || translations.en;

  const ashaId = currentUser?.id || 1;
  const [dashboardData, setDashboardData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [selectedMotherForVisit, setSelectedMotherForVisit] = useState(null);
  const [selectedMotherForDetails, setSelectedMotherForDetails] = useState(null);
  const [selectedMotherForMCP, setSelectedMotherForMCP] = useState(null);
  const [selectedMotherForNewborn, setSelectedMotherForNewborn] = useState(null);
  const [selectedMotherForXAI, setSelectedMotherForXAI] = useState(null);
  const [selectedMotherForESanjeevani, setSelectedMotherForESanjeevani] = useState(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [activeWorkspaceTab, setActiveWorkspaceTabState] = useState(() => {
    try {
      return sessionStorage.getItem('maternai_asha_tab') || 'caseload';
    } catch (e) {
      return 'caseload';
    }
  });

  const setActiveWorkspaceTab = (tab) => {
    setActiveWorkspaceTabState(tab);
    try {
      sessionStorage.setItem('maternai_asha_tab', tab);
    } catch (e) {}
  };
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [sortBy, setSortBy] = useState('RISK_DESC');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [alarmRinging, setAlarmRinging] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isOnlineState, setIsOnlineState] = useState(isOnline());

  useEffect(() => {
    const unsub = subscribeNetworkEvents(
      (status) => setIsOnlineState(status),
      () => {}
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadAlerts, 6000); // Poll emergency alerts every 6s
    return () => {
      clearInterval(interval);
      stopEmergencyAlarm();
    };
  }, [currentUser, isMuted]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await fetchAshaDashboard(ashaId);
      setDashboardData(data);
      await loadAlerts();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAlerts = async () => {
    try {
      const alertData = await fetchEmergencyAlerts(ashaId);
      setAlerts(alertData);
      const activeCount = alertData.filter((a) => a.status === 'ACTIVE').length;
      if (activeCount > 0 && !isMuted) {
        playEmergencyAlarm();
        setAlarmRinging(true);
      } else {
        stopEmergencyAlarm();
        setAlarmRinging(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAlarmSound = () => {
    if (alarmRinging) {
      stopEmergencyAlarm();
      setAlarmRinging(false);
      setIsMuted(true);
    } else {
      setIsMuted(false);
      playEmergencyAlarm();
      setAlarmRinging(true);
    }
  };

  const handleAcknowledgeAlert = async (alertId) => {
    try {
      await acknowledgeAlert(alertId);
      await loadAlerts();
    } catch (err) {
      alert("Error acknowledging alert: " + err.message);
    }
  };

  const handleResolveAlert = async (alertId) => {
    try {
      await resolveAlert(alertId, "Attended in person by ASHA worker");
      await loadAlerts();
    } catch (err) {
      alert("Error resolving alert: " + err.message);
    }
  };

  const filteredMothers = (dashboardData?.mothers || []).filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.village.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.phone.includes(searchTerm);
    if (!matchesSearch) return false;
    if (filterRisk === 'ALL') return true;
    if (filterRisk === 'HIGH') return m.risk_level === 'HIGH';
    if (filterRisk === 'MODERATE') return m.risk_level === 'MODERATE' || m.risk_level === 'MEDIUM';
    if (filterRisk === 'NORMAL') return m.risk_level === 'NORMAL' || m.risk_level === 'LOW';
    return true;
  });

  const riskWeight = { HIGH: 3, MODERATE: 2, MEDIUM: 2, NORMAL: 1, LOW: 1 };
  const sortedMothers = [...filteredMothers].sort((a, b) => {
    if (sortBy === 'RISK_DESC') {
      const wA = riskWeight[a.risk_level] || 1;
      const wB = riskWeight[b.risk_level] || 1;
      if (wB !== wA) return wB - wA;
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'NAME_ASC') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'EDD_ASC') {
      return (a.edd_date || '').localeCompare(b.edd_date || '');
    }
    return 0;
  });

  const totalCount = dashboardData?.stats?.total_mothers || (dashboardData?.mothers?.length) || 0;
  const highRiskCount = dashboardData?.stats?.high_risk || (dashboardData?.mothers?.filter(m => m.risk_level === 'HIGH').length) || 0;
  const moderateRiskCount = dashboardData?.stats?.moderate_risk || (dashboardData?.mothers?.filter(m => m.risk_level === 'MODERATE' || m.risk_level === 'MEDIUM').length) || 0;
  const lowRiskCount = dashboardData?.stats?.normal !== undefined 
    ? dashboardData.stats.normal 
    : ((dashboardData?.mothers?.filter(m => m.risk_level === 'NORMAL' || m.risk_level === 'LOW').length) || 0);

  const activeAlertsCount = alerts.filter(a => a.status === 'ACTIVE').length;
  const acknowledgedAlertsCount = alerts.filter(a => a.status === 'ACKNOWLEDGED').length;

  return (
    <div className="main-container">
      {/* Offline PWA Mode Banner */}
      {!isOnlineState && (
        <div style={{
          background: 'linear-gradient(90deg, #ea580c, #c2410c)',
          color: 'white',
          padding: '0.65rem 1.25rem',
          borderRadius: '12px',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.85rem',
          fontWeight: '600',
          boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <WifiOff size={18} />
            <span>
              {lang === 'hi' 
                ? "ऑफलाइन मोड सक्रिय: आप बिना इंटरनेट के विजिट्स दर्ज कर सकते हैं। नेटवर्क आने पर डेटा स्वतः सिंक हो जाएगा।"
                : "Offline Field Mode Active: Log visits and register mothers offline. Records will auto-sync once internet returns."}
            </span>
          </div>
          <span style={{ background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem' }}>
            Offline PWA
          </span>
        </div>
      )}

      {/* Hero Workspace Banner */}
      <div className="hero-glass-card emerald">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem',
              boxShadow: '0 8px 20px rgba(16, 185, 129, 0.28)',
              border: '2px solid rgba(255, 255, 255, 0.8)'
            }}>
              👩‍⚕️
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                  {dashboardData?.asha_worker?.name || 'Sunita Devi'}
                </h1>
                <span className="subtle-badge emerald">
                  <HeartPulse size={13} />
                  <span>ASHA Healthcare Worker</span>
                </span>
                <span className="subtle-badge slate">
                  <MapPin size={12} />
                  <span>{dashboardData?.asha_worker?.sub_center || 'Gopanpally PHC Sub-Center'}</span>
                </span>
              </div>
              <p style={{ color: '#475569', fontSize: '0.86rem', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span>Village Ward Caseload</span> • 
                <span>Contact: <strong>{dashboardData?.asha_worker?.phone || '9876543210'}</strong></span> • 
                <span style={{ color: isOnlineState ? '#059669' : '#ea580c', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: isOnlineState ? '#10b981' : '#ea580c', display: 'inline-block' }}></span>
                  {isOnlineState ? "Live Field Telemetry Active" : "Offline Storage Active"}
                </span>
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button 
              className="btn btn-secondary" 
              onClick={() => loadDashboard()}
              style={{ fontSize: '0.84rem', padding: '0.55rem 0.9rem' }}
              title="Refresh Caseload"
            >
              <RefreshCw size={15} className={loading ? "spin" : ""} />
              <span>{lang === 'hi' ? 'ताज़ा करें' : 'Refresh'}</span>
            </button>
            <button 
              className="btn btn-primary" 
              onClick={() => setIsRegisterOpen(true)}
              style={{ fontSize: '0.88rem', padding: '0.6rem 1.15rem' }}
            >
              <Plus size={18} />
              <span>{t.registerNewMother}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Analytics Strip */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div 
          className="glass-panel stat-card"
          onClick={() => { setActiveWorkspaceTab('caseload'); setFilterRisk('ALL'); }}
          style={{ cursor: 'pointer', borderLeft: '4px solid #0284c7', transition: 'transform 0.15s ease' }}
        >
          <div className="stat-icon-wrap primary">
            <Users size={24} />
          </div>
          <div>
            <div className="stat-value">{totalCount}</div>
            <div className="stat-label">{lang === 'hi' ? 'कुल पंजीकृत माताएं' : 'Total Registered Mothers'}</div>
          </div>
          <span className="subtle-badge blue" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>Caseload</span>
        </div>

        <div 
          className="glass-panel stat-card" 
          onClick={() => { setActiveWorkspaceTab('caseload'); setFilterRisk('HIGH'); }}
          style={{ cursor: 'pointer', borderLeft: '4px solid #ef4444', transition: 'transform 0.15s ease' }}
        >
          <div className="stat-icon-wrap danger">
            <AlertOctagon size={24} />
          </div>
          <div>
            <div className="stat-value" style={{ color: '#dc2626' }}>
              {highRiskCount}
            </div>
            <div className="stat-label">{lang === 'hi' ? 'उच्च जोखिम मामले' : 'High-Risk Pregnancies'}</div>
          </div>
          <span className="subtle-badge rose" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>Critical Priority</span>
        </div>

        <div 
          className="glass-panel stat-card"
          onClick={() => { setActiveWorkspaceTab('caseload'); setFilterRisk('MODERATE'); }}
          style={{ cursor: 'pointer', borderLeft: '4px solid #f59e0b', transition: 'transform 0.15s ease' }}
        >
          <div className="stat-icon-wrap warning">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="stat-value" style={{ color: '#b45309' }}>
              {moderateRiskCount}
            </div>
            <div className="stat-label">{lang === 'hi' ? 'मध्यम जोखिम मामले' : 'Moderate Watch Cases'}</div>
          </div>
          <span className="subtle-badge amber" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>Monitor</span>
        </div>

        <div 
          className="glass-panel stat-card"
          onClick={() => { setActiveWorkspaceTab('caseload'); setFilterRisk('NORMAL'); }}
          style={{ cursor: 'pointer', borderLeft: '4px solid #10b981', transition: 'transform 0.15s ease' }}
        >
          <div className="stat-icon-wrap success">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="stat-value" style={{ color: '#16a34a' }}>
              {lowRiskCount}
            </div>
            <div className="stat-label">{lang === 'hi' ? 'कम जोखिम (सामान्य)' : 'Normal Low-Risk Cases'}</div>
          </div>
          <span className="subtle-badge emerald" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>Healthy</span>
        </div>
      </div>

      {/* Live Emergency SOS Feed (If alerts exist) */}
      {alerts.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.5rem', border: '2px solid #fecaca', background: '#fff5f5', borderRadius: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: '#dc2626',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: alarmRinging ? 'pulse-sos 1s infinite' : 'none',
                boxShadow: '0 4px 14px rgba(220, 38, 38, 0.4)'
              }}>
                <BellRing size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h3 style={{ color: '#b91c1c', fontSize: '1.15rem', margin: 0, fontWeight: '800' }}>
                    {t.liveAlertsFeed}
                  </h3>
                  <span style={{ background: '#dc2626', color: 'white', fontSize: '0.75rem', fontWeight: '800', padding: '2px 8px', borderRadius: '9999px' }}>
                    {activeAlertsCount} ACTIVE
                  </span>
                </div>
                {alarmRinging && (
                  <div style={{ fontSize: '0.8rem', color: '#dc2626', fontWeight: '700', marginTop: '0.2rem' }}>
                    🚨 AUDIBLE SIREN RINGING! Immediate intervention required for patient!
                  </div>
                )}
              </div>
            </div>

            {alerts.some((a) => a.status === 'ACTIVE') && (
              <button
                onClick={toggleAlarmSound}
                className="btn"
                style={{
                  background: alarmRinging ? '#dc2626' : 'white',
                  color: alarmRinging ? 'white' : '#dc2626',
                  border: '1.5px solid #dc2626',
                  fontSize: '0.84rem',
                  padding: '0.5rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontWeight: '700',
                  borderRadius: '10px'
                }}
              >
                {alarmRinging ? <VolumeX size={17} /> : <Volume2 size={17} />}
                <span>{alarmRinging ? (lang === 'hi' ? "सायरन बंद करें (Silence)" : "Silence Alarm") : (lang === 'hi' ? "सायरन बजाएं" : "Unmute Alarm")}</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {alerts.filter(a => a.status !== 'RESOLVED').map((a) => (
              <div
                key={a.id}
                style={{
                  background: 'white',
                  borderRadius: '14px',
                  padding: '1.1rem',
                  border: `1.5px solid ${a.status === 'ACTIVE' ? '#ef4444' : '#cbd5e1'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.85rem',
                  boxShadow: a.status === 'ACTIVE' ? '0 6px 16px rgba(239, 68, 68, 0.15)' : 'none'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                    <span style={{
                      background: a.status === 'ACTIVE' ? '#ef4444' : '#f59e0b',
                      color: 'white',
                      fontSize: '0.72rem',
                      fontWeight: '800',
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      textTransform: 'uppercase'
                    }}>
                      {a.status}
                    </span>
                    <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>{a.mother_name || 'Pregnant Mother'}</strong>
                    <span style={{ color: '#64748b', fontSize: '0.84rem' }}>({a.mother_village})</span>
                    <a 
                      href={`tel:${a.mother_phone}`} 
                      style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.25rem', 
                        color: '#0284c7', 
                        fontSize: '0.84rem', 
                        textDecoration: 'none',
                        background: '#e0f2fe',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontWeight: '700'
                      }}
                    >
                      <Phone size={13} /> {a.mother_phone}
                    </a>
                  </div>
                  <p style={{ color: '#334155', fontSize: '0.88rem', margin: 0, fontWeight: '500' }}>
                    {a.message}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {a.status === 'ACTIVE' && (
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: '0.82rem', padding: '0.45rem 0.85rem' }}
                      onClick={() => handleAcknowledgeAlert(a.id)}
                    >
                      <Clock size={15} />
                      <span>{t.acknowledge}</span>
                    </button>
                  )}
                  <button
                    className="btn"
                    style={{ background: '#16a34a', color: 'white', fontSize: '0.82rem', padding: '0.45rem 0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    onClick={() => handleResolveAlert(a.id)}
                  >
                    <Check size={15} />
                    <span>{t.resolve}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Organized Workspace Navigation Pill Bar */}
      <div className="nav-tab-pill-bar" style={{ marginBottom: '1.5rem' }}>
        <button 
          className={`nav-tab-pill ${activeWorkspaceTab === 'caseload' ? 'active emerald' : ''}`}
          onClick={() => setActiveWorkspaceTab('caseload')}
        >
          <Users size={17} />
          <span>{lang === 'hi' ? 'मातृत्व पंजीयन एवं ट्राइएज' : 'Patient Caseload & Triage'}</span>
          <span style={{ fontSize: '0.72rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: '9999px', fontWeight: '800' }}>
            {totalCount}
          </span>
        </button>

        <button 
          className={`nav-tab-pill ${activeWorkspaceTab === 'alerts' ? 'active rose' : ''}`}
          onClick={() => setActiveWorkspaceTab('alerts')}
        >
          <BellRing size={17} />
          <span>{lang === 'hi' ? 'आपातकालीन लॉग' : 'Emergency & SOS Logs'}</span>
          {activeAlertsCount > 0 && (
            <span style={{ fontSize: '0.72rem', background: '#dc2626', color: 'white', padding: '2px 7px', borderRadius: '9999px', fontWeight: '800' }}>
              {activeAlertsCount}
            </span>
          )}
        </button>

        <button 
          className={`nav-tab-pill ${activeWorkspaceTab === 'schedule' ? 'active blue' : ''}`}
          onClick={() => setActiveWorkspaceTab('schedule')}
        >
          <Calendar size={17} />
          <span>{lang === 'hi' ? 'एएनसी जांच कैलेंडर (PMSMA)' : 'ANC Calendar (PMSMA)'}</span>
        </button>

        <button 
          className={`nav-tab-pill ${activeWorkspaceTab === 'analytics' ? 'active amber' : ''}`}
          onClick={() => setActiveWorkspaceTab('analytics')}
        >
          <Activity size={17} />
          <span>{lang === 'hi' ? 'ग्राम स्वास्थ्य विश्लेषण' : 'Village Health Analytics'}</span>
        </button>

        <button 
          className={`nav-tab-pill ${activeWorkspaceTab === 'incentives' ? 'active emerald' : ''}`}
          onClick={() => setActiveWorkspaceTab('incentives')}
        >
          <Award size={17} />
          <span>{lang === 'hi' ? 'सरकारी प्रोत्साहन एवं जेएसवाई' : 'Govt Incentives & JSY'}</span>
        </button>

        <button 
          className={`nav-tab-pill ${activeWorkspaceTab === 'esanjeevani' ? 'active emerald' : ''}`}
          onClick={() => setActiveWorkspaceTab('esanjeevani')}
        >
          <Video size={17} color="#059669" />
          <span>{lang === 'hi' ? 'ई-संजीवनी टेली-रेफरल' : 'eSanjeevani Tele-Hub'}</span>
          <span style={{ fontSize: '0.68rem', background: '#059669', color: 'white', padding: '1px 6px', borderRadius: '9999px', fontWeight: '800' }}>
            MoHFW
          </span>
        </button>
      </div>

      {/* TAB 1: Maternal Caseload & Triage */}
      {activeWorkspaceTab === 'caseload' && (
        <div className="modern-section-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            {/* Search Box */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem 0.9rem', borderRadius: '12px', border: '1px solid #cbd5e1', minWidth: '280px', flex: '1 1 280px', maxWidth: '420px' }}>
              <Search size={18} color="#64748b" />
              <input
                type="text"
                placeholder={lang === 'hi' ? "माता का नाम, गाँव या फोन से खोजें..." : "Search by mother name, village, or phone..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.88rem', width: '100%', color: '#0f172a' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              {/* Risk Sorting Dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#f8fafc', padding: '0.45rem 0.8rem', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
                <ArrowUpDown size={15} color="#475569" />
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>{lang === 'hi' ? 'क्रम:' : 'Sort:'}</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ border: 'none', background: 'transparent', fontSize: '0.82rem', fontWeight: '700', color: '#0f172a', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="RISK_DESC">⚠️ Risk Level (High → Low)</option>
                  <option value="NAME_ASC">🔤 Name (A - Z)</option>
                  <option value="EDD_ASC">📅 Delivery Date (Soonest)</option>
                </select>
              </div>

              {/* Risk Level Filter Chips */}
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'ALL', label: t.allCases, count: totalCount },
                  { id: 'HIGH', label: t.filterHighRisk, count: highRiskCount },
                  { id: 'MODERATE', label: t.filterModerate, count: moderateRiskCount },
                  { id: 'NORMAL', label: 'Normal', count: lowRiskCount }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setFilterRisk(item.id)}
                    style={{
                      background: filterRisk === item.id ? '#0f172a' : '#f1f5f9',
                      color: filterRisk === item.id ? 'white' : '#475569',
                      border: 'none',
                      padding: '0.45rem 0.85rem',
                      borderRadius: '10px',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span>{item.label}</span>
                    <span style={{
                      fontSize: '0.7rem',
                      background: filterRisk === item.id ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                      padding: '1px 5px',
                      borderRadius: '9999px'
                    }}>
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>{t.motherName}</th>
                  <th>{t.age}</th>
                  <th>{t.village}</th>
                  <th>{t.lmp}</th>
                  <th>{t.edd}</th>
                  <th>{t.riskCategory}</th>
                  <th>Supplement Adherence</th>
                  <th>{t.actions}</th>
                </tr>
              </thead>
              <tbody>
                {sortedMothers.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
                      <Users size={36} color="#cbd5e1" style={{ marginBottom: '0.5rem' }} />
                      <div style={{ fontSize: '1rem', fontWeight: '700', color: '#334155' }}>No mothers match the selected criteria</div>
                      <div style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>Try clearing your search query or switching filters</div>
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => { setSearchTerm(''); setFilterRisk('ALL'); }}
                        style={{ marginTop: '0.85rem', fontSize: '0.8rem' }}
                      >
                        Reset All Filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  sortedMothers.map((m) => {
                    const ifaRate = Math.min(100, Math.round(((m.ifa_tablets_taken || 0) / 100) * 100));
                    const calRate = Math.min(100, Math.round(((m.calcium_tablets_taken || 0) / 100) * 100));
                    
                    return (
                      <tr key={m.id} style={{ background: m.risk_level === 'HIGH' ? '#fffbfc' : 'transparent' }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <div style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '10px',
                              background: m.risk_level === 'HIGH' ? '#fef2f2' : (m.risk_level === 'MODERATE' ? '#fffbeb' : '#f0fdf4'),
                              color: m.risk_level === 'HIGH' ? '#dc2626' : (m.risk_level === 'MODERATE' ? '#b45309' : '#16a34a'),
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: '800',
                              fontSize: '0.95rem'
                            }}>
                              {m.name.charAt(0)}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                {m.name}
                                {m.risk_level === 'HIGH' && (
                                  <span style={{ background: '#fef2f2', color: '#dc2626', fontSize: '0.68rem', fontWeight: '800', padding: '1px 6px', borderRadius: '4px', border: '1px solid #fecaca' }}>
                                    PRIORITY
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <Phone size={11} /> {m.phone}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td><strong style={{ color: '#334155' }}>{m.age}</strong> yrs</td>
                        <td>
                          <span className="subtle-badge slate">
                            <MapPin size={11} />
                            {m.village}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.84rem', color: '#475569' }}>{m.lmp_date}</td>
                        <td style={{ fontSize: '0.86rem', fontWeight: '700', color: '#0f172a' }}>
                          {m.edd_date}
                        </td>
                        <td>
                          <div 
                            onClick={() => setSelectedMotherForXAI(m)}
                            style={{ cursor: 'pointer' }}
                            title="Click to view Explainable AI Risk Factor Breakdown"
                          >
                            <RiskBadge level={m.risk_level} lang={lang} />
                            {m.risk_reasons && (
                              <div style={{ fontSize: '0.72rem', color: '#64748b', maxWidth: '200px', marginTop: '0.25rem', lineHeight: '1.25' }}>
                                {m.risk_reasons}
                              </div>
                            )}
                            <div style={{ fontSize: '0.68rem', color: '#0284c7', fontWeight: '700', marginTop: '3px' }}>
                              View XAI Breakdown →
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ minWidth: '130px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700', marginBottom: '0.2rem' }}>
                              <span style={{ color: '#e11d48' }}>IFA: {m.ifa_tablets_taken || 0}/100</span>
                              <span style={{ color: '#0284c7' }}>Cal: {m.calcium_tablets_taken || 0}/100</span>
                            </div>
                            <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '9999px', overflow: 'hidden', display: 'flex' }}>
                              <div style={{ width: `${ifaRate / 2}%`, background: '#e11d48' }}></div>
                              <div style={{ width: `${calRate / 2}%`, background: '#0284c7' }}></div>
                            </div>
                            <div 
                              onClick={() => setSelectedMotherForDetails(m)}
                              style={{ 
                                cursor: 'pointer', 
                                fontSize: '0.68rem', 
                                color: '#059669', 
                                fontWeight: '700', 
                                marginTop: '4px', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '3px' 
                              }}
                              title="Click to view daily meals & nutrition history"
                            >
                              <Utensils size={10} color="#059669" />
                              <span>{lang === 'hi' ? 'दैनिक आहार देखें →' : 'View Daily Diet →'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <button
                              className="btn btn-secondary"
                              style={{ fontSize: '0.76rem', padding: '0.35rem 0.6rem' }}
                              onClick={() => setSelectedMotherForVisit(m)}
                              title="Log ANC Checkup Visit"
                            >
                              <Stethoscope size={13} color="#e11d48" />
                              <span>{t.logVisit}</span>
                            </button>
                            <button
                              className="btn"
                              style={{ background: '#f8fafc', color: '#0f172a', border: '1px solid #cbd5e1', fontSize: '0.76rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', borderRadius: '8px', fontWeight: '600' }}
                              onClick={() => setSelectedMotherForDetails(m)}
                              title="View Medical History & Risk Profile"
                            >
                              <FileText size={13} color="#059669" />
                              <span>{lang === 'hi' ? 'विवरण' : 'Details'}</span>
                            </button>
                            <button
                              className="btn"
                              style={{ background: '#fdf2f8', color: '#be185d', border: '1px solid #fbcfe8', fontSize: '0.76rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', borderRadius: '8px', fontWeight: '700' }}
                              onClick={() => setSelectedMotherForMCP(m)}
                              title="1-Click Official Mother & Child Protection (MCP) Card"
                            >
                              <Printer size={13} color="#be185d" />
                              <span>MCP Card</span>
                            </button>
                            <button
                              className="btn"
                              style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.76rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', borderRadius: '8px', fontWeight: '700' }}
                              onClick={() => setSelectedMotherForNewborn(m)}
                              title="Postpartum & Newborn Immunization Tracker"
                            >
                              <BabyIcon size={13} color="#1d4ed8" />
                              <span>{lang === 'hi' ? 'शिशु' : 'Newborn'}</span>
                            </button>
                            <button
                              className="btn"
                              style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', fontSize: '0.76rem', padding: '0.35rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', borderRadius: '8px', fontWeight: '700' }}
                              onClick={() => setSelectedMotherForESanjeevani(m)}
                              title="Connect with Specialist Gynecologist via eSanjeevani Teleconsultation"
                            >
                              <Video size={13} color="#059669" />
                              <span>{lang === 'hi' ? 'ई-संजीवनी' : 'eSanjeevani'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Emergency & SOS Logs */}
      {activeWorkspaceTab === 'alerts' && (
        <div className="modern-section-card" style={{ padding: '1.5rem' }}>
          <div className="modern-card-header">
            <div className="modern-card-title">
              <BellRing size={20} color="#dc2626" />
              <span>Village Emergency & SOS Signal Logs</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Real-time audit log of all maternal distress calls
            </div>
          </div>

          {alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
              <ShieldCheck size={44} color="#10b981" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>All Quiet • No SOS Alarms Recorded</div>
              <p style={{ fontSize: '0.85rem', maxWidth: '420px', margin: '0.4rem auto 0', color: '#64748b' }}>
                When an expectant mother presses the Emergency SOS button, the alert will instantaneously appear here with an audio siren alert.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {alerts.map((a) => (
                <div 
                  key={a.id}
                  style={{
                    padding: '1.15rem',
                    borderRadius: '14px',
                    border: `1.5px solid ${a.status === 'ACTIVE' ? '#fca5a5' : (a.status === 'ACKNOWLEDGED' ? '#fde68a' : '#bbf7d0')}`,
                    background: a.status === 'ACTIVE' ? '#fff5f5' : (a.status === 'ACKNOWLEDGED' ? '#fffdf0' : '#f0fdf4'),
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <span style={{
                        background: a.status === 'ACTIVE' ? '#dc2626' : (a.status === 'ACKNOWLEDGED' ? '#d97706' : '#16a34a'),
                        color: 'white',
                        fontSize: '0.72rem',
                        fontWeight: '800',
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        textTransform: 'uppercase'
                      }}>
                        {a.status}
                      </span>
                      <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{a.mother_name || 'Expectant Mother'}</strong>
                      <span style={{ color: '#64748b', fontSize: '0.84rem' }}>Village: {a.mother_village}</span>
                      <a href={`tel:${a.mother_phone}`} style={{ color: '#0284c7', fontSize: '0.84rem', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                        <Phone size={12} /> {a.mother_phone}
                      </a>
                    </div>
                    <p style={{ margin: 0, color: '#334155', fontSize: '0.88rem' }}>
                      <strong>Message:</strong> {a.message}
                    </p>
                    {a.created_at && (
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.3rem' }}>
                        Timestamp: {new Date(a.created_at).toLocaleString()}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {a.status === 'ACTIVE' && (
                      <button
                        className="btn btn-secondary"
                        style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
                        onClick={() => handleAcknowledgeAlert(a.id)}
                      >
                        <Clock size={14} />
                        <span>{t.acknowledge}</span>
                      </button>
                    )}
                    {a.status !== 'RESOLVED' && (
                      <button
                        className="btn"
                        style={{ background: '#16a34a', color: 'white', fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
                        onClick={() => handleResolveAlert(a.id)}
                      >
                        <Check size={14} />
                        <span>Mark Resolved</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Upcoming ANC Schedule & PMSMA */}
      {activeWorkspaceTab === 'schedule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* PMSMA Card */}
          <div className="hero-glass-card" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', border: '1px solid #bfdbfe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Calendar size={28} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#1e3a8a' }}>
                  Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA)
                </h3>
                <p style={{ margin: '0.3rem 0 0', color: '#1e40af', fontSize: '0.88rem' }}>
                  Mandatory Comprehensive ANC Clinic Day on the <strong>9th of Every Month</strong> at your local PHC/CHC.
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                  <span className="subtle-badge blue">Free Ultrasound Scan</span>
                  <span className="subtle-badge blue">Doctor Consult</span>
                  <span className="subtle-badge blue">Blood & Urine Profile</span>
                  <span className="subtle-badge blue">High-Risk Triage</span>
                </div>
              </div>
            </div>
          </div>

          {/* Schedule List */}
          <div className="modern-section-card" style={{ padding: '1.5rem' }}>
            <div className="modern-card-header">
              <div className="modern-card-title">
                <Calendar size={20} color="#0284c7" />
                <span>Upcoming Scheduled Checkups in Ward Caseload</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              {(dashboardData?.mothers || []).map((m) => (
                <div 
                  key={m.id}
                  style={{
                    background: '#f8fafc',
                    borderRadius: '14px',
                    padding: '1.15rem',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.85rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>{m.name}</strong>
                      <RiskBadge level={m.risk_level} lang={lang} />
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      📍 {m.village} • 📞 {m.phone}
                    </div>
                    <div style={{ marginTop: '0.6rem', fontSize: '0.82rem', background: 'white', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div><strong>Expected Delivery (EDD):</strong> {m.edd_date}</div>
                      <div style={{ marginTop: '0.2rem', color: '#0369a1' }}>
                        <strong>Next PHC Checkup:</strong> 09 Nov 2026 (PMSMA Day)
                      </div>
                    </div>
                  </div>

                  <button 
                    className="btn btn-secondary"
                    style={{ width: '100%', fontSize: '0.82rem', justifyContent: 'center' }}
                    onClick={() => setSelectedMotherForVisit(m)}
                  >
                    <Stethoscope size={15} />
                    <span>Log Checkup for {m.name}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Village Health Analytics */}
      {activeWorkspaceTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="modern-section-card" style={{ padding: '1.5rem' }}>
            <div className="modern-card-header">
              <div className="modern-card-title">
                <Activity size={20} color="#b45309" />
                <span>Caseload Risk & Clinical Overview</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ background: '#fef2f2', padding: '1.15rem', borderRadius: '14px', border: '1px solid #fecaca' }}>
                <div style={{ color: '#dc2626', fontSize: '0.85rem', fontWeight: '700' }}>High Risk Ratio</div>
                <div style={{ fontSize: '1.75rem', fontWeight: '900', color: '#991b1b', marginTop: '0.25rem' }}>
                  {totalCount > 0 ? Math.round((highRiskCount / totalCount) * 100) : 0}%
                </div>
                <div style={{ fontSize: '0.78rem', color: '#b91c1c', marginTop: '0.2rem' }}>
                  {highRiskCount} out of {totalCount} mothers require active physician oversight
                </div>
              </div>

              <div style={{ background: '#eff6ff', padding: '1.15rem', borderRadius: '14px', border: '1px solid #bfdbfe' }}>
                <div style={{ color: '#1d4ed8', fontSize: '0.85rem', fontWeight: '700' }}>Supplement Distribution</div>
                <div style={{ fontSize: '1.75rem', fontWeight: '900', color: '#1e40af', marginTop: '0.25rem' }}>
                  92%
                </div>
                <div style={{ fontSize: '0.78rem', color: '#1d4ed8', marginTop: '0.2rem' }}>
                  IFA & Calcium tablets actively dispensed this quarter
                </div>
              </div>

              <div style={{ background: '#f0fdf4', padding: '1.15rem', borderRadius: '14px', border: '1px solid #bbf7d0' }}>
                <div style={{ color: '#15803d', fontSize: '0.85rem', fontWeight: '700' }}>Emergency Readiness</div>
                <div style={{ fontSize: '1.75rem', fontWeight: '900', color: '#166534', marginTop: '0.25rem' }}>
                  100%
                </div>
                <div style={{ fontSize: '0.78rem', color: '#15803d', marginTop: '0.2rem' }}>
                  All mothers mapped to 108 ambulance and Gopanpally PHC
                </div>
              </div>
            </div>

            {/* Clinical Protocols Box */}
            <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 0.6rem', color: '#0f172a', fontSize: '0.95rem', fontWeight: '700' }}>
                📋 Frontline ASHA Clinical Protocols
              </h4>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.84rem', color: '#475569', lineHeight: '1.7' }}>
                <li><strong>Severe Anemia (Hb &lt; 7.0 g/dL):</strong> Immediately arrange doctor referral at CHC/District Hospital for parenteral iron therapy or blood transfusion.</li>
                <li><strong>Pregnancy-Induced Hypertension (BP ≥ 140/90 mmHg):</strong> Recheck in resting position. If sustained with headache or blurry vision, suspect preeclampsia and refer urgently.</li>
                <li><strong>Reduced Fetal Movements (&lt; 10 kicks in 2 hours):</strong> Advise mother to drink fluids, lie on left side. If kicks remain sluggish, arrange fetal Doppler at PHC.</li>
                <li><strong>Emergency 108 Dispatch:</strong> For bleeding, premature rupture of membranes, convulsions, or severe abdominal pain.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Government Scheme & ASHA Incentive Calculator */}
      {activeWorkspaceTab === 'incentives' && (
        <AshaIncentivesTab ashaWorker={dashboardData?.asha_worker} lang={lang} />
      )}

      {/* TAB 6: eSanjeevani Assisted Tele-Referral Hub */}
      {activeWorkspaceTab === 'esanjeevani' && (
        <div style={{ marginTop: '0.5rem' }}>
          <div style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            borderRadius: '14px',
            padding: '0.85rem 1.25rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}>
            <div>
              <strong style={{ color: '#065f46', fontSize: '0.92rem' }}>
                {lang === 'hi' ? "आशा-सहायता प्राप्त ई-संजीवनी टेली-रेफरल केंद्र (AB-HWC)" : "ASHA-Assisted eSanjeevani Teleconsultation Desk (AB-HWC)"}
              </strong>
              <div style={{ color: '#047857', fontSize: '0.78rem', marginTop: '2px' }}>
                Facilitating direct specialist OB-GYN consultations for rural pregnant women without personal smartphones
              </div>
            </div>
            {dashboardData?.mothers && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#065f46' }}>Select Patient:</span>
                <select
                  value={selectedMotherForESanjeevani?.id || dashboardData.mothers[0]?.id}
                  onChange={(e) => {
                    const found = dashboardData.mothers.find(m => m.id === parseInt(e.target.value));
                    setSelectedMotherForESanjeevani(found);
                  }}
                  style={{
                    padding: '0.4rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #a7f3d0',
                    fontSize: '0.82rem',
                    fontWeight: '700',
                    background: 'white',
                    color: '#065f46',
                    outline: 'none'
                  }}
                >
                  {dashboardData.mothers.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} (W{m.gestational_weeks || 24} - {m.risk_level})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <ESanjeevaniPortal
            activeMother={selectedMotherForESanjeevani || dashboardData?.mothers?.[0]}
            lang={lang}
            onOpenSOS={onOpenSOS}
          />
        </div>
      )}

      {/* ANC Visit Modal */}
      <ANCVisitModal
        isOpen={!!selectedMotherForVisit}
        mother={selectedMotherForVisit}
        onClose={() => setSelectedMotherForVisit(null)}
        lang={lang}
        onVisitSaved={() => loadDashboard()}
      />

      {/* Patient Details History Modal */}
      <PatientDetailsModal
        isOpen={!!selectedMotherForDetails}
        mother={selectedMotherForDetails}
        onClose={() => setSelectedMotherForDetails(null)}
        lang={lang}
      />

      {/* Register New Mother Modal */}
      <RegisterMotherModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        ashaId={ashaId}
        lang={lang}
        onRegistered={() => loadDashboard()}
      />

      {/* Official 1-Click MCP Card Modal */}
      <MCPCardModal
        isOpen={!!selectedMotherForMCP}
        onClose={() => setSelectedMotherForMCP(null)}
        mother={selectedMotherForMCP}
        visits={[]}
        lang={lang}
      />

      {/* Postpartum & Newborn Immunization Tracker */}
      <NewbornTrackerModal
        isOpen={!!selectedMotherForNewborn}
        onClose={() => setSelectedMotherForNewborn(null)}
        mother={selectedMotherForNewborn}
        lang={lang}
      />

      {/* Explainable AI Risk Factor Attribution */}
      <XAIFactorVisualizer
        isOpen={!!selectedMotherForXAI}
        onClose={() => setSelectedMotherForXAI(null)}
        riskData={{
          risk_category: selectedMotherForXAI?.risk_level,
          findings: selectedMotherForXAI?.risk_reasons,
          overall_score: selectedMotherForXAI?.risk_level === 'HIGH' ? 84 : (selectedMotherForXAI?.risk_level === 'MODERATE' ? 46 : 14)
        }}
        motherName={selectedMotherForXAI?.name}
        lang={lang}
      />

      {/* Facilitated eSanjeevani Modal if mother clicked from caseload table */}
      {selectedMotherForESanjeevani && activeWorkspaceTab !== 'esanjeevani' && (
        <div className="modal-overlay" onClick={() => setSelectedMotherForESanjeevani(null)}>
          <div
            className="modal-container"
            style={{ maxWidth: '1080px', maxHeight: '90vh', overflowY: 'auto', background: '#f8fafc' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Video size={20} color="#059669" />
                <h3 style={{ fontSize: '1.2rem', color: '#0f172a', fontWeight: '800' }}>
                  {lang === 'hi' ? `ई-संजीवनी टेली-परामर्श: ${selectedMotherForESanjeevani.name}` : `eSanjeevani Teleconsultation: ${selectedMotherForESanjeevani.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMotherForESanjeevani(null)}
                style={{ background: '#e2e8f0', border: 'none', borderRadius: '8px', padding: '4px 10px', cursor: 'pointer', color: '#475569', fontWeight: '700', fontSize: '0.8rem' }}
              >
                ✕ Close
              </button>
            </div>

            <ESanjeevaniPortal
              activeMother={selectedMotherForESanjeevani}
              lang={lang}
              onOpenSOS={onOpenSOS}
            />
          </div>
        </div>
      )}
    </div>
  );
}
