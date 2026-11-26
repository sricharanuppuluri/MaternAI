import React, { useState, useEffect, useRef } from 'react';
import {
  Baby, Calendar, Heart, Shield, Sparkles, Pill, AlertTriangle,
  CheckCircle2, Clock, Phone, ChevronRight, Activity, Mic, MicOff,
  Apple, ShieldAlert, PhoneCall, HeartPulse, Stethoscope, AlertOctagon, HelpCircle,
  Volume2, AlertCircle, ShieldCheck, Printer, Share2, VolumeX, Wifi, WifiOff, Award, Utensils, Video
} from 'lucide-react';
import { translations } from '../translations/translations';
import RiskBadge from '../components/RiskBadge';
import KickCounter from '../components/KickCounter';
import AISaheliChat from '../components/AISaheliChat';
import HealthDataFormModal from '../components/HealthDataFormModal';
import MCPCardModal from '../components/MCPCardModal';
import XAIFactorVisualizer from '../components/XAIFactorVisualizer';
import NewbornTrackerModal from '../components/NewbornTrackerModal';
import CareStreaksCard from '../components/CareStreaksCard';
import FamilyShareModal from '../components/FamilyShareModal';
import DailyMealTracker from '../components/DailyMealTracker';
import ESanjeevaniPortal from '../components/ESanjeevaniPortal';
import { fetchMothers, updateTablets, fetchMotherVisits, predictHealthRisk } from '../services/api';
import { speakText, stopSpeaking } from '../services/speech';
import { isOnline, subscribeNetworkEvents } from '../services/offlineSync';

// Gestational development database (Bilingual)
const WEEKLY_MILESTONES = {
  12: {
    en: { size: "Plum", length: "5.4 cm", weight: "14 g", milestone: "Baby's reflexes are developing, and tiny fingernails are forming.", tip: "First trimester screening and ultrasound should be completed." },
    hi: { size: "आलूबुखारा (Plum)", length: "5.4 सेमी", weight: "14 ग्राम", milestone: "शिशु की प्रतिक्रियाएं विकसित हो रही हैं और नन्हे नाखून बन रहे हैं।", tip: "पहली तिमाही की संपूर्ण जांच और अल्ट्रासाउंड पूरा करवाएं।" }
  },
  16: {
    en: { size: "Avocado", length: "11.6 cm", weight: "100 g", milestone: "Baby can make facial expressions and eyes are becoming sensitive to light.", tip: "Eat iron-rich greens (Palak) and jaggery to avoid second-trimester anemia." },
    hi: { size: "एवोकाडो", length: "11.6 सेमी", weight: "100 ग्राम", milestone: "शिशु चेहरे के भाव बना सकता है और आंखें रोशनी के प्रति संवेदनशील हो रही हैं।", tip: "खून की कमी से बचने के लिए हरी पत्तेदार सब्जियां, पालक और गुड़ का सेवन करें।" }
  },
  20: {
    en: { size: "Banana", length: "25.6 cm", weight: "300 g", milestone: "Halfway mark! Baby can now hear your heartbeat and voice clearly.", tip: "Schedule your PMSMA checkup on the 9th of the month at the PHC." },
    hi: { size: "केला (Banana)", length: "25.6 सेमी", weight: "300 ग्राम", milestone: "आधा सफर तय! शिशु अब आपकी धड़कन और परिवार की आवाजें साफ सुन सकता है।", tip: "महीने की 9 तारीख को प्राथमिक स्वास्थ्य केंद्र पर पीएमएसएमए जांच जरूर कराएं।" }
  },
  24: {
    en: { size: "Corn on the Cob", length: "30 cm", weight: "600 g", milestone: "Lungs are developing respiratory branches; baby responds to sounds with kicks.", tip: "Count baby kicks daily. Stay hydrated with clean water and coconut water." },
    hi: { size: "भुट्टा (Corn)", length: "30 सेमी", weight: "600 ग्राम", milestone: "शिशु के फेफड़े विकसित हो रहे हैं; शिशु आवाज़ों पर किक मारकर प्रतिक्रिया देता है।", tip: "रोजाना शिशु की किक गिनें। साफ पानी और नारियल पानी पीकर हाइड्रेटेड रहें।" }
  },
  28: {
    en: { size: "Eggplant (Baingan)", length: "37.6 cm", weight: "1,000 g", milestone: "Third trimester begins! Baby can open and close eyes and practice breathing.", tip: "Watch for swelling in hands or face; report headaches to your ASHA worker." },
    hi: { size: "बैंगन", length: "37.6 सेमी", weight: "1,000 ग्राम", milestone: "तीसरी तिमाही शुरू! शिशु आंखें खोल-बंद कर सकता है और सांस लेने का अभ्यास करता है।", tip: "हाथ या चेहरे पर सूजन पर ध्यान दें; सिरदर्द हो तो आशा दीदी को तुरंत बताएं।" }
  },
  32: {
    en: { size: "Coconut (Nariyal)", length: "42.4 cm", weight: "1,700 g", milestone: "Bones are fully developed, though still soft and pliable.", tip: "Sleep exclusively on your left side to maximize placental blood flow." },
    hi: { size: "नारियल (Nariyal)", length: "42.4 सेमी", weight: "1,700 ग्राम", milestone: "हड्डियां पूरी तरह बन चुकी हैं, हालांकि वे अभी नरम और लचीली हैं।", tip: "शिशु तक रक्त संचार बनाए रखने के लिए हमेशा बाईं करवट सोएं।" }
  },
  36: {
    en: { size: "Papaya", length: "47.4 cm", weight: "2,600 g", milestone: "Baby is shedding lanugo and gaining fat rapidly for birth temperature control.", tip: "Pack your hospital delivery bag with MCP card, clean clothes, and emergency contacts." },
    hi: { size: "पपीता", length: "47.4 सेमी", weight: "2,600 ग्राम", milestone: "शिशु जन्म के लिए तेजी से वजन बढ़ा रहा है और पूरी तरह तैयार हो रहा है।", tip: "अस्पताल के लिए प्रसव बैग तैयार रखें जिसमें एमसीपी कार्ड और कपड़े हों।" }
  },
  38: {
    en: { size: "Watermelon", length: "49.8 cm", weight: "3,000 g", milestone: "Full term! Baby's organs are ready for birth.", tip: "Keep ASHA worker and 108 ambulance numbers on speed dial." },
    hi: { size: "तरबूज", length: "49.8 सेमी", weight: "3,000 ग्राम", milestone: "पूर्ण अवधि! शिशु के सभी अंग जन्म के लिए पूरी तरह तैयार हैं।", tip: "आशा कार्यकर्ता और 108 एम्बुलेंस का नंबर हमेशा तैयार रखें।" }
  }
};

