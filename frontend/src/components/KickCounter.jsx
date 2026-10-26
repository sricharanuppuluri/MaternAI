import React, { useState, useEffect } from 'react';
import { Heart, Play, Square, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { translations } from '../translations/translations';
import { logKicks, fetchKicks } from '../services/api';

export default function KickCounter({ motherId, lang = 'en' }) {
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [kicks, setKicks] = useState(0);
  const [logs, setLogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const t = translations[lang] || translations.en;

  useEffect(() => {
    if (motherId) {
      loadKicks();
    }
  }, [motherId]);

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const loadKicks = async () => {
    try {
      const data = await fetchKicks(motherId);
      setLogs(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStart = () => {
    setIsActive(true);
    setSeconds(0);
    setKicks(0);
    setFeedback(null);
  };

  const handleCountKick = () => {
    if (!isActive) {
      setIsActive(true);
    }
    setKicks((prev) => prev + 1);
  };

  const handleSave = async () => {
    setIsActive(false);
    setSaving(true);
    try {
      const durationMins = Math.max(1, Math.round(seconds / 60));
      const result = await logKicks(motherId, {
        mother_id: motherId,
        duration_minutes: durationMins,
        kick_count: kicks,
        notes: `Recorded via MaternAI mobile session`
      });
      setFeedback(result.is_concerning ? "WARNING" : "SUCCESS");
      await loadKicks();
    } catch (err) {
      alert("Failed to save kick log: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <div>
          <h3>{t.kickTrackerTitle}</h3>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            {t.kickTrackerDesc}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.4rem 0.8rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <Clock size={16} color="#e11d48" />
          <span style={{ fontSize: '0.9rem', fontWeight: '700', fontFamily: 'monospace' }}>
            {formatTime(seconds)}
          </span>
        </div>
      </div>

      {/* Big Circular Counter Button */}
      <div style={{ textAlign: 'center' }}>
        <button
          className="kick-counter-btn"
          onClick={handleCountKick}
          title="Click or tap each time you feel a kick"
        >
          <Heart size={36} fill="white" style={{ marginBottom: '0.25rem' }} />
          <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>{kicks}</div>
          <div style={{ fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.25rem' }}>
            {t.tapToCount}
          </div>
        </button>

        {/* Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          {!isActive ? (
            <button className="btn btn-primary" onClick={handleStart}>
              <Play size={16} />
              <span>{t.startCounting}</span>
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={handleSave} disabled={saving}>
              <Square size={16} color="#dc2626" />
              <span>{saving ? "Saving..." : t.stopSession}</span>
            </button>
          )}
        </div>

        {/* Feedback Alert */}
        {feedback === "WARNING" && (
          <div style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '12px',
            padding: '1rem',
            textAlign: 'left',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start'
          }}>
            <AlertTriangle size={20} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '0.85rem', color: '#92400e' }}>
              {t.lowKickWarning}
            </div>
          </div>
        )}

        {feedback === "SUCCESS" && (
          <div style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '12px',
            padding: '0.85rem',
            textAlign: 'left',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'center'
          }}>
            <CheckCircle size={20} color="#16a34a" />
            <div style={{ fontSize: '0.85rem', color: '#166534', fontWeight: '600' }}>
              {t.normalKickNotice}
            </div>
          </div>
        )}
      </div>

      {/* Recent History */}
      {logs.length > 0 && (
        <div style={{ marginTop: '1.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
          <h4 style={{ fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            {t.pastKickLogs}
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem' }}>
            {logs.slice(0, 4).map((l) => (
              <div
                key={l.id}
                style={{
                  background: l.is_concerning ? '#fef2f2' : '#f8fafc',
                  border: `1px solid ${l.is_concerning ? '#fecaca' : '#e2e8f0'}`,
                  borderRadius: '10px',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.8rem'
                }}
              >
                <div style={{ fontWeight: '700', color: l.is_concerning ? '#dc2626' : '#1e293b' }}>
                  {l.kick_count} kicks ({l.duration_minutes}m)
                </div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{l.log_date}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
