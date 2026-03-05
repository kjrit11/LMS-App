/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS — CareIntelligence Clinical Blue Palette
   ═══════════════════════════════════════════════════════════════ */

export const COLORS = {
  /* ── Brand & Accent ───────────────────────────────────────── */
  navy: '#151744',          // ci-brand  — deep navy, sidebar/header bg
  navyLight: '#1E293B',     // ci-brand-light — slightly lighter navy
  slate: '#2c3e50',
  slateLight: '#7b8fa0',
  border: '#b8c4ce',
  borderLight: '#d0d8e0',
  bg: '#eef2f5',
  white: '#ffffff',

  /* ── Primary accent (clinical blue) ───────────────────────── */
  primary: '#2563EB',       // ci-accent — enterprise blue
  primaryDark: '#1D4ED8',   // ci-accent-hover — darker blue
  primaryLight: '#3B82F6',  // ci-accent-mid — medium blue
  primaryLightest: '#EFF6FF', // ci-accent-soft — soft blue bg

  /* ── Clinical status colors — meaningful indicators only ──── */
  blue: '#2563EB',          // ci-accent
  blueLight: '#EFF6FF',     // ci-accent-soft
  emerald: '#0a8a7a',
  emeraldLight: '#d0f0ed',
  amber: '#f0a530',
  amberLight: '#fdf0cc',
  rose: '#e85d4a',
  roseLight: '#fde0dc',
  violet: '#2563EB',        // mapped to ci-accent (no more purple)
  violetLight: '#EFF6FF',   // mapped to ci-accent-soft
  cyan: '#0891b2',
  cyanLight: '#cffafe',
} as const;

/* Chart-specific palette for consistent data visualization */
export const CHART_COLORS = {
  chart1: '#151744',  // ci-brand — primary series, "best" status
  chart2: '#2563EB',  // ci-accent — second series, strong accent
  chart3: '#3B82F6',  // ci-chart-1 — third series
  chart4: '#60A5FA',  // ci-chart-2 — fourth series
  chart5: '#DBEAFE',  // ci-chart-5 — fifth series, lightest blue
  chart6: '#7b8fa0',  // Slate — sixth series, muted differentiation
  muted:  '#7b8fa0',  // Slate — "other", "unknown", "not started"
  target: '#b8c4ce',  // Light gray — targets, baselines
} as const;

export const FONTS = {
  head: "'Inter', system-ui, sans-serif",
  body: "'Inter', system-ui, sans-serif",
} as const;

export type PersonaThemeMap = Record<string, {
  accent: string;
  accentLight: string;
  gradient: string;
}>;

export const PERSONA_THEMES: PersonaThemeMap = {
  'quality-director': {
    accent: '#2563EB',
    accentLight: '#EFF6FF',
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'risk-director': {
    accent: '#2563EB',
    accentLight: '#EFF6FF',
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'executive': {
    accent: '#2563EB',
    accentLight: '#EFF6FF',
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'cfo': {
    accent: '#2563EB',
    accentLight: '#EFF6FF',
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'analytics-director': {
    accent: '#2563EB',
    accentLight: '#EFF6FF',
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'care-coordinator': {
    accent: '#2563EB',
    accentLight: '#EFF6FF',
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
};

export const DEFAULT_PERSONA_THEME = {
  accent: '#2563EB',
  accentLight: '#EFF6FF',
  gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
};

/* 8px spacing grid */
export const SPACING = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;
