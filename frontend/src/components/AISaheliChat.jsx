import React, { useState } from 'react';
import { MessageSquare, Send, Sparkles, AlertOctagon, Lightbulb, User, Volume2, VolumeX } from 'lucide-react';
import { translations } from '../translations/translations';
import { askSaheli } from '../services/api';
import { speakText, stopSpeaking, isSpeechSupported } from '../services/speech';

const QUICK_CHIPS = {
  en: [
    "What should I eat to increase iron?",
    "How many kicks should I feel each day?",
    "What are government schemes for delivery?",
    "Are headaches and blurred vision dangerous?"
  ],
  hi: [
    "खून की कमी में क्या खाना चाहिए?",
    "रोजाना शिशु की कितनी किक्स सामान्य हैं?",
    "सरकारी जननी सुरक्षा योजना (JSY) क्या है?",
    "क्या सिरदर्द और धुंधला दिखना खतरे का लक्षण है?"
  ]
};

export default function AISaheliChat({ gestationalWeek = 24, lang = 'en' }) {
  const t = translations[lang] || translations.en;
  const chips = QUICK_CHIPS[lang] || QUICK_CHIPS.en;

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'saheli',
      text: lang === 'hi' 
        ? `नमस्ते! मैं आपकी 'मातृ-सहेली' हूँ। आप गर्भावस्था के ${gestationalWeek}वें सप्ताह में हैं। आहार, सामान्य लक्षणों या सरकारी लाभों के बारे में मुझसे कुछ भी पूछ सकती हैं!`
        : `Hello! I am your 'AI Saheli'. You are at week ${gestationalWeek} of your pregnancy. Feel free to ask me anything about your diet, symptoms, baby kicks, or government benefits!`,
      tips: lang === 'hi'
        ? ["रोजाना भरपूर पानी और छाछ पिएं", "आशा दीदी द्वारा दी गई आयरन की गोली समय पर लें"]
        : ["Drink 8-10 glasses of clean water daily", "Take your daily IFA tablet with lemon water"],
      warning: false
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);

  const toggleSpeak = (idx, text) => {
    if (speakingIndex === idx) {
      stopSpeaking();
      setSpeakingIndex(null);
    } else {
      speakText(text, lang, () => setSpeakingIndex(idx), () => setSpeakingIndex(null));
    }
  };

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const newMsgs = [...messages, { sender: 'user', text: query }];
    setMessages(newMsgs);
    setInput('');
    setLoading(true);

    try {
      const res = await askSaheli(query, lang, gestationalWeek);
      setMessages([
        ...newMsgs,
        {
          sender: 'saheli',
          text: res.reply,
          tips: res.tips || [],
          warning: res.warning_flag || false
        }
      ]);
    } catch (err) {
      setMessages([
        ...newMsgs,
        {
          sender: 'saheli',
          text: "I am having trouble connecting right now, but please consult your ASHA worker or local PHC doctor for any immediate concerns.",
          tips: ["Contact your local ASHA worker"],
          warning: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #f43f5e, #be123c)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Sparkles size={22} />
        </div>
        <div>
          <h3 style={{ fontSize: '1.15rem' }}>{t.aiSaheliTitle}</h3>
          <p style={{ color: '#64748b', fontSize: '0.82rem' }}>{t.aiSaheliDesc}</p>
        </div>
      </div>

      {/* Quick Suggestion Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
        {chips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip)}
            style={{
              background: '#fff1f2',
              color: '#be123c',
              border: '1px solid #fecdd3',
              borderRadius: '9999px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.78rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Chat Messages Container */}
      <div style={{
        background: '#f8fafc',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        padding: '1rem',
        height: '320px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        marginBottom: '1rem'
      }}>
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            <div style={{
              background: m.sender === 'user' ? 'linear-gradient(135deg, #e11d48, #f43f5e)' : 'white',
              color: m.sender === 'user' ? 'white' : '#1e293b',
              padding: '0.75rem 1rem',
              borderRadius: m.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
              boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
              fontSize: '0.88rem',
              lineHeight: 1.5,
              whiteSpace: 'pre-line',
              border: m.warning ? '2px solid #ef4444' : 'none'
            }}>
              {m.warning && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#dc2626', fontWeight: '700', marginBottom: '0.4rem' }}>
                  <AlertOctagon size={16} />
                  <span>DANGER ALERT</span>
                </div>
              )}
              {m.text}

              {m.sender === 'saheli' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.4rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.35rem' }}>
                  <button
                    type="button"
                    onClick={() => toggleSpeak(idx, m.text)}
                    style={{
                      background: speakingIndex === idx ? '#ffe4e6' : '#f8fafc',
                      color: speakingIndex === idx ? '#e11d48' : '#64748b',
                      border: '1px solid #e2e8f0',
                      borderRadius: '9999px',
                      padding: '2px 8px',
                      fontSize: '0.72rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                    title="Listen to Saheli's advice"
                  >
                    {speakingIndex === idx ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    <span>{speakingIndex === idx ? (lang === 'hi' ? "रोकें" : "Stop") : (lang === 'hi' ? "बोलकर सुनें" : "Listen")}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Tips Card attached to assistant response */}
            {m.tips && m.tips.length > 0 && (
              <div style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '8px',
                padding: '0.4rem 0.6rem',
                marginTop: '0.4rem',
                fontSize: '0.76rem',
                color: '#166534',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}>
                <Lightbulb size={14} color="#16a34a" style={{ flexShrink: 0 }} />
                <span>Tip: {m.tips[0]}</span>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', background: 'white', padding: '0.6rem 1rem', borderRadius: '12px', fontSize: '0.85rem', color: '#64748b' }}>
            Saheli is thinking...
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{ display: 'flex', gap: '0.5rem' }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.askPlaceholder}
          style={{
            flex: 1,
            padding: '0.75rem 1rem',
            borderRadius: '12px',
            border: '1px solid #cbd5e1',
            fontSize: '0.9rem',
            outline: 'none'
          }}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !input.trim()}
          style={{ padding: '0.75rem 1.25rem' }}
        >
          <Send size={18} />
          <span>{t.send}</span>
        </button>
      </form>
    </div>
  );
}
