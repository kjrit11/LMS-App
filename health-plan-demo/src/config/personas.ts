import {
  Trophy,
  ShieldAlert,
  Building2,
  DollarSign,
  Brain,
} from 'lucide-react';
import type { Persona } from '@/types';

export const PERSONAS: Persona[] = [
  {
    id: 'quality-director',
    title: 'Quality Director',
    name: 'Sarah Chen',
    description:
      'Star Ratings, HEDIS measures, CAHPS performance, and quality improvement initiatives',
    icon: Trophy,
    navSections: ['overview', 'quality-programs', 'population-health', 'data-quality'],
  },
  {
    id: 'risk-director',
    title: 'Risk Adjustment Director',
    name: 'Marcus Rivera',
    description:
      'RAF optimization, HCC capture, suspected conditions, and risk score accuracy',
    icon: ShieldAlert,
    navSections: ['overview', 'risk', 'population-health', 'sdoh', 'care-management'],
  },
  {
    id: 'executive',
    title: 'Executive',
    name: 'Dr. Patricia Okafor',
    description:
      'Enterprise performance, membership growth, quality ratings, and strategic KPIs',
    icon: Building2,
    navSections: [
      'overview',
      'quality-programs',
      'risk',
      'care-management',
      'contract-management',
      'operations',
    ],
  },
  {
    id: 'cfo',
    title: 'CFO',
    name: 'James Whitfield',
    description:
      'Medical loss ratio, PMPM trends, contract performance, and revenue at risk',
    icon: DollarSign,
    navSections: ['overview', 'contract-management', 'risk', 'operations'],
  },
  {
    id: 'analytics-director',
    title: 'Analytics Director',
    name: 'Priya Sharma',
    description:
      'Data completeness, feed quality, AI model performance, and predictive analytics',
    icon: Brain,
    navSections: [
      'overview',
      'data-quality',
      'ai-insights',
      'population-health',
      'sdoh',
      'operations',
    ],
  },
];
