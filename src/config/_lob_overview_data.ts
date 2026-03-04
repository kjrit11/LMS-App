import {
  Users, Star, Gauge, Target, DollarSign, TrendingUp, CheckCircle2,
  AlertTriangle, Heart, ShieldCheck, Activity, Percent, BarChart3,
  ClipboardList,
} from 'lucide-react';
import { CHART_COLORS } from './tokens';
import type { DashboardData } from '@/types';

const M12 = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

/* ═══════════════════════════════════════════════════════════════════
   MEDICARE ADVANTAGE — LOB Overview
   ═══════════════════════════════════════════════════════════════════ */

const medicareOverview: DashboardData = {
  greeting: 'Medicare Quality Management',
  subtitle: 'Comprehensive quality program performance across all Medicare Advantage lines',
  kpis: [
    { label: 'Total MA Members', value: '913K', prev: '882K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Overall Star Rating', value: '4.0', prev: '3.75', icon: Star, trend: 'up', suffix: '★', color: CHART_COLORS.chart2 },
    { label: 'HEDIS Composite', value: '78.4', prev: '74.2', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Open Care Gaps', value: '42.8K', prev: '51.3K', icon: Target, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  alerts: [
    { type: 'warning', title: 'HEDIS Submission Deadline', message: 'MY2025 final submission due in 18 days. 3 measures still require supplemental data review.' },
    { type: 'positive', title: 'Star Rating Improvement', message: 'Overall Star Rating projected at 4.0★ — on track to meet 4.5★ target by 2026.' },
  ],
  progressItems: [
    { label: 'Star Rating Progress to 4.5★', value: 4.0, target: 4.5, color: CHART_COLORS.chart2, suffix: '★' },
    { label: 'HEDIS Composite vs Target', value: 78.4, target: 85, color: CHART_COLORS.chart1, suffix: '%' },
    { label: 'Care Gap Closure Rate', value: 68, target: 80, color: CHART_COLORS.chart3, suffix: '%' },
  ],
  charts: [
    {
      title: 'Measures Meeting Target by Category',
      type: 'bar',
      data: [
        { category: 'Star Ratings', 'Meeting Target': 22, 'Below Target': 6 },
        { category: 'HEDIS', 'Meeting Target': 18, 'Below Target': 4 },
        { category: 'CAHPS', 'Meeting Target': 3, 'Below Target': 1 },
        { category: 'Risk Adj.', 'Meeting Target': 4, 'Below Target': 1 },
        { category: 'Part D', 'Meeting Target': 3, 'Below Target': 1 },
        { category: 'Care Gaps', 'Meeting Target': 8, 'Below Target': 4 },
      ],
      bars: [
        { key: 'Meeting Target', color: CHART_COLORS.chart1, name: 'Meeting Target' },
        { key: 'Below Target', color: CHART_COLORS.chart4, name: 'Below Target' },
      ],
    },
    {
      title: 'Enrollment & Star Rating Trend — 12 Months',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        'Members (K)': Math.round(860 + i * 4.8),
        'Star Rating': +(3.7 + i * 0.028).toFixed(2),
      })),
      lines: [
        { key: 'Members (K)', color: CHART_COLORS.chart2 },
        { key: 'Star Rating', color: CHART_COLORS.chart1 },
      ],
    },
  ],
  donuts: [
    {
      title: 'Risk Distribution',
      segments: [
        { name: 'High Risk', value: 182, color: '#EF4444' },
        { name: 'Medium Risk', value: 365, color: '#F59E0B' },
        { name: 'Low Risk', value: 366, color: '#10B981' },
      ],
      centerLabel: 'Members',
      centerValue: '913K',
    },
    {
      title: 'Star Category Performance',
      segments: [
        { name: 'Exceeding', value: 8, color: CHART_COLORS.chart1 },
        { name: 'Meeting', value: 14, color: CHART_COLORS.chart3 },
        { name: 'Below', value: 6, color: CHART_COLORS.chart4 },
      ],
      centerLabel: 'Measures',
      centerValue: '28',
    },
  ],
  table: {
    title: 'Quality Group Summary',
    headers: ['Quality Group', 'Current Score', 'Target', 'Gap', 'Trend', 'Status'],
    filterableColumns: [5],
    rows: [
      ['MA Star Ratings', '4.0★', '4.5★', '-0.5', '↑ 0.25', 'improving'],
      ['Medicare HEDIS', '78.4%', '85.0%', '-6.6pp', '↑ 4.2pp', 'on-track'],
      ['Medicare CAHPS', '74.2%', '80.0%', '-5.8pp', '↑ 2.1pp', 'on-track'],
      ['Risk Adjustment', '92.4%', '95.0%', '-2.6pp', '↑ 1.8pp', 'on-track'],
      ['Part D Performance', '86.1%', '90.0%', '-3.9pp', '↑ 3.4pp', 'improving'],
      ['Medicare Care Gaps', '68.0%', '80.0%', '-12.0pp', '↑ 5.2pp', 'at-risk'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICAID — LOB Overview
   ═══════════════════════════════════════════════════════════════════ */

const medicaidOverview: DashboardData = {
  greeting: 'Medicaid Quality Management',
  subtitle: 'Quality performance across all Medicaid managed care programs',
  kpis: [
    { label: 'Total Medicaid Members', value: '1.24M', prev: '1.18M', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'HEDIS Composite', value: '71.2', prev: '67.8', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'NCQA Accreditation', value: 'Excellent', prev: 'Commendable', icon: ShieldCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'State Scorecard Rank', value: '#3', prev: '#5', icon: TrendingUp, trend: 'up', suffix: ' of 12', color: CHART_COLORS.chart2 },
  ],
  alerts: [
    { type: 'info', title: 'EQRO Review Scheduled', message: 'Annual EQRO compliance review begins April 15. Pre-review documentation is 88% complete.' },
    { type: 'positive', title: 'Child Core Set Improvement', message: 'Child Core Set composite improved 4.8pp over prior year — strongest gains in immunizations.' },
  ],
  progressItems: [
    { label: 'HEDIS Composite vs State Avg', value: 71.2, target: 75, color: CHART_COLORS.chart1, suffix: '%' },
    { label: 'Core Set Reporting Completeness', value: 94, target: 100, color: CHART_COLORS.chart2, suffix: '%' },
    { label: 'EPSDT Screening Rate', value: 82, target: 90, color: CHART_COLORS.chart3, suffix: '%' },
  ],
  charts: [
    {
      title: 'Measures Meeting Target by Category',
      type: 'bar',
      data: [
        { category: 'Quality Measures', 'Meeting Target': 16, 'Below Target': 5 },
        { category: 'CAHPS', 'Meeting Target': 2, 'Below Target': 1 },
        { category: 'Accreditation', 'Meeting Target': 4, 'Below Target': 0 },
        { category: 'Maternal/Child', 'Meeting Target': 3, 'Below Target': 2 },
        { category: 'Behavioral', 'Meeting Target': 3, 'Below Target': 1 },
        { category: 'Care Gaps', 'Meeting Target': 6, 'Below Target': 4 },
      ],
      bars: [
        { key: 'Meeting Target', color: CHART_COLORS.chart1, name: 'Meeting Target' },
        { key: 'Below Target', color: CHART_COLORS.chart4, name: 'Below Target' },
      ],
    },
    {
      title: 'Enrollment & HEDIS Trend — 12 Months',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        'Members (K)': Math.round(1140 + i * 9.2),
        'HEDIS Rate': +(67.0 + i * 0.38).toFixed(1),
      })),
      lines: [
        { key: 'Members (K)', color: CHART_COLORS.chart2 },
        { key: 'HEDIS Rate', color: CHART_COLORS.chart1 },
      ],
    },
  ],
  donuts: [
    {
      title: 'Member Demographics',
      segments: [
        { name: 'Children (0-17)', value: 496, color: CHART_COLORS.chart3 },
        { name: 'Adults (18-64)', value: 620, color: CHART_COLORS.chart2 },
        { name: 'Aged/Disabled', value: 124, color: CHART_COLORS.chart4 },
      ],
      centerLabel: 'Members',
      centerValue: '1.24M',
    },
    {
      title: 'Measure Performance',
      segments: [
        { name: 'Exceeding', value: 6, color: CHART_COLORS.chart1 },
        { name: 'Meeting', value: 16, color: CHART_COLORS.chart3 },
        { name: 'Below', value: 8, color: CHART_COLORS.chart4 },
      ],
      centerLabel: 'Measures',
      centerValue: '30',
    },
  ],
  table: {
    title: 'Quality Group Summary',
    headers: ['Quality Group', 'Current Score', 'Target', 'Gap', 'Trend', 'Status'],
    filterableColumns: [5],
    rows: [
      ['Quality Measures', '71.2%', '75.0%', '-3.8pp', '↑ 3.4pp', 'on-track'],
      ['Medicaid CAHPS', '68.5%', '74.0%', '-5.5pp', '↑ 1.9pp', 'improving'],
      ['Accreditation', 'Excellent', 'Excellent', 'Met', '↑', 'exceeding'],
      ['Maternal & Child Health', '76.8%', '82.0%', '-5.2pp', '↑ 4.8pp', 'on-track'],
      ['Behavioral Health', '64.1%', '72.0%', '-7.9pp', '↑ 2.3pp', 'at-risk'],
      ['Medicaid Care Gaps', '62.4%', '75.0%', '-12.6pp', '↑ 4.1pp', 'at-risk'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════
   CALIFORNIA MEDI-CAL — LOB Overview
   ═══════════════════════════════════════════════════════════════════ */

const caOverview: DashboardData = {
  greeting: 'CA Medi-Cal Quality Management',
  subtitle: 'Quality performance across all California Medi-Cal managed care programs',
  kpis: [
    { label: 'Total Medi-Cal Members', value: '2.1M', prev: '1.96M', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'MCAS Composite', value: '74.6', prev: '70.1', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Auto-Assignment Score', value: '88.2', prev: '84.5', icon: Activity, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'ECM Enrolled', value: '48.2K', prev: '32.1K', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  alerts: [
    { type: 'warning', title: 'DHCS Medical Audit', message: 'Annual DHCS medical audit scheduled for May 2025. 4 corrective action items remain from prior audit.' },
    { type: 'positive', title: 'CalAIM ECM Expansion', message: 'Enhanced Care Management enrollment up 50% YoY — exceeding DHCS targets for all populations of focus.' },
  ],
  progressItems: [
    { label: 'MCAS Composite vs MPL', value: 74.6, target: 80, color: CHART_COLORS.chart1, suffix: '%' },
    { label: 'ECM Enrollment vs Target', value: 48.2, target: 55, color: CHART_COLORS.chart2, suffix: 'K' },
    { label: 'SDOH Screening Rate', value: 71, target: 85, color: CHART_COLORS.chart3, suffix: '%' },
  ],
  charts: [
    {
      title: 'Measures Meeting Target by Category',
      type: 'bar',
      data: [
        { category: 'MCAS/MPL', 'Meeting Target': 14, 'Below Target': 5 },
        { category: 'CalAIM', 'Meeting Target': 4, 'Below Target': 1 },
        { category: 'HEDIS', 'Meeting Target': 12, 'Below Target': 4 },
        { category: 'Maternal', 'Meeting Target': 4, 'Below Target': 2 },
        { category: 'Behavioral', 'Meeting Target': 3, 'Below Target': 2 },
        { category: 'LTSS/Duals', 'Meeting Target': 4, 'Below Target': 1 },
        { category: 'SDOH/Equity', 'Meeting Target': 3, 'Below Target': 2 },
        { category: 'Regulatory', 'Meeting Target': 5, 'Below Target': 1 },
        { category: 'Care Gaps', 'Meeting Target': 7, 'Below Target': 5 },
      ],
      bars: [
        { key: 'Meeting Target', color: CHART_COLORS.chart1, name: 'Meeting Target' },
        { key: 'Below Target', color: CHART_COLORS.chart4, name: 'Below Target' },
      ],
    },
    {
      title: 'Enrollment & MCAS Trend — 12 Months',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        'Members (K)': Math.round(1920 + i * 16.4),
        'MCAS Score': +(70.0 + i * 0.42).toFixed(1),
      })),
      lines: [
        { key: 'Members (K)', color: CHART_COLORS.chart2 },
        { key: 'MCAS Score', color: CHART_COLORS.chart1 },
      ],
    },
  ],
  donuts: [
    {
      title: 'Population of Focus',
      segments: [
        { name: 'Children', value: 672, color: CHART_COLORS.chart3 },
        { name: 'Adults', value: 966, color: CHART_COLORS.chart2 },
        { name: 'SPD', value: 252, color: CHART_COLORS.chart4 },
        { name: 'Duals', value: 210, color: CHART_COLORS.chart5 },
      ],
      centerLabel: 'Members',
      centerValue: '2.1M',
    },
    {
      title: 'Regulatory Compliance',
      segments: [
        { name: 'Compliant', value: 42, color: CHART_COLORS.chart1 },
        { name: 'Needs Attention', value: 8, color: CHART_COLORS.chart4 },
        { name: 'Non-Compliant', value: 2, color: '#EF4444' },
      ],
      centerLabel: 'Items',
      centerValue: '52',
    },
  ],
  table: {
    title: 'Quality Group Summary',
    headers: ['Quality Group', 'Current Score', 'Target', 'Gap', 'Trend', 'Status'],
    filterableColumns: [5],
    rows: [
      ['Managed Care (MCAS)', '74.6%', '80.0%', '-5.4pp', '↑ 4.5pp', 'on-track'],
      ['CalAIM & QIP', '82.1%', '85.0%', '-2.9pp', '↑ 6.8pp', 'improving'],
      ['Medi-Cal HEDIS', '72.8%', '78.0%', '-5.2pp', '↑ 3.1pp', 'on-track'],
      ['Maternal & Child Health', '71.4%', '80.0%', '-8.6pp', '↑ 3.9pp', 'at-risk'],
      ['Behavioral Health', '66.2%', '74.0%', '-7.8pp', '↑ 2.7pp', 'at-risk'],
      ['LTSS & Duals', '78.5%', '82.0%', '-3.5pp', '↑ 4.2pp', 'on-track'],
      ['SDOH & Health Equity', '68.9%', '80.0%', '-11.1pp', '↑ 5.6pp', 'improving'],
      ['Regulatory & Compliance', '91.3%', '95.0%', '-3.7pp', '↑ 2.1pp', 'on-track'],
      ['Medi-Cal Care Gaps', '59.2%', '72.0%', '-12.8pp', '↑ 4.8pp', 'at-risk'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════
   COMMERCIAL / EXCHANGE — LOB Overview
   ═══════════════════════════════════════════════════════════════════ */

const commercialOverview: DashboardData = {
  greeting: 'Commercial Quality Management',
  subtitle: 'Quality performance across all Commercial and Exchange lines of business',
  kpis: [
    { label: 'Total Commercial Members', value: '1.56M', prev: '1.48M', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'NCQA Accreditation', value: 'Excellent', prev: 'Commendable', icon: ShieldCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'QRS Overall Rating', value: '4.2', prev: '3.8', icon: Star, trend: 'up', suffix: '★', color: CHART_COLORS.chart1 },
    { label: 'Net Promoter Score', value: '+42', prev: '+36', icon: TrendingUp, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  alerts: [
    { type: 'positive', title: 'NCQA Accreditation Upgrade', message: 'Plan achieved Excellent accreditation status — up from Commendable in prior review cycle.' },
    { type: 'info', title: 'Employer Renewal Season', message: 'Q2 employer renewal cycle begins next month. 12 large group proposals require quality scorecards.' },
  ],
  progressItems: [
    { label: 'HEDIS Composite vs Benchmark', value: 81.2, target: 85, color: CHART_COLORS.chart1, suffix: '%' },
    { label: 'QRS Quality Rating', value: 4.2, target: 4.5, color: CHART_COLORS.chart2, suffix: '★' },
    { label: 'Preventive Screening Rate', value: 74, target: 82, color: CHART_COLORS.chart3, suffix: '%' },
  ],
  charts: [
    {
      title: 'Measures Meeting Target by Category',
      type: 'bar',
      data: [
        { category: 'Quality Measures', 'Meeting Target': 14, 'Below Target': 2 },
        { category: 'CAHPS', 'Meeting Target': 3, 'Below Target': 1 },
        { category: 'Employer Perf.', 'Meeting Target': 3, 'Below Target': 1 },
        { category: 'Preventive', 'Meeting Target': 3, 'Below Target': 1 },
        { category: 'Network', 'Meeting Target': 3, 'Below Target': 1 },
        { category: 'Care Gaps', 'Meeting Target': 6, 'Below Target': 3 },
      ],
      bars: [
        { key: 'Meeting Target', color: CHART_COLORS.chart1, name: 'Meeting Target' },
        { key: 'Below Target', color: CHART_COLORS.chart4, name: 'Below Target' },
      ],
    },
    {
      title: 'Enrollment & Quality Trend — 12 Months',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        'Members (K)': Math.round(1440 + i * 10.9),
        'QRS Rating': +(3.8 + i * 0.036).toFixed(2),
      })),
      lines: [
        { key: 'Members (K)', color: CHART_COLORS.chart2 },
        { key: 'QRS Rating', color: CHART_COLORS.chart1 },
      ],
    },
  ],
  donuts: [
    {
      title: 'Product Mix',
      segments: [
        { name: 'Large Group', value: 780, color: CHART_COLORS.chart1 },
        { name: 'Small Group', value: 390, color: CHART_COLORS.chart3 },
        { name: 'Individual/Exchange', value: 312, color: CHART_COLORS.chart4 },
        { name: 'ASO', value: 78, color: CHART_COLORS.chart5 },
      ],
      centerLabel: 'Members',
      centerValue: '1.56M',
    },
    {
      title: 'Employer Satisfaction',
      segments: [
        { name: 'Promoters', value: 58, color: CHART_COLORS.chart1 },
        { name: 'Passives', value: 26, color: CHART_COLORS.chart3 },
        { name: 'Detractors', value: 16, color: CHART_COLORS.chart4 },
      ],
      centerLabel: 'NPS',
      centerValue: '+42',
    },
  ],
  table: {
    title: 'Quality Group Summary',
    headers: ['Quality Group', 'Current Score', 'Target', 'Gap', 'Trend', 'Status'],
    filterableColumns: [5],
    rows: [
      ['Quality Measures', '81.2%', '85.0%', '-3.8pp', '↑ 4.1pp', 'on-track'],
      ['Commercial CAHPS', '76.4%', '80.0%', '-3.6pp', '↑ 2.8pp', 'on-track'],
      ['Employer & Group Perf.', '88.6%', '90.0%', '-1.4pp', '↑ 3.2pp', 'improving'],
      ['Preventive & Wellness', '74.0%', '82.0%', '-8.0pp', '↑ 3.5pp', 'at-risk'],
      ['Network Quality', '86.2%', '90.0%', '-3.8pp', '↑ 2.4pp', 'on-track'],
      ['Commercial Care Gaps', '71.8%', '80.0%', '-8.2pp', '↑ 5.1pp', 'improving'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════
   EXPORTS
   ═══════════════════════════════════════════════════════════════════ */

export const LOB_OVERVIEW_DATA: Record<string, DashboardData> = {
  'medicare': medicareOverview,
  'medicaid': medicaidOverview,
  'ca-medical': caOverview,
  'commercial': commercialOverview,
};
