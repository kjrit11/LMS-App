import {
  LayoutGrid,
  HeartPulse,
  Trophy,
  Stethoscope,
  ShieldAlert,
  ScrollText,
  ScanLine,
  Sparkles,
  MapPin,
  Wrench,
  Activity,
  UsersRound,
  GitMerge,
  Megaphone,
  SlidersHorizontal,
  Layers,
  CircleDot,
  PieChart,
  Ruler,
  ShieldCheck,
  Timer,
  Signal,
  Eye,
  Flame,
  Focus,
  Scale,
  Cable,
  FileSearch,
  Star,
  Gauge,
  MessageCircle,
  Target,
  ClipboardList,
  ClipboardCheck,
  TrendingUp,
  Heart,
  Pill,
  Building2,
  Users,
  BarChart3,
  FileText,
  AlertTriangle,
  Zap,
  Globe,
  DollarSign,
  BadgeCheck,
  Network,
  Brain,
  Calendar,
  Landmark,
  Sun,
  Briefcase,
  Cpu,
  Inbox,
  ArrowRightLeft,
  FileEdit,
  Receipt,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { NavSection, QualityGroup } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   LINE OF BUSINESS (LOB) CONFIGURATION
   ═══════════════════════════════════════════════════════════════ */

export type LobId = 'medicare' | 'medicaid' | 'ca-medical' | 'commercial';

export interface LobDefinition {
  id: LobId;
  label: string;
  shortLabel: string;
  icon: ComponentType<{ style?: React.CSSProperties }>;
  color: string;
  colorLight: string;
  groupPrefix: string;
}

export const LOB_CONFIG: LobDefinition[] = [
  {
    id: 'medicare',
    label: 'Medicare',
    shortLabel: 'MA',
    icon: Landmark,
    color: '#2563EB',
    colorLight: '#EFF6FF',
    groupPrefix: 'ma-',
  },
  {
    id: 'medicaid',
    label: 'Medicaid',
    shortLabel: 'MCAID',
    icon: HeartPulse,
    color: '#0a8a7a',
    colorLight: '#d0f0ed',
    groupPrefix: 'mcaid-',
  },
  {
    id: 'ca-medical',
    label: 'CA Medi-Cal',
    shortLabel: 'CA',
    icon: Sun,
    color: '#f0a530',
    colorLight: '#fdf0cc',
    groupPrefix: 'ca-',
  },
  {
    id: 'commercial',
    label: 'Commercial',
    shortLabel: 'COMM',
    icon: Briefcase,
    color: '#e85d4a',
    colorLight: '#fde0dc',
    groupPrefix: 'comm-',
  },
];

/* ═══════════════════════════════════════════════════════════════
   QUALITY PROGRAM GROUPS — Medicare, Medicaid & Commercial
   ═══════════════════════════════════════════════════════════════ */
export const QUALITY_GROUPS: QualityGroup[] = [
  /* ─── MEDICARE ─── */
  {
    id: 'ma-star-ratings',
    label: 'MA Star Ratings',
    icon: Star,
    programs: [
      { id: 'ma-overall-star', label: 'Overall Star Rating' },
      { id: 'ma-part-c-star', label: 'Part C Stars' },
      { id: 'ma-part-d-star', label: 'Part D Stars' },
      { id: 'ma-improvement', label: 'Star Improvement Plan' },
      { id: 'ma-cut-points', label: 'Cut Point Analysis' },
    ],
  },
  {
    id: 'ma-hedis',
    label: 'Medicare HEDIS',
    icon: Gauge,
    programs: [
      { id: 'ma-hedis-current', label: 'HEDIS MY2025' },
      { id: 'ma-hedis-trending', label: 'HEDIS Trending' },
      { id: 'ma-hedis-hybrid', label: 'Hybrid Chart Review' },
      { id: 'ma-hedis-supplemental', label: 'Supplemental Data' },
    ],
  },
  {
    id: 'ma-cahps',
    label: 'Medicare CAHPS',
    icon: MessageCircle,
    programs: [
      { id: 'ma-cahps-survey', label: 'CAHPS Survey Results' },
      { id: 'ma-cahps-trending', label: 'CAHPS Trending' },
      { id: 'ma-member-complaints', label: 'Complaints & Grievances' },
      { id: 'ma-cti', label: 'CTI / Appeals' },
    ],
  },
  {
    id: 'ma-risk-adjustment',
    label: 'Medicare Risk Adjustment',
    icon: ShieldAlert,
    programs: [
      { id: 'ma-raf-scores', label: 'RAF Score Dashboard' },
      { id: 'ma-hcc-capture', label: 'HCC Capture Rate' },
      { id: 'ma-suspected-hcc', label: 'Suspected HCCs' },
      { id: 'ma-coding-accuracy', label: 'Coding Accuracy' },
      { id: 'ma-radv-readiness', label: 'RADV Readiness' },
    ],
  },
  {
    id: 'ma-part-d',
    label: 'Part D Performance',
    icon: Pill,
    programs: [
      { id: 'ma-mtm', label: 'MTM Program' },
      { id: 'ma-medication-adherence', label: 'Medication Adherence' },
      { id: 'ma-dir', label: 'DIR Reporting' },
      { id: 'ma-formulary', label: 'Formulary Performance' },
    ],
  },
  {
    id: 'ma-care-gaps',
    label: 'Medicare Care Gaps',
    icon: Target,
    programs: [
      { id: 'ma-gaps-dashboard', label: 'Gap Closure Dashboard' },
      { id: 'ma-gaps-by-measure', label: 'Gaps by Measure' },
      { id: 'ma-gaps-outreach', label: 'Outreach & Campaigns' },
      { id: 'ma-awa-visits', label: 'Annual Wellness Visits' },
    ],
  },

  /* ─── MEDICAID ─── */
  {
    id: 'mcaid-quality-measures',
    label: 'Medicaid Quality Measures',
    icon: ClipboardList,
    programs: [
      { id: 'mcaid-hedis-current', label: 'HEDIS MY2025' },
      { id: 'mcaid-hedis-trending', label: 'HEDIS Trending' },
      { id: 'mcaid-core-set-child', label: 'Child Core Set' },
      { id: 'mcaid-core-set-adult', label: 'Adult Core Set' },
      { id: 'mcaid-epsdt', label: 'EPSDT Screening' },
    ],
  },
  {
    id: 'mcaid-cahps',
    label: 'Medicaid CAHPS',
    icon: MessageCircle,
    programs: [
      { id: 'mcaid-cahps-survey', label: 'CAHPS Survey Results' },
      { id: 'mcaid-cahps-trending', label: 'CAHPS Trending' },
      { id: 'mcaid-member-complaints', label: 'Complaints & Grievances' },
    ],
  },
  {
    id: 'mcaid-ncqa',
    label: 'Medicaid Accreditation',
    icon: BadgeCheck,
    programs: [
      { id: 'mcaid-ncqa-accreditation', label: 'NCQA Accreditation' },
      { id: 'mcaid-eqro', label: 'EQRO Reviews' },
      { id: 'mcaid-state-scorecard', label: 'State Scorecard' },
      { id: 'mcaid-corrective-action', label: 'Corrective Action Plans' },
    ],
  },
  {
    id: 'mcaid-maternal-child',
    label: 'Maternal & Child Health',
    icon: Heart,
    programs: [
      { id: 'mcaid-prenatal', label: 'Prenatal Care' },
      { id: 'mcaid-postpartum', label: 'Postpartum Care' },
      { id: 'mcaid-well-child', label: 'Well-Child Visits' },
      { id: 'mcaid-immunizations', label: 'Childhood Immunizations' },
      { id: 'mcaid-lead-screening', label: 'Lead Screening' },
    ],
  },
  {
    id: 'mcaid-behavioral-health',
    label: 'Medicaid Behavioral Health',
    icon: Brain,
    programs: [
      { id: 'mcaid-bh-followup', label: 'BH Follow-Up (FUH/FUM)' },
      { id: 'mcaid-sud-treatment', label: 'SUD Treatment' },
      { id: 'mcaid-depression-screen', label: 'Depression Screening' },
      { id: 'mcaid-adhd', label: 'ADHD Medication Mgmt' },
    ],
  },
  {
    id: 'mcaid-care-gaps',
    label: 'Medicaid Care Gaps',
    icon: Target,
    programs: [
      { id: 'mcaid-gaps-dashboard', label: 'Gap Closure Dashboard' },
      { id: 'mcaid-gaps-by-measure', label: 'Gaps by Measure' },
      { id: 'mcaid-gaps-outreach', label: 'Outreach & Campaigns' },
      { id: 'mcaid-chw-outreach', label: 'CHW Outreach' },
    ],
  },

  /* ─── CALIFORNIA MEDI-CAL ─── */
  {
    id: 'ca-managed-care',
    label: 'CA Managed Care Performance',
    icon: BarChart3,
    programs: [
      { id: 'ca-mcas', label: 'MCAS Scorecard' },
      { id: 'ca-mpla', label: 'Min. Performance Levels (MPL)' },
      { id: 'ca-auto-assignment', label: 'Auto-Assignment Scores' },
      { id: 'ca-dhcs-dashboard', label: 'DHCS Quality Dashboard' },
      { id: 'ca-plan-comparison', label: 'Plan-to-Plan Comparison' },
    ],
  },
  {
    id: 'ca-calqip',
    label: 'CalAIM & QIP',
    icon: Sparkles,
    programs: [
      { id: 'ca-ecm', label: 'Enhanced Care Mgmt (ECM)' },
      { id: 'ca-community-supports', label: 'Community Supports' },
      { id: 'ca-pop-health-mgmt', label: 'Population Health Mgmt' },
      { id: 'ca-bhqip', label: 'BH Quality Incentive (BHQIP)' },
      { id: 'ca-qip-measures', label: 'QIP Measure Performance' },
    ],
  },
  {
    id: 'ca-hedis',
    label: 'Medi-Cal HEDIS',
    icon: Gauge,
    programs: [
      { id: 'ca-hedis-current', label: 'HEDIS MY2025' },
      { id: 'ca-hedis-trending', label: 'HEDIS Trending' },
      { id: 'ca-hedis-hybrid', label: 'Hybrid Chart Review' },
      { id: 'ca-p4p-hedis', label: 'P4P HEDIS Measures' },
    ],
  },
  {
    id: 'ca-maternal-child',
    label: 'CA Maternal & Child Health',
    icon: Heart,
    programs: [
      { id: 'ca-prenatal-postpartum', label: 'Prenatal & Postpartum' },
      { id: 'ca-ccs', label: "CA Children's Services (CCS)" },
      { id: 'ca-well-child', label: 'Well-Child Visits 0-30m' },
      { id: 'ca-adolescent-well', label: 'Adolescent Well-Care' },
      { id: 'ca-developmental-screen', label: 'Developmental Screening' },
      { id: 'ca-bfi', label: 'Birth Equity / Black Infant Health' },
    ],
  },
  {
    id: 'ca-behavioral-health',
    label: 'CA Behavioral Health',
    icon: Brain,
    programs: [
      { id: 'ca-smhs', label: 'Specialty MH Services (SMHS)' },
      { id: 'ca-dmc-ods', label: 'DMC-ODS (SUD Waiver)' },
      { id: 'ca-bh-incentive', label: 'BH Incentive Program' },
      { id: 'ca-mhp-performance', label: 'MHP Performance' },
      { id: 'ca-screening-referral', label: 'Screening & Referral Rates' },
    ],
  },
  {
    id: 'ca-ltss',
    label: 'CA LTSS & Duals',
    icon: Users,
    programs: [
      { id: 'ca-dsnp', label: 'D-SNP Alignment' },
      { id: 'ca-calmediconnect', label: 'Cal MediConnect' },
      { id: 'ca-ihss', label: 'IHSS Coordination' },
      { id: 'ca-ltss-assessment', label: 'LTSS Needs Assessment' },
      { id: 'ca-nf-diversion', label: 'Nursing Facility Diversion' },
    ],
  },
  {
    id: 'ca-sdoh-equity',
    label: 'CA SDOH & Health Equity',
    icon: Globe,
    programs: [
      { id: 'ca-sdoh-screening', label: 'SDOH Screening Rates' },
      { id: 'ca-equity-measures', label: 'Health Equity Measures' },
      { id: 'ca-language-access', label: 'Language Access' },
      { id: 'ca-network-adequacy', label: 'Network Adequacy (CA)' },
      { id: 'ca-geo-access', label: 'Geographic Access' },
    ],
  },
  {
    id: 'ca-regulatory',
    label: 'CA Regulatory & Compliance',
    icon: ShieldCheck,
    programs: [
      { id: 'ca-dhcs-audit', label: 'DHCS Medical Audit' },
      { id: 'ca-dmhc-survey', label: 'DMHC Routine Survey' },
      { id: 'ca-tat-compliance', label: 'TAT Compliance' },
      { id: 'ca-grievance-appeal', label: 'Grievance & Appeal Rates' },
      { id: 'ca-pna', label: 'Provider Network Adequacy' },
      { id: 'ca-encounter-data', label: 'Encounter Data Accuracy' },
    ],
  },
  {
    id: 'ca-care-gaps',
    label: 'Medi-Cal Care Gaps',
    icon: Target,
    programs: [
      { id: 'ca-gaps-dashboard', label: 'Gap Closure Dashboard' },
      { id: 'ca-gaps-by-measure', label: 'Gaps by Measure' },
      { id: 'ca-gaps-outreach', label: 'Outreach & Campaigns' },
      { id: 'ca-ira-outreach', label: 'IRA / Annual Visit Outreach' },
      { id: 'ca-chw-outreach', label: 'CHW & Promotora Outreach' },
    ],
  },

  /* ─── COMMERCIAL / EXCHANGE ─── */
  {
    id: 'comm-quality-measures',
    label: 'Commercial Quality Measures',
    icon: BarChart3,
    programs: [
      { id: 'comm-hedis-current', label: 'HEDIS MY2025' },
      { id: 'comm-hedis-trending', label: 'HEDIS Trending' },
      { id: 'comm-qrs', label: 'QHP Quality Rating (QRS)' },
      { id: 'comm-ncqa-accreditation', label: 'NCQA Accreditation' },
    ],
  },
  {
    id: 'comm-cahps',
    label: 'Commercial CAHPS',
    icon: MessageCircle,
    programs: [
      { id: 'comm-cahps-survey', label: 'CAHPS Survey Results' },
      { id: 'comm-cahps-trending', label: 'CAHPS Trending' },
      { id: 'comm-nps', label: 'Net Promoter Score' },
      { id: 'comm-member-complaints', label: 'Complaints & Appeals' },
    ],
  },
  {
    id: 'comm-employer',
    label: 'Employer & Group Performance',
    icon: Building2,
    programs: [
      { id: 'comm-employer-scorecard', label: 'Employer Scorecards' },
      { id: 'comm-group-utilization', label: 'Group Utilization' },
      { id: 'comm-wellness-programs', label: 'Wellness Programs' },
      { id: 'comm-disease-mgmt', label: 'Disease Management' },
    ],
  },
  {
    id: 'comm-preventive',
    label: 'Preventive & Wellness',
    icon: HeartPulse,
    programs: [
      { id: 'comm-preventive-screen', label: 'Preventive Screenings' },
      { id: 'comm-immunizations', label: 'Adult Immunizations' },
      { id: 'comm-pha', label: 'Health Assessments' },
      { id: 'comm-chronic-mgmt', label: 'Chronic Condition Mgmt' },
    ],
  },
  {
    id: 'comm-network',
    label: 'Network Quality',
    icon: Network,
    programs: [
      { id: 'comm-provider-scorecard', label: 'Provider Scorecards' },
      { id: 'comm-network-adequacy', label: 'Network Adequacy' },
      { id: 'comm-p4p', label: 'Pay for Performance' },
      { id: 'comm-vbp', label: 'Value-Based Programs' },
    ],
  },
  {
    id: 'comm-care-gaps',
    label: 'Commercial Care Gaps',
    icon: Target,
    programs: [
      { id: 'comm-gaps-dashboard', label: 'Gap Closure Dashboard' },
      { id: 'comm-gaps-by-measure', label: 'Gaps by Measure' },
      { id: 'comm-gaps-outreach', label: 'Outreach & Campaigns' },
    ],
  },
  {
    id: 'aco-quality-measures',
    label: 'ACO Quality Measures',
    icon: ClipboardList,
    programs: [
      { id: 'app_plus', label: 'APP Plus' },
      { id: 'ecqm', label: 'eCQM' },
      { id: 'mips', label: 'MIPS' },
      { id: 'mssp', label: 'MSSP' },
    ],
  },
  {
    id: 'hs-core-quality',
    label: 'Health System Core Quality',
    icon: ShieldCheck,
    programs: [
      { id: 'hs-readmissions-performance', label: 'Readmissions Performance' },
      { id: 'hs-los-optimization', label: 'Length of Stay Optimization' },
      { id: 'hs-hac-performance', label: 'Hospital-Acquired Conditions' },
      { id: 'hs-mortality-safety', label: 'Mortality & Safety Indicators' },
      { id: 'hs-core-measures', label: 'Core Measures Performance' },
      { id: 'hs-joint-commission-readiness', label: 'Joint Commission Readiness' },
      { id: 'hs-cms-reporting', label: 'CMS Hospital Quality Reporting' },
      { id: 'hs-inpatient-quality-dashboard', label: 'Inpatient Quality Dashboard' },
      { id: 'hs-observation-utilization', label: 'Observation Utilization' },
      { id: 'hs-ed-throughput', label: 'Emergency Department Throughput' },
    ],
  },
  {
    id: 'hs-care-coordination',
    label: 'Health System Care Coordination',
    icon: GitMerge,
    programs: [
      { id: 'hs-discharge-follow-up', label: 'Discharge Follow-Up' },
      { id: 'hs-transitions-of-care', label: 'Transitions of Care' },
      { id: 'hs-referral-leakage', label: 'Referral Leakage' },
      { id: 'hs-referral-completion', label: 'Referral Completion' },
      { id: 'hs-post-acute-network', label: 'Post-Acute Network Performance' },
      { id: 'hs-care-coordination-worklists', label: 'Care Coordination Worklists' },
      { id: 'hs-high-risk-discharge', label: 'High-Risk Discharge Monitoring' },
      { id: 'hs-readmission-risk-stratification', label: 'Readmission Risk Stratification' },
    ],
  },
  {
    id: 'hs-clinical-outcomes',
    label: 'Health System Clinical Outcomes',
    icon: Activity,
    programs: [
      { id: 'hs-sepsis-bundle', label: 'Sepsis Bundle Compliance' },
      { id: 'hs-chf-pathway', label: 'CHF Care Pathway Performance' },
      { id: 'hs-copd-pathway', label: 'COPD / Asthma Pathway Performance' },
      { id: 'hs-diabetes-outcomes', label: 'Diabetes Inpatient / Ambulatory Outcomes' },
      { id: 'hs-hypertension-control', label: 'Hypertension Control' },
      { id: 'hs-surgical-quality', label: 'Surgical Quality Measures' },
      { id: 'hs-infection-prevention', label: 'Infection Prevention Metrics' },
      { id: 'hs-antibiotic-stewardship', label: 'Antibiotic Stewardship' },
    ],
  },
  {
    id: 'hs-utilization-network',
    label: 'Health System Utilization & Network',
    icon: BarChart3,
    programs: [
      { id: 'hs-avoidable-admissions', label: 'Avoidable Admissions' },
      { id: 'hs-avoidable-ed', label: 'Avoidable ED Visits' },
      { id: 'hs-bed-utilization', label: 'Bed Utilization' },
      { id: 'hs-service-line-performance', label: 'Service Line Performance' },
      { id: 'hs-specialist-access', label: 'Specialist Access' },
      { id: 'hs-transfer-patterns', label: 'Transfer Patterns' },
      { id: 'hs-network-leakage', label: 'Network Leakage' },
      { id: 'hs-site-of-care', label: 'Site-of-Care Optimization' },
    ],
  },
  {
    id: 'hs-equity-sdoh',
    label: 'Health System Equity & SDOH',
    icon: Globe,
    programs: [
      { id: 'hs-sdoh-screening-rate', label: 'SDOH Screening Rate' },
      { id: 'hs-health-equity-stratification', label: 'Health Equity Stratification' },
      { id: 'hs-language-access', label: 'Language Access Performance' },
      { id: 'hs-transportation-screening', label: 'Transportation Barrier Screening' },
      { id: 'hs-post-discharge-needs-closure', label: 'Post-Discharge Social Needs Closure' },
    ],
  },
  {
    id: 'hs-experience-compliance',
    label: 'Health System Experience & Compliance',
    icon: MessageCircle,
    programs: [
      { id: 'hs-hcahps-performance', label: 'HCAHPS Performance' },
      { id: 'hs-experience-trending', label: 'Patient Experience Trending' },
      { id: 'hs-complaints-grievances', label: 'Complaints & Grievances' },
      { id: 'hs-accreditation-readiness', label: 'Accreditation Readiness' },
      { id: 'hs-regulatory-audit-readiness', label: 'Regulatory Audit Readiness' },
    ],
  },

];

/* ═══════════════════════════════════════════════════════════════
   MAIN NAV SECTIONS
   ═══════════════════════════════════════════════════════════════ */
const ALL_PERSONA_IDS = [
  'quality-director',
  'risk-director',
  'executive',
  'cfo',
  'analytics-director',
  'care-coordinator',
];

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'overview',
    sectionKey: 'overview',
    displayName: 'Overview',
    label: 'Overview',
    icon: LayoutGrid,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 10,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
  },
  {
    id: 'population-health',
    sectionKey: 'populationHealth',
    displayName: 'Population Health',
    label: 'Population Health',
    icon: HeartPulse,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 20,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'cohorts', label: 'Patient Cohorts', icon: UsersRound },
      { id: 'chronic-disease', label: 'Chronic Disease Mgmt', icon: Activity },
      { id: 'stratification', label: 'High-Risk Patients', icon: Layers },
    ],
  },
  {
    id: 'quality-programs',
    sectionKey: 'qualityPrograms',
    displayName: 'Quality Programs',
    label: 'Quality Programs',
    icon: Trophy,
    isQuality: true,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 30,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
  },
  {
    id: 'cost-utilization',
    sectionKey: 'costUtilization',
    displayName: 'Cost & Utilization',
    label: 'Cost & Utilization',
    icon: DollarSign,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 32,
    allowedMarkets: ['acos'],
  },
  {
    id: 'care-management',
    sectionKey: 'careManagement',
    displayName: 'Care Management',
    label: 'Care Management',
    icon: Stethoscope,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 40,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'cm-work-queue', label: 'My Work Queue', icon: Inbox },
      { id: 'cm-team-queue', label: 'Team Queue', icon: Users },
      { id: 'cm-care-plans', label: 'Care Plans', icon: ClipboardList },
      { id: 'cm-assessments', label: 'Assessments', icon: FileText },
      { id: 'cm-assessment-plans', label: 'Assessment Plans', icon: ClipboardCheck },
      { id: 'cm-care-plan-dynamic-workflows', label: 'Care Plan Dynamic Workflows', icon: ClipboardList, active: false },
      { id: 'cm-assessment-plan-dynamic-workflows', label: 'Assessment Plan Dynamic Workflows', icon: ClipboardCheck, active: false },
      { id: 'cm-care-plan-templates', label: 'Care Plan Templates', icon: ClipboardList, active: false },
      { id: 'cm-assessment-plan-templates', label: 'Assessment Plan Templates', icon: ClipboardCheck, active: false },
      { id: 'cm-template-sections', label: 'Template Sections', icon: Layers, active: false },
      { id: 'cm-outreach', label: 'Outreach & Engagement', icon: Megaphone },
      { id: 'cm-referrals', label: 'Referrals', icon: ArrowRightLeft },
      { id: 'cm-transitions', label: 'Transitions of Care', icon: Building2 },
      { id: 'cm-documentation', label: 'Documentation', icon: FileEdit },
      { id: 'cm-ccm-billing', label: 'CCM Billing', icon: Receipt },
    ],
  },
  {
    id: 'patient-engagement',
    sectionKey: 'patientEngagement',
    displayName: 'Patient Engagement',
    label: 'Patient Engagement',
    icon: MessageCircle,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 42,
    allowedMarkets: ['acos'],
  },
  {
    id: 'provider-performance',
    sectionKey: 'providerPerformance',
    displayName: 'Provider Performance',
    label: 'Provider Performance',
    icon: BarChart3,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 44,
    allowedMarkets: ['acos'],
  },
  {
    id: 'risk',
    sectionKey: 'risk',
    displayName: 'Risk',
    label: 'Risk',
    icon: ShieldAlert,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 50,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'adjustment', label: 'Risk Adjustment', icon: SlidersHorizontal },
      { id: 'care-gaps', label: 'Care Gaps', icon: CircleDot },
    ],
  },
  {
    id: 'contract-management',
    sectionKey: 'contractManagement',
    displayName: 'Contract Management',
    label: 'Contract Management',
    icon: ScrollText,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 60,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'physician-performance', label: 'Physician Performance', icon: Stethoscope },
      { id: 'practice-scorecard', label: 'Practice Scorecard', icon: Building2 },
      { id: 'network-leakage', label: 'Network Leakage', icon: Network },
      { id: 'referral-analysis', label: 'Referral Analysis', icon: GitMerge },
    ],
  },
  {
    id: 'attribution',
    sectionKey: 'attribution',
    displayName: 'Attribution',
    label: 'Attribution',
    icon: UsersRound,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 62,
    allowedMarkets: ['acos'],
  },
  {
    id: 'data-quality',
    sectionKey: 'dataQuality',
    displayName: 'Data Quality',
    label: 'Data Quality',
    icon: ScanLine,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 70,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'completeness', label: 'Data Completeness', icon: PieChart },
      { id: 'conformance', label: 'Conformance', icon: Ruler },
      { id: 'validity', label: 'Data Validity', icon: ShieldCheck },
      { id: 'timeliness', label: 'Timeliness', icon: Timer },
      { id: 'feed-scores', label: 'Data Feed Scores', icon: Signal },
    ],
  },
  {
    id: 'ai-insights',
    sectionKey: 'careIntelligenceAIFoundry',
    displayName: 'CareInMotion AI Foundry',
    label: 'CareInMotion AI Foundry',
    icon: Sparkles,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 90,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'ai-core', label: 'Core Infrastructure', icon: Cpu },
      { id: 'ai-ingestion', label: 'Ingestion & Ingress', icon: Cable },
      { id: 'ai-quality', label: 'Quality & Transformation', icon: ScanLine },
      { id: 'ai-activation', label: 'Activation', icon: Zap },
      { id: 'ai-endpoints', label: 'Serving Endpoints', icon: Network },
    ],
  },
  {
    id: 'sdoh',
    sectionKey: 'sdoh',
    displayName: 'SDOH',
    label: 'SDOH',
    icon: MapPin,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 80,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'coverage', label: 'SDOH Data Coverage', icon: Eye },
      { id: 'hotspots', label: 'Hotspot Density', icon: Flame },
      { id: 'risk-concentration', label: 'Risk Concentration', icon: Focus },
      { id: 'disparity', label: 'Disparity Delta', icon: Scale },
    ],
  },
  {
    id: 'operations',
    sectionKey: 'operations',
    displayName: 'Operations',
    label: 'Operations',
    icon: Wrench,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 85,
    allowedMarkets: ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'],
    subs: [
      { id: 'data-feeds', label: 'Data Feeds', icon: Cable },
      { id: 'audit', label: 'Audit', icon: FileSearch },
    ],
  },
  {
    id: 'aco-command-center',
    sectionKey: 'acoCommandCenter',
    displayName: 'ACO Command Center',
    label: 'ACO Command Center',
    icon: Activity,
    allowedPersonas: ALL_PERSONA_IDS,
    navOrder: 84,
    allowedMarkets: ['acos'],
  },
];