// Trimester-Specific Nutrition Guidance Data (Bilingual)
const TRIMESTER_NUTRITION = {
  1: {
    en: {
      title: "1st Trimester (Weeks 1 - 13)",
      focus: "Cell division, organ foundation & managing nausea",
      recommended: [
        { name: "Folic Acid Foods", desc: "Spinach, lentils, oranges, beans (prevents neural tube defects)" },
        { name: "Morning Sickness Relief", desc: "Ginger tea, lemon water, dry crackers before getting out of bed" },
        { name: "Hydration", desc: "8-10 glasses clean water, tender coconut water, chaas (buttermilk)" }
      ],
      avoid: "Raw papaya, unpasteurized milk, excessive caffeine, alcohol, street food"
    },
    hi: {
      title: "पहली तिमाही (सप्ताह 1 - 13)",
      focus: "शिशु के अंगों का निर्माण एवं उल्टी/जी मिचलाना रोकना",
      recommended: [
        { name: "फोलिक एसिड युक्त आहार", desc: "पालक, दालें, संतरा, बीन्स (शिशु के मस्तिष्क विकास हेतु)" },
        { name: "उल्टी व मतली से राहत", desc: "अदरक की चाय, नींबू पानी, सुबह उठते ही सूखे बिस्कुट" },
        { name: "भरपूर पानी व तरल", desc: "8-10 गिलास साफ पानी, नारियल पानी, छाछ" }
      ],
      avoid: "कच्चा पपीता, बिना उबला दूध, बाहर का खुला खाना"
    }
  },
  2: {
    en: {
      title: "2nd Trimester (Weeks 14 - 27)",
      focus: "Rapid bone mineralization, blood volume increase & baby growth",
      recommended: [
        { name: "Iron & Vitamin C", desc: "Palak (spinach), jaggery (gud), chana, amla, pomegranates" },
        { name: "Calcium & Vitamin D", desc: "Milk, fresh curd, paneer, sesame seeds (til), ragi for strong bones" },
        { name: "Protein Boost", desc: "Boiled eggs, dals, sprouts, tofu to fuel baby's organ growth" }
      ],
      avoid: "Skipping daily IFA tablets, heavy oily snacks, raw eggs, excessive salt"
    },
    hi: {
      title: "दूसरी तिमाही (सप्ताह 14 - 27)",
      focus: "शिशु की हड्डियों का विकास एवं खून की मात्रा बढ़ाना",
      recommended: [
        { name: "आयरन और विटामिन सी", desc: "पालक, गुड़, भुना चना, आंवला, अनार (खून बढ़ाने हेतु)" },
        { name: "कैल्शियम और विटामिन डी", desc: "दूध, ताजा दही, पनीर, तिल, रागी (मजबूत हड्डियों के लिए)" },
        { name: "प्रोटीन युक्त आहार", desc: "उबले अंडे, दालें, अंकुरित अनाज, सोयाबीन" }
      ],
      avoid: "आयरन (IFA) की गोली छोड़ना, तला-भुना भारी भोजन, ज्यादा नमक"
    }
  },
  3: {
    en: {
      title: "3rd Trimester (Weeks 28 - 40)",
      focus: "Fetal brain expansion, birth energy & lactation readiness",
      recommended: [
        { name: "Energy & Iron Reserve", desc: "Dates (khajoor), almonds, walnuts, whole grains (jowar, bajra)" },
        { name: "High Fiber", desc: "Apples, oats, chia seeds, vegetables to prevent constipation and piles" },
        { name: "Frequent Small Meals", desc: "Eat 5-6 small meals to avoid heartburn from growing uterus" }
      ],
      avoid: "Heavy late-night dinners, artificial sweeteners, lying flat on back"
    },
    hi: {
      title: "तीसरी तिमाही (सप्ताह 28 - 40)",
      focus: "शिशु के मस्तिष्क का विकास एवं प्रसव के लिए शारीरिक ऊर्जा",
      recommended: [
        { name: "ऊर्जा व आयरन का भंडार", desc: "खजूर, बादाम, अखरोट, ज्वार, बाजरा" },
        { name: "फाइबर युक्त आहार", desc: "सेब, दलिया, हरी सब्जियां (कब्ज से बचाव हेतु)" },
        { name: "थोड़ा-थोड़ा बार-बार खाएं", desc: "दिन में 5-6 बार हल्का भोजन लें ताकि सीने में जलन न हो" }
      ],
      avoid: "रात में भारी भोजन, पीठ के बल सीधा लेटना"
    }
  }
};

