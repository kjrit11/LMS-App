import { DESIGN_SYSTEM, colors as dsColors, spacing as dsSpacing } from '@/design-system/tokens';

/* Backward-compatible exports for existing components */
export const COLORS = {
  navy: dsColors.core.primaryNavy,
  navyLight: '#1E293B',
  slate: dsColors.core.bodyText,
  slateLight: dsColors.core.metadataText,
  border: dsColors.core.border,
  borderLight: dsColors.core.borderLight,
  bg: dsColors.core.background,
  white: dsColors.core.surface,

  primary: dsColors.core.actionBlue,
  primaryDark: dsColors.core.actionBlueHover,
  primaryLight: '#3B82F6',
  primaryLightest: '#EFF6FF',

  blue: dsColors.core.actionBlue,
  blueLight: '#EFF6FF',
  emerald: dsColors.semantic.success,
  emeraldLight: dsColors.semanticSurface.successSurface,
  amber: dsColors.semantic.warning,
  amberLight: dsColors.semanticSurface.warningSurface,
  rose: dsColors.semantic.critical,
  roseLight: dsColors.semanticSurface.criticalSurface,
  violet: dsColors.core.actionBlue,
  violetLight: '#EFF6FF',
  cyan: dsColors.semantic.info,
  cyanLight: dsColors.semanticSurface.infoSurface,
} as const;

export const CHART_COLORS = {
  chart1: dsColors.chart.chart1,
  chart2: dsColors.chart.chart2,
  chart3: dsColors.chart.chart3,
  chart4: dsColors.chart.chart4,
  chart5: dsColors.chart.chart5,
  chart6: dsColors.chart.chart6,
  muted: dsColors.chart.muted,
  target: dsColors.chart.target,
} as const;

export const FONTS = {
  head: "'Inter', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  body: "'Inter', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
} as const;

export type PersonaThemeMap = Record<string, {
  accent: string;
  accentLight: string;
  gradient: string;
}>;

export const PERSONA_THEMES: PersonaThemeMap = {
  'quality-director': {
    accent: COLORS.primary,
    accentLight: COLORS.primaryLightest,
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'risk-director': {
    accent: COLORS.primary,
    accentLight: COLORS.primaryLightest,
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  executive: {
    accent: COLORS.primary,
    accentLight: COLORS.primaryLightest,
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  cfo: {
    accent: COLORS.primary,
    accentLight: COLORS.primaryLightest,
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'analytics-director': {
    accent: COLORS.primary,
    accentLight: COLORS.primaryLightest,
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
  'care-coordinator': {
    accent: COLORS.primary,
    accentLight: COLORS.primaryLightest,
    gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
  },
};

export const DEFAULT_PERSONA_THEME = {
  accent: COLORS.primary,
  accentLight: COLORS.primaryLightest,
  gradient: 'linear-gradient(135deg, #151744 0%, #2563EB 100%)',
};

export const SPACING = {
  xs: dsSpacing.space1,
  sm: dsSpacing.space2,
  md: dsSpacing.space3,
  lg: dsSpacing.space4,
  xl: dsSpacing.space5,
  '2xl': dsSpacing.space8,
  '3xl': dsSpacing.space10,
  '4xl': dsSpacing.space12,
  '5xl': 48,
} as const;

export { DESIGN_SYSTEM };
