import type { MarketId } from '@/types';

export interface MarketOption {
  id: MarketId | 'admin';
  label: string;
}

export const MARKET_OPTIONS: MarketOption[] = [
  { id: 'medicaid',      label: 'Payer - Medicaid' },
  { id: 'medicare',      label: 'Payer - Medicare' },
  { id: 'payer-all',     label: 'Payer - All' },
  { id: 'acos',          label: 'ACOs' },
  { id: 'health-system', label: 'Health System' },
  { id: 'admin',         label: 'Admin' },
];

export const MARKET_IDS: MarketId[] = [
  'medicaid', 'medicare', 'payer-all', 'acos', 'health-system',
];

export const MARKET_LABELS: Record<MarketId, string> = {
  'medicaid':      'Payer - Medicaid',
  'medicare':      'Payer - Medicare',
  'payer-all':     'Payer - All',
  'acos':          'ACOs',
  'health-system': 'Health System',
};
