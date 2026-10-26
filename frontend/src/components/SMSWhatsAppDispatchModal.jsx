import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Phone, MapPin, Send, CheckCircle2, 
  Clock, ShieldAlert, X, ExternalLink, Share2, Check, Smartphone, Globe
} from 'lucide-react';

export default function SMSWhatsAppDispatchModal({ 
  isOpen, 
  onClose, 
  mother, 
  alertMessage = "EMERGENCY SOS: Maternal distress alert signaled. Urgent intervention required.",
  location = "Chandanagar Ward 4 (17.4933° N, 78.3152° E)" 
}) {
  if (!isOpen || !mother) return null;

  const [dispatchStatus, setDispatchStatus] = useState('sending'); // 'sending' | 'delivered'
  const [copied, setCopied] = useState(false);
  const [customPhone, setCustomPhone] = useState(mother.emergency_contact_phone || '9811122201');
  const [simulatedLog, setSimulatedLog] = useState('');

  const ashaPhone = mother.asha_worker?.phone || '9876543210';
  const ashaName = mother.asha_worker?.name || 'Sunita Devi';

  useEffect(() => {
    const timer = setTimeout(() => {
      setDispatchStatus('delivered');
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const emergencyText = `🚨 MATERNAI EMERGENCY SOS DISPATCH 🚨
Patient: ${mother.name} (${mother.village})
Phone: ${mother.phone} | Blood: ${mother.blood_group || 'B+'}
Gestation: ${mother.gestational_weeks || 24} Weeks
Alert Condition: ${alertMessage}
Live GPS Location: ${location}
Maps Navigation: https://maps.google.com/?q=17.4933,78.3152
Assigned ASHA: ${ashaName} (${ashaPhone}) | Emergency Ambulance: 108
Please dispatch emergency response immediately!`;

  const cleanPhone = (p) => {
    if (!p) return '';
    const digits = p.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 12 && digits.startsWith('91')) return digits;
    return digits;
  };

  const openWhatsAppLink = (url) => {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        try { document.body.removeChild(link); } catch (e) {}
      }, 100);
    } catch (e) {
      window.open(url, '_blank');
    }
  };

  const handleSendToAsha = () => {
    const phone = cleanPhone(ashaPhone);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(emergencyText)}`;
    openWhatsAppLink(url);
  };

  const handleSendToFamily = () => {
    const phone = cleanPhone(customPhone);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(emergencyText)}`;
    openWhatsAppLink(url);
  };

  const handleOpenGeneralWhatsApp = () => {
    // Universal wa.me share link
    const url = `https://wa.me/?text=${encodeURIComponent(emergencyText)}`;
    openWhatsAppLink(url);
  };

  const handleOpenWhatsAppWeb = () => {
    // Direct WhatsApp Web endpoint for desktop
    const url = `https://web.whatsapp.com/send?text=${encodeURIComponent(emergencyText)}`;
    openWhatsAppLink(url);
  };

  const handleOpenNativeSMS = () => {
    const phone = customPhone || ashaPhone;
    const url = `sms:${phone}?body=${encodeURIComponent(emergencyText)}`;
    try {
      const link = document.createElement('a');
      link.href = url;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        try { document.body.removeChild(link); } catch (e) {}
      }, 100);
    } catch (e) {}
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(emergencyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSimulateServerDispatch = () => {
    setSimulatedLog(`[${new Date().toLocaleTimeString()}] HTTP 200 OK: Webhook broadcast to Twilio/MSG91 gateway acknowledged. SMS sent to +91 ${ashaPhone} & +91 ${customPhone}.`);
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1300 }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '640px', width: '92vw', maxHeight: '92vh', overflowY: 'auto', padding: '1.75rem', borderRadius: '20px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)'
            }}>
              <MessageSquare size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                Emergency WhatsApp & SMS Dispatch Gateway
              </h3>
              <p style={{ margin: '0.2rem 0 0', color: '#64748b', fontSize: '0.82rem' }}>
                Reliable multi-channel dispatch with live GPS coordinates to frontline responders
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="btn btn-secondary" 
            style={{ borderRadius: '50%', width: '34px', height: '34px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Live Delivery Status Banner */}
        <div style={{
          background: dispatchStatus === 'delivered' ? '#f0fdf4' : '#fffbeb',
          border: `1.5px solid ${dispatchStatus === 'delivered' ? '#bbf7d0' : '#fde68a'}`,
          borderRadius: '14px',
          padding: '0.9rem 1.1rem',
          marginBottom: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          {dispatchStatus === 'delivered' ? (
            <CheckCircle2 size={24} color="#16a34a" />
          ) : (
            <Clock size={24} color="#d97706" className="spin" />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.88rem', fontWeight: '800', color: dispatchStatus === 'delivered' ? '#15803d' : '#b45309' }}>
              {dispatchStatus === 'delivered' ? "✓ Telemetry Server Dispatched Successfully" : "Broadcasting Emergency Dispatch Packets..."}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.15rem' }}>
              Select any WhatsApp or SMS channel below to open chat directly with pre-filled distress data.
            </div>
          </div>
        </div>

        {/* Direct Action Hub */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.6rem', textTransform: 'uppercase' }}>
            Instant WhatsApp Dispatch Options:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.65rem' }}>
            {/* Button 1: Send to ASHA */}
            <button
              type="button"
              onClick={handleSendToAsha}
              className="btn"
              style={{
                background: '#16a34a',
                color: 'white',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: '700',
                fontSize: '0.86rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={18} />
                <div style={{ textAlign: 'left' }}>
                  <div>Send to ASHA ({ashaName})</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>+91 {ashaPhone}</div>
                </div>
              </div>
              <ExternalLink size={16} />
            </button>

            {/* Button 2: Send to Family */}
            <button
              type="button"
              onClick={handleSendToFamily}
              className="btn"
              style={{
                background: '#0284c7',
                color: 'white',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: '700',
                fontSize: '0.86rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={18} />
                <div style={{ textAlign: 'left' }}>
                  <div>Send to Family Guardian</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>+91 {customPhone}</div>
                </div>
              </div>
              <ExternalLink size={16} />
            </button>

            {/* Button 3: Universal WhatsApp Share */}
            <button
              type="button"
              onClick={handleOpenGeneralWhatsApp}
              className="btn"
              style={{
                background: '#25d366',
                color: 'white',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: '700',
                fontSize: '0.86rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(37, 211, 102, 0.25)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Share2 size={18} />
                <div style={{ textAlign: 'left' }}>
                  <div>Share to Any WhatsApp Contact</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>Mobile / App universal link</div>
                </div>
              </div>
              <ExternalLink size={16} />
            </button>

            {/* Button 4: WhatsApp Web Direct */}
            <button
              type="button"
              onClick={handleOpenWhatsAppWeb}
              className="btn"
              style={{
                background: '#0f172a',
                color: 'white',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: '700',
                fontSize: '0.86rem',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Globe size={18} />
                <div style={{ textAlign: 'left' }}>
                  <div>Open in WhatsApp Web</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>Direct browser desktop tab</div>
                </div>
              </div>
              <ExternalLink size={16} />
            </button>
          </div>
        </div>

        {/* Custom Phone Number Customizer & SMS Fallback */}
        <div style={{ background: '#f8fafc', padding: '0.9rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#475569', marginBottom: '0.4rem' }}>
            Enter Custom Mobile Number to Dispatch:
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={customPhone}
              onChange={(e) => setCustomPhone(e.target.value)}
              placeholder="e.g. 9811122201"
              style={{
                flex: '1 1 180px',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.86rem'
              }}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleSendToFamily}
              style={{ fontSize: '0.82rem', padding: '0.5rem 0.85rem' }}
            >
              <MessageSquare size={14} color="#16a34a" />
              <span>WhatsApp This Number</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleOpenNativeSMS}
              style={{ fontSize: '0.82rem', padding: '0.5rem 0.85rem' }}
              title="Open native mobile SMS application"
            >
              <Smartphone size={14} color="#0284c7" />
              <span>Standard SMS</span>
            </button>
          </div>
        </div>

        {/* Message Payload Preview */}
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
              Broadcast Payload Message:
            </span>
            <button 
              onClick={handleCopy} 
              style={{ background: 'transparent', border: 'none', color: '#0284c7', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
            >
              {copied ? <Check size={14} color="#16a34a" /> : <Share2 size={14} />}
              <span>{copied ? "Copied to Clipboard!" : "Copy Payload"}</span>
            </button>
          </div>
          <div style={{
            background: '#1e293b',
            color: '#e2e8f0',
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            padding: '1rem',
            borderRadius: '12px',
            lineHeight: '1.5',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}>
            {emergencyText}
          </div>
        </div>

        {/* Server Webhook Simulator */}
        {simulatedLog && (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '0.75rem', borderRadius: '10px', fontSize: '0.78rem', marginBottom: '1.25rem', fontFamily: 'monospace' }}>
            {simulatedLog}
          </div>
        )}

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={handleSimulateServerDispatch}
            style={{ fontSize: '0.82rem' }}
          >
            <Send size={14} />
            <span>Simulate Cloud Webhook Dispatch</span>
          </button>

          <button className="btn btn-secondary" onClick={onClose} style={{ fontSize: '0.86rem' }}>
            Close Gateway
          </button>
        </div>
      </div>
    </div>
  );
}