export default function MotherPortal({ lang = 'en', onOpenSOS, currentUser }) {
  const t = translations[lang] || translations.en;

  const [activeMother, setActiveMother] = useState(currentUser || null);
  const [gestationalWeeks, setGestationalWeeks] = useState(24);
  const [daysToDelivery, setDaysToDelivery] = useState(112);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isHealthFormOpen, setIsHealthFormOpen] = useState(false);
  const [nutritionTab, setNutritionTab] = useState(2);

  // New Feature States
  const [isMCPModalOpen, setIsMCPModalOpen] = useState(false);
  const [isXAIModalOpen, setIsXAIModalOpen] = useState(false);
  const [isNewbornModalOpen, setIsNewbornModalOpen] = useState(false);
  const [isFamilyShareModalOpen, setIsFamilyShareModalOpen] = useState(false);
  const [isOnlineState, setIsOnlineState] = useState(isOnline());
  const [speakingSection, setSpeakingSection] = useState(null);

  // Medicine reminders state
  const [medicines, setMedicines] = useState({
    ifa: false,
    calcium: false,
    folic: true
  });

  // Voice symptom input state
  const [voiceSymptomText, setVoiceSymptomText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState(lang === 'hi' ? 'hi-IN' : 'en-IN');
  const [voiceError, setVoiceError] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('idle'); // 'idle' | 'listening' | 'analyzing' | 'detected' | 'error'
  const [voicePrediction, setVoicePrediction] = useState(null);

  const recognitionRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeNetworkEvents(
      (status) => setIsOnlineState(status),
      () => { }
    );
    return () => unsub();
  }, []);

  const toggleSpeechSection = (sectionKey, text) => {
    if (speakingSection === sectionKey) {
      stopSpeaking();
      setSpeakingSection(null);
    } else {
      speakText(text, lang, () => setSpeakingSection(sectionKey), () => setSpeakingSection(null));
    }
  };

  useEffect(() => {
    if (currentUser) {
      setupMother(currentUser);
    } else {
      loadFallbackMother();
    }
  }, [currentUser]);

  const loadFallbackMother = async () => {
    setLoading(true);
    try {
      const data = await fetchMothers();
      if (data.length > 0) {
        setupMother(data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const setupMother = async (m) => {
    setActiveMother(m);
    try {
      const lmp = new Date(m.lmp_date);
      const today = new Date();
      const diffMs = today - lmp;
      const weeks = Math.min(40, Math.max(4, Math.round(diffMs / (1000 * 60 * 60 * 24 * 7))));
      setGestationalWeeks(weeks);

      if (m.edd_date) {
        const edd = new Date(m.edd_date);
        const days = Math.max(0, Math.round((edd - today) / (1000 * 60 * 60 * 24)));
        setDaysToDelivery(days);
      }
    } catch (e) {
      setGestationalWeeks(24);
    }

    try {
      const v = await fetchMotherVisits(m.id);
      setVisits(v);
    } catch (e) {
      setVisits([]);
    } finally {
      setLoading(false);
    }
  };

  const analyzeSymptomText = async (text) => {
    if (!text || !text.trim()) return;
    setVoiceStatus('analyzing');
    try {
      const res = await predictHealthRisk({
        mother_id: activeMother?.id,
        symptoms: text,
        gestational_age_weeks: gestationalWeeks
      });
      setVoicePrediction(res);
      setVoiceStatus('detected');
      if (res.risk_category) {
        setActiveMother(prev => ({ ...prev, risk_level: res.risk_category, risk_reasons: res.findings }));
      }
    } catch (e) {
      console.error("AI Symptom Analysis error:", e);
      setVoiceStatus('detected');
    }
  };

  const toggleVoiceSymptom = async () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (isListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) { }
      }
      setIsListening(false);
      setVoiceStatus('idle');
      return;
    }

    setVoiceError('');

    if (!SpeechRecognition) {
      setVoiceError(lang === 'hi'
        ? "इस ब्राउज़र में स्पीच रिकग्निशन समर्थित नहीं है। कृपया नीचे दिए गए त्वरित वॉयस सुझावों पर टैप करें।"
        : "Live speech recognition is not supported in this browser. Please tap any quick spoken suggestion below or type.");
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

      recognition.onresult = async (event) => {
        let fullTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          fullTranscript += event.results[i][0].transcript;
        }
        if (fullTranscript.trim()) {
          setVoiceSymptomText(fullTranscript.trim());
          if (event.results[0].isFinal) {
            await analyzeSymptomText(fullTranscript.trim());
          }
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error event:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(lang === 'hi'
            ? "माइक्रोफ़ोन अनुमति अस्वीकृत। कृपया ब्राउज़र में माइक की अनुमति दें या नीचे त्वरित लक्षण चुनें।"
            : "Microphone permission denied. Allow mic access in your browser or tap any spoken preset below.");
        } else if (event.error === 'no-speech') {
          setVoiceError(lang === 'hi'
            ? "कोई आवाज़ नहीं सुनी गई। कृपया माइक के पास बोलें या सुझाव चुनें।"
            : "No speech detected. Please speak closer to your mic or tap a preset.");
        } else if (event.error === 'network') {
          setVoiceError(lang === 'hi'
            ? "स्पीच नेटवर्क सेवा अनुपलब्ध है। कृपया नीचे त्वरित सुझावों का उपयोग करें।"
            : "Speech recognition service network issue. Please use the spoken presets below.");
        } else {
          setVoiceError(`Voice input issue (${event.error}). Please use spoken presets.`);
        }
        setVoiceStatus('error');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error("Speech recognition start error:", e);
      setIsListening(false);
      setVoiceError(lang === 'hi'
        ? "माइक्रोफ़ोन शुरू नहीं हो सका। कृपया नीचे दिए गए त्वरित लक्षणों का उपयोग करें।"
        : "Could not activate microphone. Please tap the quick spoken presets below.");
      setVoiceStatus('error');
    }
  };

  const handleSimulateVoice = async (phrase) => {
    setIsListening(true);
    setVoiceStatus('listening');
    setVoiceError('');
    setVoiceSymptomText(phrase);
    setTimeout(async () => {
      setIsListening(false);
      await analyzeSymptomText(phrase);
    }, 450);
  };

  const handleTakeTablet = async (type) => {
    if (!activeMother) return;
    try {
      const ifaInc = type === 'ifa' ? 1 : 0;
      const calInc = type === 'calcium' ? 1 : 0;
      const updated = await updateTablets(activeMother.id, ifaInc, calInc);
      setActiveMother({
        ...activeMother,
        ifa_tablets_taken: updated.ifa_tablets_taken,
        calcium_tablets_taken: updated.calcium_tablets_taken
      });
      setMedicines(prev => ({
        ...prev,
        [type]: true
      }));
    } catch (err) {
      alert("Failed to update: " + err.message);
    }
  };

  // Find closest milestone
  const milestoneKeys = [12, 16, 20, 24, 28, 32, 36, 38];
  const closestWeek = milestoneKeys.reduce((prev, curr) =>
    Math.abs(curr - gestationalWeeks) < Math.abs(prev - gestationalWeeks) ? curr : prev
  );
  const [activeTab, setActiveTabState] = useState(() => {
    try {
      return sessionStorage.getItem('maternai_mother_tab') || 'health';
    } catch (e) {
      return 'health';
    }
  });

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    try {
      sessionStorage.setItem('maternai_mother_tab', tab);
    } catch (e) { }
  };

  const rawMilestone = WEEKLY_MILESTONES[closestWeek] || WEEKLY_MILESTONES[24];
  const milestone = rawMilestone[lang] || rawMilestone.en || rawMilestone;

  // Trimester calculation
  let currentTrimester = 1;
  let trimesterLabel = t.firstTrimester;
  if (gestationalWeeks > 27) {
    currentTrimester = 3;
    trimesterLabel = t.thirdTrimester;
  } else if (gestationalWeeks > 13) {
    currentTrimester = 2;
    trimesterLabel = t.secondTrimester;
  }

  const nextCheckupDate = activeMother?.next_checkup_date || "09 Nov 2026 (PMSMA Day at PHC)";

  return (
    <div className="main-container">
      {/* Offline Status Warning Bar */}
      {!isOnlineState && (
        <div style={{
          background: '#fffbeb',
          border: '1.5px solid #fde68a',
          borderRadius: '12px',
          padding: '0.65rem 1rem',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          fontSize: '0.84rem',
          color: '#92400e',
          fontWeight: '600'
        }}>
          <WifiOff size={18} color="#d97706" />
          <span>Offline Mode Active: Rural network unavailable. App is caching data locally and will auto-synchronize with PHC server when online.</span>
        </div>
      )}

      {activeMother && (
        <>
          {/* =================================================================
              1. UNIFIED HERO JOURNEY BANNER (Single, Comprehensive Overview)
             ================================================================= */}
          <div className="hero-glass-card" style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '1.25rem' }}>
              {/* Left Profile Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, #f43f5e, #be123c)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 16px rgba(225, 29, 72, 0.25)'
                }}>
                  <Baby size={30} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: '800' }}>
                      {activeMother.name}
                    </h2>
                    <span className="subtle-badge rose">
                      {trimesterLabel} • Week {gestationalWeeks}
                    </span>
                    <span className="subtle-badge slate">
                      {daysToDelivery} days to EDD ({activeMother.edd_date})
                    </span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '0.35rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <span>📍 Village: <strong>{activeMother.village}</strong></span>
                    <span>🩸 Blood: <strong>{activeMother.blood_group || 'O+'}</strong></span>
                    <span>👩‍⚕️ ASHA: <strong>{activeMother.asha_worker?.name || 'Sunita Devi'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Right Status & Action Pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <div
                  onClick={() => setIsXAIModalOpen(true)}
                  style={{
                    background: activeMother.risk_level === 'HIGH' ? '#fef2f2' : (activeMother.risk_level === 'MODERATE' ? '#fffbeb' : '#f0fdf4'),
                    border: `1px solid ${activeMother.risk_level === 'HIGH' ? '#fca5a5' : (activeMother.risk_level === 'MODERATE' ? '#fde68a' : '#bbf7d0')}`,
                    padding: '0.45rem 0.85rem',
                    borderRadius: '12px',
                    textAlign: 'right',
                    cursor: 'pointer'
                  }}
                  title="Click to view Explainable AI (XAI) Factor Breakdown"
                >
                  <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.25rem' }}>
                    <span>AI Clinical Assessment</span>
                    <Sparkles size={11} color="#6366f1" />
                  </div>
                  <div style={{ fontWeight: '800', fontSize: '0.92rem', color: activeMother.risk_level === 'HIGH' ? '#dc2626' : (activeMother.risk_level === 'MODERATE' ? '#b45309' : '#16a34a') }}>
                    {activeMother.risk_level === 'HIGH' ? 'Critical High Risk' : (activeMother.risk_level === 'MODERATE' ? 'Moderate Watch' : 'Normal Low-Risk')}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#2563eb', fontWeight: '700' }}>
                    View XAI Breakdown →
                  </div>
                </div>

                <button
                  className="btn btn-primary"
                  onClick={() => setIsHealthFormOpen(true)}
                  style={{
                    padding: '0.6rem 1rem',
                    fontSize: '0.86rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    boxShadow: '0 4px 14px rgba(225, 29, 72, 0.3)'
                  }}
                >
                  <HeartPulse size={17} />
                  <span>{lang === 'hi' ? "4-चरणीय जांच" : "4-Step Check"}</span>
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => setIsMCPModalOpen(true)}
                  style={{
                    padding: '0.6rem 0.9rem',
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  title="Official MoHFW Mother & Child Protection Card"
                >
                  <Printer size={16} color="#0284c7" />
                  <span>MCP Card</span>
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => setIsFamilyShareModalOpen(true)}
                  style={{
                    padding: '0.6rem 0.85rem',
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  title="Share Weekly Pregnancy Progress with Husband & Family"
                >
                  <Share2 size={16} color="#db2777" />
                  <span>Family</span>
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => setIsNewbornModalOpen(true)}
                  style={{
                    padding: '0.6rem 0.85rem',
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  title="Postpartum Recovery & Newborn UIP Immunization Tracker"
                >
                  <span>👶 Newborn</span>
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => setActiveTab('daily')}
                  style={{
                    padding: '0.6rem 0.85rem',
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    borderColor: '#fecdd3',
                    background: activeTab === 'daily' ? '#fff1f2' : 'white',
                    color: '#e11d48'
                  }}
                  title="Daily Food Intake & Nutrition Record (Breakfast, Lunch, Dinner)"
                >
                  <Utensils size={16} color="#e11d48" />
                  <span>{lang === 'hi' ? "दैनिक आहार" : "Daily Diet"}</span>
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => setActiveTab('esanjeevani')}
                  style={{
                    padding: '0.6rem 0.95rem',
                    fontSize: '0.84rem',
                    fontWeight: '800',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    borderColor: '#a7f3d0',
                    background: activeTab === 'esanjeevani' ? '#ecfdf5' : 'white',
                    color: '#065f46',
                    boxShadow: '0 2px 8px rgba(5, 150, 105, 0.15)'
                  }}
                  title="Consult Specialist Gynecologist on eSanjeevani OPD"
                >
                  <Video size={16} color="#059669" />
                  <span>{lang === 'hi' ? "ई-संजीवनी डॉक्टर" : "eSanjeevani OPD"}</span>
                </button>
              </div>
            </div>

            {/* Gestational Progress Track */}
            <div style={{ background: 'white', padding: '0.85rem 1.25rem', borderRadius: '14px', border: '1px solid rgba(244, 63, 94, 0.15)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b', fontWeight: '600', marginBottom: '0.4rem' }}>
                <span>🌱 Conception (LMP: {activeMother.lmp_date})</span>
                <span style={{ color: '#e11d48', fontWeight: '800' }}>Week {gestationalWeeks} of 40 ({Math.min(100, Math.round((gestationalWeeks / 40) * 100))}% Completed)</span>
                <span>🏥 Next Visit: {nextCheckupDate}</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '9999px', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.min(100, Math.round((gestationalWeeks / 40) * 100))}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #f43f5e, #be123c)',
                  borderRadius: '9999px',
                  transition: 'width 0.5s ease'
                }}></div>
              </div>
            </div>
          </div>

          {/* =================================================================
              2. MODERN SUB-NAVIGATION TABS BAR
             ================================================================= */}
          <div className="nav-tab-pill-bar">
            <button
              type="button"
              className={`nav-tab-pill rose ${activeTab === 'health' ? 'active' : ''}`}
              onClick={() => setActiveTab('health')}
            >
              <HeartPulse size={16} />
              <span>{lang === 'hi' ? "स्वास्थ्य एवं विकास" : "Health & Growth"}</span>
            </button>

            <button
              type="button"
              className={`nav-tab-pill rose ${activeTab === 'voice' ? 'active' : ''}`}
              onClick={() => setActiveTab('voice')}
            >
              <Mic size={16} />
              <span>{lang === 'hi' ? "आवाज लक्षण सहायक" : "Voice Symptom Assistant"}</span>
            </button>

            <button
              type="button"
              className={`nav-tab-pill ${activeTab === 'esanjeevani' ? 'active' : ''}`}
              onClick={() => setActiveTab('esanjeevani')}
              style={{
                color: activeTab === 'esanjeevani' ? '#065f46' : undefined,
                background: activeTab === 'esanjeevani' ? '#ecfdf5' : undefined,
                border: activeTab === 'esanjeevani' ? '1px solid #a7f3d0' : undefined
              }}
            >
              <Video size={16} color="#059669" />
              <span>{lang === 'hi' ? "ई-संजीवनी डॉक्टर" : "eSanjeevani OPD"}</span>
              <span style={{
                background: '#059669',
                color: 'white',
                fontSize: '0.62rem',
                fontWeight: '800',
                padding: '1px 5px',
                borderRadius: '6px',
                marginLeft: '2px'
              }}>
                {lang === 'hi' ? 'लाइव' : 'LIVE'}
              </span>
            </button>

            <button
              type="button"
              className={`nav-tab-pill rose ${activeTab === 'daily' ? 'active' : ''}`}
              onClick={() => setActiveTab('daily')}
            >
              <Pill size={16} />
              <span>{lang === 'hi' ? "दैनिक दवा एवं आहार" : "Daily Care & Nutrition"}</span>
            </button>

            <button
              type="button"
              className={`nav-tab-pill rose ${activeTab === 'kicks' ? 'active' : ''}`}
              onClick={() => setActiveTab('kicks')}
            >
              <Activity size={16} />
              <span>{lang === 'hi' ? "शिशु हलचल (Kicks)" : "Baby Kick Counter"}</span>
            </button>

            <button
              type="button"
              className={`nav-tab-pill rose ${activeTab === 'saheli' ? 'active' : ''}`}
              onClick={() => setActiveTab('saheli')}
            >
              <Sparkles size={16} />
              <span>{lang === 'hi' ? "एआई सहेली" : "AI Saheli Companion"}</span>
            </button>

            <button
              type="button"
              className={`nav-tab-pill rose ${activeTab === 'emergency' ? 'active' : ''}`}
              onClick={() => setActiveTab('emergency')}
            >
              <ShieldAlert size={16} />
              <span>{lang === 'hi' ? "आपातकालीन सहायता" : "Emergency & Helplines"}</span>
            </button>
          </div>

          {/* =================================================================
              3. TAB 1: HEALTH & GROWTH (Clinical Assessment + Baby Growth)
             ================================================================= */}
          {activeTab === 'health' && (
            <div className="dashboard-layout-grid">
              {/* Left Column: Baby Milestone & History */}
              <div>
                {/* Baby Growth Card */}
                <div className="modern-section-card">
                  <div className="modern-card-header">
                    <div className="modern-card-title">
                      <Sparkles size={18} color="#e11d48" />
                      <span>{t.babySize}: {milestone.size}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const speechText = lang === 'hi'
                            ? `शिशु का आकार: ${milestone.size}। लंबाई: ${milestone.length}, वजन: ${milestone.weight}। साप्ताहिक विकास: ${milestone.milestone}। डॉक्टर की सलाह: ${milestone.tip}`
                            : `Baby is the size of a ${milestone.size}. Length: ${milestone.length}, Weight: ${milestone.weight}. Weekly milestone: ${milestone.milestone}. Doctor's tip: ${milestone.tip}`;
                          toggleSpeechSection('milestone', speechText);
                        }}
                        className="subtle-badge rose"
                        style={{ cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px' }}
                        title={lang === 'hi' ? "सुनें" : "Listen in Audio"}
                      >
                        {speakingSection === 'milestone' ? <VolumeX size={13} /> : <Volume2 size={13} />}
                        <span>{speakingSection === 'milestone' ? (lang === 'hi' ? 'रोकें' : 'Stop') : (lang === 'hi' ? 'सुनें' : 'Listen')}</span>
                      </button>
                      <span className="subtle-badge rose">Week {gestationalWeeks}</span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{ background: '#fff1f2', padding: '0.85rem', borderRadius: '12px', border: '1px solid #ffe4e6' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>{t.babyLength}</div>
                      <div style={{ fontWeight: '800', fontSize: '1.25rem', color: '#be123c', marginTop: '0.2rem' }}>{milestone.length}</div>
                    </div>
                    <div style={{ background: '#fff1f2', padding: '0.85rem', borderRadius: '12px', border: '1px solid #ffe4e6' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>{t.babyWeight}</div>
                      <div style={{ fontWeight: '800', fontSize: '1.25rem', color: '#be123c', marginTop: '0.2rem' }}>{milestone.weight}</div>
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '0.9rem', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '0.85rem' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#334155', marginBottom: '0.25rem' }}>
                      👶 {t.weeklyMilestone}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
                      {milestone.milestone}
                    </p>
                  </div>

                  <div style={{ background: '#f0fdf4', padding: '0.9rem', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#166534', marginBottom: '0.25rem' }}>
                      💡 ASHA Doctor's Tip
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#15803d', lineHeight: 1.4 }}>
                      {milestone.tip}
                    </p>
                  </div>
                </div>

                {/* Gamified Care Streaks Card */}
                <CareStreaksCard mother={activeMother} lang={lang} />

                {/* Clinical Checkup History */}
                <div className="modern-section-card">
                  <div className="modern-card-header">
                    <div className="modern-card-title">
                      <Stethoscope size={18} color="#059669" />
                      <span>{lang === 'hi' ? "पूर्व प्रसव जांच इतिहास (ANC Visits)" : "Clinical ANC Checkup History"}</span>
                    </div>
                    <span className="subtle-badge emerald">{visits.length} Recorded</span>
                  </div>

                  {visits.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b', fontSize: '0.85rem' }}>
                      No ANC visits recorded yet. Your ASHA worker will log your PMSMA checkups here.
                    </div>
                  ) : (
                    <div className="table-container">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Visit #</th>
                            <th>Date</th>
                            <th>BP</th>
                            <th>Hb</th>
                            <th>Risk Category</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visits.map((v) => (
                            <tr key={v.id}>
                              <td style={{ fontWeight: '700' }}>ANC #{v.visit_number}</td>
                              <td style={{ fontSize: '0.85rem', color: '#64748b' }}>{v.visit_date}</td>
                              <td style={{ fontWeight: '600' }}>{v.bp_systolic}/{v.bp_diastolic}</td>
                              <td>{v.hemoglobin_g_dl} g/dL</td>
                              <td><RiskBadge level={v.risk_category} lang={lang} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: AI Risk Triage Card + Quick Vitals */}
              <div>
                <div className="modern-section-card" style={{ borderLeft: activeMother.risk_level === 'HIGH' ? '4px solid #ef4444' : (activeMother.risk_level === 'MODERATE' ? '4px solid #f59e0b' : '4px solid #10b981') }}>
                  <div className="modern-card-header">
                    <div className="modern-card-title">
                      <ShieldCheck size={18} color={activeMother.risk_level === 'HIGH' ? '#dc2626' : '#16a34a'} />
                      <span>{lang === 'hi' ? "एआई जोखिम विश्लेषण" : "AI Risk & Vitals Profile"}</span>
                    </div>
                    <RiskBadge level={activeMother.risk_level} lang={lang} />
                  </div>

                  <p style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                    {activeMother.risk_reasons || "Vital signs (BP, hemoglobin, urine protein) are in healthy physiological range. Continue regular diet and iron supplements."}
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '1.25rem' }}>
                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>Scheduled Date</div>
                      <div style={{ fontWeight: '700', fontSize: '0.92rem', color: '#0369a1', marginTop: '0.2rem' }}>{nextCheckupDate}</div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700' }}>Hospital Location</div>
                      <div style={{ fontWeight: '700', fontSize: '0.92rem', color: '#0f172a', marginTop: '0.2rem' }}>Chandanagar PHC</div>
                    </div>
                  </div>

                  <button
                    className="btn btn-secondary"
                    onClick={() => setIsHealthFormOpen(true)}
                    style={{ width: '100%', padding: '0.7rem', fontSize: '0.85rem' }}
                  >
                    <span>📋 Open 4-Step Health Data Form</span>
                  </button>
                </div>

                {/* Quick Voice Prompt Teaser */}
                <div className="modern-section-card" style={{ background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', borderColor: '#ddd6fe' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#8b5cf6', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Mic size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '0.95rem', color: '#5b21b6' }}>
                        {lang === 'hi' ? "लक्षण बोलकर जांचें" : "Feeling Unwell? Speak Symptoms"}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#7c3aed' }}>
                        AI will evaluate danger signs in Hindi or English
                      </div>
                    </div>
                  </div>
                  <button
                    className="btn"
                    onClick={() => setActiveTab('voice')}
                    style={{ background: '#7c3aed', color: 'white', width: '100%', fontSize: '0.82rem', padding: '0.6rem' }}
                  >
                    <span>{lang === 'hi' ? "वॉयस असिस्टेंट खोलें →" : "Open Voice Assistant →"}</span>
                  </button>
                </div>

                {/* eSanjeevani Teleconsultation Card */}
                <div className="modern-section-card" style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', borderColor: '#a7f3d0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#059669', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Video size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '0.95rem', color: '#065f46' }}>
                        {lang === 'hi' ? "ई-संजीवनी डॉक्टर से बात करें" : "Talk to a Gynecologist"}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#047857' }}>
                        {lang === 'hi' ? "निःशुल्क वीडियो व ऑडियो परामर्श (MoHFW)" : "Free MoHFW Video & Audio Teleconsultation"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setActiveTab('esanjeevani')}
                    style={{ background: '#059669', color: 'white', width: '100%', fontSize: '0.82rem', padding: '0.6rem', fontWeight: '700' }}
                  >
                    <span>{lang === 'hi' ? "डॉक्टर से जुड़ें (eSanjeevani) →" : "Connect with Gynecologist →"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              4. TAB 2: VOICE SYMPTOM ASSISTANT (Dedicated Studio)
             ================================================================= */}
          {activeTab === 'voice' && (
            <div className="modern-section-card" style={{ maxWidth: '820px', margin: '0 auto 1.5rem', border: '1px solid #cbd5e1' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: '#e0e7ff', color: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mic size={26} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', color: '#1e293b' }}>
                      {lang === 'hi' ? "स्मार्ट वॉयस लक्षण विश्लेषक" : "Smart Voice Symptom Assistant"}
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '0.82rem' }}>
                      Speak in Hindi or English or tap common spoken symptoms for instant AI risk triage
                    </p>
                  </div>
                </div>

                {/* Voice Language Toggle */}
                <div style={{ display: 'flex', gap: '3px', background: '#f1f5f9', padding: '3px', borderRadius: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setVoiceLang('en-IN')}
                    style={{
                      border: 'none',
                      padding: '5px 12px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: '800',
                      cursor: 'pointer',
                      background: voiceLang === 'en-IN' ? '#1e293b' : 'transparent',
                      color: voiceLang === 'en-IN' ? 'white' : '#64748b'
                    }}
                  >
                    English (IN)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceLang('hi-IN')}
                    style={{
                      border: 'none',
                      padding: '5px 12px',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: '800',
                      cursor: 'pointer',
                      background: voiceLang === 'hi-IN' ? '#e11d48' : 'transparent',
                      color: voiceLang === 'hi-IN' ? 'white' : '#64748b'
                    }}
                  >
                    हिंदी (Hindi)
                  </button>
                </div>
              </div>

              {/* Error Notification */}
              {voiceError && (
                <div style={{
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  color: '#92400e',
                  borderRadius: '12px',
                  padding: '0.85rem 1rem',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '1rem'
                }}>
                  <AlertCircle size={20} color="#d97706" style={{ flexShrink: 0 }} />
                  <div>{voiceError}</div>
                </div>
              )}

              {/* Central Mic Button & Waveform */}
              <div style={{
                background: isListening ? '#fff1f2' : '#f8fafc',
                border: `2px ${isListening ? 'solid #f43f5e' : 'dashed #cbd5e1'}`,
                borderRadius: '18px',
                padding: '1.75rem 1.25rem',
                textAlign: 'center',
                marginBottom: '1.25rem'
              }}>
                <button
                  type="button"
                  onClick={toggleVoiceSymptom}
                  style={{
                    width: '74px',
                    height: '74px',
                    borderRadius: '50%',
                    background: isListening ? '#dc2626' : 'linear-gradient(135deg, #4338ca, #6366f1)',
                    color: 'white',
                    border: isListening ? '5px solid #fecdd3' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.85rem',
                    cursor: 'pointer',
                    animation: isListening ? 'pulse-sos 1.2s infinite' : 'none',
                    boxShadow: '0 6px 18px rgba(67, 56, 202, 0.35)'
                  }}
                >
                  {isListening ? <MicOff size={32} /> : <Mic size={32} />}
                </button>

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

                <div style={{ fontWeight: '800', fontSize: '1rem', color: isListening ? '#dc2626' : '#1e293b' }}>
                  {isListening
                    ? (lang === 'hi' ? "सुन रहा है... अपने लक्षण बताएं (रोकने के लिए दोबारा टैप करें)" : "Listening... Speak your symptoms clearly (Tap to Stop)")
                    : (lang === 'hi' ? "माइक दबाकर लक्षण बोलें" : "Tap Microphone to Speak Symptoms")}
                </div>
                <p style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  {voiceLang === 'hi-IN'
                    ? 'उदा: "तेज सिरदर्द, धुंधला दिखना और चक्कर आना"'
                    : 'e.g., "Severe headache, swollen feet and blurred vision"'}
                </p>
              </div>

              {/* One-Tap Spoken Voice Presets */}
              <div style={{ marginBottom: '1.25rem', background: '#f8fafc', padding: '1rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: '800', color: '#475569', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Volume2 size={16} color="#6366f1" />
                  <span>{lang === 'hi' ? "त्वरित बोलचाल लक्षण (एक-टैप वॉयस इनपुट):" : "One-Tap Voice Symptom Presets:"}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.5rem' }}>
                  {[
                    { en: "Severe headache and blurred vision", hi: "तेज सिरदर्द और धुंधला दिखना" },
                    { en: "Swelling in feet and high BP", hi: "पैरों में सूजन और उच्च रक्तचाप" },
                    { en: "Water leaking and lower abdominal pain", hi: "पानी का रिसाव और पेट में दर्द" },
                    { en: "Reduced baby kicks and fatigue", hi: "शिशु की हलचल कम होना और कमजोरी" }
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSimulateVoice(voiceLang === 'hi-IN' ? item.hi : item.en)}
                      style={{
                        background: 'white',
                        border: '1px solid #cbd5e1',
                        color: '#1e293b',
                        borderRadius: '10px',
                        padding: '0.55rem 0.85rem',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontWeight: '600',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                        textAlign: 'left'
                      }}
                    >
                      <span>🗣️</span>
                      <span>"{voiceLang === 'hi-IN' ? item.hi : item.en}"</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable Input Box */}
              <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={voiceSymptomText}
                  onChange={(e) => setVoiceSymptomText(e.target.value)}
                  placeholder={lang === 'hi' ? "बोले गए लक्षण यहाँ दिखाई देंगे या टाइप करें..." : "Spoken symptoms appear here or type..."}
                  style={{
                    flex: 1,
                    minWidth: '220px',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.92rem'
                  }}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => analyzeSymptomText(voiceSymptomText)}
                  disabled={!voiceSymptomText.trim()}
                  style={{ padding: '0.75rem 1.25rem', fontSize: '0.88rem' }}
                >
                  <Sparkles size={16} />
                  <span>{lang === 'hi' ? "एआई मूल्यांकन" : "Evaluate with AI"}</span>
                </button>
                {voiceSymptomText && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => { setVoiceSymptomText(''); setVoicePrediction(null); }}
                    style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* AI Clinical Triage Result Card */}
              {voicePrediction && (
                <div style={{
                  background: voicePrediction.risk_category === 'HIGH' ? '#fef2f2' : (voicePrediction.risk_category === 'MODERATE' ? '#fffbeb' : '#f0fdf4'),
                  border: `2px solid ${voicePrediction.risk_category === 'HIGH' ? '#fca5a5' : (voicePrediction.risk_category === 'MODERATE' ? '#fde68a' : '#86efac')}`,
                  borderRadius: '16px',
                  padding: '1.25rem',
                  marginTop: '0.75rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <div style={{ fontWeight: '800', fontSize: '1rem', color: voicePrediction.risk_category === 'HIGH' ? '#dc2626' : (voicePrediction.risk_category === 'MODERATE' ? '#b45309' : '#16a34a') }}>
                      AI Clinical Assessment: {voicePrediction.risk_category} RISK (Score: {voicePrediction.risk_score}/10)
                    </div>
                    <RiskBadge level={voicePrediction.risk_category} lang={lang} />
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.5 }}>
                    <strong>Clinical Findings:</strong> {voicePrediction.findings}
                  </div>
                  {voicePrediction.referred_to_phc && (
                    <div style={{ marginTop: '0.6rem', background: '#dc2626', color: 'white', padding: '0.6rem 0.9rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '800' }}>
                      🚨 REFERRAL ADVISED: Please notify ASHA worker ({activeMother.asha_worker?.name || "Sunita Devi"}) immediately.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              5. TAB 3: DAILY CARE & NUTRITION (Medicines + Trimester Diet)
             ================================================================= */}
          {activeTab === 'daily' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Daily Meal & Food Intake Tracker (Breakfast, Lunch, Dinner) */}
              <DailyMealTracker
                motherId={activeMother?.id}
                gestationalWeeks={gestationalWeeks}
                lang={lang}
                currentUser={currentUser}
              />

              <div className="dashboard-layout-grid">
                {/* Medicine Reminders */}
                <div className="modern-section-card">
                  <div className="modern-card-header">
                    <div className="modern-card-title">
                      <Pill size={18} color="#b45309" />
                      <span>{lang === 'hi' ? "दैनिक दवा एवं पूरक" : "Daily Medication Tracker"}</span>
                    </div>
                    <span className="subtle-badge emerald">92% Compliance</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {/* IFA */}
                    <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '14px', padding: '1.15rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                        <div>
                          <strong style={{ fontSize: '1.05rem', color: '#e11d48' }}>Iron Folic Acid (IFA - Red)</strong>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>Morning 10:00 AM • Take with lemon water</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1.4rem', fontWeight: '800', color: '#e11d48' }}>{activeMother.ifa_tablets_taken}</span>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}> / 180</span>
                        </div>
                      </div>
                      <button
                        className="btn"
                        style={{ width: '100%', background: medicines.ifa ? '#16a34a' : 'white', color: medicines.ifa ? 'white' : '#e11d48', border: '1px solid #f43f5e', fontSize: '0.85rem', padding: '0.55rem', fontWeight: '700' }}
                        onClick={() => handleTakeTablet('ifa')}
                      >
                        <CheckCircle2 size={16} />
                        <span>{medicines.ifa ? "Taken Today ✓" : "+ Mark 1 IFA Tablet Taken"}</span>
                      </button>
                    </div>

                    {/* Calcium */}
                    <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '14px', padding: '1.15rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                        <div>
                          <strong style={{ fontSize: '1.05rem', color: '#0284c7' }}>Calcium Tablet (White)</strong>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>Afternoon 2:00 PM • After lunch</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0284c7' }}>{activeMother.calcium_tablets_taken}</span>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}> / 180</span>
                        </div>
                      </div>
                      <button
                        className="btn"
                        style={{ width: '100%', background: medicines.calcium ? '#16a34a' : 'white', color: medicines.calcium ? 'white' : '#0284c7', border: '1px solid #38bdf8', fontSize: '0.85rem', padding: '0.55rem', fontWeight: '700' }}
                        onClick={() => handleTakeTablet('calcium')}
                      >
                        <CheckCircle2 size={16} />
                        <span>{medicines.calcium ? "Taken Today ✓" : "+ Mark 1 Calcium Tablet Taken"}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Trimester Nutrition Roadmap */}
                {(() => {
                  const rawNutrition = TRIMESTER_NUTRITION[nutritionTab] || TRIMESTER_NUTRITION[2];
                  const nutritionData = rawNutrition[lang] || rawNutrition.en || rawNutrition;
                  return (
                    <div className="modern-section-card">
                      <div className="modern-card-header">
                        <div className="modern-card-title">
                          <Apple size={18} color="#15803d" />
                          <span>{lang === 'hi' ? "त्रैमासिक पोषण मार्गदर्शन" : "Trimester Nutrition Guidance"}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={() => {
                              const speechText = lang === 'hi'
                                ? `${nutritionData.title}। मुख्य लक्ष्य: ${nutritionData.focus}। अनुशंसित आहार: ${nutritionData.recommended.map(r => r.name + ', ' + r.desc).join('। ')}। क्या न खाएं: ${nutritionData.avoid}`
                                : `${nutritionData.title}. Focus: ${nutritionData.focus}. Recommended foods: ${nutritionData.recommended.map(r => r.name + ' - ' + r.desc).join('. ')}. Avoid: ${nutritionData.avoid}`;
                              toggleSpeechSection('nutrition', speechText);
                            }}
                            className="subtle-badge emerald"
                            style={{ cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px' }}
                            title={lang === 'hi' ? "पोषण सलाह सुनें" : "Listen in Audio"}
                          >
                            {speakingSection === 'nutrition' ? <VolumeX size={13} /> : <Volume2 size={13} />}
                            <span>{speakingSection === 'nutrition' ? (lang === 'hi' ? 'रोकें' : 'Stop') : (lang === 'hi' ? 'सुनें' : 'Listen')}</span>
                          </button>
                          {[1, 2, 3].map((num) => (
                            <button
                              key={num}
                              onClick={() => setNutritionTab(num)}
                              style={{
                                padding: '0.35rem 0.75rem',
                                borderRadius: '8px',
                                border: 'none',
                                fontWeight: '700',
                                fontSize: '0.78rem',
                                cursor: 'pointer',
                                background: nutritionTab === num ? '#15803d' : '#f1f5f9',
                                color: nutritionTab === num ? 'white' : '#475569'
                              }}
                            >
                              T{num}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ fontWeight: '800', fontSize: '1rem', color: '#166534', marginBottom: '0.2rem' }}>
                        {nutritionData.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.85rem' }}>
                        {lang === 'hi' ? "मुख्य लक्ष्य: " : "Target: "}<strong>{nutritionData.focus}</strong>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.85rem' }}>
                        {nutritionData.recommended.map((item, idx) => (
                          <div key={idx} style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                            <strong style={{ color: '#15803d', fontSize: '0.84rem' }}>✓ {item.name}</strong>
                            <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.15rem' }}>{item.desc}</div>
                          </div>
                        ))}
                      </div>

                      <div style={{ background: '#fee2e2', borderRadius: '10px', padding: '0.65rem 0.85rem', fontSize: '0.78rem', color: '#991b1b' }}>
                        <strong>⚠️ {lang === 'hi' ? "परहेज करें:" : "Avoid:"}</strong> {nutritionData.avoid}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* =================================================================
              6. TAB 4: BABY KICK TRACKER
             ================================================================= */}
          {activeTab === 'kicks' && (
            <div style={{ maxWidth: '780px', margin: '0 auto' }}>
              <KickCounter motherId={activeMother.id} lang={lang} />
            </div>
          )}

          {/* =================================================================
              7. TAB 5: AI SAHELI CONVERSATIONAL COMPANION
             ================================================================= */}
          {activeTab === 'saheli' && (
            <div style={{ maxWidth: '820px', margin: '0 auto' }}>
              <AISaheliChat gestationalWeek={gestationalWeeks} lang={lang} />
            </div>
          )}

          {/* =================================================================
              8. TAB: eSANJEEVANI TELECONSULTATION PORTAL (MoHFW Gynecologists)
             ================================================================= */}
          {activeTab === 'esanjeevani' && (
            <ESanjeevaniPortal
              activeMother={activeMother}
              lang={lang}
              onOpenSOS={onOpenSOS}
            />
          )}

          {/* =================================================================
              9. TAB 6: EMERGENCY HELP & CONTACTS DIRECTORY
             ================================================================= */}
          {activeTab === 'emergency' && (
            <div style={{ maxWidth: '840px', margin: '0 auto' }}>
              {/* Big Red SOS Card */}
              <div style={{ background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)', border: '2px solid #ef4444', borderRadius: '20px', padding: '2rem', textAlign: 'center', marginBottom: '1.5rem', boxShadow: '0 8px 24px rgba(239, 68, 68, 0.2)' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#dc2626', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 0 20px rgba(220, 38, 38, 0.5)' }}>
                  <AlertOctagon size={36} />
                </div>
                <h3 style={{ fontSize: '1.45rem', color: '#991b1b', marginBottom: '0.35rem', fontWeight: '800' }}>
                  {lang === 'hi' ? "तत्काल आपातकालीन सहायता (One-Tap SOS)" : "Immediate Obstetric Emergency Help"}
                </h3>
                <p style={{ color: '#7f1d1d', fontSize: '0.88rem', maxWidth: '520px', margin: '0 auto 1.25rem' }}>
                  Tap below to immediately send an urgent distress beacon with your live GPS location to your assigned ASHA worker ({activeMother.asha_worker?.name || "Sunita Devi"}) and the PHC medical officer.
                </p>
                <button
                  className="btn btn-danger"
                  onClick={onOpenSOS}
                  style={{ padding: '0.9rem 2.5rem', fontSize: '1.05rem', fontWeight: '800', borderRadius: '9999px', boxShadow: '0 6px 20px rgba(220, 38, 38, 0.4)' }}
                >
                  <AlertOctagon size={22} />
                  <span>{t.emergencySOS}</span>
                </button>
              </div>

              {/* Speed Dial Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <a href="tel:108" className="btn" style={{ background: '#dc2626', color: 'white', textDecoration: 'none', padding: '1.1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: '16px' }}>
                  <PhoneCall size={26} />
                  <strong style={{ fontSize: '1.1rem', marginTop: '0.4rem' }}>108 Ambulance</strong>
                  <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Free 24x7 Ambulance</span>
                </a>

                <a href="tel:112" className="btn" style={{ background: '#1e293b', color: 'white', textDecoration: 'none', padding: '1.1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: '16px' }}>
                  <PhoneCall size={26} />
                  <strong style={{ fontSize: '1.1rem', marginTop: '0.4rem' }}>112 Emergency</strong>
                  <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>National Helpline</span>
                </a>

                <a href="tel:181" className="btn" style={{ background: '#7c3aed', color: 'white', textDecoration: 'none', padding: '1.1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: '16px' }}>
                  <PhoneCall size={26} />
                  <strong style={{ fontSize: '1.1rem', marginTop: '0.4rem' }}>181 Helpline</strong>
                  <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Women Helpline</span>
                </a>

                <a href={`tel:${activeMother.emergency_contact_phone || '9876543210'}`} className="btn btn-secondary" style={{ textDecoration: 'none', padding: '1.1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: '16px', background: 'white' }}>
                  <PhoneCall size={26} color="#059669" />
                  <strong style={{ fontSize: '1rem', marginTop: '0.4rem', color: '#064e3b' }}>ASHA: {activeMother.asha_worker?.name || 'Sunita Devi'}</strong>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Assigned Field Worker</span>
                </a>
              </div>
            </div>
          )}

          {/* GUIDED 4-STEP HEALTH DATA FORM MODAL */}
          <HealthDataFormModal
            isOpen={isHealthFormOpen}
            onClose={() => setIsHealthFormOpen(false)}
            mother={activeMother}
            lang={lang}
            onPredictionComplete={(pred) => {
              setActiveMother(prev => ({ ...prev, risk_level: pred.risk_category, risk_reasons: pred.findings }));
            }}
          />

          {/* 1-CLICK MCP CARD MODAL */}
          <MCPCardModal
            isOpen={isMCPModalOpen}
            onClose={() => setIsMCPModalOpen(false)}
            mother={activeMother}
            visits={visits}
            lang={lang}
          />

          {/* EXPLAINABLE AI RISK FACTOR BREAKDOWN MODAL */}
          <XAIFactorVisualizer
            isOpen={isXAIModalOpen}
            onClose={() => setIsXAIModalOpen(false)}
            riskData={voicePrediction || {
              risk_category: activeMother?.risk_level,
              findings: activeMother?.risk_reasons,
              overall_score: activeMother?.risk_level === 'HIGH' ? 82 : (activeMother?.risk_level === 'MODERATE' ? 45 : 12)
            }}
            motherName={activeMother?.name}
            lang={lang}
          />

          {/* POSTPARTUM & NEWBORN IMMUNIZATION TRACKER MODAL */}
          <NewbornTrackerModal
            isOpen={isNewbornModalOpen}
            onClose={() => setIsNewbornModalOpen(false)}
            mother={activeMother}
            lang={lang}
          />

          {/* FAMILY & PARTNER PROGRESS SHARE MODAL */}
          <FamilyShareModal
            isOpen={isFamilyShareModalOpen}
            onClose={() => setIsFamilyShareModalOpen(false)}
            mother={activeMother}
            gestationalWeeks={gestationalWeeks}
          />
        </>
      )}
    </div>
  );
}
