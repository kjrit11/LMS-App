import {
  Trophy,
  ShieldAlert,
  Building2,
  DollarSign,
  Brain,
  ClipboardCheck,
  HeartPulse,
  Stethoscope,
  Activity,
  Globe,
  BarChart3,
  FileText,
  UserCheck,
} from 'lucide-react';
import type { Persona } from '@/types';

const HEALTH_SYSTEM_QUALITY_PROGRAM_IDS = [
  'hs-readmissions-performance',
  'hs-los-optimization',
  'hs-hac-performance',
  'hs-mortality-safety',
  'hs-core-measures',
  'hs-joint-commission-readiness',
  'hs-cms-reporting',
  'hs-inpatient-quality-dashboard',
  'hs-observation-utilization',
  'hs-ed-throughput',
  'hs-discharge-follow-up',
  'hs-transitions-of-care',
  'hs-referral-leakage',
  'hs-referral-completion',
  'hs-post-acute-network',
  'hs-care-coordination-worklists',
  'hs-high-risk-discharge',
  'hs-readmission-risk-stratification',
  'hs-sepsis-bundle',
  'hs-chf-pathway',
  'hs-copd-pathway',
  'hs-diabetes-outcomes',
  'hs-hypertension-control',
  'hs-surgical-quality',
  'hs-infection-prevention',
  'hs-antibiotic-stewardship',
  'hs-avoidable-admissions',
  'hs-avoidable-ed',
  'hs-bed-utilization',
  'hs-service-line-performance',
  'hs-specialist-access',
  'hs-transfer-patterns',
  'hs-network-leakage',
  'hs-site-of-care',
  'hs-sdoh-screening-rate',
  'hs-health-equity-stratification',
  'hs-language-access',
  'hs-transportation-screening',
  'hs-post-discharge-needs-closure',
  'hs-hcahps-performance',
  'hs-experience-trending',
  'hs-complaints-grievances',
  'hs-accreditation-readiness',
  'hs-regulatory-audit-readiness',
] as const;

const HEALTH_SYSTEM_COORDINATION_PROGRAM_IDS = [
  'hs-discharge-follow-up',
  'hs-transitions-of-care',
  'hs-referral-completion',
  'hs-care-coordination-worklists',
  'hs-high-risk-discharge',
  'hs-readmission-risk-stratification',
  'hs-post-discharge-needs-closure',
] as const;

const VHA_HEALTH_SYSTEM_QUALITY_PROGRAM_IDS = [
  'hs-readmissions-performance',
  'hs-los-optimization',
  'hs-hac-performance',
  'hs-mortality-safety',
  'hs-core-measures',
  'hs-joint-commission-readiness',
  'hs-cms-reporting',
  'hs-inpatient-quality-dashboard',
  'hs-observation-utilization',
  'hs-ed-throughput',
  'hs-discharge-follow-up',
  'hs-transitions-of-care',
  'hs-referral-leakage',
  'hs-referral-completion',
  'hs-post-acute-network',
  'hs-care-coordination-worklists',
  'hs-high-risk-discharge',
  'hs-readmission-risk-stratification',
] as const;

const VHA_PUBLIC_HEALTH_SUBS = [
  'epidemiology-dashboard',
  'preventive-programs',
] as const;

const VHA_MENTAL_HEALTH_SUBS = [
  'opioid-crisis-monitoring',
  'mental-health-utilization',
  'addiction-treatment-engagement',
  'crisis-intervention-services',
] as const;

const VHA_HOSPITAL_SUBS = [
  'facility-capacity',
  'surgical-waitlists',
  'emergency-throughput',
  'icu-capacity',
] as const;

const VHA_COMMUNITY_SUBS = [
  'indigenous-health-programs',
  'seniors-home-care',
  'maternal-health-programs',
  'school-health-programs',
  'housing-health-initiatives',
] as const;

const VHA_ANALYTICS_SUBS = [
  'regional-analytics',
  'quality-benchmark-reporting',
  'predictive-surveillance',
] as const;

