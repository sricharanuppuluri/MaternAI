import React from 'react';
import { Award, Flame, Droplets, Footprints, ShieldCheck, Sparkles } from 'lucide-react';

export default function CareStreaksCard({ mother, lang = 'en' }) {
  const streaks = [
    {
      id: 'ifa',
      title: '7-Day IFA Streak',
      desc: 'Iron & Folic Acid taken without missing a single day',
      icon: '💊',
      color: '#e11d48',
      bg: '#fff1f2',
      border: '#fecdd3',
      unlocked: true,
      currentDays: 7,
      maxDays: 7
    },
    {
      id: 'hydration',
      title: 'Hydration Hero',
      desc: 'Consumed 8+ glasses of clean water & coconut water today',
      icon: '💧',
      color: '#0284c7',
      bg: '#f0f9ff',
      border: '#bae6fd',
      unlocked: true,
      currentDays: 5,
      maxDays: 7
    },
    {
      id: 'kicks',
      title: 'Kick Count Champion',
      desc: 'Completed 10 healthy fetal kick counts in 2-hour window',
      icon: '🦶',
      color: '#8b5cf6',
      bg: '#f5f3ff',
      border: '#ddd6fe',
      unlocked: true,
      currentDays: 6,
      maxDays: 7
    },
    {
      id: 'pmsma',
      title: 'PMSMA Checkup Star',
      desc: 'Attended 2nd Trimester Ultrasound & Blood Profile at PHC',
      icon: '🌟',
      color: '#10b981',
      bg: '#f0fdf4',
      border: '#bbf7d0',
      unlocked: true,
      currentDays: 2,
      maxDays: 4
    }
  ];

  return (
    <div className="modern-section-card" style={{ padding: '1.35rem' }}>
      <div className="modern-card-header">
        <div className="modern-card-title">
          <Award size={20} color="#f59e0b" />
          <span>Maternal Care Streaks & Wellness Badges</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#fffbeb', padding: '3px 9px', borderRadius: '9999px', border: '1px solid #fde68a' }}>
          <Flame size={14} color="#f59e0b" />
          <span style={{ fontSize: '0.74rem', fontWeight: '800', color: '#b45309' }}>3 ACTIVE STREAKS</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
        {streaks.map((badge) => (
          <div 
            key={badge.id}
            style={{
              background: badge.bg,
              border: `1.5px solid ${badge.border}`,
              borderRadius: '14px',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '0.6rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.06)'
              }}>
                {badge.icon}
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: '800', color: '#0f172a' }}>
                  {badge.title}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  {badge.currentDays} / {badge.maxDays} Target
                </div>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.76rem', color: '#475569', lineHeight: '1.4' }}>
              {badge.desc}
            </p>

            {/* Progress meter */}
            <div style={{ height: '5px', background: 'rgba(0,0,0,0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${(badge.currentDays / badge.maxDays) * 100}%`,
                background: badge.color,
                borderRadius: '9999px'
              }}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
