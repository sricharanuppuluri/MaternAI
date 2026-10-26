import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';
import { translations } from '../translations/translations';

export default function RiskBadge({ level = 'NORMAL', lang = 'en', showIcon = true }) {
  const t = translations[lang] || translations.en;
  
  let icon = <ShieldCheck size={14} />;
  let label = t.normal;

  if (level === 'HIGH') {
    icon = <AlertOctagon size={14} />;
    label = t.high;
  } else if (level === 'MODERATE') {
    icon = <AlertTriangle size={14} />;
    label = t.moderate;
  }

  return (
    <span className={`badge-risk ${level}`}>
      {showIcon && icon}
      <span>{label}</span>
    </span>
  );
}
