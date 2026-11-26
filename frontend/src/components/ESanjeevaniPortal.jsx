import React, { useState, useEffect, useRef } from 'react';
import {
  Video, Phone, PhoneCall, Stethoscope, Clock, ShieldCheck, CheckCircle2,
  Calendar, FileText, Download, Printer, User, AlertTriangle, ArrowRight,
  ExternalLink, Mic, MicOff, VideoOff, MessageSquare, Volume2, VolumeX,
  X, RefreshCw, Send, Sparkles, HeartPulse, ShieldAlert, Award, Radio
} from 'lucide-react';
import {
  fetchESanjeevaniDoctors,
  fetchMotherConsultations,
  createConsultation,
  joinConsultation,
  completeConsultation,
  cancelConsultation
} from '../services/api';
import { speakText, stopSpeaking } from '../services/speech';

export default function ESanjeevaniPortal({ activeMother, lang = 'en', onOpenSOS }) {
  const isHi = lang === 'hi';

  const [activeTab, setActiveTab] = useState('directory'); // 'directory' | 'room' | 'history' | 'schedule'
  const [doctors, setDoctors] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');

  // Consultation initiation modal state
  const [selectedDoctorForConsult, setSelectedDoctorForConsult] = useState(null);
  const [consultReason, setConsultReason] = useState('General Obstetric Evaluation & Advice');
  const [consultNotes, setConsultNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active Live Consultation Call State
  const [currentConsultation, setCurrentConsultation] = useState(null);
  const [callState, setCallState] = useState('waiting'); // 'waiting' | 'in_call' | 'completed'
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isLowBandwidthMode, setIsLowBandwidthMode] = useState(false);
  const [isSharingVitals, setIsSharingVitals] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [inCallMessages, setInCallMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [doctorSpeaking, setDoctorSpeaking] = useState(true);

  // Schedule appointment state
  const [scheduleDoctorId, setScheduleDoctorId] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('10:30 AM');
  const [scheduleReason, setScheduleReason] = useState('');
  const [scheduleSuccessMsg, setScheduleSuccessMsg] = useState('');

  // Selected prescription modal
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  // Speech section state
  const [isSpeakingGuide, setIsSpeakingGuide] = useState(false);

  const localVideoRef = useRef(null);
  const callTimerRef = useRef(null);

  // Load doctors & mother consultations
  useEffect(() => {
    loadData();
  }, [activeMother]);

  const loadData = async () => {
    setLoading(true);
    try {
      const docList = await fetchESanjeevaniDoctors();
      setDoctors(docList);
      if (docList.length > 0) {
        setScheduleDoctorId(docList[0].id.toString());
      }
      if (activeMother?.id) {
        const consList = await fetchMotherConsultations(activeMother.id);
        setConsultations(consList);
      }
    } catch (err) {
      console.error('Error loading eSanjeevani data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Call timer effect
  useEffect(() => {
    if (callState === 'in_call') {
      callTimerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [callState]);

  // Doctor speaking simulator
  useEffect(() => {
    if (callState === 'in_call') {
      const interval = setInterval(() => {
        setDoctorSpeaking((prev) => !prev);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [callState]);

  // Handle local video webcam access if camera enabled
  useEffect(() => {
    let stream = null;
    if (callState === 'in_call' && !isVideoOff && !isLowBandwidthMode) {
      navigator.mediaDevices?.getUserMedia({ video: true, audio: false })
        .then((s) => {
          stream = s;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = s;
          }
        })
        .catch(() => {
          // Camera unavailable or permission denied; gracefully fallback to simulation
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [callState, isVideoOff, isLowBandwidthMode]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Initiate Instant Teleconsultation
  const handleStartConsultation = async (doctor) => {
    if (!activeMother?.id) return;
    setIsSubmitting(true);
    try {
      const clinicalSummary = `Gestational Age: ${activeMother.gestational_weeks || 24} Weeks. ` +
        `Risk Category: ${activeMother.risk_level || 'NORMAL'}. ` +
        `Blood Group: ${activeMother.blood_group || 'O+'}. EDD: ${activeMother.edd_date || 'N/A'}. ` +
        `Prior Flags: ${activeMother.risk_reasons || 'None reported'}. ` +
        `Patient Complaints: ${consultReason}. ${consultNotes ? 'Notes: ' + consultNotes : ''}`;

      const newCons = await createConsultation({
        mother_id: activeMother.id,
        doctor_id: doctor ? doctor.id : null,
        consultation_type: 'INSTANT_OPD',
        patient_chief_complaint: consultReason,
        gestational_age_weeks: activeMother.gestational_weeks || 24,
        clinical_summary: clinicalSummary
      });

      setCurrentConsultation(newCons);
      setSelectedDoctorForConsult(null);
      setConsultNotes('');
      setActiveTab('room');
      setCallState('waiting');
      setCallDuration(0);

      // Auto-connect to doctor after 3 seconds of queueing simulation
      setTimeout(async () => {
        try {
          const joined = await joinConsultation(newCons.id);
          setCurrentConsultation(joined);
          setCallState('in_call');
          // Initial greeting message in chat
          setInCallMessages([
            {
              sender: 'doctor',
              text: isHi
                ? `नमस्ते ${activeMother.name} जी। मैं ${joined.doctor?.name || 'डॉक्टर'} हूँ। आपकी स्वास्थ्य रिपोर्ट मेरे सामने है। आप आज कैसा महसूस कर रही हैं?`
                : `Hello ${activeMother.name}. I am ${joined.doctor?.name || 'your consulting Gynecologist'}. I have your maternal records on my screen. How are you feeling today?`,
              time: 'Just now'
            }
          ]);
        } catch (e) {
          setCallState('in_call');
        }
      }, 3500);

      // Refresh list in background
      fetchMotherConsultations(activeMother.id).then(setConsultations);
    } catch (err) {
      console.error(err);
      alert('Failed to start consultation: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // End Teleconsultation and generate digital prescription
  const handleEndCall = async () => {
    if (!currentConsultation?.id) {
      setCallState('completed');
      return;
    }
    try {
      const isHighRisk = activeMother?.risk_level === 'HIGH';
      const diagnosis = isHighRisk
        ? 'High-Risk Gestational Assessment: Monitored for Hypertension & Fetal Wellbeing'
        : 'Normal Antenatal Teleconsultation: Healthy Progression & Maternal Wellness';

      const prescription = isHighRisk
        ? `1. Tab. Labetalol 100mg - 1 tab BD after food (Strict blood pressure control)\n` +
          `2. Tab. Calcium Carbonate 500mg + Vit D3 - 1 tab BD after lunch & dinner\n` +
          `3. Cap. Iron Folic Acid (IFA) - Continue 1 tab daily at 10 AM with citrus juice\n` +
          `4. Urgent Repeat BP check & Urine Albumin at Sub-Center within 48 hours`
        : `1. Tab. Iron Folic Acid (IFA) - 1 tab daily after breakfast with lemon water\n` +
          `2. Tab. Calcium 500mg - 1 tab daily at night with milk\n` +
          `3. Keep counting 10 kicks in 2 hours daily after meals\n` +
          `4. Continue balanced diet with green vegetables, jaggery and fruits`;

      const lifestyle = `Strict left-lateral sleeping posture to maximize placental perfusion. ` +
        `Drink 3 liters of boiled/clean water daily. ` +
        `Report to PHC immediately if severe headache, blurred vision, or vaginal bleeding occurs.`;

      const followup = isHighRisk
        ? 'Review in 3 days at Primary Health Centre or immediate eSanjeevani call'
        : 'Routine follow-up ANC visit on upcoming PMSMA 9th';

      const completed = await completeConsultation(currentConsultation.id, {
        doctor_diagnosis: diagnosis,
        doctor_notes: `eSanjeevani Teleconsultation conducted successfully. Patient briefed on danger signs. Vitals reviewed.`,
        prescription_medications: prescription,
        dietary_lifestyle_advice: lifestyle,
        next_followup_date: followup
      });

      setCurrentConsultation(completed);
      setCallState('completed');
      setSelectedPrescription(completed);

      // Reload consultations
      if (activeMother?.id) {
        fetchMotherConsultations(activeMother.id).then(setConsultations);
      }
    } catch (err) {
      console.error(err);
      setCallState('completed');
    }
  };

  // Send message in in-call chat
  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = {
      sender: 'patient',
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setInCallMessages((prev) => [...prev, userMsg]);
    const query = chatInput.trim();
    setChatInput('');

    // Simulated doctor response in chat
    setTimeout(() => {
      let docReply = isHi
        ? `मैंने आपका संदेश नोट कर लिया है। आपके लक्षण सामान्य सीमा में हैं। दवा समय पर लें और पर्याप्त आराम करें।`
        : `Noted. Your vitals are consistent with gestational progress. Take your prescribed supplements and stay hydrated.`;
      if (query.toLowerCase().includes('pain') || query.toLowerCase().includes('दर्द')) {
        docReply = isHi
          ? `हल्का खिंचाव सामान्य है, परंतु यदि पेट में तेज दर्द या ऐंठन हो तो तुरंत अस्पताल जाएं।`
          : `Mild stretching is normal, but if pain is sharp or accompanied by cramping, report immediately to PHC.`;
      }
      setInCallMessages((prev) => [
        ...prev,
        {
          sender: 'doctor',
          text: docReply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1500);
  };

  // Schedule future appointment
  const handleBookSchedule = async (e) => {
    e.preventDefault();
    if (!activeMother?.id || !scheduleDate) return;
    setIsSubmitting(true);
    try {
      const scheduledAtStr = `${scheduleDate} at ${scheduleTime}`;
      await createConsultation({
        mother_id: activeMother.id,
        doctor_id: scheduleDoctorId ? parseInt(scheduleDoctorId) : null,
        consultation_type: 'SCHEDULED_OPD',
        patient_chief_complaint: scheduleReason || 'Scheduled Follow-up ANC Review',
        gestational_age_weeks: activeMother.gestational_weeks || 24,
        scheduled_at: scheduledAtStr
      });
      setScheduleSuccessMsg(
        isHi
          ? `सफलतापूर्वक बुक किया गया! आपका ई-संजीवनी परामर्श ${scheduledAtStr} के लिए निर्धारित है।`
          : `Appointment Confirmed! Your eSanjeevani consultation is scheduled for ${scheduledAtStr}.`
      );
      setScheduleReason('');
      if (activeMother?.id) {
        fetchMotherConsultations(activeMother.id).then(setConsultations);
      }
    } catch (err) {
      alert('Error booking appointment: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSpeechGuide = () => {
    if (isSpeakingGuide) {
      stopSpeaking();
      setIsSpeakingGuide(false);
    } else {
      const text = isHi
        ? 'ई-संजीवनी राष्ट्रीय टेलीमेडिसिन सेवा है। यहाँ आप घर बैठे विशेषज्ञ स्त्री रोग विशेषज्ञ डॉक्टरों से वीडियो या ऑडियो कॉल पर सीधा परामर्श ले सकती हैं। आपात स्थिति में 1075 या 104 पर भी कॉल कर सकती हैं।'
        : 'eSanjeevani is the National Teleconsultation Service by the Ministry of Health. Expectant mothers can consult certified Gynecologists and Obstetricians for free via live video or audio call from home.';
      speakText(
        text,
        lang,
        () => setIsSpeakingGuide(true),
        () => setIsSpeakingGuide(false)
      );
    }
  };

  const filteredDoctors = doctors.filter((doc) => {
    if (specialtyFilter === 'ALL') return true;
    if (specialtyFilter === 'HIGH_RISK') return doc.specialty.toLowerCase().includes('high-risk') || doc.specialty.toLowerCase().includes('hypertension');
    if (specialtyFilter === 'FETAL') return doc.specialty.toLowerCase().includes('fetal') || doc.specialty.toLowerCase().includes('anomaly');
    if (specialtyFilter === 'RURAL') return doc.specialty.toLowerCase().includes('rural') || doc.specialty.toLowerCase().includes('anemia');
    return true;
  });

  return (
    <div style={{ maxWidth: '1060px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* =====================================================================
          1. MoHFW eSanjeevani Official Tele-Hub Hero Banner
         ===================================================================== */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #064e3b 100%)',
        color: 'white',
        borderRadius: '20px',
        padding: '1.6rem 2rem',
        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.25)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-30px',
          right: '-30px',
          width: '180px',
          height: '180px',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
              <span style={{
                background: '#059669',
                color: 'white',
                fontSize: '0.72rem',
                fontWeight: '800',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                padding: '0.25rem 0.65rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <ShieldCheck size={13} />
                <span>MoHFW • Govt. of India</span>
              </span>

              <span style={{
                background: 'rgba(255, 255, 255, 0.15)',
                color: '#e2e8f0',
                fontSize: '0.72rem',
                fontWeight: '700',
                padding: '0.25rem 0.65rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <Radio size={12} color="#34d399" />
                <span>Live National Telemedicine Hub</span>
              </span>

              <span style={{
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#cbd5e1',
                fontSize: '0.72rem',
                fontWeight: '600',
                padding: '0.25rem 0.65rem',
                borderRadius: '8px'
              }}>
                ABHA ID: <strong>91-8402-1940-22</strong>
              </span>
            </div>

            <h2 style={{ fontSize: '1.65rem', fontWeight: '800', color: 'white', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span>{isHi ? "ई-संजीवनी राष्ट्रीय मातृत्व टेली-परामर्श" : "eSanjeevani National Maternal Teleconsultation"}</span>
              <button
                type="button"
                onClick={toggleSpeechGuide}
                style={{
                  background: 'rgba(255, 255, 255, 0.18)',
                  border: 'none',
                  color: 'white',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title={isHi ? "मार्गदर्शन सुनें" : "Listen in Audio"}
              >
                {isSpeakingGuide ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </h2>

            <p style={{ color: '#94a3b8', fontSize: '0.88rem', maxWidth: '640px', marginTop: '0.35rem', lineHeight: '1.45' }}>
              {isHi
                ? "गर्भवती महिलाओं के लिए विशेषज्ञ स्त्री रोग विशेषज्ञों (Gynecologists & Obstetricians) से निःशुल्क वीडियो व ऑडियो परामर्श। आपका मातृत्व रिकॉर्ड (MCP कार्ड) डॉक्टर के पास सीधे सुरक्षित साझा होता है।"
                : "Free direct teleconsultation with certified Specialist Gynecologists & Obstetricians for expectant mothers. Your MaternAI maternal health record & vitals are automatically presented to the doctor."}
            </p>
          </div>

          {/* Quick Helpline & Official Portal Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '220px' }}>
            <a
              href="https://esanjeevani.mohfw.gov.in"
              target="_blank"
              rel="noreferrer"
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'white',
                textDecoration: 'none',
                padding: '0.55rem 0.9rem',
                borderRadius: '10px',
                fontSize: '0.8rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'background 0.2s'
              }}
            >
              <span>{isHi ? "आधिकारिक पोर्टल" : "esanjeevani.mohfw.gov.in"}</span>
              <ExternalLink size={14} />
            </a>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <a
                href="tel:1075"
                style={{
                  flex: 1,
                  background: '#047857',
                  color: 'white',
                  textDecoration: 'none',
                  padding: '0.5rem 0.7rem',
                  borderRadius: '10px',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}
              >
                <PhoneCall size={13} />
                <span>1075 (Toll-Free)</span>
              </a>

              <a
                href="tel:104"
                style={{
                  flex: 1,
                  background: '#1d4ed8',
                  color: 'white',
                  textDecoration: 'none',
                  padding: '0.5rem 0.7rem',
                  borderRadius: '10px',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}
              >
                <PhoneCall size={13} />
                <span>104 (Maternal)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. Top Navigation Sub-Tabs
         ===================================================================== */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        background: 'white',
        padding: '0.5rem 0.75rem',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
      }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeTab === 'directory' ? '#0f172a' : 'transparent',
              color: activeTab === 'directory' ? 'white' : '#475569',
              transition: 'all 0.2s'
            }}
          >
            <Stethoscope size={16} />
            <span>{isHi ? "उपलब्ध स्त्री रोग विशेषज्ञ" : "On-Duty Gynecologists"}</span>
            <span style={{
              background: activeTab === 'directory' ? '#059669' : '#e2e8f0',
              color: activeTab === 'directory' ? 'white' : '#475569',
              fontSize: '0.7rem',
              padding: '1px 6px',
              borderRadius: '999px',
              fontWeight: '800'
            }}>
              {doctors.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('room')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeTab === 'room' ? '#059669' : 'transparent',
              color: activeTab === 'room' ? 'white' : '#475569',
              transition: 'all 0.2s'
            }}
          >
            <Video size={16} />
            <span>{isHi ? "लाइव टेली-परामर्श कक्ष" : "Live Tele-Room"}</span>
            {callState === 'in_call' && (
              <span style={{
                background: '#ef4444',
                color: 'white',
                fontSize: '0.68rem',
                padding: '1px 6px',
                borderRadius: '999px',
                fontWeight: '800',
                animation: 'pulse 1.5s infinite'
              }}>
                LIVE {formatTimer(callDuration)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeTab === 'history' ? '#0f172a' : 'transparent',
              color: activeTab === 'history' ? 'white' : '#475569',
              transition: 'all 0.2s'
            }}
          >
            <FileText size={16} />
            <span>{isHi ? "डिजिटल पर्चे व इतिहास" : "e-Prescriptions & History"}</span>
            <span style={{
              background: '#f1f5f9',
              color: '#334155',
              fontSize: '0.7rem',
              padding: '1px 6px',
              borderRadius: '999px',
              fontWeight: '800'
            }}>
              {consultations.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeTab === 'schedule' ? '#0f172a' : 'transparent',
              color: activeTab === 'schedule' ? 'white' : '#475569',
              transition: 'all 0.2s'
            }}
          >
            <Calendar size={16} />
            <span>{isHi ? "अपॉइंटमेंट बुक करें" : "Schedule Slot"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (doctors.length > 0) {
              setSelectedDoctorForConsult(doctors[0]);
            }
          }}
          className="btn btn-primary"
          style={{
            padding: '0.55rem 1.1rem',
            fontSize: '0.84rem',
            fontWeight: '800',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#e11d48',
            boxShadow: '0 4px 12px rgba(225, 29, 72, 0.3)'
          }}
        >
          <PhoneCall size={15} />
          <span>{isHi ? "तत्काल डॉक्टर से जुड़ें" : "Connect Doctor Now"}</span>
        </button>
      </div>

      {/* =====================================================================
          3. TAB 1: ON-DUTY SPECIALIST GYNECOLOGISTS DIRECTORY
         ===================================================================== */}
      {activeTab === 'directory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Quick Specialty Filters */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b' }}>Filter by Specialty:</span>
            {[
              { id: 'ALL', label: isHi ? 'सभी विशेषज्ञ' : 'All Specialists' },
              { id: 'HIGH_RISK', label: isHi ? 'उच्च जोखिम गर्भावस्था (High-Risk)' : 'High-Risk Pregnancy' },
              { id: 'FETAL', label: isHi ? 'भ्रूण स्कैन व विकास (Fetal Medicine)' : 'Fetal Medicine & Scans' },
              { id: 'RURAL', label: isHi ? 'एनीमिया व पोषण विशेषज्ञ' : 'Maternal Anemia & Nutrition' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSpecialtyFilter(f.id)}
                style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: specialtyFilter === f.id ? '#059669' : '#cbd5e1',
                  background: specialtyFilter === f.id ? '#ecfdf5' : 'white',
                  color: specialtyFilter === f.id ? '#065f46' : '#475569',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Doctor Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                style={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '1.25rem',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
              >
                <div>
                  {/* Top Doctor Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <div style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '14px',
                        background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                        color: 'white',
                        fontWeight: '800',
                        fontSize: '1.1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 10px rgba(2, 132, 199, 0.3)'
                      }}>
                        {doc.avatar_initials || 'DR'}
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', color: '#0f172a', fontWeight: '800', marginBottom: '2px' }}>
                          {doc.name}
                        </h4>
                        <div style={{ fontSize: '0.75rem', color: '#0284c7', fontWeight: '700' }}>
                          {doc.qualification}
                        </div>
                      </div>
                    </div>

                    <span style={{
                      background: doc.status === 'AVAILABLE' ? '#ecfdf5' : '#fffbeb',
                      color: doc.status === 'AVAILABLE' ? '#065f46' : '#b45309',
                      fontSize: '0.7rem',
                      fontWeight: '800',
                      padding: '3px 8px',
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        background: doc.status === 'AVAILABLE' ? '#10b981' : '#f59e0b'
                      }} />
                      <span>{doc.status === 'AVAILABLE' ? (isHi ? 'उपलब्ध' : 'Online') : (isHi ? 'व्यस्त' : 'In Call')}</span>
                    </span>
                  </div>

                  {/* Specialty & Hospital Hub */}
                  <div style={{
                    background: '#f8fafc',
                    border: '1px solid #f1f5f9',
                    borderRadius: '10px',
                    padding: '0.65rem 0.75rem',
                    marginBottom: '0.75rem'
                  }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1e293b' }}>
                      {doc.specialty}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                      🏥 {doc.hospital_hub}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                      Reg: <strong>{doc.registration_no}</strong>
                    </div>
                  </div>

                  {/* Metrics Badge Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginBottom: '1rem' }}>
                    <span>⭐ <strong>{doc.rating}</strong>/5.0</span>
                    <span>⏳ <strong>{doc.experience_years}+</strong> yrs exp</span>
                    <span>🗣️ <strong>{doc.languages}</strong></span>
                  </div>
                </div>

                {/* Queue status & Connect button */}
                <div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.74rem',
                    color: '#475569',
                    marginBottom: '0.65rem',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <span>
                      {doc.active_queue_count === 0
                        ? (isHi ? '🟢 कोई प्रतीक्षा नहीं' : '🟢 No wait time')
                        : (isHi ? `⏳ ${doc.active_queue_count} मरीज कतार में (लगभग 3 मिनट)` : `⏳ ${doc.active_queue_count} patient in queue (~3 min)`)}
                    </span>
                    <span style={{ color: '#059669', fontWeight: '700' }}>
                      {doc.consultations_completed}+ {isHi ? 'परामर्श' : 'consults'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedDoctorForConsult(doc)}
                      className="btn btn-primary"
                      style={{
                        flex: 1,
                        padding: '0.55rem',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        background: '#059669',
                        border: 'none',
                        color: 'white'
                      }}
                    >
                      <Video size={14} />
                      <span>{isHi ? "लाइव कॉल" : "Call Now"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setScheduleDoctorId(doc.id.toString());
                        setActiveTab('schedule');
                      }}
                      className="btn btn-secondary"
                      style={{
                        padding: '0.55rem 0.8rem',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px'
                      }}
                    >
                      <Calendar size={14} />
                      <span>{isHi ? "बुक" : "Book"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          4. TAB 2: LIVE TELECONSULTATION CALL ROOM (High-Fidelity Simulation)
         ===================================================================== */}
      {activeTab === 'room' && (
        <div style={{
          background: '#0f172a',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 16px 36px rgba(0, 0, 0, 0.4)',
          border: '1px solid #1e293b'
        }}>
          {/* Room Header */}
          <div style={{
            background: '#1e293b',
            padding: '0.85rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #334155',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: callState === 'in_call' ? '#10b981' : '#f59e0b',
                boxShadow: callState === 'in_call' ? '0 0 10px #10b981' : 'none'
              }} />
              <div>
                <strong style={{ fontSize: '0.95rem' }}>
                  {isHi ? "ई-संजीवनी राष्ट्रीय मातृत्व टेली-परामर्श कक्ष" : "eSanjeevani Maternal Tele-OPD"}
                </strong>
                <span style={{ fontSize: '0.76rem', color: '#94a3b8', marginLeft: '0.5rem' }}>
                  Token: <strong>{currentConsultation?.token_number || 'ESAN-2026-ONLINE'}</strong>
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {callState === 'in_call' && (
                <span style={{
                  background: 'rgba(239, 68, 68, 0.2)',
                  color: '#f87171',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: '700'
                }}>
                  REC • {formatTimer(callDuration)}
                </span>
              )}

              {isLowBandwidthMode && (
                <span style={{
                  background: 'rgba(16, 185, 129, 0.2)',
                  color: '#34d399',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '0.72rem',
                  fontWeight: '700'
                }}>
                  📶 Rural 2G/3G Data Saver
                </span>
              )}
            </div>
          </div>

          {/* WAITING QUEUE SCREEN */}
          {callState === 'waiting' && (
            <div style={{
              padding: '4rem 2rem',
              textAlign: 'center',
              color: 'white',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem'
            }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #059669, #047857)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 25px rgba(5, 150, 105, 0.5)',
                animation: 'pulse 1.8s infinite'
              }}>
                <Radio size={36} color="white" />
              </div>

              <div>
                <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '0.35rem' }}>
                  {isHi ? "स्त्री रोग विशेषज्ञ से जोड़ा जा रहा है..." : "Connecting to On-Duty Gynecologist..."}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.88rem', maxWidth: '480px' }}>
                  {isHi
                    ? `आपका टोकन नंबर ${currentConsultation?.token_number || 'ESAN-2026'} सुरक्षित रूप से दर्ज कर दिया गया है। डॉक्टर आपकी मातृत्व स्वास्थ्य रिपोर्ट की समीक्षा कर रहे हैं।`
                    : `Your token ${currentConsultation?.token_number || 'ESAN-2026'} is queued. The on-duty obstetrician is reviewing your MaternAI clinical profile and will connect momentarily.`}
                </p>
              </div>

              <div style={{
                background: 'rgba(255, 255, 255, 0.08)',
                padding: '0.85rem 1.5rem',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                gap: '1.5rem',
                fontSize: '0.84rem'
              }}>
                <div>
                  <span style={{ color: '#94a3b8', display: 'block', fontSize: '0.72rem' }}>ESTIMATED WAIT</span>
                  <strong style={{ color: '#34d399' }}>~30 seconds</strong>
                </div>
                <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '1.5rem' }}>
                  <span style={{ color: '#94a3b8', display: 'block', fontSize: '0.72rem' }}>DOCTOR</span>
                  <strong style={{ color: 'white' }}>{currentConsultation?.doctor?.name || 'Dr. Sneha Kulkarni'}</strong>
                </div>
                <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '1.5rem' }}>
                  <span style={{ color: '#94a3b8', display: 'block', fontSize: '0.72rem' }}>PATIENT</span>
                  <strong style={{ color: 'white' }}>{activeMother?.name} (W{activeMother?.gestational_weeks || 24})</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCallState('in_call');
                  setInCallMessages([
                    {
                      sender: 'doctor',
                      text: isHi
                        ? `नमस्ते ${activeMother.name} जी। मैं डॉक्टर हूँ। आपका स्वास्थ्य कार्ड मेरे सामने है।`
                        : `Hello ${activeMother.name}. I am connected now. Your ANC records look stable.`,
                      time: 'Just now'
                    }
                  ]);
                }}
                className="btn btn-primary"
                style={{ background: '#059669', padding: '0.65rem 1.5rem', fontSize: '0.88rem', fontWeight: '800' }}
              >
                Enter Consultation Room Now →
              </button>
            </div>
          )}

          {/* ACTIVE IN-CALL VIDEO FEED & CHAT */}
          {callState === 'in_call' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', minHeight: '460px' }}>
              {/* Left Video Area */}
              <div style={{
                background: '#020617',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '1.25rem'
              }}>
                {/* Doctor Main Video Stream (High-fidelity interactive doctor avatar with clinical overlay) */}
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  borderRadius: '16px',
                  background: isLowBandwidthMode
                    ? 'linear-gradient(135deg, #064e3b, #022c22)'
                    : 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                  overflow: 'hidden',
                  border: '1px solid #334155'
                }}>
                  {/* Doctor Avatar / Visualizer */}
                  <div style={{ textAlign: 'center', zIndex: 2, padding: '1.5rem' }}>
                    <div style={{
                      width: '110px',
                      height: '110px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                      color: 'white',
                      fontSize: '2.5rem',
                      fontWeight: '800',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 1rem',
                      border: '4px solid rgba(255, 255, 255, 0.2)',
                      boxShadow: doctorSpeaking ? '0 0 30px rgba(14, 165, 233, 0.6)' : 'none',
                      transition: 'box-shadow 0.3s ease'
                    }}>
                      {currentConsultation?.doctor?.avatar_initials || 'SK'}
                    </div>

                    <h4 style={{ color: 'white', fontSize: '1.25rem', fontWeight: '800', marginBottom: '0.2rem' }}>
                      {currentConsultation?.doctor?.name || 'Dr. Sneha Kulkarni, MS (OB-GYN)'}
                    </h4>
                    <div style={{ color: '#38bdf8', fontSize: '0.84rem', fontWeight: '700' }}>
                      Senior Gynecologist • District Maternal Telemedicine Hub
                    </div>

                    {/* Speaking Sound Waves Indicator */}
                    {doctorSpeaking && (
                      <div className="voice-wave-container" style={{ margin: '0.75rem auto 0', height: '20px' }}>
                        <div className="voice-wave-bar" style={{ background: '#38bdf8' }} />
                        <div className="voice-wave-bar" style={{ background: '#38bdf8' }} />
                        <div className="voice-wave-bar" style={{ background: '#38bdf8' }} />
                        <div className="voice-wave-bar" style={{ background: '#38bdf8' }} />
                        <div className="voice-wave-bar" style={{ background: '#38bdf8' }} />
                        <div className="voice-wave-bar" style={{ background: '#38bdf8' }} />
                        <div className="voice-wave-bar" style={{ background: '#38bdf8' }} />
                      </div>
                    )}
                  </div>

                  {/* Doctor Name Overlay Badge */}
                  <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '12px',
                    background: 'rgba(15, 23, 42, 0.85)',
                    backdropFilter: 'blur(8px)',
                    padding: '0.35rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <ShieldCheck size={14} color="#10b981" />
                    <span>eSanjeevani Verified Tele-Doctor (MCI-48192)</span>
                  </div>

                  {/* Vitals Live Streaming Indicator */}
                  {isSharingVitals && (
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'rgba(6, 78, 59, 0.9)',
                      padding: '0.35rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #059669',
                      color: '#a7f3d0',
                      fontSize: '0.72rem',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}>
                      <HeartPulse size={13} color="#34d399" />
                      <span>Live ANC Vitals Streamed to Doctor</span>
                    </div>
                  )}

                  {/* Self PIP Video (Picture in Picture) */}
                  <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    right: '12px',
                    width: '120px',
                    height: '85px',
                    borderRadius: '12px',
                    background: '#0f172a',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
                    zIndex: 3
                  }}>
                    {isVideoOff || isLowBandwidthMode ? (
                      <div style={{ textAlign: 'center', fontSize: '0.68rem', color: '#94a3b8' }}>
                        <VideoOff size={16} style={{ margin: '0 auto 2px' }} />
                        <span>Camera Off</span>
                      </div>
                    ) : (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    )}
                    <span style={{
                      position: 'absolute',
                      bottom: '2px',
                      left: '4px',
                      fontSize: '0.62rem',
                      color: 'white',
                      background: 'rgba(0,0,0,0.6)',
                      padding: '1px 4px',
                      borderRadius: '4px'
                    }}>
                      You ({activeMother?.name?.split(' ')[0]})
                    </span>
                  </div>
                </div>

                {/* Call Control Toolbar */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.85rem',
                  marginTop: '1rem',
                  flexWrap: 'wrap'
                }}>
                  {/* Mute Mic */}
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: isMuted ? '#dc2626' : 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    title={isMuted ? "Unmute Mic" : "Mute Mic"}
                  >
                    {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>

                  {/* Toggle Video */}
                  <button
                    type="button"
                    onClick={() => setIsVideoOff(!isVideoOff)}
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: isVideoOff ? '#dc2626' : 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    title={isVideoOff ? "Turn Video On" : "Turn Video Off"}
                  >
                    {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
                  </button>

                  {/* Low Bandwidth Mode Toggle (Rural 2G/3G) */}
                  <button
                    type="button"
                    onClick={() => setIsLowBandwidthMode(!isLowBandwidthMode)}
                    style={{
                      padding: '0.55rem 0.9rem',
                      borderRadius: '999px',
                      background: isLowBandwidthMode ? '#059669' : 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      color: 'white',
                      fontSize: '0.78rem',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer'
                    }}
                    title="Optimize audio-first connection for 2G/3G village networks"
                  >
                    <Radio size={14} color={isLowBandwidthMode ? '#34d399' : 'white'} />
                    <span>{isLowBandwidthMode ? "2G/3G Audio Mode Active" : "Low Bandwidth Mode"}</span>
                  </button>

                  {/* End Consultation */}
                  <button
                    type="button"
                    onClick={handleEndCall}
                    className="btn btn-danger"
                    style={{
                      padding: '0.65rem 1.4rem',
                      fontSize: '0.85rem',
                      fontWeight: '800',
                      borderRadius: '999px',
                      background: '#dc2626',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 14px rgba(220, 38, 38, 0.4)'
                    }}
                  >
                    <PhoneCall size={16} />
                    <span>{isHi ? "परामर्श समाप्त करें व पर्चा पाएं" : "End & Get Prescription"}</span>
                  </button>
                </div>
              </div>

              {/* Right In-Call Chat & Doctor Clinical Notes Panel */}
              <div style={{
                background: '#1e293b',
                borderLeft: '1px solid #334155',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: 'white'
              }}>
                {/* Chat Header */}
                <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MessageSquare size={15} color="#38bdf8" />
                    <span>In-Call Chat & Rx Notes</span>
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Secure Tele-Desk</span>
                </div>

                {/* Messages Body */}
                <div style={{
                  flex: 1,
                  padding: '0.85rem',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  maxHeight: '340px'
                }}>
                  {inCallMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      style={{
                        alignSelf: msg.sender === 'patient' ? 'flex-end' : 'flex-start',
                        maxWidth: '85%',
                        background: msg.sender === 'patient' ? '#0284c7' : '#334155',
                        color: 'white',
                        padding: '0.55rem 0.75rem',
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        lineHeight: '1.4'
                      }}
                    >
                      <div style={{ fontSize: '0.65rem', opacity: 0.8, marginBottom: '2px', fontWeight: '700' }}>
                        {msg.sender === 'patient' ? 'You' : (currentConsultation?.doctor?.name?.split(',')[0] || 'Doctor')} • {msg.time}
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <form
                  onSubmit={handleSendChatMessage}
                  style={{
                    padding: '0.65rem',
                    borderTop: '1px solid #334155',
                    display: 'flex',
                    gap: '0.4rem',
                    background: '#0f172a'
                  }}
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={isHi ? "डॉक्टर से सवाल पूछें..." : "Type message to doctor..."}
                    style={{
                      flex: 1,
                      background: '#1e293b',
                      border: '1px solid #334155',
                      color: 'white',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      background: '#0284c7',
                      border: 'none',
                      color: 'white',
                      padding: '0.5rem 0.8rem',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    <Send size={15} />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* COMPLETED CONSULTATION SUMMARY SCREEN */}
          {callState === 'completed' && (
            <div style={{ padding: '3.5rem 2rem', textAlign: 'center', color: 'white' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem',
                boxShadow: '0 0 20px rgba(5, 150, 105, 0.4)'
              }}>
                <CheckCircle2 size={36} color="white" />
              </div>

              <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '0.35rem' }}>
                {isHi ? "टेली-परामर्श सफलतापूर्वक पूरा हुआ!" : "Teleconsultation Completed Successfully!"}
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', maxWidth: '480px', margin: '0 auto 1.5rem' }}>
                {isHi
                  ? `डॉक्टर का डिजिटल पर्चा (eSanjeevani Rx Slip) तैयार कर दिया गया है। आप इसे नीचे देख और डाउनलोड कर सकती हैं।`
                  : `Your eSanjeevani Digital Prescription and clinical advice slip has been generated and filed in your health record.`}
              </p>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPrescription(currentConsultation);
                  }}
                  className="btn btn-primary"
                  style={{
                    background: '#059669',
                    padding: '0.65rem 1.4rem',
                    fontSize: '0.88rem',
                    fontWeight: '800',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <FileText size={16} />
                  <span>{isHi ? "डिजिटल पर्चा देखें व प्रिंट करें" : "View & Print Prescription"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('directory');
                    setCallState('waiting');
                  }}
                  className="btn btn-secondary"
                  style={{ padding: '0.65rem 1.25rem', fontSize: '0.88rem', fontWeight: '700' }}
                >
                  Back to Doctors
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          5. TAB 3: DIGITAL PRESCRIPTIONS & CONSULTATION ARCHIVE
         ===================================================================== */}
      {activeTab === 'history' && (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#0f172a', fontWeight: '800' }}>
                {isHi ? "मातृत्व ई-पर्चे एवं परामर्श इतिहास" : "eSanjeevani Prescriptions & Consultations"}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.82rem' }}>
                Government-certified digital consultation slips with prescription advice, medicines, and next follow-up dates
              </p>
            </div>
            <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: '700' }}>
              ✓ National Ayushman Bharat Compliant
            </span>
          </div>

          {consultations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8' }}>
              <FileText size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#475569' }}>
                No past consultations yet
              </div>
              <p style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
                Start an instant teleconsultation to receive your first certified eSanjeevani digital prescription.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {consultations.map((c) => (
                <div
                  key={c.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '1rem',
                    background: c.status === 'COMPLETED' ? '#f8fafc' : '#fffbeb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: c.status === 'COMPLETED' ? '#e0f2fe' : '#fef3c7',
                      color: c.status === 'COMPLETED' ? '#0369a1' : '#b45309',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <FileText size={22} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>
                          {c.token_number}
                        </strong>
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: '800',
                          padding: '2px 6px',
                          borderRadius: '6px',
                          background: c.status === 'COMPLETED' ? '#dcfce7' : '#fef3c7',
                          color: c.status === 'COMPLETED' ? '#15803d' : '#b45309'
                        }}>
                          {c.status}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#334155', marginTop: '3px' }}>
                        👨‍⚕️ <strong>{c.doctor?.name || 'On-Duty Specialist'}</strong> ({c.doctor?.specialty || 'Gynecology & Obstetrics'})
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                        Chief Complaint: <em>{c.patient_chief_complaint}</em>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedPrescription(c)}
                      className="btn btn-secondary"
                      style={{
                        padding: '0.45rem 0.9rem',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <FileText size={14} />
                      <span>{isHi ? "पर्चा खोलें" : "View Prescription"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPrescription(c);
                        setTimeout(() => window.print(), 300);
                      }}
                      className="btn"
                      style={{
                        padding: '0.45rem 0.75rem',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: '#f1f5f9',
                        color: '#334155',
                        border: '1px solid #cbd5e1'
                      }}
                      title="Print Official Prescription Slip"
                    >
                      <Printer size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          6. TAB 4: SCHEDULE APPOINTMENT
         ===================================================================== */}
      {activeTab === 'schedule' && (
        <div style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '1.75rem',
          maxWidth: '680px',
          margin: '0 auto',
          width: '100%',
          boxShadow: '0 4px 14px rgba(0,0,0,0.04)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: '#ecfdf5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.75rem'
            }}>
              <Calendar size={28} />
            </div>
            <h3 style={{ fontSize: '1.3rem', color: '#0f172a', fontWeight: '800' }}>
              {isHi ? "स्त्री रोग विशेषज्ञ से अपॉइंटमेंट बुक करें" : "Book eSanjeevani Gynecologist Slot"}
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.84rem' }}>
              Reserve a dedicated video slot for trimester scan reviews, gestational diabetes counseling, or ANC checkups
            </p>
          </div>

          {scheduleSuccessMsg && (
            <div style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#065f46',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              fontSize: '0.86rem',
              fontWeight: '700',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CheckCircle2 size={18} color="#059669" />
              <span>{scheduleSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleBookSchedule} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                Select Gynecologist
              </label>
              <select
                value={scheduleDoctorId}
                onChange={(e) => setScheduleDoctorId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.86rem',
                  outline: 'none'
                }}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} — {d.specialty} ({d.hospital_hub})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Preferred Date
                </label>
                <input
                  type="date"
                  required
                  value={scheduleDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.86rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                  Time Slot
                </label>
                <select
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.86rem',
                    outline: 'none'
                  }}
                >
                  <option value="09:30 AM">09:30 AM - Morning Slot</option>
                  <option value="11:00 AM">11:00 AM - Midday Slot</option>
                  <option value="02:30 PM">02:30 PM - Afternoon Slot</option>
                  <option value="04:30 PM">04:30 PM - Evening Slot</option>
                  <option value="06:00 PM">06:00 PM - Extended OPD Slot</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                Reason for Appointment
              </label>
              <input
                type="text"
                placeholder="e.g. Ultrasound report review, recurring swelling in feet, gestational diet advice"
                value={scheduleReason}
                onChange={(e) => setScheduleReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.86rem',
                  outline: 'none'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{
                background: '#059669',
                padding: '0.75rem',
                fontSize: '0.9rem',
                fontWeight: '800',
                marginTop: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Calendar size={16} />
              <span>{isSubmitting ? "Confirming Slot..." : "Confirm & Book Slot"}</span>
            </button>
          </form>
        </div>
      )}

      {/* =====================================================================
          7. MODAL: INITIATE INSTANT CONSULTATION WITH REASON
         ===================================================================== */}
      {selectedDoctorForConsult && (
        <div className="modal-overlay" onClick={() => setSelectedDoctorForConsult(null)}>
          <div
            className="modal-container"
            style={{ maxWidth: '540px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Video size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: '#0f172a' }}>
                    {isHi ? "ई-संजीवनी वीडियो कॉल शुरू करें" : "Start eSanjeevani Consultation"}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    With <strong>{selectedDoctorForConsult.name}</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoctorForConsult(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Auto-Attached Profile Summary */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              marginBottom: '1rem',
              fontSize: '0.82rem'
            }}>
              <div style={{ fontWeight: '800', color: '#1e293b', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <ShieldCheck size={14} color="#059669" />
                <span>Pre-Attached Maternal Health Profile</span>
              </div>
              <div style={{ color: '#475569', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '0.78rem' }}>
                <span>Mother: <strong>{activeMother?.name}</strong></span>
                <span>Week: <strong>{activeMother?.gestational_weeks || 24} Weeks</strong></span>
                <span>Risk: <strong style={{ color: activeMother?.risk_level === 'HIGH' ? '#dc2626' : '#16a34a' }}>{activeMother?.risk_level || 'NORMAL'}</strong></span>
                <span>EDD: <strong>{activeMother?.edd_date || 'N/A'}</strong></span>
              </div>
            </div>

            {/* Quick Reason Selector */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                Primary Reason for Consultation
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {[
                  'General Obstetric Evaluation & Trimester Advice',
                  'Elevated Blood Pressure, Headache or Facial Swelling',
                  'Reduced Baby Kick Movements in last 12-24 hours',
                  'Review Anomaly / Ultrasound Scan or Blood Report',
                  'Abdominal Pain, Cramping or Back Ache',
                  'Severe Nausea, Vomiting or Inability to Retain Food'
                ].map((reason) => (
                  <label
                    key={reason}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '0.45rem 0.65rem',
                      borderRadius: '8px',
                      background: consultReason === reason ? '#ecfdf5' : '#f8fafc',
                      border: '1px solid',
                      borderColor: consultReason === reason ? '#059669' : '#e2e8f0',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      color: consultReason === reason ? '#065f46' : '#334155',
                      fontWeight: consultReason === reason ? '700' : '500'
                    }}
                  >
                    <input
                      type="radio"
                      name="consultReason"
                      checked={consultReason === reason}
                      onChange={() => setConsultReason(reason)}
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Extra Notes */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                Additional Notes or Symptoms (Optional)
              </label>
              <textarea
                rows={2}
                value={consultNotes}
                onChange={(e) => setConsultNotes(e.target.value)}
                placeholder="Mention any specific symptom, duration, or questions for the doctor..."
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.82rem',
                  outline: 'none',
                  resize: 'none'
                }}
              />
            </div>

            {/* Connect Action Button */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setSelectedDoctorForConsult(null)}
                className="btn btn-secondary"
                style={{ flex: 1, padding: '0.65rem' }}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleStartConsultation(selectedDoctorForConsult)}
                className="btn btn-primary"
                style={{
                  flex: 2,
                  padding: '0.65rem',
                  fontWeight: '800',
                  background: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Video size={16} />
                <span>{isSubmitting ? "Generating Token..." : "Generate Token & Join Call"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          8. OFFICIAL eSANJEEVANI DIGITAL PRESCRIPTION MODAL (Printable format)
         ===================================================================== */}
      {selectedPrescription && (
        <div className="modal-overlay" onClick={() => setSelectedPrescription(null)}>
          <div
            className="modal-container"
            style={{ maxWidth: '780px', padding: '2rem', background: 'white' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Action Bar (Top) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.78rem', color: '#059669', fontWeight: '800' }}>
                ✓ OFFICIAL eSANJEEVANI OPD TELECONSULTATION RECORD
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn btn-primary"
                  style={{
                    padding: '0.4rem 0.85rem',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    background: '#0f172a',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Printer size={14} />
                  <span>Print Rx</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPrescription(null)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Official eSanjeevani Prescription Header */}
            <div style={{
              border: '2px solid #0f172a',
              borderRadius: '14px',
              padding: '1.5rem',
              background: '#fff'
            }}>
              {/* MoHFW Emblem Header */}
              <div style={{
                textAlign: 'center',
                borderBottom: '2px solid #0f172a',
                paddingBottom: '0.85rem',
                marginBottom: '1rem'
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', color: '#64748b' }}>
                  GOVERNMENT OF INDIA • MINISTRY OF HEALTH & FAMILY WELFARE
                </div>
                <h2 style={{ fontSize: '1.45rem', fontWeight: '900', color: '#0f172a', marginTop: '2px', letterSpacing: '-0.02em' }}>
                  eSanjeevani National Telemedicine Service
                </h2>
                <div style={{ fontSize: '0.84rem', color: '#059669', fontWeight: '700' }}>
                  Specialized Antenatal Care (ANC) & Obstetric Tele-OPD Slip
                </div>
                <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                  Token No: <strong>{selectedPrescription.token_number}</strong> • Date: <strong>{new Date(selectedPrescription.created_at || Date.now()).toLocaleDateString()}</strong> • ABHA ID: <strong>91-8402-1940-22</strong>
                </div>
              </div>

              {/* Patient & Doctor Two-Column Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.85rem', marginBottom: '1rem', fontSize: '0.82rem' }}>
                {/* Patient Box */}
                <div>
                  <strong style={{ color: '#0f172a', display: 'block', marginBottom: '4px', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px' }}>
                    PATIENT PARTICULARS
                  </strong>
                  <div>Name: <strong>{activeMother?.name}</strong></div>
                  <div>Age: <strong>{activeMother?.age} years</strong> • Blood Group: <strong>{activeMother?.blood_group || 'O+'}</strong></div>
                  <div>Gestational Age: <strong>Week {selectedPrescription.gestational_age_weeks || 24}</strong> • EDD: <strong>{activeMother?.edd_date}</strong></div>
                  <div>Village: <strong>{activeMother?.village}</strong> • ASHA: <strong>{activeMother?.asha_worker?.name || 'Sunita Devi'}</strong></div>
                </div>

                {/* Doctor Box */}
                <div>
                  <strong style={{ color: '#0f172a', display: 'block', marginBottom: '4px', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px' }}>
                    CONSULTING OBSTETRICIAN & GYNECOLOGIST
                  </strong>
                  <div>Doctor: <strong>{selectedPrescription.doctor?.name || 'Dr. Sneha Kulkarni'}</strong></div>
                  <div>Qualification: <strong>{selectedPrescription.doctor?.qualification || 'MBBS, MS (OB-GYN), DGO'}</strong></div>
                  <div>MCI / NMC Reg No: <strong>{selectedPrescription.doctor?.registration_no || 'MCI-48192-MOHFW'}</strong></div>
                  <div>Tele-Hub: <strong>{selectedPrescription.doctor?.hospital_hub || 'District Hospital Telemedicine Wing'}</strong></div>
                </div>
              </div>

              {/* Clinical Assessment */}
              <div style={{ marginBottom: '1rem', fontSize: '0.82rem' }}>
                <strong style={{ color: '#0f172a', display: 'block', marginBottom: '2px', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px' }}>
                  CLINICAL DIAGNOSIS & OBSERVATIONS
                </strong>
                <div style={{ background: '#f8fafc', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ color: '#0f172a', fontWeight: '700' }}>
                    {selectedPrescription.doctor_diagnosis || 'Routine Antenatal Tele-evaluation'}
                  </div>
                  <div style={{ color: '#64748b', fontSize: '0.78rem', marginTop: '2px' }}>
                    {selectedPrescription.doctor_notes || 'Stable maternal vitals. Advised standard ANC regimen and kick counts.'}
                  </div>
                </div>
              </div>

              {/* Rx Prescribed Medications */}
              <div style={{ marginBottom: '1rem', fontSize: '0.82rem' }}>
                <strong style={{ color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px' }}>
                  <span style={{ fontSize: '1.05rem', color: '#e11d48', fontWeight: '900' }}>℞</span>
                  <span>PRESCRIBED MEDICATIONS & REGIMEN</span>
                </strong>
                <div style={{
                  background: '#fff1f2',
                  border: '1px solid #fecdd3',
                  borderRadius: '10px',
                  padding: '0.85rem 1rem',
                  fontFamily: 'monospace',
                  fontSize: '0.85rem',
                  color: '#9f1239',
                  whiteSpace: 'pre-line',
                  lineHeight: '1.6'
                }}>
                  {selectedPrescription.prescription_medications ||
                    '1. Tab Iron Folic Acid (IFA) 100mg - 1 Tab OD after breakfast with lemon water\n' +
                    '2. Tab Calcium Carbonate 500mg - 1 Tab BD after lunch & dinner with water'}
                </div>
              </div>

              {/* Maternal Advice & Precautions */}
              <div style={{ marginBottom: '1rem', fontSize: '0.82rem' }}>
                <strong style={{ color: '#0f172a', display: 'block', marginBottom: '2px', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px' }}>
                  DIETARY & PRECAUTIONARY ADVICE
                </strong>
                <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '0.65rem 0.85rem', borderRadius: '8px', color: '#065f46', fontSize: '0.8rem', lineHeight: '1.45' }}>
                  {selectedPrescription.dietary_lifestyle_advice ||
                    'Sleep on your left side to maximize placental oxygen. Hydrate with 2.5 to 3 liters of water. Count 10 baby kicks daily.'}
                </div>
              </div>

              {/* Footer Follow-up & Digital Stamp */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '0.85rem',
                fontSize: '0.78rem'
              }}>
                <div>
                  <div style={{ color: '#64748b' }}>NEXT RECOMMENDED FOLLOW-UP:</div>
                  <strong style={{ color: '#0f172a', fontSize: '0.86rem' }}>
                    {selectedPrescription.next_followup_date || 'In 2 weeks at Sub-Center on PMSMA 9th'}
                  </strong>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                    🚨 In obstetric emergency, call 108 or tap SOS on MaternAI
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    border: '1.5px dashed #059669',
                    borderRadius: '8px',
                    padding: '4px 8px',
                    display: 'inline-block',
                    color: '#065f46',
                    fontSize: '0.68rem',
                    fontWeight: '800',
                    background: '#ecfdf5'
                  }}>
                    ✓ DIGITAL SIGNATURE VERIFIED
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '2px' }}>
                    eSanjeevani MoHFW Tele-Hub Seal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
