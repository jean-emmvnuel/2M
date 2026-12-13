import React from 'react';
import { motion } from 'framer-motion';

/**
 * Mascotte géométrique 2M (« Kauri ») pour incarner l'application
 * dans les états vides, écrans d'erreur et mode hors ligne.
 */
export function Mascot2M({ mood = 'happy', className = 'h-20 w-20' }) {
  const isError = mood === 'error';
  const isOffline = mood === 'offline';

  return (
    <motion.div
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 22, stiffness: 300 }}
      className={`inline-flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" fill="none" className="h-full w-full">
        {/* Ombre douce */}
        <ellipse cx="60" cy="108" rx="30" ry="5" fill="currentColor" fillOpacity="0.1" />

        {/* Corps squircle ardoise */}
        <rect
          x="20"
          y="22"
          width="80"
          height="78"
          rx="26"
          fill={isError ? '#991B1B' : isOffline ? '#334155' : '#0F172A'}
        />
        <rect
          x="21.5"
          y="23.5"
          width="77"
          height="75"
          rx="24.5"
          stroke="#ffffff"
          strokeOpacity="0.14"
          strokeWidth="2"
        />

        {/* Couronne / Antenne Teal Émeraude */}
        <circle cx="60" cy="14" r="6" fill={isError ? '#F87171' : '#14B8A6'} />
        <path
          d="M60 20V24"
          stroke={isError ? '#F87171' : '#14B8A6'}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Écran visage */}
        <rect x="32" y="38" width="56" height="38" rx="14" fill="#1E293B" />

        {/* Yeux expressifs */}
        {isError ? (
          <>
            <path d="M43 52L49 58M49 52L43 58" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" />
            <path d="M71 52L77 58M77 52L71 58" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : isOffline ? (
          <>
            <path d="M42 56H50" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M70 56H78" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="46" cy="54" r="4.5" fill="#14B8A6" />
            <circle cx="74" cy="54" r="4.5" fill="#14B8A6" />
            <circle cx="47.5" cy="52.5" r="1.5" fill="#ffffff" />
            <circle cx="75.5" cy="52.5" r="1.5" fill="#ffffff" />
          </>
        )}

        {/* Sourire / Expression */}
        {isError ? (
          <path
            d="M52 67C55 63 65 63 68 67"
            stroke="#FCA5A5"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ) : isOffline ? (
          <path d="M53 66H67" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
        ) : (
          <path
            d="M52 64C55 68 65 68 68 64"
            stroke="#14B8A6"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}

        {/* Badge 2M discret */}
        <text
          x="60"
          y="91"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="800"
          fontSize="11"
          fill="#94A3B8"
        >
          2M
        </text>
      </svg>
    </motion.div>
  );
}
