import { Activity, AlertTriangle, BarChart3, CheckCircle2, ClipboardList, ShieldCheck, Users, HeartPulse } from 'lucide-react';
import { CHART_COLORS } from './tokens';
import type { DashboardData } from '@/types';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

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

function buildHealthSystemDashboard(label: string, domain: string, index: number): DashboardData {
  const base = 62 + (index % 9);
  const target = 74 + (index % 7);
  const trendDirection: 'up' | 'down' = index % 4 === 0 ? 'down' : 'up';
  const trendDelta = trendDirection === 'up' ? '+2.4' : '-1.6';

  return {
    greeting: label,
    subtitle: `Hoback Health System operational quality view for ${domain.toLowerCase()} with patient/cohort drill support`,
    kpis: [
      { label: 'Current Performance', value: `${base.toFixed(1)}`, prev: `${(base - 2.3).toFixed(1)}`, icon: ShieldCheck, trend: trendDirection, suffix: '%', color: CHART_COLORS.chart2 },
      { label: 'Target', value: `${target.toFixed(1)}`, prev: `${(target - 0.4).toFixed(1)}`, icon: Activity, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
      { label: 'Patients Impacted', value: `${(1820 + index * 37).toLocaleString()}`, prev: `${(1730 + index * 35).toLocaleString()}`, icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
      { label: 'Open Actions', value: `${Math.max(24, 148 - index)}`, prev: `${Math.max(18, 152 - index)}`, icon: ClipboardList, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    ],
    charts: [
      {
        title: `${label} Trend`,
        type: 'line',
        data: MONTHS.map((month, monthIndex) => ({
          month,
          Performance: +(base - 4 + monthIndex * 0.6).toFixed(1),
          Target: target,
        })),
        lines: [
          { key: 'Performance', color: CHART_COLORS.chart2, name: 'Performance' },
          { key: 'Target', color: CHART_COLORS.chart1, name: 'Target' },
        ],
      },
      {
        title: `${label} Cohort Breakdown`,
        type: 'bar',
        data: [
          { cohort: 'High Risk', value: 420 + index * 8 },
          { cohort: 'Transitions', value: 340 + index * 6 },
          { cohort: 'Rising Risk', value: 290 + index * 5 },
          { cohort: 'Stable', value: 510 + index * 4 },
        ],
        bars: [{ key: 'value', color: CHART_COLORS.chart3, name: 'Patients' }],
      },
    ],
    table: {
      title: `${label} Work Queue`,
      headers: ['Cohort', 'Patients', 'Performance', 'Target', 'Delta', 'Status'],
      rows: [
        ['High Risk', `${420 + index * 8}`, `${(base - 2.1).toFixed(1)}%`, `${target.toFixed(1)}%`, `${trendDelta}pp`, 'at-risk'],
        ['Transitions of Care', `${340 + index * 6}`, `${(base - 0.9).toFixed(1)}%`, `${target.toFixed(1)}%`, '+1.4pp', 'improving'],
        ['Post-Acute', `${290 + index * 5}`, `${(base + 0.4).toFixed(1)}%`, `${target.toFixed(1)}%`, '+2.0pp', 'on-track'],
        ['Ambulatory Follow-Up', `${510 + index * 4}`, `${(base + 1.3).toFixed(1)}%`, `${target.toFixed(1)}%`, '+2.8pp', 'on-track'],
      ],
    },
    progressItems: [
      { label: 'Quality Completion', value: Math.min(95, base), target: target, color: CHART_COLORS.chart2, suffix: '%' },
      { label: 'Discharge Follow-Up', value: Math.min(96, base + 3), target: 86, color: CHART_COLORS.chart1, suffix: '%' },
      { label: 'Care Coordination', value: Math.min(94, base + 1), target: 84, color: CHART_COLORS.chart3, suffix: '%' },
    ],
    alerts: [
      { type: 'info', title: 'Health System Quality Context', message: `${label} performance is monitored at service-line and patient-cohort levels.` },
      { type: 'warning', title: 'Action Required', message: `Prioritize cohorts below ${(target - 2).toFixed(1)}% to recover monthly target attainment.` },
    ],
    donuts: [
      {
        title: 'Risk Mix',
        segments: [
          { name: 'High', value: 34 + (index % 5), color: CHART_COLORS.chart5 },
          { name: 'Medium', value: 41 + (index % 4), color: CHART_COLORS.chart3 },
          { name: 'Low', value: 25 - (index % 3), color: CHART_COLORS.chart2 },
        ],
        centerLabel: 'Population',
        centerValue: `${(1820 + index * 37).toLocaleString()}`,
      },
    ],
    activities: [
      { time: '08:10', label: 'Care team huddle', detail: `${label} priorities reviewed for high-risk cohort outreach.`, icon: HeartPulse, color: CHART_COLORS.chart2 },
      { time: '10:30', label: 'Quality gap sync', detail: 'Updated escalation list and assigned follow-up owners.', icon: CheckCircle2, color: CHART_COLORS.chart1 },
      { time: '13:15', label: 'Operational review', detail: 'Service line leaders validated discharge and referral actions.', icon: BarChart3, color: CHART_COLORS.chart3 },
      { time: '15:45', label: 'Exception queue', detail: 'Remaining outliers routed to care coordination worklist.', icon: AlertTriangle, color: CHART_COLORS.chart4 },
    ],
  };
}

export const HEALTH_SYSTEM_PAGE_DATA: Record<string, DashboardData> = HEALTH_SYSTEM_PROGRAMS.reduce((acc, program, index) => {
  acc[program.id] = buildHealthSystemDashboard(program.label, program.domain, index);
  return acc;
}, {} as Record<string, DashboardData>);

