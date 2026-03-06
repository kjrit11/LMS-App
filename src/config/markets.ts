import type { MarketId } from '@/types';

export interface MarketOption {
  id: MarketId;
  label: string;
}

export const MARKET_OPTIONS: MarketOption[] = [
  { id: 'medicaid',      label: 'BluePeak Health Plan - Medicaid' },
  { id: 'medicare',      label: 'BluePeak Health Plan - Medicare' },
  { id: 'payer-all',     label: 'BluePeak Health Plan' },
  { id: 'acos',          label: 'Summit Ridge ACO' },
  { id: 'health-system', label: 'Summit Ridge Health' },
];

export const MARKET_IDS: MarketId[] = [
  'medicaid', 'medicare', 'payer-all', 'acos', 'health-system',
];

export const MARKET_LABELS: Record<MarketId, string> = {
  'medicaid':      'BluePeak Health Plan - Medicaid',
  'medicare':      'BluePeak Health Plan - Medicare',
  'payer-all':     'BluePeak Health Plan',
  'acos':          'Summit Ridge ACO',
  'health-system': 'Summit Ridge Health',
};
