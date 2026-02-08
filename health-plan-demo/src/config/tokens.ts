/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
   ═══════════════════════════════════════════════════════════════ */

export const COLORS = {
  navy: '#0f1a2e',
  navyLight: '#1a2740',
  slate: '#334155',
  slateLight: '#64748b',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  bg: '#f8fafc',
  white: '#ffffff',
  blue: '#2563eb',
  blueLight: '#dbeafe',
  emerald: '#059669',
  emeraldLight: '#d1fae5',
  amber: '#d97706',
  amberLight: '#fef3c7',
  rose: '#e11d48',
  roseLight: '#ffe4e6',
  violet: '#7c3aed',
  violetLight: '#ede9fe',
  cyan: '#0891b2',
  cyanLight: '#cffafe',
} as const;

export const FONTS = {
  head: "'Libre Franklin', sans-serif",
  body: "'Source Sans 3', sans-serif",
} as const;

export type PersonaThemeMap = Record<string, {
  accent: string;
  accentLight: string;
  gradient: string;
}>;

export const PERSONA_THEMES: PersonaThemeMap = {
  'quality-director': {
    accent: '#2563eb',
    accentLight: '#dbeafe',
    gradient: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
  },
  'risk-director': {
    accent: '#dc2626',
    accentLight: '#fee2e2',
    gradient: 'linear-gradient(135deg, #991b1b 0%, #ef4444 100%)',
  },
  'executive': {
    accent: '#0f172a',
    accentLight: '#e2e8f0',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)',
  },
  'cfo': {
    accent: '#059669',
    accentLight: '#d1fae5',
    gradient: 'linear-gradient(135deg, #065f46 0%, #10b981 100%)',
  },
  'analytics-director': {
    accent: '#7c3aed',
    accentLight: '#ede9fe',
    gradient: 'linear-gradient(135deg, #5b21b6 0%, #8b5cf6 100%)',
  },
};