export const PERSONAS: Persona[] = [
  {
    id: 'quality-director',
    title: 'Quality Director',
    name: 'Sarah Chen',
    description:
      'Star Ratings, HEDIS measures, CAHPS performance, and quality improvement initiatives',
    icon: Trophy,
    navSections: ['overview', 'quality-programs', 'population-health', 'data-quality'],
    navSubItems: [
      'chronic-disease', 'cohorts', 'stratification',
      'completeness', 'conformance', 'validity', 'timeliness', 'feed-scores',
    ],
    qualityPrograms: [
      // Medicare
      'ma-overall-star', 'ma-part-c-star', 'ma-part-d-star', 'ma-improvement', 'ma-cut-points',
      'ma-hedis-current', 'ma-hedis-trending', 'ma-hedis-hybrid', 'ma-hedis-supplemental',
      'ma-cahps-survey', 'ma-cahps-trending', 'ma-member-complaints', 'ma-cti',
      'ma-gaps-dashboard', 'ma-gaps-by-measure', 'ma-gaps-outreach', 'ma-awa-visits',
      // Medicaid
      'mcaid-hedis-current', 'mcaid-hedis-trending', 'mcaid-core-set-child', 'mcaid-core-set-adult',
      'mcaid-cahps-survey', 'mcaid-cahps-trending',
      'mcaid-ncqa-accreditation', 'mcaid-eqro', 'mcaid-state-scorecard',
      'mcaid-gaps-dashboard', 'mcaid-gaps-by-measure', 'mcaid-gaps-outreach',
      // California Medi-Cal
      'ca-mcas', 'ca-mpla', 'ca-auto-assignment', 'ca-dhcs-dashboard',
      'ca-hedis-current', 'ca-hedis-trending', 'ca-p4p-hedis',
      'ca-ecm', 'ca-bhqip', 'ca-qip-measures',
      'ca-prenatal-postpartum', 'ca-well-child', 'ca-developmental-screen', 'ca-bfi',
      'ca-equity-measures', 'ca-language-access',
      'ca-gaps-dashboard', 'ca-gaps-by-measure', 'ca-gaps-outreach',
      // Commercial
      'comm-hedis-current', 'comm-hedis-trending', 'comm-qrs', 'comm-ncqa-accreditation',
      'comm-cahps-survey', 'comm-cahps-trending',
      'comm-gaps-dashboard', 'comm-gaps-by-measure', 'comm-gaps-outreach',
      // ACO Quality Measures
      'app_plus', 'ecqm', 'mips', 'mssp',
      // Health System Quality
      ...HEALTH_SYSTEM_QUALITY_PROGRAM_IDS,
    ],
  },
  {
    id: 'risk-director',
    title: 'Risk Adjustment Director',
    name: 'Marcus Rivera',
    description:
      'RAF optimization, HCC capture, suspected conditions, and risk score accuracy',
    icon: ShieldAlert,
    navSections: ['overview', 'risk', 'population-health', 'sdoh', 'care-management'],
    navSubItems: [
      'adjustment', 'stratification', 'care-gaps',
      'chronic-disease', 'cohorts',
      'coverage', 'hotspots', 'risk-concentration', 'disparity',
      'cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-assessment-plans', 'cm-care-plan-dynamic-workflows', 'cm-assessment-plan-dynamic-workflows', 'cm-care-plan-templates', 'cm-assessment-plan-templates', 'cm-template-sections', 'cm-outreach', 'cm-referrals', 'cm-transitions', 'cm-documentation', 'cm-ccm-billing',
    ],
    qualityPrograms: [
      // Medicare Risk
      'ma-raf-scores', 'ma-hcc-capture', 'ma-suspected-hcc', 'ma-coding-accuracy', 'ma-radv-readiness',
      'ma-gaps-dashboard', 'ma-gaps-by-measure', 'ma-gaps-outreach',
      // Medicaid
      'mcaid-gaps-dashboard', 'mcaid-gaps-by-measure', 'mcaid-gaps-outreach',
      // California Medi-Cal
      'ca-ecm', 'ca-dsnp',
      'ca-gaps-dashboard', 'ca-gaps-by-measure', 'ca-gaps-outreach',
      // Commercial
      'comm-gaps-dashboard', 'comm-gaps-by-measure', 'comm-gaps-outreach',
    ],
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
      'population-health',
      'risk',
      'care-management',
      'contract-management',
      'operations',
    ],
    navSubItems: [
      'chronic-disease', 'cohorts', 'stratification',
      'adjustment', 'care-gaps',
      'cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-assessment-plans', 'cm-care-plan-dynamic-workflows', 'cm-assessment-plan-dynamic-workflows', 'cm-care-plan-templates', 'cm-assessment-plan-templates', 'cm-template-sections', 'cm-outreach', 'cm-referrals', 'cm-transitions', 'cm-documentation', 'cm-ccm-billing',
      'physician-performance', 'practice-scorecard',
      'data-feeds', 'audit',
    ],
    qualityPrograms: [
      // Medicare — high-level
      'ma-overall-star', 'ma-part-c-star', 'ma-part-d-star', 'ma-improvement',
      'ma-hedis-current', 'ma-hedis-trending',
      'ma-cahps-survey', 'ma-cahps-trending',
      'ma-raf-scores', 'ma-hcc-capture',
      'ma-gaps-dashboard',
      // Medicaid — high-level
      'mcaid-hedis-current', 'mcaid-hedis-trending',
      'mcaid-core-set-child', 'mcaid-core-set-adult',
      'mcaid-ncqa-accreditation', 'mcaid-state-scorecard',
      'mcaid-gaps-dashboard',
      // California Medi-Cal — high-level
      'ca-mcas', 'ca-mpla', 'ca-dhcs-dashboard', 'ca-plan-comparison',
      'ca-hedis-current', 'ca-hedis-trending',
      'ca-ecm', 'ca-community-supports',
      'ca-equity-measures',
      'ca-dsnp', 'ca-calmediconnect',
      'ca-gaps-dashboard',
      // Commercial — high-level
      'comm-hedis-current', 'comm-hedis-trending', 'comm-qrs', 'comm-ncqa-accreditation',
      'comm-cahps-survey',
      'comm-employer-scorecard', 'comm-vbp',
      'comm-gaps-dashboard',
      // ACO Quality Measures
      'app_plus', 'ecqm', 'mips', 'mssp',
      // Health System Quality
      ...HEALTH_SYSTEM_QUALITY_PROGRAM_IDS,
    ],
  },
  {
    id: 'cfo',
    title: 'CFO',
    name: 'James Whitfield',
    description:
      'Medical loss ratio, PMPM trends, contract performance, and revenue at risk',
    icon: DollarSign,
    navSections: ['overview', 'contract-management', 'population-health', 'risk', 'operations'],
    navSubItems: [
      'physician-performance', 'practice-scorecard',
      'stratification',
      'adjustment', 'care-gaps',
      'data-feeds', 'audit',
    ],
    qualityPrograms: [
      // Medicare — financial-relevant
      'ma-overall-star', 'ma-raf-scores', 'ma-hcc-capture', 'ma-radv-readiness',
      'ma-dir', 'ma-medication-adherence',
      // Medicaid
      'mcaid-state-scorecard', 'mcaid-corrective-action',
      // California Medi-Cal — financial
      'ca-mcas', 'ca-mpla', 'ca-auto-assignment',
      'ca-dhcs-audit', 'ca-encounter-data',
      'ca-dsnp', 'ca-calmediconnect',
      // Commercial
      'comm-qrs', 'comm-employer-scorecard', 'comm-group-utilization',
      'comm-p4p', 'comm-vbp',
      // ACO Quality Measures
      'app_plus', 'ecqm', 'mips', 'mssp',
    ],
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
    navSubItems: [
      'completeness', 'conformance', 'validity', 'timeliness', 'feed-scores',
      'chronic-disease', 'cohorts', 'stratification',
      'coverage', 'hotspots', 'risk-concentration', 'disparity',
      'data-feeds', 'audit',
    ],
    qualityPrograms: [
      // Medicare
      'ma-hedis-current', 'ma-hedis-trending', 'ma-hedis-hybrid', 'ma-hedis-supplemental',
      'ma-cut-points',
      'ma-gaps-dashboard', 'ma-gaps-by-measure',
      // Medicaid
      'mcaid-hedis-current', 'mcaid-hedis-trending',
      'mcaid-core-set-child', 'mcaid-core-set-adult',
      'mcaid-gaps-dashboard', 'mcaid-gaps-by-measure',
      // California Medi-Cal — data & analytics
      'ca-mcas', 'ca-dhcs-dashboard',
      'ca-hedis-current', 'ca-hedis-trending', 'ca-hedis-hybrid',
      'ca-sdoh-screening', 'ca-equity-measures',
      'ca-encounter-data',
      'ca-gaps-dashboard', 'ca-gaps-by-measure',
      // Commercial
      'comm-hedis-current', 'comm-hedis-trending',
      'comm-gaps-dashboard', 'comm-gaps-by-measure',
      // ACO Quality Measures
      'app_plus', 'ecqm', 'mips', 'mssp',
    ],
  },
  {
    id: 'care-coordinator',
    title: 'Care Coordinator',
    name: 'Diana Reyes',
    description:
      'Daily task management, patient outreach, care plan coordination, and CCM minute tracking',
    icon: ClipboardCheck,
    navSections: ['overview', 'care-management', 'population-health'],
    navSubItems: [
      'cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-assessment-plans', 'cm-care-plan-dynamic-workflows', 'cm-assessment-plan-dynamic-workflows', 'cm-care-plan-templates', 'cm-assessment-plan-templates', 'cm-template-sections', 'cm-outreach', 'cm-referrals', 'cm-transitions', 'cm-documentation', 'cm-ccm-billing',
      'chronic-disease', 'cohorts',
    ],
    qualityPrograms: [
      'ma-gaps-dashboard', 'ma-gaps-by-measure', 'ma-gaps-outreach', 'ma-awa-visits',
      'mcaid-gaps-dashboard', 'mcaid-gaps-by-measure', 'mcaid-gaps-outreach',
      'ca-ecm', 'ca-gaps-dashboard', 'ca-gaps-outreach',
      'comm-gaps-dashboard', 'comm-gaps-outreach',
      // Health System care coordination
      ...HEALTH_SYSTEM_COORDINATION_PROGRAM_IDS,
    ],
  },
  {
    id: 'vha-ceo',
    title: 'CEO',
    name: 'Avery McKenna',
    description: 'Regional executive oversight across population health, facilities, and public service performance',
    icon: Building2,
    navSections: ['overview', 'population-health', 'quality-programs', 'care-management', 'public-health', 'mental-health-substance-use', 'hospitals-facilities', 'community-health-programs', 'analytics-reporting', 'patient-360'],
    navSubItems: ['cohorts', 'chronic-disease', 'stratification', 'cm-work-queue', 'cm-care-plans', 'cm-outreach', 'cm-transitions', ...VHA_PUBLIC_HEALTH_SUBS, ...VHA_MENTAL_HEALTH_SUBS, ...VHA_HOSPITAL_SUBS, ...VHA_COMMUNITY_SUBS, ...VHA_ANALYTICS_SUBS],
    qualityPrograms: [...VHA_HEALTH_SYSTEM_QUALITY_PROGRAM_IDS],
  },
  {
    id: 'vha-chief-medical-officer',
    title: 'Chief Medical Officer',
    name: 'Dr. Eliana Foster',
    description: 'Clinical quality, facility performance, emergency access, and care delivery leadership',
    icon: Stethoscope,
    navSections: ['overview', 'population-health', 'quality-programs', 'care-management', 'mental-health-substance-use', 'hospitals-facilities', 'patient-360'],
    navSubItems: ['cohorts', 'chronic-disease', 'stratification', 'cm-assessments', 'cm-transitions', 'cm-referrals', ...VHA_MENTAL_HEALTH_SUBS, ...VHA_HOSPITAL_SUBS],
    qualityPrograms: [...VHA_HEALTH_SYSTEM_QUALITY_PROGRAM_IDS],
  },
  {
    id: 'vha-chief-data-analytics-officer',
    title: 'Chief Data & Analytics Officer',
    name: 'Noah Liang',
    description: 'Cross-system analytics, surveillance, data science operations, and executive reporting',
    icon: Brain,
    navSections: ['overview', 'population-health', 'public-health', 'analytics-reporting', 'patient-360'],
    navSubItems: ['cohorts', 'chronic-disease', 'stratification', ...VHA_PUBLIC_HEALTH_SUBS, ...VHA_ANALYTICS_SUBS],
    qualityPrograms: [...VHA_HEALTH_SYSTEM_QUALITY_PROGRAM_IDS],
  },
  {
    id: 'vha-population-health-director',
    title: 'Population Health Director',
    name: 'Leah Robertson',
    description: 'Regional chronic disease burden, access gaps, and community health strategy',
    icon: HeartPulse,
    navSections: ['overview', 'population-health', 'quality-programs', 'public-health', 'community-health-programs', 'patient-360'],
    navSubItems: ['cohorts', 'chronic-disease', 'stratification', ...VHA_PUBLIC_HEALTH_SUBS, ...VHA_COMMUNITY_SUBS],
    qualityPrograms: ['hs-readmissions-performance', 'hs-los-optimization', 'hs-core-measures', 'hs-hcahps-performance'],
  },
  {
    id: 'vha-care-management-director',
    title: 'Care Management Director',
    name: 'Priya Khatri',
    description: 'Care coordination operations, transitions, discharge planning, and outreach workflow management',
    icon: ClipboardCheck,
    navSections: ['overview', 'care-management', 'mental-health-substance-use', 'hospitals-facilities', 'community-health-programs', 'patient-360'],
    navSubItems: ['cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-assessment-plans', 'cm-outreach', 'cm-referrals', 'cm-transitions', 'cm-documentation', 'cm-ccm-billing', ...VHA_MENTAL_HEALTH_SUBS, ...VHA_HOSPITAL_SUBS, ...VHA_COMMUNITY_SUBS],
    qualityPrograms: [...HEALTH_SYSTEM_COORDINATION_PROGRAM_IDS],
  },
  {
    id: 'vha-public-health-officer',
    title: 'Public Health Officer',
    name: 'Dr. Maya Chen',
    description: 'Epidemiology, vaccination coverage, outbreak response, and preventive program oversight',
    icon: Globe,
    navSections: ['overview', 'public-health', 'mental-health-substance-use', 'community-health-programs', 'analytics-reporting', 'patient-360'],
    navSubItems: [...VHA_PUBLIC_HEALTH_SUBS, ...VHA_MENTAL_HEALTH_SUBS, ...VHA_COMMUNITY_SUBS, ...VHA_ANALYTICS_SUBS],
    qualityPrograms: ['hs-hcahps-performance', 'hs-health-equity-stratification', 'hs-language-access'],
  },
  {
    id: 'vha-population-health-analyst',
    title: 'Population Health Analyst',
    name: 'Ethan Sinclair',
    description: 'Cohort analytics, utilization trending, disease prevalence, and intervention opportunity analysis',
    icon: BarChart3,
    navSections: ['overview', 'population-health', 'public-health', 'analytics-reporting', 'patient-360'],
    navSubItems: ['cohorts', 'chronic-disease', 'stratification', ...VHA_PUBLIC_HEALTH_SUBS, ...VHA_ANALYTICS_SUBS],
    qualityPrograms: ['hs-readmissions-performance', 'hs-los-optimization', 'hs-core-measures'],
  },
  {
    id: 'vha-quality-analyst',
    title: 'Quality Analyst',
    name: 'Sofia Hart',
    description: 'Quality scorecards, hospital quality reporting, and measure performance monitoring',
    icon: Trophy,
    navSections: ['overview', 'quality-programs', 'analytics-reporting', 'patient-360'],
    navSubItems: [...VHA_ANALYTICS_SUBS],
    qualityPrograms: [...VHA_HEALTH_SYSTEM_QUALITY_PROGRAM_IDS],
  },
  {
    id: 'vha-data-scientist',
    title: 'Data Scientist',
    name: 'Kian Patel',
    description: 'Predictive surveillance, risk modeling, and operational analytics development',
    icon: Brain,
    navSections: ['overview', 'population-health', 'public-health', 'analytics-reporting', 'patient-360'],
    navSubItems: ['cohorts', 'chronic-disease', 'stratification', ...VHA_PUBLIC_HEALTH_SUBS, ...VHA_ANALYTICS_SUBS],
    qualityPrograms: ['hs-readmissions-performance', 'hs-los-optimization', 'hs-ed-throughput', 'hs-health-equity-stratification'],
  },
  {
    id: 'vha-primary-care-provider',
    title: 'Primary Care Provider',
    name: 'Dr. Jacob Mercer',
    description: 'Primary care access, preventive programs, quality closure, and patient-level follow-up',
    icon: UserCheck,
    navSections: ['overview', 'population-health', 'quality-programs', 'care-management', 'community-health-programs', 'patient-360'],
    navSubItems: ['cohorts', 'chronic-disease', 'cm-care-plans', 'cm-assessments', 'cm-outreach', ...VHA_COMMUNITY_SUBS],
    qualityPrograms: ['hs-core-measures', 'hs-discharge-follow-up', 'hs-hcahps-performance'],
  },
  {
    id: 'vha-hospitalist',
    title: 'Hospitalist',
    name: 'Dr. Nina Wallace',
    description: 'Inpatient throughput, discharge readiness, readmission reduction, and bed capacity awareness',
    icon: Activity,
    navSections: ['overview', 'quality-programs', 'care-management', 'hospitals-facilities', 'patient-360'],
    navSubItems: ['cm-transitions', 'cm-documentation', 'cm-referrals', ...VHA_HOSPITAL_SUBS],
    qualityPrograms: ['hs-readmissions-performance', 'hs-los-optimization', 'hs-hac-performance', 'hs-ed-throughput'],
  },
  {
    id: 'vha-care-coordinator',
    title: 'Care Coordinator',
    name: 'Mia Sullivan',
    description: 'Community follow-up, outreach, care plans, and patient coordination across programs and facilities',
    icon: ClipboardCheck,
    navSections: ['overview', 'care-management', 'community-health-programs', 'mental-health-substance-use', 'patient-360'],
    navSubItems: ['cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-outreach', 'cm-referrals', 'cm-transitions', ...VHA_MENTAL_HEALTH_SUBS, ...VHA_COMMUNITY_SUBS],
    qualityPrograms: [...HEALTH_SYSTEM_COORDINATION_PROGRAM_IDS],
  },
];
