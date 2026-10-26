import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Mic, MicOff, HeartPulse, CheckCircle2, AlertOctagon, 
  ArrowRight, ArrowLeft, ShieldCheck, Activity, Sparkles, Volume2, AlertCircle, Camera 
} from 'lucide-react';
import { translations } from '../translations/translations';
import { predictHealthRisk } from '../services/api';
import ReportOCRScannerModal from './ReportOCRScannerModal';
import XAIFactorVisualizer from './XAIFactorVisualizer';

export default function HealthDataFormModal({ isOpen, onClose, mother, lang = 'en', onPredictionComplete }) {
  const t = translations[lang] || translations.en;

  const [step, setStep] = useState(1);
  const [bpSystolic, setBpSystolic] = useState(118);
  const [bpDiastolic, setBpDiastolic] = useState(78);
  const [weight, setWeight] = useState(55);
  const [bloodSugar, setBloodSugar] = useState(96);
  const [hemoglobin, setHemoglobin] = useState(11.8);
  const [urineProtein, setUrineProtein] = useState('NIL');
  const [symptoms, setSymptoms] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState(lang === 'hi' ? 'hi-IN' : 'en-IN');
  const [voiceError, setVoiceError] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('idle'); // 'idle' | 'listening' | 'detected' | 'error'
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [isOCRModalOpen, setIsOCRModalOpen] = useState(false);
  const [isXAIModalOpen, setIsXAIModalOpen] = useState(false);

  const handleApplyOCR = (ocrData) => {
    if (ocrData.bp_systolic) setBpSystolic(ocrData.bp_systolic);
    if (ocrData.bp_diastolic) setBpDiastolic(ocrData.bp_diastolic);
    if (ocrData.hemoglobin_g_dl) setHemoglobin(ocrData.hemoglobin_g_dl);
    if (ocrData.blood_glucose_mg_dl) setBloodSugar(ocrData.blood_glucose_mg_dl);
    if (ocrData.urine_protein) setUrineProtein(ocrData.urine_protein);
    if (ocrData.weight_kg) setWeight(ocrData.weight_kg);
  };

  const recognitionRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setPrediction(null);
      setVoiceError('');
      setVoiceStatus('idle');
      setIsListening(false);
    }
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Web Speech API Voice Recognition with Robust Error Handling
  const toggleVoiceInput = async () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (isListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsListening(false);
      setVoiceStatus('idle');
      return;
    }

    setVoiceError('');

    if (!SpeechRecognition) {
      setVoiceError(lang === 'hi' 
        ? "इस ब्राउज़र में स्पीच रिकग्निशन समर्थित नहीं है। कृपया नीचे दिए गए त्वरित वॉयस सुझावों पर टैप करें।"
        : "Live voice recognition is not supported in this browser. Please tap any quick spoken preset below or type.");
      setVoiceStatus('error');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = voiceLang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus('listening');
        setVoiceError('');
      };

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        const captured = finalTranscript || interimTranscript;
        if (captured) {
          setSymptoms((prev) => {
            const trimmed = prev.trim();
            if (!trimmed) return captured;
            if (trimmed.toLowerCase().includes(captured.toLowerCase())) return prev;
            return `${trimmed}, ${captured}`;
          });
          setVoiceStatus('detected');
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error event:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(lang === 'hi' 
            ? "माइक्रोफ़ोन अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें या नीचे त्वरित लक्षण चुनें।"
            : "Microphone permission denied. Please allow mic access in your browser or tap any spoken preset below.");
        } else if (event.error === 'no-speech') {
          setVoiceError(lang === 'hi' 
            ? "कोई आवाज़ नहीं सुनी गई। कृपया माइक के पास बोलें या सुझाव चुनें।"
            : "No speech detected. Please speak closer to your mic or tap a preset.");
        } else if (event.error === 'network') {
          setVoiceError(lang === 'hi'
            ? "स्पीच नेटवर्क सेवा अनुपलब्ध है। कृपया नीचे त्वरित सुझावों का उपयोग करें।"
            : "Speech recognition service network issue. Please use the spoken presets below.");
        } else {
          setVoiceError(`Voice input error (${event.error}). Please use spoken presets.`);
        }
        setVoiceStatus('error');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error("SpeechRecognition start exception:", e);
      setIsListening(false);
      setVoiceError(lang === 'hi' 
        ? "माइक्रोफ़ोन शुरू नहीं हो सका। कृपया नीचे दिए गए त्वरित लक्षणों का उपयोग करें।" 
        : "Could not activate microphone. Please tap the quick spoken presets below.");
      setVoiceStatus('error');
    }
  };

  // One-click Voice Input Simulator for guaranteed success
  const handleSpokenPreset = (phrase) => {
    setIsListening(true);
    setVoiceStatus('listening');
    setVoiceError('');
    setTimeout(() => {
      setSymptoms((prev) => {
        const trimmed = prev.trim();
        return trimmed ? `${trimmed}, ${phrase}` : phrase;
      });
      setIsListening(false);
      setVoiceStatus('detected');
    }, 400);
  };

  const handleNextStep = () => {
    if (step < 3) {
      setStep(step + 1);
    } else if (step === 3) {
      runPrediction();
    }
  };

  const runPrediction = async () => {
    setLoading(true);
    try {
      const payload = {
        mother_id: mother?.id,
        bp_systolic: parseInt(bpSystolic) || 120,
        bp_diastolic: parseInt(bpDiastolic) || 80,
        weight_kg: parseFloat(weight) || 55,
        hemoglobin_g_dl: parseFloat(hemoglobin) || 11.5,
        blood_glucose_mg_dl: parseFloat(bloodSugar) || 95,
        urine_protein: urineProtein,
        symptoms: symptoms,
        gestational_age_weeks: 24,
        age: mother?.age || 24,
        gravida: mother?.gravida || 1
      };
      const result = await predictHealthRisk(payload);
      setPrediction(result);
      setStep(4);
      if (onPredictionComplete) onPredictionComplete(result);
    } catch (err) {
      alert("Failed to compute AI risk prediction: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '600px', borderTop: '5px solid #f43f5e' }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
        >
          <X size={24} />
        </button>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#ffe4e6', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HeartPulse size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', color: '#881337' }}>
              {lang === 'hi' ? "4-चरणीय स्वास्थ्य डेटा एवं एआई जोखिम भविष्यवाणी" : "4-Step Health Data Entry & AI Risk Prediction"}
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.82rem' }}>
              Mother: <strong>{mother?.name}</strong> • LMP: {mother?.lmp_date}
            </p>
          </div>
        </div>

        {/* Step Progress Indicators */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {[
            { num: 1, title: lang === 'hi' ? "1. वाइटल्स" : "1. Vitals" },
            { num: 2, title: lang === 'hi' ? "2. लैब टेस्ट" : "2. Labs" },
            { num: 3, title: lang === 'hi' ? "3. लक्षण (Voice)" : "3. Symptoms" },
            { num: 4, title: lang === 'hi' ? "4. एआई रिपोर्ट" : "4. AI Report" }
          ].map((s) => (
            <div
              key={s.num}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '0.45rem',
                borderRadius: '8px',
                fontSize: '0.78rem',
                fontWeight: '700',
                background: step === s.num ? '#e11d48' : (step > s.num ? '#dcfce7' : '#f1f5f9'),
                color: step === s.num ? 'white' : (step > s.num ? '#15803d' : '#64748b'),
                transition: 'all 0.2s ease'
              }}
            >
              {s.title}
            </div>
          ))}
        </div>

        {/* STEP 1: BASIC VITALS */}
        {step === 1 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h4 style={{ fontSize: '1rem', color: '#1e293b', margin: 0 }}>
                {lang === 'hi' ? "चरण 1: बुनियादी वाइटल्स दर्ज करें" : "Step 1: Enter Basic Vital Signs"}
              </h4>
              <button
                type="button"
                onClick={() => setIsOCRModalOpen(true)}
                style={{
                  background: '#eff6ff',
                  color: '#0284c7',
                  border: '1px solid #bfdbfe',
                  borderRadius: '8px',
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.76rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Camera size={14} />
                <span>{lang === 'hi' ? "लैब पर्ची स्कैन करें (OCR)" : "Scan Lab Slip (OCR)"}</span>
              </button>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>
                Blood Pressure (Systolic / Diastolic mmHg)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="number"
                  placeholder="120"
                  value={bpSystolic}
                  onChange={(e) => setBpSystolic(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <span style={{ fontWeight: '700', color: '#64748b' }}>/</span>
                <input
                  type="number"
                  placeholder="80"
                  value={bpDiastolic}
                  onChange={(e) => setBpDiastolic(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>
                  Blood Glucose (mg/dL)
                </label>
                <input
                  type="number"
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleNextStep} style={{ width: '100%', padding: '0.8rem' }}>
              <span>{lang === 'hi' ? "अगला: लैब टेस्ट →" : "Next: Lab Tests →"}</span>
            </button>
          </div>
        )}

        {/* STEP 2: LAB TESTS */}
        {step === 2 && (
          <div>
            <h4 style={{ fontSize: '1rem', color: '#1e293b', marginBottom: '0.75rem' }}>
              {lang === 'hi' ? "चरण 2: हीमोग्लोबिन और मूत्र परीक्षण" : "Step 2: Hemoglobin & Urine Protein Labs"}
            </h4>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>
                Hemoglobin (Hb g/dL) - Target: &gt; 11.0 g/dL
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="11.5"
                value={hemoglobin}
                onChange={(e) => setHemoglobin(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <small style={{ color: '#64748b', fontSize: '0.75rem' }}>
                Hb &lt; 7 is Severe Anemia, 7-10 is Moderate Anemia.
              </small>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>
                Urine Protein (Preeclampsia Indicator)
              </label>
              <select
                value={urineProtein}
                onChange={(e) => setUrineProtein(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="NIL">NIL / Negative (Healthy)</option>
                <option value="TRACE">Trace</option>
                <option value="1+">1+ (Mild Proteinuria)</option>
                <option value="2+">2+ (High - Preeclampsia Alert)</option>
                <option value="3+">3+ (Severe)</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>
                <ArrowLeft size={16} /> {lang === 'hi' ? "पीछे" : "Back"}
              </button>
              <button className="btn btn-primary" onClick={handleNextStep} style={{ flex: 2 }}>
                <span>{lang === 'hi' ? "अगला: लक्षण एवं आवाज →" : "Next: Voice Symptoms →"}</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: VOICE SYMPTOM INPUT */}
        {step === 3 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h4 style={{ fontSize: '1rem', color: '#1e293b' }}>
                {lang === 'hi' ? "चरण 3: लक्षण बोलकर या लिखकर बताएं" : "Step 3: Voice Symptom Input & Observations"}
              </h4>

              {/* Language Selector for Voice */}
              <div style={{ display: 'flex', gap: '0.3rem', background: '#f1f5f9', padding: '2px', borderRadius: '8px' }}>
                <button
                  type="button"
                  onClick={() => setVoiceLang('en-IN')}
                  style={{
                    border: 'none',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    background: voiceLang === 'en-IN' ? '#1e293b' : 'transparent',
                    color: voiceLang === 'en-IN' ? 'white' : '#64748b'
                  }}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceLang('hi-IN')}
                  style={{
                    border: 'none',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    background: voiceLang === 'hi-IN' ? '#e11d48' : 'transparent',
                    color: voiceLang === 'hi-IN' ? 'white' : '#64748b'
                  }}
                >
                  हिन्दी
                </button>
              </div>
            </div>

            {/* Error Notification if mic is blocked or network drops */}
            {voiceError && (
              <div style={{
                background: '#fffbeb',
                border: '1px solid #fde68a',
                color: '#92400e',
                borderRadius: '10px',
                padding: '0.65rem 0.85rem',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.75rem'
              }}>
                <AlertCircle size={18} color="#d97706" style={{ flexShrink: 0 }} />
                <div>{voiceError}</div>
              </div>
            )}

            {/* Voice Input Box */}
            <div style={{
              background: isListening ? '#fff1f2' : '#f8fafc',
              border: `2px ${isListening ? 'solid #f43f5e' : 'dashed #cbd5e1'}`,
              borderRadius: '14px',
              padding: '1.25rem',
              textAlign: 'center',
              marginBottom: '1rem',
              transition: 'all 0.2s ease'
            }}>
              <button
                type="button"
                onClick={toggleVoiceInput}
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: isListening ? '#dc2626' : 'linear-gradient(135deg, #e11d48, #f43f5e)',
                  color: 'white',
                  border: isListening ? '4px solid #fecdd3' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.75rem',
                  cursor: 'pointer',
                  animation: isListening ? 'pulse-sos 1.2s infinite' : 'none',
                  boxShadow: '0 4px 14px rgba(225, 29, 72, 0.3)'
                }}
              >
                {isListening ? <MicOff size={30} /> : <Mic size={30} />}
              </button>

              {/* Animated Soundwave */}
              {isListening && (
                <div className="voice-wave-container">
                  <span className="voice-wave-bar"></span>
                  <span className="voice-wave-bar"></span>
                  <span className="voice-wave-bar"></span>
                  <span className="voice-wave-bar"></span>
                  <span className="voice-wave-bar"></span>
                  <span className="voice-wave-bar"></span>
                  <span className="voice-wave-bar"></span>
                </div>
              )}

              <div style={{ fontWeight: '700', fontSize: '0.92rem', color: isListening ? '#dc2626' : '#1e293b' }}>
                {isListening 
                  ? (lang === 'hi' ? "सुन रहा है... अपने लक्षण बोलें" : "Listening... Speak your symptoms clearly") 
                  : (lang === 'hi' ? "माइक दबाकर लक्षण बोलें" : "Tap Microphone to Speak Symptoms")}
              </div>
              <p style={{ color: '#64748b', fontSize: '0.78rem', marginTop: '0.2rem' }}>
                {voiceLang === 'hi-IN' 
                  ? 'हिन्दी में बोलें: "सिरदर्द और पैरों में सूजन है"' 
                  : 'Speak naturally: "headache and swollen feet"'}
              </p>
            </div>

            {/* Quick Spoken Presets (Interactive Voice Input Simulator) */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#475569', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Volume2 size={14} color="#6366f1" />
                <span>{lang === 'hi' ? "या त्वरित बोलचाल लक्षण चुनें (वॉयस सिमुलेशन):" : "Or Tap Common Spoken Symptoms (One-Tap Voice):"}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {[
                  { en: "Severe headache and blurred vision", hi: "तेज सिरदर्द और धुंधला दिखना" },
                  { en: "Swelling in feet and high BP", hi: "पैरों में सूजन और उच्च रक्तचाप" },
                  { en: "Water leaking and lower abdominal pain", hi: "पानी का रिसाव और पेट में दर्द" },
                  { en: "Reduced baby kicks and fatigue", hi: "शिशु की हलचल कम होना और थकान" }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSpokenPreset(voiceLang === 'hi-IN' ? item.hi : item.en)}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#1e293b',
                      borderRadius: '8px',
                      padding: '0.35rem 0.65rem',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontWeight: '600',
                      transition: 'background 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#e2e8f0'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#f1f5f9'}
                  >
                    <span>🗣️</span>
                    <span>"{voiceLang === 'hi-IN' ? item.hi : item.en}"</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Symptoms Textarea */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>
                  {lang === 'hi' ? "दर्ज किए गए लक्षण:" : "Reported Symptoms:"}
                </label>
                {symptoms && (
                  <button
                    type="button"
                    onClick={() => setSymptoms('')}
                    style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.72rem', cursor: 'pointer' }}
                  >
                    {lang === 'hi' ? "साफ़ करें" : "Clear"}
                  </button>
                )}
              </div>
              <textarea
                rows={3}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder={lang === 'hi' ? "बोले गए लक्षण यहाँ दिखाई देंगे या टाइप करें..." : "Spoken symptoms appear here or type manually..."}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
              />
            </div>

            {/* Quick symptom pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
              {["Headache", "Swelling", "Blurred Vision", "Tiredness", "Reduced kicks", "Bleeding"].map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setSymptoms((prev) => (prev ? `${prev}, ${sym}` : sym))}
                  style={{
                    background: '#fff1f2',
                    border: '1px solid #fecdd3',
                    color: '#be123c',
                    borderRadius: '9999px',
                    padding: '0.25rem 0.6rem',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  + {sym}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-secondary" onClick={() => setStep(2)} style={{ flex: 1 }}>
                <ArrowLeft size={16} /> {lang === 'hi' ? "पीछे" : "Back"}
              </button>
              <button className="btn btn-primary" onClick={handleNextStep} disabled={loading} style={{ flex: 2 }}>
                <Sparkles size={16} />
                <span>{loading ? "Computing Prediction..." : (lang === 'hi' ? "एआई भविष्यवाणी चलाएं →" : "Run AI Risk Prediction →")}</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: AI RISK PREDICTION REVIEW */}
        {step === 4 && prediction && (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              background: prediction.risk_category === 'HIGH' ? '#fef2f2' : (prediction.risk_category === 'MODERATE' ? '#fffbeb' : '#f0fdf4'),
              border: `2px solid ${prediction.risk_category === 'HIGH' ? '#f87171' : (prediction.risk_category === 'MODERATE' ? '#fde68a' : '#86efac')}`,
              borderRadius: '16px',
              padding: '1.5rem',
              marginBottom: '1.25rem'
            }}>
              {prediction.risk_category === 'HIGH' ? (
                <AlertOctagon size={48} color="#dc2626" style={{ margin: '0 auto 0.5rem' }} />
              ) : (
                <CheckCircle2 size={48} color="#16a34a" style={{ margin: '0 auto 0.5rem' }} />
              )}

              <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.05em' }}>
                AI Risk Classification
              </div>
              <h3 style={{
                fontSize: '1.6rem',
                color: prediction.risk_category === 'HIGH' ? '#b91c1c' : (prediction.risk_category === 'MODERATE' ? '#b45309' : '#15803d'),
                margin: '0.2rem 0 0.5rem'
              }}>
                {prediction.risk_label || `${prediction.risk_category} Risk`} (Score: {prediction.risk_score}/10)
              </h3>
              <p style={{ color: '#334155', fontSize: '0.88rem' }}>
                {prediction.findings}
              </p>
            </div>

            {/* Sub-Risk Prediction Breakdown Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.65rem' }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>Preeclampsia</div>
                <div style={{
                  fontWeight: '800',
                  fontSize: '0.9rem',
                  color: prediction.preeclampsia_risk === 'High' ? '#dc2626' : (prediction.preeclampsia_risk === 'Medium' ? '#b45309' : '#16a34a')
                }}>
                  {prediction.preeclampsia_risk || 'Low'} Risk
                </div>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.65rem' }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>Anemia</div>
                <div style={{
                  fontWeight: '800',
                  fontSize: '0.9rem',
                  color: prediction.anemia_risk === 'High' ? '#dc2626' : (prediction.anemia_risk === 'Medium' ? '#b45309' : '#16a34a')
                }}>
                  {prediction.anemia_risk || 'Low'} Risk
                </div>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.65rem' }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>Gestational Sugar</div>
                <div style={{
                  fontWeight: '800',
                  fontSize: '0.9rem',
                  color: prediction.gdm_risk === 'High' ? '#dc2626' : (prediction.gdm_risk === 'Medium' ? '#b45309' : '#16a34a')
                }}>
                  {prediction.gdm_risk || 'Low'} Risk
                </div>
              </div>
            </div>

            <button 
              type="button"
              className="btn btn-secondary" 
              onClick={() => setIsXAIModalOpen(true)}
              style={{ width: '100%', marginBottom: '0.75rem', justifyContent: 'center', background: '#eff6ff', color: '#1d4ed8', border: '1.5px solid #bfdbfe' }}
            >
              <Sparkles size={16} color="#2563eb" />
              <span>{lang === 'hi' ? "एआई जोखिम विश्लेषण विस्तार से देखें (XAI)" : "View Explainable AI (XAI) Factor Breakdown"}</span>
            </button>

            <button className="btn btn-primary" onClick={onClose} style={{ width: '100%', padding: '0.85rem' }}>
              <CheckCircle2 size={18} />
              <span>{lang === 'hi' ? "स्वास्थ्य डैशबोर्ड पर सहेजें" : "Save & Return to Health Dashboard"}</span>
            </button>
          </div>
        )}

        {/* OCR Scanner Modal */}
        <ReportOCRScannerModal
          isOpen={isOCRModalOpen}
          onClose={() => setIsOCRModalOpen(false)}
          onApplyExtractedValues={handleApplyOCR}
        />

        {/* Explainable AI Visualizer Modal */}
        <XAIFactorVisualizer
          isOpen={isXAIModalOpen}
          onClose={() => setIsXAIModalOpen(false)}
          riskData={prediction}
          motherName={mother?.name}
          lang={lang}
        />
      </div>
    </div>
  );
}
