/* ═══════════════════════════════════════════════════════════════
   CLINICAL CONSTANTS
   Risk thresholds, tier rules, urgency weights, section definitions
   ═══════════════════════════════════════════════════════════════ */

/* ─── Risk Scoring Thresholds ─── */
export const RISK_THRESHOLDS = {
  RAF_HIGH: 2.0,
  RAF_RISING: 1.5,
  RAF_MODERATE: 1.0,
  LACE_HIGH: 10,
  LACE_MODERATE: 5,
  PHQ9_AT_RISK: 10,
  PHQ9_MODERATE: 15,
  PHQ9_SEVERE: 20,
  GAD7_MILD: 5,
  GAD7_MODERATE: 10,
  GAD7_SEVERE: 15,
  PDC_THRESHOLD: 80,
  PDC_CRITICAL: 70,
  MORSE_HIGH: 45,
  MORSE_MODERATE: 25,
  AUDIT_C_AT_RISK_M: 4,
  AUDIT_C_AT_RISK_F: 3,
  CHARLSON_HIGH: 4,
  PAIN_MODERATE: 4,
  PAIN_SEVERE: 7,
} as const;

/* ─── Tier Assignment Rules ─── */
export const TIER_RULES = {
  TIER_1: 'Post-discharge <48hrs, ED visit <24hrs, HCC RAF ≥2.0 with new gap, BH crisis, Safety concern',
  TIER_2: 'Care gaps closing <14 days, PDC dropping below 80%, Rising risk, Specialist coordination',
  TIER_3: 'AWV due, Preventive screenings, Routine follow-ups, Wellness checks',
} as const;

export const TIER_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  'Tier 1': { bg: '#fde0dc', text: '#c43a2e', label: 'Tier 1 — Urgent' },
  'Tier 2': { bg: '#fdf0cc', text: '#c08a20', label: 'Tier 2 — This Week' },
  'Tier 3': { bg: '#d4e8f5', text: '#032d4a', label: 'Tier 3 — This Month' },
};

/* ─── Urgency Score Weights (composite 0–100) ─── */
export const URGENCY_WEIGHTS = {
  recentDischarge: 30,
  edVisit24hr: 25,
  rafAbove2: 15,
  careGapClosing14d: 12,
  pdcDropping: 10,
  noContactGt30d: 8,
  sdohHighAcuity: 10,
  bhCrisis: 20,
} as const;

export function calcUrgencyScore(flags: Partial<Record<keyof typeof URGENCY_WEIGHTS, boolean>>): number {
  return Math.min(100, Object.entries(flags).reduce((sum, [key, val]) => {
    return val ? sum + (URGENCY_WEIGHTS[key as keyof typeof URGENCY_WEIGHTS] ?? 0) : sum;
  }, 0));
}

export function urgencyColor(score: number): string {
  if (score >= 80) return '#c43a2e';
  if (score >= 50) return '#c08a20';
  return '#032d4a';
}

export function urgencyBg(score: number): string {
  if (score >= 80) return '#fde0dc';
  if (score >= 50) return '#fdf0cc';
  return '#d4e8f5';
}

/* ─── Assessment Section Definitions (11 sections) ─── */
export const ASSESSMENT_SECTIONS = [
  { id: 1,  key: 'demographics',     label: 'Demographics',       accent: '#032d4a' },
  { id: 2,  key: 'riskStrat',        label: 'Risk Stratification', accent: '#045c8c' },
  { id: 3,  key: 'conditions',       label: 'Conditions',          accent: '#043a5c' },
  { id: 4,  key: 'qualityGaps',      label: 'Quality Gaps',        accent: '#c08a20' },
  { id: 5,  key: 'utilization',      label: 'Utilization',         accent: '#032d4a' },
  { id: 6,  key: 'sdoh',             label: 'SDoH',                accent: '#0891b2' },
  { id: 7,  key: 'functional',       label: 'Functional',          accent: '#7c3aed' },
  { id: 8,  key: 'behavioralHealth', label: 'Behavioral Health',   accent: '#c43a2e' },
  { id: 9,  key: 'carePlan',         label: 'Care Plan',           accent: '#086e62' },
  { id: 10, key: 'careTeam',         label: 'Care Team',           accent: '#045c8c' },
  { id: 11, key: 'signatures',       label: 'Signatures',          accent: '#086e62' },
] as const;

export type AssessmentSectionKey = typeof ASSESSMENT_SECTIONS[number]['key'];

/* ─── Outreach Section Definitions (9 sections) ─── */
export const OUTREACH_SECTIONS = [
  { id: 1, key: 'activeCall',    label: 'Active Call',      accent: '#086e62' },
  { id: 2, key: 'snapshot',      label: 'Member Snapshot',  accent: '#032d4a' },
  { id: 3, key: 'checklist',     label: 'Checklist',        accent: '#032d4a' },
  { id: 4, key: 'script',        label: 'Script',           accent: '#043a5c' },
  { id: 5, key: 'documentation', label: 'Documentation',    accent: '#7c3aed' },
  { id: 6, key: 'history',       label: 'Contact History',  accent: '#7b8fa0' },
  { id: 7, key: 'careGaps',      label: 'Care Gaps',        accent: '#c08a20' },
  { id: 8, key: 'actions',       label: 'Actions & Referrals', accent: '#045c8c' },
  { id: 9, key: 'followUp',      label: 'Follow-up',        accent: '#086e62' },
] as const;

