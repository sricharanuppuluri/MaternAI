import React, { useState, useEffect, useRef } from 'react';
import { 
  Utensils, Sun, Moon, Coffee, Apple, Droplet, CheckCircle2, 
  Sparkles, AlertCircle, Plus, Mic, MicOff, Volume2, VolumeX,
  Calendar, Clock, Heart, Award, ChevronDown, ChevronUp, History,
  ShieldCheck, HelpCircle
} from 'lucide-react';
import { logMotherDiet, fetchMotherDietLogs, fetchTodayMotherDiet } from '../services/api';
import { speakText, stopSpeaking } from '../services/speech';

// Quick meal presets popular in Indian maternal diets
const MEAL_PRESETS = {
  breakfast: [
    { en: "Poha & Peanuts", hi: "पोहा और मूंगफली", iron: true, protein: true },
    { en: "Idli Sambar & Chutney", hi: "इडली सांभर", protein: true },
    { en: "2 Boiled Eggs", hi: "2 उबले अंडे", protein: true },
    { en: "Moong Dal Cheela", hi: "मूँग दाल चीला", protein: true },
    { en: "Ragi Porridge / Malt", hi: "रागी दलिया (कैल्शियम)", calcium: true },
    { en: "Paratha with Curd", hi: "पराठा और ताजा दही", calcium: true },
    { en: "Sprouts & Almonds", hi: "अंकुरित मूंग व बादाम", protein: true, iron: true },
    { en: "Milk & Bananas", hi: "दूध और केला", calcium: true }
  ],
  lunch: [
    { en: "Roti, Dal & Palak Sabzi", hi: "रोटी, दाल और पालक", iron: true, protein: true },
    { en: "Rice, Sambar & Beans", hi: "चावल, सांभर और बीन्स", protein: true },
    { en: "Khichdi with Curd & Ghee", hi: "खिचड़ी, दही और घी", protein: true, calcium: true },
    { en: "Egg Curry & 2 Rotis", hi: "अंडा करी और रोटी", protein: true },
    { en: "Paneer Bhurji & Chapati", hi: "पनीर भुर्जी और चपाती", protein: true, calcium: true },
    { en: "Methi Thepla & Buttermilk", hi: "मेथी थेपला और छाछ", iron: true, calcium: true },
    { en: "Green Salad & Lemon", hi: "सलाद और नींबू (आयरन अवशोषण)", iron: true }
  ],
  dinner: [
    { en: "Light Moong Dal Khichdi", hi: "हल्की मूंग दाल खिचड़ी", protein: true },
    { en: "2 Rotis & Lauki Sabzi", hi: "2 रोटी और लौकी की सब्जी" },
    { en: "Vegetable Dalia / Soup", hi: "सब्जी दलिया / सूप" },
    { en: "Warm Haldi Milk (Turmeric)", hi: "हल्दी वाला गुनगुना दूध", calcium: true },
    { en: "Rice with Dal & Veggies", hi: "दाल-चावल और सब्जी", protein: true },
    { en: "Paneer & Roti", hi: "पनीर और रोटी", protein: true, calcium: true }
  ],
  snacks: [
    { en: "Roasted Chana & Gud (Jaggery)", hi: "भुना चना और गुड़ (आयरन)", iron: true, protein: true },
    { en: "Tender Coconut Water", hi: "नारियल पानी (हाइड्रेशन)" },
    { en: "Khajoor (Dates) & Walnuts", hi: "खजूर और अखरोट", iron: true },
    { en: "Fresh Seasonal Fruit (Apple/Pomegranate)", hi: "अनार/सेब फल", iron: true },
    { en: "Roasted Makhana (Fox Nuts)", hi: "रोस्टेड मखाना (कैल्शियम)", calcium: true }
  ]
};

