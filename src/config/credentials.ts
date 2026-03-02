import type { Credential } from '@/types';

export const DEFAULT_CREDENTIALS: Credential[] = [
  { id: 'cred-quality-director',   email: 'sarah.chen@careintelligence.com',      password: 'quality2025',   personaId: 'quality-director' },
  { id: 'cred-risk-director',      email: 'marcus.rivera@careintelligence.com',    password: 'risk2025',      personaId: 'risk-director' },
  { id: 'cred-executive',          email: 'patricia.okafor@careintelligence.com',  password: 'exec2025',      personaId: 'executive' },
  { id: 'cred-cfo',                email: 'james.whitfield@careintelligence.com',  password: 'finance2025',   personaId: 'cfo' },
  { id: 'cred-analytics-director', email: 'priya.sharma@careintelligence.com',     password: 'analytics2025', personaId: 'analytics-director' },
  { id: 'cred-care-coordinator',   email: 'diana.reyes@careintelligence.com',      password: 'care2025',      personaId: 'care-coordinator' },
];
