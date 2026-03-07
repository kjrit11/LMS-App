import {
  Trophy,
  ShieldAlert,
  Building2,
  DollarSign,
  Brain,
  ClipboardCheck,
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
];
