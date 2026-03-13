import { CHART_COLORS } from './tokens';
import type { DrillDetail } from '@/types';

const HEALTH_SYSTEM_PROGRAMS: Array<{ id: string; label: string; domain: string }> = [
  { id: 'hs-readmissions-performance', label: 'Readmissions Performance', domain: 'Core Quality' },
  { id: 'hs-los-optimization', label: 'Length of Stay Optimization', domain: 'Core Quality' },
  { id: 'hs-hac-performance', label: 'Hospital-Acquired Conditions', domain: 'Core Quality' },
  { id: 'hs-mortality-safety', label: 'Mortality & Safety Indicators', domain: 'Core Quality' },
  { id: 'hs-core-measures', label: 'Core Measures Performance', domain: 'Core Quality' },
  { id: 'hs-joint-commission-readiness', label: 'Joint Commission Readiness', domain: 'Core Quality' },
  { id: 'hs-cms-reporting', label: 'CMS Hospital Quality Reporting', domain: 'Core Quality' },
  { id: 'hs-inpatient-quality-dashboard', label: 'Inpatient Quality Dashboard', domain: 'Core Quality' },
  { id: 'hs-observation-utilization', label: 'Observation Utilization', domain: 'Core Quality' },
  { id: 'hs-ed-throughput', label: 'Emergency Department Throughput', domain: 'Core Quality' },
  { id: 'hs-discharge-follow-up', label: 'Discharge Follow-Up', domain: 'Care Coordination' },
  { id: 'hs-transitions-of-care', label: 'Transitions of Care', domain: 'Care Coordination' },
  { id: 'hs-referral-leakage', label: 'Referral Leakage', domain: 'Care Coordination' },
  { id: 'hs-referral-completion', label: 'Referral Completion', domain: 'Care Coordination' },
  { id: 'hs-post-acute-network', label: 'Post-Acute Network Performance', domain: 'Care Coordination' },
  { id: 'hs-care-coordination-worklists', label: 'Care Coordination Worklists', domain: 'Care Coordination' },
  { id: 'hs-high-risk-discharge', label: 'High-Risk Discharge Monitoring', domain: 'Care Coordination' },
  { id: 'hs-readmission-risk-stratification', label: 'Readmission Risk Stratification', domain: 'Care Coordination' },
  { id: 'hs-sepsis-bundle', label: 'Sepsis Bundle Compliance', domain: 'Clinical Outcomes' },
  { id: 'hs-chf-pathway', label: 'CHF Care Pathway Performance', domain: 'Clinical Outcomes' },
  { id: 'hs-copd-pathway', label: 'COPD / Asthma Pathway Performance', domain: 'Clinical Outcomes' },
  { id: 'hs-diabetes-outcomes', label: 'Diabetes Inpatient / Ambulatory Outcomes', domain: 'Clinical Outcomes' },
  { id: 'hs-hypertension-control', label: 'Hypertension Control', domain: 'Clinical Outcomes' },
  { id: 'hs-surgical-quality', label: 'Surgical Quality Measures', domain: 'Clinical Outcomes' },
  { id: 'hs-infection-prevention', label: 'Infection Prevention Metrics', domain: 'Clinical Outcomes' },
  { id: 'hs-antibiotic-stewardship', label: 'Antibiotic Stewardship', domain: 'Clinical Outcomes' },
  { id: 'hs-avoidable-admissions', label: 'Avoidable Admissions', domain: 'Utilization & Network' },
  { id: 'hs-avoidable-ed', label: 'Avoidable ED Visits', domain: 'Utilization & Network' },
  { id: 'hs-bed-utilization', label: 'Bed Utilization', domain: 'Utilization & Network' },
  { id: 'hs-service-line-performance', label: 'Service Line Performance', domain: 'Utilization & Network' },
  { id: 'hs-specialist-access', label: 'Specialist Access', domain: 'Utilization & Network' },
  { id: 'hs-transfer-patterns', label: 'Transfer Patterns', domain: 'Utilization & Network' },
  { id: 'hs-network-leakage', label: 'Network Leakage', domain: 'Utilization & Network' },
  { id: 'hs-site-of-care', label: 'Site-of-Care Optimization', domain: 'Utilization & Network' },
  { id: 'hs-sdoh-screening-rate', label: 'SDOH Screening Rate', domain: 'Equity & SDOH' },
  { id: 'hs-health-equity-stratification', label: 'Health Equity Stratification', domain: 'Equity & SDOH' },
  { id: 'hs-language-access', label: 'Language Access Performance', domain: 'Equity & SDOH' },
  { id: 'hs-transportation-screening', label: 'Transportation Barrier Screening', domain: 'Equity & SDOH' },
  { id: 'hs-post-discharge-needs-closure', label: 'Post-Discharge Social Needs Closure', domain: 'Equity & SDOH' },
  { id: 'hs-hcahps-performance', label: 'HCAHPS Performance', domain: 'Experience & Compliance' },
  { id: 'hs-experience-trending', label: 'Patient Experience Trending', domain: 'Experience & Compliance' },
  { id: 'hs-complaints-grievances', label: 'Complaints & Grievances', domain: 'Experience & Compliance' },
  { id: 'hs-accreditation-readiness', label: 'Accreditation Readiness', domain: 'Experience & Compliance' },
  { id: 'hs-regulatory-audit-readiness', label: 'Regulatory Audit Readiness', domain: 'Experience & Compliance' },
];