export type OutreachSectionKey = typeof OUTREACH_SECTIONS[number]['key'];

/* ─── SDoH HRSN Domain Definitions ─── */
export const SDOH_DOMAINS = [
  { id: 'food',       label: 'Food Security',         zCode: 'Z59.41', description: 'Adequate access to nutritious food' },
  { id: 'housing',    label: 'Housing Instability',   zCode: 'Z59.0',  description: 'Stable housing and living conditions' },
  { id: 'transport',  label: 'Transportation',        zCode: 'Z59.82', description: 'Access to reliable transportation' },
  { id: 'utilities',  label: 'Utilities',             zCode: 'Z59.1',  description: 'Heat, electricity, water access' },
  { id: 'safety',     label: 'Interpersonal Safety',  zCode: 'Z69.11', description: 'Personal safety and domestic environment' },
] as const;

export const SDOH_ACUITY_COLORS: Record<string, { bg: string; text: string }> = {
  'High':   { bg: '#fde0dc', text: '#c43a2e' },
  'Medium': { bg: '#fdf0cc', text: '#c08a20' },
  'Low':    { bg: '#d0f0ed', text: '#086e62' },
  'None':   { bg: '#eef2f5', text: '#7b8fa0' },
};

/* ─── ADL Status Options ─── */
export const ADL_STATUS_OPTIONS = ['Independent', 'Assisted', 'Dependent', 'N/A'] as const;
export const ADL_ACTIVITIES = [
  'Bathing', 'Dressing', 'Toileting', 'Transferring', 'Feeding',
  'Medication Management', 'Meal Preparation',
] as const;

/* ─── BH Screening Status Colors ─── */
export const BH_SEVERITY_COLORS: Record<string, { bg: string; text: string }> = {
  'None / Minimal': { bg: '#d0f0ed', text: '#086e62' },
  'Mild':           { bg: '#fdf0cc', text: '#c08a20' },
  'Moderate':       { bg: '#fdf0cc', text: '#c08a20' },
  'Moderately Severe': { bg: '#fde0dc', text: '#c43a2e' },
  'Severe':         { bg: '#fde0dc', text: '#c43a2e' },
  'Not Screened':   { bg: '#eef2f5', text: '#7b8fa0' },
  'Positive':       { bg: '#fde0dc', text: '#c43a2e' },
  'Negative':       { bg: '#d0f0ed', text: '#086e62' },
};

/* ─── Care Plan Goal Categories ─── */
export const GOAL_CATEGORIES = ['Clinical', 'Self-Management', 'Education', 'Behavioral', 'Social', 'Preventive'] as const;

/* ─── Outreach Channel Options ─── */
export const OUTREACH_CHANNELS = ['Phone', 'SMS', 'Video', 'In-Person', 'Portal', 'Mail'] as const;

/* ─── Outreach Outcome Options ─── */
export const OUTREACH_OUTCOMES = [
  'Reached — Engaged', 'Reached — Refused', 'Left Voicemail', 'No Answer',
  'Wrong Number', 'Disconnected', 'Deceased', 'Opted Out',
] as const;

/* ─── Quality Measure Programs ─── */
export const QUALITY_PROGRAMS = ['HEDIS', 'MSSP', 'MIPS', 'Stars', 'CAHPS'] as const;

/* ─── TCC Post-Discharge Checklist Items ─── */
export const TCC_CHECKLIST = [
  'Confirmed discharge date and facility',
  'Medication reconciliation completed',
  'Follow-up appointment scheduled with PCP (<7 days)',
  'Follow-up appointment scheduled with specialist',
  'Discharge summary reviewed',
  'Patient understands diagnosis and warning signs',
  'Patient able to demonstrate medication self-administration',
  'Home health or DME ordered (if applicable)',
  'Transportation to follow-up arranged',
  'Emergency escalation plan reviewed',
  'Care plan updated post-discharge',
] as const;

/* ─── CM Eligibility Triggers ─── */
export const CM_ELIGIBILITY_TRIGGERS = [
  'Multiple chronic conditions (2+)',
  'High-risk HCC RAF ≥ 2.0',
  'Recent inpatient admission',
  'ED visit within 30 days',
  'Non-adherent to medications (PDC < 80%)',
  'Mental health or substance use diagnosis',
  'Complex social needs (SDoH acuity)',
  'Active care gap closing within 30 days',
  'New high-cost specialist referral',
  'Recent transition of care',
  'Patient-requested CM enrollment',
  'Provider-referred',
] as const;

/* ─── Safety Screening Questions ─── */
export const SAFETY_SCREENING = [
  'In the past year, have you felt unsafe in your home environment?',
  'Have you been hit, kicked, or physically hurt by anyone in the past year?',
  'Do you feel safe enough to talk with your care team about your concerns?',
  'Are you currently experiencing any thoughts of harming yourself?',
  'Are you currently experiencing any thoughts of harming others?',
] as const;

/* ─── Health Literacy Items ─── */
export const HEALTH_LITERACY_ITEMS = [
  'Able to read and understand health instructions',
  'Able to complete health forms independently',
  'Confident managing own medications',
  'Able to communicate with care team effectively',
  'Uses online patient portal',
] as const;
