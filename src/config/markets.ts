import type { MarketId } from '@/types';

export interface MarketOption {
  id: MarketId;
  label: string;
}

export interface MarketProfile {
  segment: string;
  primaryPersonas: string[];
  themes: string[];
}

export const MARKET_OPTIONS: MarketOption[] = [
  { id: 'medicaid',      label: 'Teton Health Plan - Medicaid' },
  { id: 'medicare',      label: 'Tri-City Health Plan - Medicare' },
  { id: 'payer-all',     label: 'Alpine Health Plan' },
  { id: 'acos',          label: 'Sandhill ACO' },
  { id: 'health-system', label: 'Hoback Health System' },
  { id: 'vancouver-health-authority', label: 'Vancouver Health Authority' },
];

export const MARKET_IDS: MarketId[] = [
  'medicaid', 'medicare', 'payer-all', 'acos', 'health-system', 'vancouver-health-authority',
];

export const MARKET_LABELS: Record<MarketId, string> = {
  'medicaid':      'Teton Health Plan - Medicaid',
  'medicare':      'Tri-City Health Plan - Medicare',
  'payer-all':     'Alpine Health Plan',
  'acos':          'Sandhill ACO',
  'health-system': 'Hoback Health System',
  'vancouver-health-authority': 'Vancouver Health Authority',
};

export const MARKET_PROFILES: Record<MarketId, MarketProfile> = {
  medicaid: {
    segment: 'Medicaid Managed Care',
    primaryPersonas: ['Population Health', 'Care Management', 'SDOH'],
    themes: ['SDOH risk', 'Maternal health', 'ED utilization', 'Behavioral health access'],
  },
  medicare: {
    segment: 'Medicare Advantage',
    primaryPersonas: ['Executive', 'Risk Adjustment', 'Quality'],
    themes: ['HCC capture', 'RAF performance', 'Star Ratings', 'Quality gaps'],
  },
  'payer-all': {
    segment: 'Commercial Payer',
    primaryPersonas: ['Executive', 'Population Health'],
    themes: ['PMPM trend', 'Chronic disease control', 'Employer analytics', 'Avoidable admissions'],
  },
  acos: {
    segment: 'Accountable Care Organization',
    primaryPersonas: ['Executive', 'Population Health', 'Care Management'],
    themes: ['MSSP savings', 'Quality compliance', 'Attributed lives', 'Preventable admissions'],
  },
  'health-system': {
    segment: 'Integrated Delivery Network',
    primaryPersonas: ['Executive', 'Clinical Leadership', 'Care Management'],
    themes: ['Readmissions', 'LOS optimization', 'Referral leakage', 'Discharge follow-up'],
  },
  'vancouver-health-authority': {
    segment: 'Regional Health Authority',
    primaryPersonas: ['Executive Leadership', 'Clinical Operations', 'Public Health'],
    themes: ['Population served', 'Epidemiology surveillance', 'Primary care access', 'Community health'],
  },
};