function buildHealthSystemDrill(label: string, domain: string, index: number): Record<string, DrillDetail> {
  const denominator = 2400 + index * 27;
  const numerator = Math.round(denominator * (0.62 + ((index % 9) * 0.015)));
  const rate = ((numerator / denominator) * 100).toFixed(1);

  const detailBase: DrillDetail = {
    title: `${label} — Detail`,
    subtitle: `Patient-level and cohort-level drilldown for ${domain.toLowerCase()} monitoring`,
    color: CHART_COLORS.chart2,
    summaryCards: [
      { label: 'Domain', value: domain },
      { label: 'Numerator', value: numerator.toLocaleString() },
      { label: 'Denominator', value: denominator.toLocaleString() },
      { label: 'Rate', value: `${rate}%` },
    ],
    breakdownTable: {
      headers: ['Cohort', 'Patients', 'Rate', 'Target', 'Owner', 'Status'],
      rows: [
        { Cohort: 'High Risk', Patients: 520 + index * 6, Rate: `${(+rate - 2.4).toFixed(1)}%`, Target: '78.0%', Owner: 'Quality Ops', Status: 'at-risk' },
        { Cohort: 'Transitions', Patients: 460 + index * 5, Rate: `${(+rate - 0.8).toFixed(1)}%`, Target: '76.0%', Owner: 'Care Coordination', Status: 'monitoring' },
        { Cohort: 'General Population', Patients: 870 + index * 4, Rate: `${(+rate + 1.3).toFixed(1)}%`, Target: '74.0%', Owner: 'Clinical Ops', Status: 'on-track' },
      ],
    },
    insights: [
      { type: 'positive', text: `${label} has improved with targeted follow-up workflows for high-risk members.` },
      { type: 'warning', text: 'Transition and post-discharge cohorts still need accelerated closure to meet quarterly targets.' },
    ],
    patientFilter: {
      label: `${label} Patient Cohort`,
      riskLevels: ['HIGH', 'MEDIUM'],
    },
  };

  return {
    'kpi-0': { ...detailBase, title: `Current Performance — ${label}` },
    'kpi-1': { ...detailBase, title: `Target — ${label}` },
    'kpi-2': { ...detailBase, title: `Patients Impacted — ${label}` },
    'kpi-3': { ...detailBase, title: `Open Actions — ${label}` },
    'chart-0': { ...detailBase, title: `${label} — Trend Breakdown` },
    'chart-1': { ...detailBase, title: `${label} — Cohort Breakdown` },
    'table-0': { ...detailBase, title: `${label} — Work Queue` },
  };
}

export const HEALTH_SYSTEM_DRILL_DATA: Record<string, Record<string, DrillDetail>> = HEALTH_SYSTEM_PROGRAMS.reduce((acc, program, index) => {
  acc[program.id] = buildHealthSystemDrill(program.label, program.domain, index);
  return acc;
}, {} as Record<string, Record<string, DrillDetail>>);