/* ═══════════════════════════════════════════════════════════════
   CANONICAL NAV HIERARCHY (PLATFORM-DEFINED)
   ═══════════════════════════════════════════════════════════════ */
export interface NavGroupDefinition {
  id: string;
  label: string;
  sectionIds: string[];
}

export const NAV_GROUPS: NavGroupDefinition[] = [
  { id: 'overview', label: '', sectionIds: ['overview'] },
  { id: 'population-health', label: 'POPULATION HEALTH', sectionIds: ['population-health', 'risk', 'sdoh'] },
  { id: 'value-based-performance', label: 'VALUE BASED PERFORMANCE', sectionIds: ['quality-programs', 'cost-utilization'] },
  { id: 'care-delivery', label: 'CARE DELIVERY', sectionIds: ['care-management', 'patient-engagement'] },
  { id: 'provider-performance', label: 'PROVIDER PERFORMANCE', sectionIds: ['provider-performance'] },
  { id: 'program-management', label: 'PROGRAM MANAGEMENT', sectionIds: ['contract-management', 'attribution'] },
  { id: 'operations', label: 'OPERATIONS', sectionIds: ['operations', 'data-quality'] },
  { id: 'analytics-ai', label: 'ANALYTICS & AI', sectionIds: ['ai-insights', 'aco-command-center'] },
];

export const NAV_SECTION_ORDER: string[] = NAV_GROUPS.flatMap((group) => group.sectionIds);

export const NAV_SECTION_GROUP_LABELS: Record<string, string> = Object.fromEntries(
  NAV_GROUPS.flatMap((group) => group.sectionIds.map((sectionId) => [sectionId, group.label])),
);