export default function DailyMealTracker({ 
  motherId, 
  gestationalWeeks = 24, 
  lang = 'en', 
  onDietLogged,
  currentUser 
}) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [breakfast, setBreakfast] = useState('');
  const [lunch, setLunch] = useState('');
  const [dinner, setDinner] = useState('');
  const [snacks, setSnacks] = useState('');
  const [waterGlasses, setWaterGlasses] = useState(8);
  const [hadIronRich, setHadIronRich] = useState(false);
  const [hadProtein, setHadProtein] = useState(false);
  const [hadCalcium, setHadCalcium] = useState(false);
  const [notes, setNotes] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');
  
  const [historyLogs, setHistoryLogs] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [activeVoiceMeal, setActiveVoiceMeal] = useState(null); // 'breakfast'|'lunch'|'dinner'|'snacks'
  const [isSpeakingAdvice, setIsSpeakingAdvice] = useState(false);
  const recognitionRef = useRef(null);

  // Load today's log and recent logs on mount or date change
  useEffect(() => {
    if (motherId) {
      loadDietData();
    }
  }, [motherId, selectedDate]);

  const loadDietData = async () => {
    setLoading(true);
    setSaveError('');
    try {
      const logs = await fetchMotherDietLogs(motherId);
      setHistoryLogs(logs || []);

      // Find log matching selectedDate
      const matching = (logs || []).find(l => l.log_date === selectedDate);
      if (matching) {
        setBreakfast(matching.breakfast || '');
        setLunch(matching.lunch || '');
        setDinner(matching.dinner || '');
        setSnacks(matching.snacks || '');
        setWaterGlasses(matching.water_glasses ?? 8);
        setHadIronRich(matching.had_iron_rich_food ?? false);
        setHadProtein(matching.had_protein ?? false);
        setHadCalcium(matching.had_calcium ?? false);
        setNotes(matching.notes || '');
      } else {
        // Reset for empty day
        setBreakfast('');
        setLunch('');
        setDinner('');
        setSnacks('');
        setWaterGlasses(8);
        setHadIronRich(false);
        setHadProtein(false);
        setHadCalcium(false);
        setNotes('');
      }
    } catch (e) {
      console.error("Error loading diet data:", e);
    } finally {
      setLoading(false);
    }
  };

  // Auto-detect nutritional keywords in meal inputs
  useEffect(() => {
    const combined = `${breakfast} ${lunch} ${dinner} ${snacks}`.toLowerCase();
    
    // Iron detection
    const ironKeywords = ['palak', 'spinach', 'gud', 'jaggery', 'dates', 'khajoor', 'beetroot', 'methi', 'पालक', 'गुड़', 'खजूर', 'अनार', 'मेथी', 'chana'];
    if (ironKeywords.some(k => combined.includes(k))) {
      setHadIronRich(true);
    }

    // Protein detection
    const proteinKeywords = ['dal', 'egg', 'paneer', 'sprouts', 'chicken', 'fish', 'soya', 'daliya', 'दाल', 'अंडा', 'पनीर', 'अंकुरित', 'सोया'];
    if (proteinKeywords.some(k => combined.includes(k))) {
      setHadProtein(true);
    }

    // Calcium detection
    const calciumKeywords = ['milk', 'curd', 'dahi', 'paneer', 'ragi', 'chaas', 'buttermilk', 'makhana', 'दूध', 'दही', 'छाछ', 'रागी', 'मखाना'];
    if (calciumKeywords.some(k => combined.includes(k))) {
      setHadCalcium(true);
    }
  }, [breakfast, lunch, dinner, snacks]);

  // Voice dictation toggle
  const toggleVoiceInput = (mealKey) => {
    if (activeVoiceMeal === mealKey) {
      stopVoiceInput();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(lang === 'hi' ? "आपके ब्राउज़र में वॉयस इनपुट समर्थित नहीं है।" : "Voice input is not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => {
        setActiveVoiceMeal(mealKey);
      };

      recognition.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        if (spoken) {
          appendPreset(mealKey, spoken);
        }
      };

      recognition.onerror = (e) => {
        console.warn("Speech error:", e);
        setActiveVoiceMeal(null);
      };

      recognition.onend = () => {
        setActiveVoiceMeal(null);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error(err);
      setActiveVoiceMeal(null);
    }
  };

  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setActiveVoiceMeal(null);
  };

  // Add preset text to a meal
  const appendPreset = (mealKey, text) => {
    if (mealKey === 'breakfast') {
      setBreakfast(prev => prev ? `${prev}, ${text}` : text);
    } else if (mealKey === 'lunch') {
      setLunch(prev => prev ? `${prev}, ${text}` : text);
    } else if (mealKey === 'dinner') {
      setDinner(prev => prev ? `${prev}, ${text}` : text);
    } else if (mealKey === 'snacks') {
      setSnacks(prev => prev ? `${prev}, ${text}` : text);
    }
  };

  // Save handler
  const handleSave = async () => {
    if (!motherId) return;
    setSaving(true);
    setSaveError('');
    setSaveSuccess(false);

    try {
      const payload = {
        log_date: selectedDate,
        breakfast: breakfast.trim(),
        lunch: lunch.trim(),
        dinner: dinner.trim(),
        snacks: snacks.trim(),
        water_glasses: waterGlasses,
        had_iron_rich_food: hadIronRich,
        had_protein: hadProtein,
        had_calcium: hadCalcium,
        notes: notes.trim()
      };

      const result = await logMotherDiet(motherId, payload);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
      
      // Refresh list
      loadDietData();
      if (onDietLogged) onDietLogged(result);
    } catch (err) {
      setSaveError(err.message || "Failed to save daily meals");
    } finally {
      setSaving(false);
    }
  };

  // Calculate meal completion count
  const completedCount = [breakfast, lunch, dinner].filter(m => m.trim().length > 0).length;

  // AI Nutritional advice generator
  const getNutritionFeedback = () => {
    const isToday = selectedDate === todayStr;
    const tips = [];

    if (completedCount === 3) {
      tips.push(lang === 'hi' 
        ? "शानदार! आपने आज तीनों मुख्य भोजन (नाश्ता, दोपहर, रात) दर्ज किए हैं।" 
        : "Excellent! You have logged all 3 primary meals (Breakfast, Lunch, Dinner).");
    } else if (completedCount === 2) {
      tips.push(lang === 'hi' 
        ? "2 भोजन दर्ज हो चुके हैं। कृपया छूटे हुए भोजन का सेवन सुनिश्चित करें।" 
        : "2 meals recorded. Don't skip meals to maintain steady maternal blood glucose.");
    } else if (completedCount === 1) {
      tips.push(lang === 'hi' 
        ? "केवल 1 भोजन दर्ज है। समय पर पोषक आहार शिशु के वजन विकास के लिए अत्यंत जरूरी है।" 
        : "1 meal recorded. Regular small meals prevent maternal acidity and nourish your baby.");
    } else {
      tips.push(lang === 'hi' 
        ? "आज का भोजन दर्ज करें ताकि आशा कार्यकर्ता आपके पोषण की निगरानी कर सकें।" 
        : "Log today's meals so your ASHA worker can monitor your prenatal nutritional health.");
    }

    if (hadIronRich) {
      tips.push(lang === 'hi' ? "✓ आयरन-युक्त आहार शामिल है (खून की कमी से बचाव)।" : "✓ Iron-rich foods included (guards against gestational anemia).");
    } else {
      tips.push(lang === 'hi' ? "⚠️ सुझाव: पालक, गुड़, भुना चना या खजूर खाएं।" : "⚠️ Tip: Add spinach (palak), jaggery, chana or dates for iron.");
    }

    if (hadProtein) {
      tips.push(lang === 'hi' ? "✓ प्रोटीन आहार शामिल है (शिशु अंग निर्माण हेतु)।" : "✓ High-protein foods included (fuels fetal organ growth).");
    }

    if (waterGlasses < 8) {
      tips.push(lang === 'hi' ? "💧 पानी कम है। दिन में 8-10 गिलास पानी/नारियल पानी पिएं।" : "💧 Hydration alert: Aim for 8-10 glasses of water/coconut water daily.");
    } else {
      tips.push(lang === 'hi' ? "💧 पर्याप्त जलपान स्तर बना हुआ है।" : "💧 Hydration target reached!");
    }

    return tips;
  };

  const adviceList = getNutritionFeedback();

  const handleAudioAdvice = () => {
    if (isSpeakingAdvice) {
      stopSpeaking();
      setIsSpeakingAdvice(false);
    } else {
      const fullText = adviceList.join(". ");
      speakText(fullText, lang, () => setIsSpeakingAdvice(true), () => setIsSpeakingAdvice(false));
    }
  };

  return (
    <div className="daily-meal-tracker-container" style={{
      background: 'linear-gradient(145deg, #ffffff, #fffbfb)',
      borderRadius: '20px',
      border: '1px solid #fecdd3',
      boxShadow: '0 8px 24px rgba(244, 63, 94, 0.08)',
      padding: '1.5rem',
      position: 'relative'
    }}>
      {/* Tracker Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #fce7f3', paddingBottom: '1.2rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #f43f5e, #be123c)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(225, 29, 72, 0.25)'
          }}>
            <Utensils size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.22rem', color: '#0f172a', fontWeight: '800' }}>
                {lang === 'hi' ? "दैनिक आहार एवं पोषण डायरी" : "Daily Food & Meal Intake Log"}
              </h3>
              <span style={{
                background: completedCount === 3 ? '#dcfce7' : '#fef3c7',
                color: completedCount === 3 ? '#15803d' : '#b45309',
                fontSize: '0.72rem',
                fontWeight: '800',
                padding: '2px 8px',
                borderRadius: '9999px',
                border: `1px solid ${completedCount === 3 ? '#bbf7d0' : '#fde68a'}`
              }}>
                {completedCount}/3 {lang === 'hi' ? "भोजन दर्ज" : "Meals Logged"}
              </span>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.82rem', marginTop: '0.15rem' }}>
              {lang === 'hi' 
                ? "नाश्ता, दोपहर और रात का भोजन दर्ज करें — यह जानकारी आपकी आशा कार्यकर्ता को दिखेगी" 
                : "Log your daily meals — instantly shared with your ASHA worker for maternal care"}
            </p>
          </div>
        </div>

        {/* Date Selector & History Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#f8fafc', padding: '0.4rem 0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <Calendar size={15} color="#e11d48" />
            <input 
              type="date"
              value={selectedDate}
              max={todayStr}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                fontWeight: '700',
                fontSize: '0.82rem',
                color: '#1e293b',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowHistory(!showHistory)}
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <History size={15} color="#475569" />
            <span>{showHistory ? (lang === 'hi' ? "छुपाएं" : "Hide History") : (lang === 'hi' ? "पिछला इतिहास" : "Diet History")}</span>
          </button>
        </div>
      </div>

      {/* Past History Timeline Drawer (Expandable) */}
      {showHistory && (
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: '1rem',
          marginBottom: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#334155', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <History size={16} color="#059669" />
              <span>{lang === 'hi' ? "हाल के आहार रिकॉर्ड्स (आशा कार्यकर्ता के साथ साझा)" : "Recent Meal Intake Records (Visible to ASHA Worker)"}</span>
            </h4>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{historyLogs.length} days logged</span>
          </div>

          {historyLogs.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem', padding: '1rem' }}>
              {lang === 'hi' ? "अभी कोई पिछला आहार रिकॉर्ड नहीं है।" : "No previous meal records found. Start logging below!"}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.75rem' }}>
              {historyLogs.slice(0, 6).map((log) => (
                <div 
                  key={log.id}
                  onClick={() => setSelectedDate(log.log_date)}
                  style={{
                    background: log.log_date === selectedDate ? '#fff1f2' : 'white',
                    border: `1px solid ${log.log_date === selectedDate ? '#f43f5e' : '#cbd5e1'}`,
                    borderRadius: '10px',
                    padding: '0.75rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: '800', fontSize: '0.84rem', color: '#0f172a' }}>{log.log_date}</span>
                    <span style={{ fontSize: '0.72rem', background: '#e0f2fe', color: '#0369a1', padding: '1px 6px', borderRadius: '4px', fontWeight: '700' }}>
                      💧 {log.water_glasses || 8} gl
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div><strong>🌅 {lang === 'hi' ? 'नाश्ता:' : 'Bfast:'}</strong> {log.breakfast || '—'}</div>
                    <div><strong>☀️ {lang === 'hi' ? 'दोपहर:' : 'Lunch:'}</strong> {log.lunch || '—'}</div>
                    <div><strong>🌙 {lang === 'hi' ? 'रात:' : 'Dinner:'}</strong> {log.dinner || '—'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                    {log.had_iron_rich_food && <span style={{ fontSize: '0.65rem', background: '#fee2e2', color: '#b91c1c', padding: '1px 5px', borderRadius: '4px', fontWeight: '700' }}>🥬 Iron</span>}
                    {log.had_protein && <span style={{ fontSize: '0.65rem', background: '#dbeafe', color: '#1d4ed8', padding: '1px 5px', borderRadius: '4px', fontWeight: '700' }}>🥚 Protein</span>}
                    {log.had_calcium && <span style={{ fontSize: '0.65rem', background: '#e0e7ff', color: '#4338ca', padding: '1px 5px', borderRadius: '4px', fontWeight: '700' }}>🥛 Calcium</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Meal Cards Grid: Breakfast, Lunch, Dinner, Snacks */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
        
        {/* 1. BREAKFAST */}
        <div style={{
          background: breakfast.trim() ? '#f0fdf4' : '#ffffff',
          border: `1.5px solid ${breakfast.trim() ? '#86efac' : '#e2e8f0'}`,
          borderRadius: '16px',
          padding: '1.1rem',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.2s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ffedd5', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Coffee size={18} />
              </div>
              <div>
                <strong style={{ fontSize: '0.94rem', color: '#1e293b' }}>
                  {lang === 'hi' ? "सुबह का नाश्ता" : "Breakfast"}
                </strong>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>7:30 AM - 9:30 AM</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                type="button"
                onClick={() => toggleVoiceInput('breakfast')}
                style={{
                  border: 'none',
                  background: activeVoiceMeal === 'breakfast' ? '#dc2626' : '#f1f5f9',
                  color: activeVoiceMeal === 'breakfast' ? 'white' : '#475569',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  animation: activeVoiceMeal === 'breakfast' ? 'pulse-sos 1.2s infinite' : 'none'
                }}
                title={lang === 'hi' ? "बोलकर दर्ज करें" : "Speak to record"}
              >
                {activeVoiceMeal === 'breakfast' ? <MicOff size={14} /> : <Mic size={14} />}
              </button>
              {breakfast.trim() ? (
                <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <CheckCircle2 size={13} /> {lang === 'hi' ? "दर्ज" : "Logged"}
                </span>
              ) : (
                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                  {lang === 'hi' ? "लंबित" : "Pending"}
                </span>
              )}
            </div>
          </div>

          <textarea
            rows={2}
            value={breakfast}
            onChange={(e) => setBreakfast(e.target.value)}
            placeholder={lang === 'hi' ? "जैसे: पोहा, 2 उबले अंडे और दूध..." : "e.g., Poha, 2 boiled eggs and glass of milk..."}
            style={{
              width: '100%',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              padding: '0.6rem 0.75rem',
              fontSize: '0.84rem',
              resize: 'none',
              marginBottom: '0.6rem',
              background: '#ffffff'
            }}
          />

          {/* Quick preset badges */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: 'auto' }}>
            {MEAL_PRESETS.breakfast.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => appendPreset('breakfast', lang === 'hi' ? item.hi : item.en)}
                style={{
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#475569',
                  fontSize: '0.72rem',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                + {lang === 'hi' ? item.hi : item.en}
              </button>
            ))}
          </div>
        </div>

        {/* 2. LUNCH */}
        <div style={{
          background: lunch.trim() ? '#f0fdf4' : '#ffffff',
          border: `1.5px solid ${lunch.trim() ? '#86efac' : '#e2e8f0'}`,
          borderRadius: '16px',
          padding: '1.1rem',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.2s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#fef08a', color: '#ca8a04', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sun size={18} />
              </div>
              <div>
                <strong style={{ fontSize: '0.94rem', color: '#1e293b' }}>
                  {lang === 'hi' ? "दोपहर का भोजन" : "Lunch"}
                </strong>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>12:30 PM - 2:00 PM</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                type="button"
                onClick={() => toggleVoiceInput('lunch')}
                style={{
                  border: 'none',
                  background: activeVoiceMeal === 'lunch' ? '#dc2626' : '#f1f5f9',
                  color: activeVoiceMeal === 'lunch' ? 'white' : '#475569',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  animation: activeVoiceMeal === 'lunch' ? 'pulse-sos 1.2s infinite' : 'none'
                }}
                title={lang === 'hi' ? "बोलकर दर्ज करें" : "Speak to record"}
              >
                {activeVoiceMeal === 'lunch' ? <MicOff size={14} /> : <Mic size={14} />}
              </button>
              {lunch.trim() ? (
                <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <CheckCircle2 size={13} /> {lang === 'hi' ? "दर्ज" : "Logged"}
                </span>
              ) : (
                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                  {lang === 'hi' ? "लंबित" : "Pending"}
                </span>
              )}
            </div>
          </div>

          <textarea
            rows={2}
            value={lunch}
            onChange={(e) => setLunch(e.target.value)}
            placeholder={lang === 'hi' ? "जैसे: 2 रोटी, दाल, पालक सब्जी और दही..." : "e.g., 2 Rotis, dal, spinach vegetable and curd..."}
            style={{
              width: '100%',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              padding: '0.6rem 0.75rem',
              fontSize: '0.84rem',
              resize: 'none',
              marginBottom: '0.6rem',
              background: '#ffffff'
            }}
          />

          {/* Quick preset badges */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: 'auto' }}>
            {MEAL_PRESETS.lunch.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => appendPreset('lunch', lang === 'hi' ? item.hi : item.en)}
                style={{
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#475569',
                  fontSize: '0.72rem',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                + {lang === 'hi' ? item.hi : item.en}
              </button>
            ))}
          </div>
        </div>

        {/* 3. DINNER */}
        <div style={{
          background: dinner.trim() ? '#f0fdf4' : '#ffffff',
          border: `1.5px solid ${dinner.trim() ? '#86efac' : '#e2e8f0'}`,
          borderRadius: '16px',
          padding: '1.1rem',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.2s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Moon size={18} />
              </div>
              <div>
                <strong style={{ fontSize: '0.94rem', color: '#1e293b' }}>
                  {lang === 'hi' ? "रात का भोजन" : "Dinner"}
                </strong>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>7:30 PM - 9:00 PM</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                type="button"
                onClick={() => toggleVoiceInput('dinner')}
                style={{
                  border: 'none',
                  background: activeVoiceMeal === 'dinner' ? '#dc2626' : '#f1f5f9',
                  color: activeVoiceMeal === 'dinner' ? 'white' : '#475569',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  animation: activeVoiceMeal === 'dinner' ? 'pulse-sos 1.2s infinite' : 'none'
                }}
                title={lang === 'hi' ? "बोलकर दर्ज करें" : "Speak to record"}
              >
                {activeVoiceMeal === 'dinner' ? <MicOff size={14} /> : <Mic size={14} />}
              </button>
              {dinner.trim() ? (
                <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <CheckCircle2 size={13} /> {lang === 'hi' ? "दर्ज" : "Logged"}
                </span>
              ) : (
                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                  {lang === 'hi' ? "लंबित" : "Pending"}
                </span>
              )}
            </div>
          </div>

          <textarea
            rows={2}
            value={dinner}
            onChange={(e) => setDinner(e.target.value)}
            placeholder={lang === 'hi' ? "जैसे: मूंग दाल खिचड़ी, 1 रोटी और हल्दी दूध..." : "e.g., Moong dal khichdi, 1 roti and turmeric milk..."}
            style={{
              width: '100%',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              padding: '0.6rem 0.75rem',
              fontSize: '0.84rem',
              resize: 'none',
              marginBottom: '0.6rem',
              background: '#ffffff'
            }}
          />

          {/* Quick preset badges */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: 'auto' }}>
            {MEAL_PRESETS.dinner.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => appendPreset('dinner', lang === 'hi' ? item.hi : item.en)}
                style={{
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#475569',
                  fontSize: '0.72rem',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                + {lang === 'hi' ? item.hi : item.en}
              </button>
            ))}
          </div>
        </div>

        {/* 4. SNACKS & FLUIDS */}
        <div style={{
          background: snacks.trim() ? '#f0fdf4' : '#ffffff',
          border: `1.5px solid ${snacks.trim() ? '#86efac' : '#e2e8f0'}`,
          borderRadius: '16px',
          padding: '1.1rem',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.2s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Apple size={18} />
              </div>
              <div>
                <strong style={{ fontSize: '0.94rem', color: '#1e293b' }}>
                  {lang === 'hi' ? "फल, नाश्ता एवं जलपान" : "Snacks & Fluids"}
                </strong>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Mid-morning & 5 PM</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                type="button"
                onClick={() => toggleVoiceInput('snacks')}
                style={{
                  border: 'none',
                  background: activeVoiceMeal === 'snacks' ? '#dc2626' : '#f1f5f9',
                  color: activeVoiceMeal === 'snacks' ? 'white' : '#475569',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  animation: activeVoiceMeal === 'snacks' ? 'pulse-sos 1.2s infinite' : 'none'
                }}
                title={lang === 'hi' ? "बोलकर दर्ज करें" : "Speak to record"}
              >
                {activeVoiceMeal === 'snacks' ? <MicOff size={14} /> : <Mic size={14} />}
              </button>
              {snacks.trim() && (
                <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: '800' }}>
                  ✓
                </span>
              )}
            </div>
          </div>

          <textarea
            rows={2}
            value={snacks}
            onChange={(e) => setSnacks(e.target.value)}
            placeholder={lang === 'hi' ? "जैसे: भुना चना, नारियल पानी, खजूर..." : "e.g., Roasted chana, coconut water, dates..."}
            style={{
              width: '100%',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              padding: '0.6rem 0.75rem',
              fontSize: '0.84rem',
              resize: 'none',
              marginBottom: '0.6rem',
              background: '#ffffff'
            }}
          />

          {/* Quick preset badges */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: 'auto' }}>
            {MEAL_PRESETS.snacks.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => appendPreset('snacks', lang === 'hi' ? item.hi : item.en)}
                style={{
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#475569',
                  fontSize: '0.72rem',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                + {lang === 'hi' ? item.hi : item.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hydration & Nutrient Checkmarks Bar */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '1.1rem 1.25rem',
        marginBottom: '1.25rem',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1.5rem',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Water Intake Counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Droplet size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: '800', color: '#0f172a' }}>
              {lang === 'hi' ? "दैनिक जलपान (पानी/तरल)" : "Daily Hydration"}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
              Target: 8-10 glasses ({Math.round((waterGlasses / 8) * 100)}%)
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setWaterGlasses(Math.max(0, waterGlasses - 1))}
              style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: '800', cursor: 'pointer' }}
            >
              -
            </button>
            <span style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0284c7', minWidth: '24px', textAlign: 'center' }}>
              {waterGlasses}
            </span>
            <button
              type="button"
              onClick={() => setWaterGlasses(waterGlasses + 1)}
              style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: '800', cursor: 'pointer' }}
            >
              +
            </button>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{lang === 'hi' ? "गिलास" : "glasses"}</span>
          </div>
        </div>

        {/* Nutritional Safeguard Badges (Toggleable) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setHadIronRich(!hadIronRich)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.45rem 0.85rem',
              borderRadius: '9999px',
              border: `1.5px solid ${hadIronRich ? '#ef4444' : '#cbd5e1'}`,
              background: hadIronRich ? '#fef2f2' : '#f8fafc',
              color: hadIronRich ? '#b91c1c' : '#64748b',
              fontWeight: '700',
              fontSize: '0.78rem',
              cursor: 'pointer'
            }}
          >
            <span>🥬 {lang === 'hi' ? "आयरन युक्त आहार" : "Iron-Rich Food"}</span>
            {hadIronRich && <CheckCircle2 size={14} color="#dc2626" />}
          </button>

          <button
            type="button"
            onClick={() => setHadProtein(!hadProtein)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.45rem 0.85rem',
              borderRadius: '9999px',
              border: `1.5px solid ${hadProtein ? '#3b82f6' : '#cbd5e1'}`,
              background: hadProtein ? '#eff6ff' : '#f8fafc',
              color: hadProtein ? '#1d4ed8' : '#64748b',
              fontWeight: '700',
              fontSize: '0.78rem',
              cursor: 'pointer'
            }}
          >
            <span>🥚 {lang === 'hi' ? "प्रोटीन आहार" : "Protein Included"}</span>
            {hadProtein && <CheckCircle2 size={14} color="#2563eb" />}
          </button>

          <button
            type="button"
            onClick={() => setHadCalcium(!hadCalcium)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.45rem 0.85rem',
              borderRadius: '9999px',
              border: `1.5px solid ${hadCalcium ? '#8b5cf6' : '#cbd5e1'}`,
              background: hadCalcium ? '#f5f3ff' : '#f8fafc',
              color: hadCalcium ? '#6d28d9' : '#64748b',
              fontWeight: '700',
              fontSize: '0.78rem',
              cursor: 'pointer'
            }}
          >
            <span>🥛 {lang === 'hi' ? "कैल्शियम/दूध" : "Calcium/Dairy"}</span>
            {hadCalcium && <CheckCircle2 size={14} color="#7c3aed" />}
          </button>
        </div>
      </div>

      {/* Digestion / Appetite Notes */}
      <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#475569', marginBottom: '0.35rem' }}>
          {lang === 'hi' ? "अतिरिक्त स्वास्थ्य टिप्पणी या भूख की स्थिति (वैकल्पिक):" : "Appetite, Digestion or Cravings Notes (Optional):"}
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={lang === 'hi' ? "उदा: सुबह थोड़ी उल्टी हुई, दोपहर में अच्छी भूख लगी..." : "e.g., Mild morning nausea, took lemon water, good appetite at lunch..."}
          style={{
            width: '100%',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            padding: '0.65rem 0.9rem',
            fontSize: '0.85rem',
            background: '#ffffff'
          }}
        />
      </div>

      {/* AI Nutritionist Instant Guidance Card */}
      <div style={{
        background: 'linear-gradient(135deg, #fdf4ff 0%, #f0fdf4 100%)',
        border: '1px solid #f0abfc',
        borderRadius: '14px',
        padding: '1rem 1.25rem',
        marginBottom: '1.25rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Sparkles size={17} color="#a21caf" />
            <strong style={{ fontSize: '0.88rem', color: '#86198f' }}>
              {lang === 'hi' ? "एआई पोषण सहेली मूल्यांकन (सप्ताह " + gestationalWeeks + "):" : "AI Saheli Nutrition Evaluation (Week " + gestationalWeeks + "):"}
            </strong>
          </div>
          <button
            type="button"
            onClick={handleAudioAdvice}
            className="subtle-badge"
            style={{
              cursor: 'pointer',
              border: 'none',
              background: '#fae8ff',
              color: '#86198f',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '0.74rem',
              fontWeight: '700'
            }}
          >
            {isSpeakingAdvice ? <VolumeX size={13} /> : <Volume2 size={13} />}
            <span>{isSpeakingAdvice ? (lang === 'hi' ? 'रोकें' : 'Stop') : (lang === 'hi' ? 'सुनें' : 'Listen')}</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.82rem', color: '#334155', lineHeight: 1.4 }}>
          {adviceList.map((advice, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.35rem' }}>
              <span>•</span>
              <span>{advice}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Notifications & Error message */}
      {saveSuccess && (
        <div style={{
          background: '#dcfce7',
          border: '1px solid #86efac',
          color: '#15803d',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          marginBottom: '1rem',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontWeight: '700'
        }}>
          <CheckCircle2 size={18} />
          <span>
            {lang === 'hi' 
              ? "दैनिक आहार सफलतापूर्वक सुरक्षित हो गया! आशा कार्यकर्ता को यह रिकॉर्ड दिख जाएगा।" 
              : "Daily meals logged successfully! Your ASHA worker can now review this."}
          </span>
        </div>
      )}

      {saveError && (
        <div style={{
          background: '#fee2e2',
          border: '1px solid #fca5a5',
          color: '#b91c1c',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          marginBottom: '1rem',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={18} />
          <span>{saveError}</span>
        </div>
      )}

      {/* Save Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', alignItems: 'center' }}>
        <button
          type="button"
          onClick={loadDietData}
          className="btn btn-secondary"
          style={{ padding: '0.7rem 1.15rem', fontSize: '0.85rem' }}
          disabled={loading || saving}
        >
          {lang === 'hi' ? "रीसेट करें" : "Reset / Reload"}
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="btn btn-primary"
          style={{
            padding: '0.75rem 1.75rem',
            fontSize: '0.92rem',
            fontWeight: '800',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            background: 'linear-gradient(135deg, #e11d48, #be123c)',
            boxShadow: '0 4px 14px rgba(225, 29, 72, 0.35)'
          }}
          disabled={saving}
        >
          <CheckCircle2 size={18} />
          <span>
            {saving 
              ? (lang === 'hi' ? "सुरक्षित किया जा रहा है..." : "Saving Meals...") 
              : (lang === 'hi' ? "आज का आहार सुरक्षित करें ✓" : "Save Today's Meal Record ✓")}
          </span>
        </button>
      </div>
    </div>
  );
}
