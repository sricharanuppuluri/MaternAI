import React, { useState } from 'react';
import { 
  Share2, MessageSquare, Heart, X, Check, Copy, ExternalLink, Users, Smartphone, Globe
} from 'lucide-react';

export default function FamilyShareModal({ isOpen, onClose, mother, gestationalWeeks = 24 }) {
  if (!isOpen || !mother) return null;

  const [copied, setCopied] = useState(false);
  const [partnerPhone, setPartnerPhone] = useState(mother.emergency_contact_phone || '9811122201');

  const familyMessage = `🌸 MaternAI Weekly Pregnancy Update 🌸
Dear Family,
${mother.name} has reached Week ${gestationalWeeks} of pregnancy (60% milestone)!
👶 Baby is the size of a Corn on the Cob (~30 cm, 600 grams) and is hearing family voices!
💊 Today's Care Reminders:
• Please ensure she takes her afternoon Calcium & evening Iron (IFA) tablet.
• Keep her hydrated with clean water and fresh coconut water.
• Encourage her to lie on her left side while resting.
Assigned ASHA Worker: ${mother.asha_worker?.name || 'Sunita Devi'} (📞 ${mother.asha_worker?.phone || '9876543210'})
Together for healthy motherhood with MaternAI ❤️`;

  const cleanPhone = (p) => {
    if (!p) return '';
    const digits = p.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 12 && digits.startsWith('91')) return digits;
    return digits;
  };

  const openLink = (url) => {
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

  const handleSendToPartner = () => {
    const phone = cleanPhone(partnerPhone);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(familyMessage)}`;
    openLink(url);
  };

  const handleUniversalShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(familyMessage)}`;
    openLink(url);
  };

  const handleOpenWebWhatsApp = () => {
    const url = `https://web.whatsapp.com/send?text=${encodeURIComponent(familyMessage)}`;
    openLink(url);
  };

  const handleNativeSMS = () => {
    const url = `sms:${partnerPhone}?body=${encodeURIComponent(familyMessage)}`;
    window.location.href = url;
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(familyMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1250 }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '600px', width: '92vw', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem', borderRadius: '20px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(219, 39, 119, 0.3)'
            }}>
              <Users size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>
                Share Pregnancy Progress with Husband & Family
              </h3>
              <p style={{ margin: '0.2rem 0 0', color: '#64748b', fontSize: '0.82rem' }}>
                Instant WhatsApp and SMS delivery to keep your partner updated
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

        {/* Message preview */}
        <div style={{
          background: '#f8fafc',
          borderRadius: '14px',
          border: '1.5px solid #e2e8f0',
          padding: '1.15rem',
          marginBottom: '1.25rem',
          fontSize: '0.84rem',
          color: '#334155',
          lineHeight: '1.6',
          whiteSpace: 'pre-wrap'
        }}>
          {familyMessage}
        </div>

        {/* Partner Phone Input */}
        <div style={{ background: '#fdf2f8', padding: '0.9rem 1rem', borderRadius: '12px', border: '1px solid #fbcfe8', marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#9d174d', marginBottom: '0.4rem' }}>
            Husband / Guardian Mobile Number:
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={partnerPhone}
              onChange={(e) => setPartnerPhone(e.target.value)}
              placeholder="e.g. 9811122201"
              style={{
                flex: '1 1 180px',
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #f472b6',
                fontSize: '0.86rem',
                outline: 'none'
              }}
            />
            <button
              type="button"
              className="btn"
              onClick={handleSendToPartner}
              style={{ background: '#16a34a', color: 'white', fontSize: '0.82rem', padding: '0.5rem 0.95rem', fontWeight: '700', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
            >
              <MessageSquare size={14} />
              <span>WhatsApp Husband</span>
            </button>
          </div>
        </div>

        {/* Action Buttons Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.65rem', marginBottom: '1rem' }}>
          <button 
            type="button"
            className="btn" 
            onClick={handleUniversalShare}
            style={{
              background: '#25d366',
              color: 'white',
              fontSize: '0.82rem',
              fontWeight: '700',
              padding: '0.65rem',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem'
            }}
          >
            <Share2 size={16} />
            <span>Share to Any Contact</span>
          </button>

          <button 
            type="button"
            className="btn" 
            onClick={handleOpenWebWhatsApp}
            style={{
              background: '#0f172a',
              color: 'white',
              fontSize: '0.82rem',
              fontWeight: '700',
              padding: '0.65rem',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem'
            }}
          >
            <Globe size={16} />
            <span>WhatsApp Web</span>
          </button>

          <button 
            type="button"
            className="btn btn-secondary" 
            onClick={handleNativeSMS}
            style={{ fontSize: '0.82rem', padding: '0.65rem', borderRadius: '10px' }}
          >
            <Smartphone size={16} color="#0284c7" />
            <span>Standard SMS</span>
          </button>

          <button 
            type="button"
            className="btn btn-secondary" 
            onClick={handleCopy}
            style={{ fontSize: '0.82rem', padding: '0.65rem', borderRadius: '10px' }}
          >
            {copied ? <Check size={16} color="#16a34a" /> : <Copy size={16} />}
            <span>{copied ? "Copied!" : "Copy Text"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
