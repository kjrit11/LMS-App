import {
  Star, Gauge, MessageCircle, AlertTriangle, Target, CheckCircle2,
  DollarSign, Users, TrendingDown, Heart, Database, Signal, Brain,
  Clock, Activity, ShieldAlert, Stethoscope, FileText, BarChart3,
  GitMerge, Megaphone, MapPin, Eye, Flame, Focus, Scale, Cable,
  FileSearch, Sparkles, Layers, CircleDot, PieChart, Ruler,
  ShieldCheck, Timer, Percent, ArrowDownRight, ArrowUpRight,
  Zap, Settings, Clipboard, TrendingUp, UserCheck, Phone,
  HeartPulse, Building2, ScanLine, Wrench, Trophy,
  Network, Shield, Bot, Cpu, Calendar, ClipboardList,
  Home, UsersRound,
} from 'lucide-react';
import { COLORS, CHART_COLORS } from './tokens';
import type { DashboardData } from '@/types';
import { MEDICARE_PROGRAM_DATA } from './_medicare_programs';
import { MEDICAID_PAGE_DATA } from './_medicaid_programs';
import { COMMERCIAL_DASHBOARDS } from './_commercial_programs';
import { CALIFORNIA_PAGE_DATA } from './_california_programs';
import { HEALTH_SYSTEM_PAGE_DATA } from './_health_system_programs';
import { QUALITY_MODULE_HEADER } from './qualityModuleConfig';
import { ENTERPRISE_MEMBERSHIP_DISPLAY } from './metricCatalog';

const M12 = ['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];

/* ═══════════════════════════════════════════════════════════════════
   QUALITY PROGRAMS — Sub-pages
   ═══════════════════════════════════════════════════════════════════ */

const allPrograms: DashboardData = {
  greeting: QUALITY_MODULE_HEADER.title,
  subtitle: QUALITY_MODULE_HEADER.subtitle,
  kpis: [
    { label: 'Programs Tracked', value: '7', prev: '7', icon: Trophy, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Above Target', value: '4', prev: '3', icon: CheckCircle2, trend: 'up', suffix: '/7', color: CHART_COLORS.chart1 },
    { label: 'Below Target', value: '2', prev: '3', icon: AlertTriangle, trend: 'down', suffix: '/7', color: CHART_COLORS.chart4 },
    { label: 'Avg Performance', value: '84.1', prev: '80.6', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Program Performance vs Target', type: 'bar', data: [
      { program: 'Overall Star', score: 80, target: 85 }, { program: 'Part C', score: 85, target: 85 },
      { program: 'Part D', score: 80, target: 82 }, { program: 'HEDIS', score: 78, target: 80 },
      { program: 'CAHPS', score: 82, target: 80 }, { program: 'Complaints', score: 91, target: 85 },
      { program: 'HOS', score: 76, target: 78 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Score' }] },
    { title: 'Program Improvement — YoY', type: 'line', data: [
      { year: '2022', Stars: 70, HEDIS: 72, CAHPS: 74 }, { year: '2023', Stars: 73, HEDIS: 74, CAHPS: 76 },
      { year: '2024', Stars: 77, HEDIS: 76, CAHPS: 79 }, { year: '2025', Stars: 80, HEDIS: 78, CAHPS: 82 },
    ], lines: [{ key: 'Stars', color: CHART_COLORS.chart2 }, { key: 'HEDIS', color: CHART_COLORS.chart1 }, { key: 'CAHPS', color: CHART_COLORS.chart3 }] },
  ],
  table: { title: 'Program Summary', headers: ['Program', 'Score', 'Target', 'Gap', 'Trend', 'Status'], rows: [
    ['Overall Star Rating', '4.0★', '4.5★', '-0.5', '↑ +0.25', 'improving'],
    ['Part C Stars', '4.25★', '4.5★', '-0.25', '↑ +0.25', 'on-track'],
    ['Part D Stars', '4.0★', '4.25★', '-0.25', '↑ +0.25', 'on-track'],
    ['HEDIS MY2025', '78.4%', '80.0%', '-1.6%', '↑ +4.3pp', 'improving'],
    ['HEDIS Trending', '↑ 4.3pp', '↑ 3.0pp', '+1.3pp', 'Positive', 'exceeding'],
    ['CAHPS Survey', '82.1%', '80.0%', '+2.1%', '↑ +1.5pp', 'exceeding'],
    ['Member Complaints', '1.2/1K', '<1.5/1K', 'Met', '↓ -0.3', 'exceeding'],
  ] },
};

const overallStar: DashboardData = {
  greeting: 'Overall Star Rating',
  subtitle: 'CMS Star Rating composite — current 4.0★ targeting 4.5★',
  kpis: [
    { label: 'Overall Rating', value: '4.0', prev: '3.75', icon: Star, trend: 'up', suffix: '★', color: CHART_COLORS.chart1 },
    { label: 'Categories at 4+', value: '4', prev: '2', icon: CheckCircle2, trend: 'up', suffix: '/6', color: CHART_COLORS.chart1 },
    { label: 'Cut-Point Buffer', value: '+0.12', prev: '+0.04', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'QBP Tier Impact', value: '$18.4M', prev: '$12.2M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: '5-Year Star Rating Trajectory', type: 'line', data: [
      { year: '2021', Rating: 3.25, 'CMS Avg': 3.5 }, { year: '2022', Rating: 3.5, 'CMS Avg': 3.55 },
      { year: '2023', Rating: 3.5, 'CMS Avg': 3.6 }, { year: '2024', Rating: 3.75, 'CMS Avg': 3.65 },
      { year: '2025', Rating: 4.0, 'CMS Avg': 3.7 },
    ], lines: [{ key: 'Rating', color: CHART_COLORS.chart2 }, { key: 'CMS Avg', color: CHART_COLORS.chart4 }] },
    { title: 'Category Scores — Current Year', type: 'bar', data: [
      { cat: 'C01 Staying Healthy', score: 90, target: 84 }, { cat: 'C02 Chronic', score: 80, target: 76 },
      { cat: 'C03 Experience', score: 75, target: 74 }, { cat: 'C04 Complaints', score: 80, target: 72 },
      { cat: 'D01 Drug Safety', score: 90, target: 80 }, { cat: 'D02 Adherence', score: 75, target: 72 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Score' }] },
  ],
  table: { title: 'Star Category Detail', headers: ['Category', 'Current', 'Prior Year', 'Change', 'Cut Point', 'Status'], rows: [
    ['C01 — Staying Healthy', '4.5★', '4.0★', '+0.5', '4.2', 'above'],
    ['C02 — Managing Chronic', '4.0★', '3.75★', '+0.25', '3.8', 'above'],
    ['C03 — Member Experience', '3.75★', '3.5★', '+0.25', '3.7', 'at-risk'],
    ['C04 — Complaints & Access', '4.0★', '4.0★', '0.0', '3.6', 'above'],
    ['D01 — Drug Plan Safety', '4.5★', '4.25★', '+0.25', '4.0', 'above'],
    ['D02 — Drug Adherence', '3.75★', '3.5★', '+0.25', '3.6', 'at-risk'],
  ] },
};

const partCStar: DashboardData = {
  greeting: 'Part C Stars',
  subtitle: 'Medicare Advantage Part C (Medical) star rating components',
  kpis: [
    { label: 'Part C Rating', value: '4.25', prev: '4.0', icon: Star, trend: 'up', suffix: '★', color: CHART_COLORS.chart1 },
    { label: 'Measures at 4+', value: '22', prev: '18', icon: CheckCircle2, trend: 'up', suffix: '/28', color: CHART_COLORS.chart1 },
    { label: 'Improvement Measures', value: '6', prev: '4', icon: TrendingUp, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Weighted Score', value: '82.4', prev: '78.1', icon: Gauge, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Part C Category Performance', type: 'bar', data: [
      { cat: 'Staying Healthy', score: 88, target: 85 }, { cat: 'Managing Chronic', score: 79, target: 80 },
      { cat: 'Member Experience', score: 76, target: 78 }, { cat: 'Access & Complaints', score: 84, target: 80 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Score' }] },
    { title: 'Part C Rating — 5yr Trend', type: 'line', data: [
      { year: '2021', 'Part C': 3.5 }, { year: '2022', 'Part C': 3.5 }, { year: '2023', 'Part C': 3.75 },
      { year: '2024', 'Part C': 4.0 }, { year: '2025', 'Part C': 4.25 },
    ], lines: [{ key: 'Part C', color: CHART_COLORS.chart2 }] },
  ],
  table: { title: 'Part C Measure Detail', headers: ['Measure', 'Rate', 'Star Level', 'Weight', 'Trend', 'Status'], rows: [
    ['Breast Cancer Screening', '68.2%', '3★', 'Triple', 'Improving', 'at-risk'],
    ['Colorectal Screening', '89.1%', '5★', 'Single', 'Stable', 'exceeding'],
    ['Diabetes A1c Control', '72.8%', '4★', 'Triple', 'Improving', 'on-track'],
    ['Blood Pressure Control', '61.4%', '3★', 'Triple', 'Flat', 'at-risk'],
    ['Readmission Rate', '14.2%', '4★', 'Triple', 'Improving', 'on-track'],
    ['Care Coordination', '88.4%', '4★', 'Single', 'Stable', 'on-track'],
  ] },
};

const partDStar: DashboardData = {
  greeting: 'Part D Stars',
  subtitle: 'Medicare Part D (Pharmacy) star rating components',
  kpis: [
    { label: 'Part D Rating', value: '4.0', prev: '3.75', icon: Star, trend: 'up', suffix: '★', color: CHART_COLORS.chart1 },
    { label: 'Adherence Composite', value: '77.8', prev: '74.2', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'MTM Completion', value: '92.1', prev: '88.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Drug Safety Score', value: '4.5', prev: '4.25', icon: ShieldCheck, trend: 'up', suffix: '★', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Medication Adherence — 3 Classes', type: 'bar', data: [
      { med: 'Diabetes', rate: 77, target: 82 }, { med: 'RAS Antag', rate: 79, target: 82 },
      { med: 'Statins', rate: 78, target: 82 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart3, name: 'Adherence %' }] },
    { title: 'Part D Rating — 5yr Trend', type: 'line', data: [
      { year: '2021', 'Part D': 3.0 }, { year: '2022', 'Part D': 3.5 }, { year: '2023', 'Part D': 3.5 },
      { year: '2024', 'Part D': 3.75 }, { year: '2025', 'Part D': 4.0 },
    ], lines: [{ key: 'Part D', color: CHART_COLORS.chart3 }] },
  ],
  table: { title: 'Part D Measure Detail', headers: ['Measure', 'Rate', 'Star Level', 'Prior Year', 'Change', 'Status'], rows: [
    ['Med Adherence — Diabetes', '77.1%', '3★', '74.6%', '+2.5pp', 'improving'],
    ['Med Adherence — RAS Antagonists', '78.8%', '4★', '76.2%', '+2.6pp', 'on-track'],
    ['Med Adherence — Statins', '78.2%', '3★', '75.8%', '+2.4pp', 'improving'],
    ['MTM Program Completion', '92.1%', '5★', '88.4%', '+3.7pp', 'exceeding'],
    ['Drug-Drug Interaction', '2.1%', '4★', '2.8%', '-0.7pp', 'on-track'],
    ['High-Risk Medication', '8.4%', '4★', '9.2%', '-0.8pp', 'on-track'],
  ] },
};

const hedisMy2025: DashboardData = {
  greeting: 'HEDIS MY2025',
  subtitle: 'Measurement Year 2025 — current rates and gap closure progress',
  kpis: [
    { label: 'Composite Rate', value: '78.4', prev: '74.1', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Measures at 4-Star', value: '18', prev: '14', icon: Star, trend: 'up', suffix: '/28', color: CHART_COLORS.chart1 },
    { label: 'Open Care Gaps', value: '42.8K', prev: '58.2K', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Closure Rate', value: '34.2', prev: '28.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'HEDIS Composite — Monthly Progression', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(74 + i * 0.4).toFixed(1), Target: 80,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Rate', color: CHART_COLORS.chart1, name: 'Rate' }] },
    { title: 'Performance by Domain', type: 'bar', data: [
      { domain: 'Prevention', rate: 82, target: 85 }, { domain: 'Chronic', rate: 76, target: 80 },
      { domain: 'Behavioral', rate: 71, target: 75 }, { domain: 'Access', rate: 88, target: 85 },
      { domain: 'Medication', rate: 79, target: 82 }, { domain: 'Utilization', rate: 84, target: 80 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart1, name: 'Rate' }] },
  ],
  table: { title: 'Key HEDIS Measures — MY2025', headers: ['Measure', 'Rate', 'Target', 'Gap', 'Open Gaps', 'Status'], rows: [
    ['BCS — Breast Cancer Screening', '68.2%', '75.0%', '-6.8pp', '4,490', 'at-risk'],
    ['COL — Colorectal Screening', '89.1%', '80.0%', '+9.1pp', '1,240', 'exceeding'],
    ['CBP — Blood Pressure Control', '61.4%', '70.0%', '-8.6pp', '8,677', 'at-risk'],
    ['CDC — Diabetes A1c Control', '72.8%', '75.0%', '-2.2pp', '3,120', 'improving'],
    ['MAD — Med Adherence DM', '77.1%', '82.0%', '-4.9pp', '4,269', 'improving'],
    ['FUA — ED Follow-Up', '52.8%', '60.0%', '-7.2pp', '3,228', 'declining'],
    ['SPC — Statin Therapy', '70.3%', '78.0%', '-7.7pp', '4,811', 'improving'],
    ['FMC — Mental Health FU', '64.7%', '68.0%', '-3.3pp', '2,840', 'improving'],
  ] },
};

const hedisTrending: DashboardData = {
  greeting: 'HEDIS Trending',
  subtitle: 'Year-over-year HEDIS measure trending and improvement velocity',
  kpis: [
    { label: 'Avg YoY Improvement', value: '+4.3', prev: '+2.8', icon: TrendingUp, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'Measures Improving', value: '22', prev: '18', icon: ArrowUpRight, trend: 'up', suffix: '/28', color: CHART_COLORS.chart1 },
    { label: 'Measures Declining', value: '2', prev: '4', icon: ArrowDownRight, trend: 'down', suffix: '/28', color: CHART_COLORS.chart5 },
    { label: 'Velocity to 4-Star', value: '~8mo', prev: '~14mo', icon: Clock, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Composite Rate — 4yr Trend', type: 'line', data: [
      { year: '2022', Rate: 68.4, Target: 75 }, { year: '2023', Rate: 71.2, Target: 77 },
      { year: '2024', Rate: 74.1, Target: 79 }, { year: '2025', Rate: 78.4, Target: 80 },
    ], lines: [{ key: 'Rate', color: CHART_COLORS.chart1 }, { key: 'Target', color: CHART_COLORS.chart4 }] },
    { title: 'Improvement by Domain (pp)', type: 'bar', data: [
      { domain: 'Prevention', change: 4.2 }, { domain: 'Chronic', change: 3.8 },
      { domain: 'Behavioral', change: 2.1 }, { domain: 'Access', change: 5.4 },
      { domain: 'Medication', change: 3.6 }, { domain: 'Utilization', change: 4.8 },
    ], bars: [{ key: 'change', color: CHART_COLORS.chart1, name: 'YoY Change (pp)' }] },
  ],
  table: { title: 'Measure Trending — 3yr View', headers: ['Measure', '2023', '2024', '2025', '3yr Δ', 'Velocity', 'Status'], rows: [
    ['BCS', '62.1%', '65.4%', '68.2%', '+6.1pp', '+2.0/yr', 'improving'],
    ['COL', '84.2%', '87.1%', '89.1%', '+4.9pp', '+1.6/yr', 'exceeding'],
    ['CBP', '58.2%', '60.1%', '61.4%', '+3.2pp', '+1.1/yr', 'at-risk'],
    ['CDC-A1c', '66.4%', '69.8%', '72.8%', '+6.4pp', '+2.1/yr', 'improving'],
    ['MAD', '71.8%', '74.6%', '77.1%', '+5.3pp', '+1.8/yr', 'improving'],
    ['FUA', '56.2%', '55.1%', '52.8%', '-3.4pp', '-1.1/yr', 'declining'],
  ] },
};

const cahpsSurvey: DashboardData = {
  greeting: 'CAHPS Survey',
  subtitle: 'Consumer Assessment of Healthcare Providers & Systems results',
  kpis: [
    { label: 'Overall Score', value: '82.1', prev: '80.6', icon: MessageCircle, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Response Rate', value: '34.2', prev: '31.8', icon: Users, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Promoters', value: '58', prev: '54', icon: Heart, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'National Percentile', value: '72nd', prev: '64th', icon: TrendingUp, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'CAHPS by Dimension', type: 'bar', data: [
      { dim: 'Getting Care', score: 86, natAvg: 82 }, { dim: 'Care Quickly', score: 84, natAvg: 80 },
      { dim: 'Customer Svc', score: 82, natAvg: 81 }, { dim: 'Coordination', score: 80, natAvg: 79 },
      { dim: 'Rating of Plan', score: 81, natAvg: 79 }, { dim: 'Admin', score: 75, natAvg: 76 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart3, name: 'Score' }] },
    { title: 'CAHPS Trend — 5yr', type: 'line', data: [
      { year: '2021', Score: 76.2, 'Nat Avg': 78.4 }, { year: '2022', Score: 78.8, 'Nat Avg': 79.1 },
      { year: '2023', Score: 79.5, 'Nat Avg': 79.6 }, { year: '2024', Score: 80.6, 'Nat Avg': 80.0 },
      { year: '2025', Score: 82.1, 'Nat Avg': 80.3 },
    ], lines: [{ key: 'Score', color: CHART_COLORS.chart3 }, { key: 'Nat Avg', color: CHART_COLORS.chart4 }] },
  ],
  table: { title: 'CAHPS Dimension Detail', headers: ['Dimension', 'Score', 'Prior Year', 'Change', 'Nat Avg', 'Status'], rows: [
    ['Getting Needed Care', '86.4%', '84.2%', '+2.2pp', '82.1%', 'exceeding'],
    ['Getting Care Quickly', '83.7%', '82.1%', '+1.6pp', '80.4%', 'exceeding'],
    ['Customer Service', '82.4%', '81.8%', '+0.6pp', '81.0%', 'on-track'],
    ['Care Coordination', '80.2%', '78.4%', '+1.8pp', '79.1%', 'on-track'],
    ['Rating of Plan', '81.3%', '80.0%', '+1.3pp', '78.7%', 'exceeding'],
    ['Plan Administration', '74.8%', '73.6%', '+1.2pp', '76.2%', 'at-risk'],
  ] },
};

function buildVancouverDashboard(config: {
  greeting: string;
  subtitle: string;
  kpis: DashboardData['kpis'];
  charts: DashboardData['charts'];
  table: DashboardData['table'];
  alerts?: DashboardData['alerts'];
  donuts?: DashboardData['donuts'];
}): DashboardData {
  return {
    greeting: config.greeting,
    subtitle: config.subtitle,
    kpis: config.kpis,
    charts: config.charts,
    table: config.table,
    alerts: config.alerts,
    donuts: config.donuts,
  };
}

const vancouverPopulationOverview = buildVancouverDashboard({
  greeting: 'Population Health',
  subtitle: 'Regional population health performance across chronic disease, access, utilization, and social risk.',
  kpis: [
    { label: 'Population Served', value: '1.62M', prev: '1.58M', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Chronic Disease Burden', value: '38.4', prev: '37.6', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart5 },
    { label: 'ED Utilization', value: '214', prev: '227', icon: Activity, trend: 'down', suffix: '/1K', color: CHART_COLORS.chart4 },
    { label: 'Primary Care Access Rate', value: '81.2', prev: '79.1', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Chronic Disease Prevalence', type: 'bar', data: [{ disease: 'Diabetes', rate: 9.8 }, { disease: 'Hypertension', rate: 22.4 }, { disease: 'COPD', rate: 6.3 }, { disease: 'CHF', rate: 4.8 }], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Prevalence %' }] },
    { title: 'Hospital Admissions & Preventable ED Visits', type: 'line', data: [{ month: 'Q1', admissions: 18.2, ed: 7.8 }, { month: 'Q2', admissions: 17.9, ed: 7.6 }, { month: 'Q3', admissions: 17.5, ed: 7.3 }, { month: 'Q4', admissions: 17.1, ed: 7.0 }], lines: [{ key: 'admissions', color: CHART_COLORS.chart1, name: 'Admissions / 1K' }, { key: 'ed', color: CHART_COLORS.chart4, name: 'Preventable ED / 1K' }] },
  ],
  table: {
    title: 'Regional Population Priorities',
    headers: ['Focus Area', 'Current', 'Target', 'Delta', 'Primary Region', 'Status'],
    rows: [
      ['Diabetes prevalence', '9.8%', '9.0%', '+0.8pp', 'Richmond', 'at-risk'],
      ['Hypertension control', '67.1%', '72.0%', '-4.9pp', 'North Shore', 'improving'],
      ['Preventable ED visits', '7.0/1K', '<6.5/1K', '+0.5', 'Sea-to-Sky', 'watch'],
      ['Primary care attachment', '81.2%', '84.0%', '-2.8pp', 'Sunshine Coast', 'improving'],
    ],
  },
  donuts: [
    { title: 'Social Risk Indicators', centerLabel: 'High Risk', centerValue: '18.7%', segments: [{ name: 'Housing', value: 31, color: CHART_COLORS.chart5 }, { name: 'Transportation', value: 24, color: CHART_COLORS.chart4 }, { name: 'Food Security', value: 21, color: CHART_COLORS.chart2 }, { name: 'Isolation', value: 24, color: CHART_COLORS.chart6 }] },
  ],
});

const vancouverPublicHealth = buildVancouverDashboard({
  greeting: 'Public Health',
  subtitle: 'Regional epidemiology, vaccination programs, and preventive outreach across Vancouver Health Authority.',
  kpis: [
    { label: 'Infectious Disease Alerts', value: '14', prev: '11', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Vaccination Coverage', value: '87.6', prev: '85.1', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Active Outbreaks', value: '3', prev: '4', icon: ScanLine, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Community Outreach Events', value: '126', prev: '112', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Vaccination Coverage by Region', type: 'bar', data: [{ region: 'Vancouver', rate: 89.4 }, { region: 'Richmond', rate: 90.1 }, { region: 'North Shore', rate: 86.8 }, { region: 'Sea-to-Sky', rate: 82.7 }, { region: 'Sunshine Coast', rate: 84.9 }], bars: [{ key: 'rate', color: CHART_COLORS.chart1, name: 'Coverage %' }] },
    { title: 'Outbreak Monitoring Trend', type: 'line', data: [{ month: 'Jan', alerts: 5, outbreaks: 2 }, { month: 'Feb', alerts: 8, outbreaks: 3 }, { month: 'Mar', alerts: 6, outbreaks: 2 }, { month: 'Apr', alerts: 7, outbreaks: 3 }], lines: [{ key: 'alerts', color: CHART_COLORS.chart4, name: 'Alerts' }, { key: 'outbreaks', color: CHART_COLORS.chart5, name: 'Outbreaks' }] },
  ],
  table: {
    title: 'Preventive Program Performance',
    headers: ['Program', 'Reach', 'Coverage', 'Priority Population', 'Owner', 'Status'],
    rows: [
      ['Vaccination campaigns', '412K', '87.6%', 'Older adults', 'Public Health', 'active'],
      ['Screening programs', '128K', '74.2%', 'Cancer screening age bands', 'Population Health', 'active'],
      ['Harm reduction services', '18.4K', '68.1%', 'Substance use risk', 'Community Health', 'active'],
      ['Community outreach', '56.8K', '81.4%', 'Underserved neighborhoods', 'Regional Ops', 'expanding'],
    ],
  },
});

const vancouverMentalHealth = buildVancouverDashboard({
  greeting: 'Mental Health & Substance Use',
  subtitle: 'Crisis response, treatment engagement, psychiatric utilization, and overdose surveillance.',
  kpis: [
    { label: 'Overdose Incidents', value: '428', prev: '451', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Psychiatric Admissions', value: '1,284', prev: '1,332', icon: Building2, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Treatment Engagement', value: '63.9', prev: '60.8', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Crisis Interventions', value: '3,912', prev: '3,640', icon: Zap, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Opioid Crisis Monitoring', type: 'line', data: [{ month: 'Jan', incidents: 118, naloxone: 342 }, { month: 'Feb', incidents: 109, naloxone: 358 }, { month: 'Mar', incidents: 102, naloxone: 371 }, { month: 'Apr', incidents: 99, naloxone: 388 }], lines: [{ key: 'incidents', color: CHART_COLORS.chart5, name: 'Incidents' }, { key: 'naloxone', color: CHART_COLORS.chart2, name: 'Naloxone Kits' }] },
    { title: 'Program Utilization by Service Line', type: 'bar', data: [{ service: 'Addiction medicine', value: 72 }, { service: 'Crisis stabilization', value: 64 }, { service: 'Community psychiatry', value: 58 }, { service: 'Peer support', value: 49 }], bars: [{ key: 'value', color: CHART_COLORS.chart6, name: 'Utilization Index' }] },
  ],
  table: {
    title: 'Mental Health Program Priorities',
    headers: ['Service', 'Current Volume', 'Target', 'Delta', 'Lead Region', 'Status'],
    rows: [
      ['Opioid crisis monitoring', '428', '<400', '+28', 'Vancouver', 'watch'],
      ['Addiction treatment engagement', '63.9%', '68.0%', '-4.1pp', 'Richmond', 'improving'],
      ['Psychiatric admissions', '1,284', '<1,250', '+34', 'North Shore', 'watch'],
      ['Crisis intervention response', '3,912', '3,800', '+112', 'Sea-to-Sky', 'strong'],
    ],
  },
});

const vancouverHospitals = buildVancouverDashboard({
  greeting: 'Hospitals & Facilities',
  subtitle: 'Capacity, wait-time, throughput, and service-line pressure across hospitals, urgent care, clinics, and long-term care.',
  kpis: [
    { label: 'Bed Occupancy', value: '86.2', prev: '84.9', icon: Building2, trend: 'up', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Surgical Waitlist', value: '12,840', prev: '13,402', icon: Calendar, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Emergency Wait Time', value: '4.8', prev: '5.1', icon: Timer, trend: 'down', suffix: ' hrs', color: CHART_COLORS.chart2 },
    { label: 'ICU Capacity', value: '78.4', prev: '75.2', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Facility Capacity by Type', type: 'bar', data: [{ type: 'Hospitals', value: 91 }, { type: 'Urgent Care', value: 72 }, { type: 'Community Clinics', value: 68 }, { type: 'Long-Term Care', value: 83 }], bars: [{ key: 'value', color: CHART_COLORS.chart4, name: 'Occupancy %' }] },
    { title: 'Emergency Throughput Trend', type: 'line', data: [{ week: 'W1', ed: 5.2, icu: 77.1 }, { week: 'W2', ed: 5.0, icu: 76.5 }, { week: 'W3', ed: 4.9, icu: 78.8 }, { week: 'W4', ed: 4.8, icu: 78.4 }], lines: [{ key: 'ed', color: CHART_COLORS.chart2, name: 'ED Wait (hrs)' }, { key: 'icu', color: CHART_COLORS.chart1, name: 'ICU Capacity %' }] },
  ],
  table: {
    title: 'Facility Operations Snapshot',
    headers: ['Facility', 'Type', 'Occupancy', 'ED Wait', 'Surgery Waitlist', 'Status'],
    rows: [
      ['Vancouver General Hospital', 'Hospital', '89.4%', '5.2 hrs', '4,820', 'busy'],
      ['Richmond Community Health', 'Community Clinic', '68.1%', '1.2 hrs', '120', 'stable'],
      ['North Shore Health Network', 'Hospital', '84.6%', '4.4 hrs', '3,118', 'watch'],
      ['Sea-to-Sky Regional Clinic', 'Urgent Care', '73.2%', '2.1 hrs', '82', 'stable'],
      ['Sunshine Coast Health Centre', 'Long-Term Care', '82.9%', '0.8 hrs', '44', 'stable'],
    ],
  },
});

const vancouverCommunityHealth = buildVancouverDashboard({
  greeting: 'Community Health Programs',
  subtitle: 'Community-based program participation, access, and closing social and preventive gaps.',
  kpis: [
    { label: 'Programs Active', value: '5', prev: '5', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Enrolled Members', value: '214.8K', prev: '206.1K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Home Care Coverage', value: '78.6', prev: '75.4', icon: Heart, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
    { label: 'Housing & Health Closures', value: '6,420', prev: '5,812', icon: Home, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
  ],
  charts: [
    { title: 'Program Enrollment Mix', type: 'bar', data: [{ program: 'Indigenous Health', members: 18.2 }, { program: 'Seniors Home Care', members: 74.6 }, { program: 'Maternal Health', members: 26.8 }, { program: 'School Health', members: 41.7 }, { program: 'Housing & Health', members: 53.5 }], bars: [{ key: 'members', color: CHART_COLORS.chart3, name: 'Members (K)' }] },
    { title: 'Community Outcomes', type: 'line', data: [{ quarter: 'Q1', closures: 1410, visits: 22100 }, { quarter: 'Q2', closures: 1540, visits: 22840 }, { quarter: 'Q3', closures: 1650, visits: 23610 }, { quarter: 'Q4', closures: 1820, visits: 24190 }], lines: [{ key: 'closures', color: CHART_COLORS.chart6, name: 'Needs Closed' }, { key: 'visits', color: CHART_COLORS.chart2, name: 'Program Visits' }] },
  ],
  table: {
    title: 'Community Program Performance',
    headers: ['Program', 'Enrollment', 'Primary Outcome', 'Current', 'Target', 'Status'],
    rows: [
      ['Indigenous Health Programs', '18.2K', 'Follow-up completion', '82.1%', '84.0%', 'improving'],
      ['Seniors Home Care', '74.6K', 'Home visit completion', '88.4%', '90.0%', 'stable'],
      ['Maternal Health', '26.8K', 'Postpartum follow-up', '79.8%', '82.0%', 'improving'],
      ['School Health Programs', '41.7K', 'Immunization compliance', '86.9%', '88.0%', 'stable'],
      ['Housing & Health initiatives', '53.5K', 'Needs closure', '71.4%', '74.0%', 'improving'],
    ],
  },
});

const vancouverAnalytics = buildVancouverDashboard({
  greeting: 'Analytics & Reporting',
  subtitle: 'Cross-regional analytics, benchmark reporting, and predictive surveillance for Vancouver Health Authority.',
  kpis: [
    { label: 'Published Reports', value: '48', prev: '43', icon: FileText, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Quality Benchmarks Met', value: '17', prev: '15', icon: Trophy, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Predictive Alerts Routed', value: '1,284', prev: '1,110', icon: Sparkles, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Data Refresh SLA', value: '98.6', prev: '97.4', icon: Database, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'Regional Analytics Requests', type: 'bar', data: [{ team: 'Executive', count: 12 }, { team: 'Public Health', count: 16 }, { team: 'Facilities', count: 9 }, { team: 'Community Programs', count: 11 }], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Requests' }] },
    { title: 'Predictive Surveillance Accuracy', type: 'line', data: [{ month: 'Jan', precision: 0.71, recall: 0.68 }, { month: 'Feb', precision: 0.74, recall: 0.7 }, { month: 'Mar', precision: 0.77, recall: 0.73 }, { month: 'Apr', precision: 0.79, recall: 0.75 }], lines: [{ key: 'precision', color: CHART_COLORS.chart6, name: 'Precision' }, { key: 'recall', color: CHART_COLORS.chart2, name: 'Recall' }] },
  ],
  table: {
    title: 'Analytics Workstream Summary',
    headers: ['Workstream', 'Primary Output', 'Current Volume', 'Owner', 'SLA', 'Status'],
    rows: [
      ['Regional analytics', 'Population dashboards', '18 active', 'Analytics Office', 'Met', 'stable'],
      ['Quality benchmark reporting', 'Board scorecards', '14 active', 'Quality Analytics', 'Met', 'stable'],
      ['Predictive surveillance', 'Escalation alerts', '1,284 alerts', 'Data Science', 'Met', 'scaling'],
    ],
  },
});

const vancouverPatient360 = buildVancouverDashboard({
  greeting: 'Patient 360',
  subtitle: 'Use patient search and cohort drill-downs to open full longitudinal patient records in context.',
  kpis: [
    { label: 'Patients Available', value: '1,617', prev: '0', icon: UsersRound, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Vaccination Records', value: '5,942', prev: '0', icon: ShieldCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Community Program Enrollments', value: '2,186', prev: '0', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Care Plans Linked', value: '884', prev: '0', icon: FileText, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
  ],
  charts: [
    { title: 'Patients by Regional Organization', type: 'bar', data: [{ org: 'VGH', count: 421 }, { org: 'Richmond', count: 298 }, { org: 'North Shore', count: 332 }, { org: 'Sea-to-Sky', count: 248 }, { org: 'Sunshine Coast', count: 318 }], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Patients' }] },
    { title: 'Patient Record Completeness', type: 'line', data: [{ month: 'Jan', complete: 88.2 }, { month: 'Feb', complete: 89.0 }, { month: 'Mar', complete: 90.4 }, { month: 'Apr', complete: 91.1 }], lines: [{ key: 'complete', color: CHART_COLORS.chart1, name: 'Complete Records %' }] },
  ],
  table: {
    title: 'Patient 360 Access Patterns',
    headers: ['Workflow', 'Primary Use', 'Volume', 'Lead Persona', 'Target', 'Status'],
    rows: [
      ['Patient Search', 'Direct record lookup', '4,812', 'Primary Care Provider', 'Growing', 'active'],
      ['Population Drill-Down', 'Cohort to patient', '2,144', 'Population Health Analyst', 'Growing', 'active'],
      ['Care Management Review', 'Care plan and follow-up', '1,826', 'Care Coordinator', 'Stable', 'active'],
    ],
  },
});

const VANCOUVER_PAGE_DATA: Record<string, DashboardData> = {
  'population-health': vancouverPopulationOverview,
  'public-health': vancouverPublicHealth,
  'epidemiology-dashboard': vancouverPublicHealth,
  'preventive-programs': buildVancouverDashboard({
    greeting: 'Preventive Programs',
    subtitle: 'Vaccination campaigns, screening, harm reduction, and community outreach performance.',
    kpis: [
      { label: 'Vaccination Campaign Reach', value: '412K', prev: '398K', icon: ShieldCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
      { label: 'Screening Completion', value: '74.2', prev: '71.3', icon: Clipboard, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
      { label: 'Harm Reduction Engagement', value: '68.1', prev: '64.8', icon: Heart, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
      { label: 'Community Outreach Touches', value: '56.8K', prev: '51.9K', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    ],
    charts: vancouverPublicHealth.charts,
    table: vancouverPublicHealth.table,
  }),
  'mental-health-substance-use': vancouverMentalHealth,
  'opioid-crisis-monitoring': vancouverMentalHealth,
  'mental-health-utilization': vancouverMentalHealth,
  'addiction-treatment-engagement': vancouverMentalHealth,
  'crisis-intervention-services': vancouverMentalHealth,
  'hospitals-facilities': vancouverHospitals,
  'facility-capacity': vancouverHospitals,
  'surgical-waitlists': vancouverHospitals,
  'emergency-throughput': vancouverHospitals,
  'icu-capacity': vancouverHospitals,
  'community-health-programs': vancouverCommunityHealth,
  'indigenous-health-programs': vancouverCommunityHealth,
  'seniors-home-care': vancouverCommunityHealth,
  'maternal-health-programs': vancouverCommunityHealth,
  'school-health-programs': vancouverCommunityHealth,
  'housing-health-initiatives': vancouverCommunityHealth,
  'analytics-reporting': vancouverAnalytics,
  'regional-analytics': vancouverAnalytics,
  'quality-benchmark-reporting': vancouverAnalytics,
  'predictive-surveillance': vancouverAnalytics,
  'patient-360': vancouverPatient360,
};

const memberComplaints: DashboardData = {
  greeting: 'Member Complaints',
  subtitle: 'CTM (Complaint Tracking Module) performance and resolution',
  kpis: [
    { label: 'Complaint Rate', value: '1.2', prev: '1.5', icon: MessageCircle, trend: 'down', suffix: '/1K', color: CHART_COLORS.chart1 },
    { label: 'Total Complaints', value: '1,010', prev: '1,221', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Avg Resolution', value: '4.2', prev: '6.1', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart1 },
    { label: 'First Contact Res.', value: '78.4', prev: '72.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Complaint Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Complaints: Math.max(60, 110 - i * 4 + Math.floor(Math.random() * 10)),
    })), areas: [{ key: 'Complaints', color: CHART_COLORS.chart4, name: 'Complaints' }] },
    { title: 'Complaints by Category', type: 'bar', data: [
      { cat: 'Benefits/Coverage', count: 280 }, { cat: 'Prior Auth', count: 240 },
      { cat: 'Claims', count: 190 }, { cat: 'Access', count: 150 },
      { cat: 'Customer Svc', count: 90 }, { cat: 'Other', count: 60 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Count' }] },
  ],
  table: { title: 'Top Complaint Categories', headers: ['Category', 'Count', '% of Total', 'Avg Resolution', 'Repeat Rate', 'Status'], rows: [
    ['Benefits/Coverage', '280', '27.7%', '5.2 days', '12%', 'at-risk'],
    ['Prior Authorization', '240', '23.8%', '6.8 days', '18%', 'at-risk'],
    ['Claims Processing', '190', '18.8%', '3.4 days', '8%', 'on-track'],
    ['Network Access', '150', '14.9%', '4.1 days', '10%', 'improving'],
    ['Customer Service', '90', '8.9%', '1.8 days', '5%', 'exceeding'],
    ['Other', '60', '5.9%', '2.4 days', '4%', 'on-track'],
  ] },
};

const appPlusDashboard: DashboardData = {
  greeting: 'APP Plus',
  subtitle: 'ACO-focused quality performance, gap closure progress, and patient cohort execution',
  kpis: [
    { label: 'Composite Rate', value: '86.4', prev: '83.2', icon: Trophy, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Total Measures', value: '24', prev: '22', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Total Gaps', value: '3,842', prev: '4,520', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Patients Tracked', value: '18,640', prev: '17,420', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'APP Plus Composite by Performance Year', type: 'line', data: [
      { year: 'PY2025', Rate: 82.8, Target: 84.0 }, { year: 'PY2026', Rate: 84.9, Target: 85.0 },
      { year: 'PY2027', Rate: 86.4, Target: 86.0 }, { year: 'PY2028', Rate: 88.1, Target: 87.0 },
    ], lines: [{ key: 'Rate', color: CHART_COLORS.chart1 }, { key: 'Target', color: CHART_COLORS.chart4 }] },
    { title: 'APP Plus Measures by Gap Volume', type: 'bar', data: [
      { measure: 'Diabetes Glycemic Status', gaps: 1084 }, { measure: '30-Day Readmission', gaps: 842 },
      { measure: 'CAHPS Care Coordination', gaps: 736 }, { measure: 'Medication Adherence', gaps: 612 },
      { measure: 'Preventive Screening', gaps: 568 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart2, name: 'Open Gaps' }] },
  ],
  table: { title: 'APP Plus Measure Performance', headers: ['Measure', 'Rate', 'Target', 'Gaps', 'Patients', 'Drill'], rows: [
    ['Diabetes: Glycemic Status (>9%)', '73.4%', '78.0%', '1,084', '4,620', 'Patients →'],
    ['Hospital-Wide 30-Day Readmission', '84.2%', '87.0%', '842', '3,180', 'Patients →'],
    ['CAHPS Care Coordination', '81.8%', '83.0%', '736', '2,940', 'Patients →'],
    ['Medication Adherence Composite', '79.6%', '82.0%', '612', '4,020', 'Patients →'],
    ['Preventive Care Compliance', '88.1%', '90.0%', '568', '3,880', 'Patients →'],
  ] },
};

const ecqmDashboard: DashboardData = {
  greeting: 'eCQM',
  subtitle: 'Electronic clinical quality measure readiness, submission completeness, and measure-level performance',
  kpis: [
    { label: 'Measure Performance', value: '82.7', prev: '80.1', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Reporting Readiness', value: '91.2', prev: '88.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Submission Completeness', value: '94.5', prev: '91.6', icon: FileText, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
    { label: 'Patients Eligible', value: '42,180', prev: '40,920', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'eCQM Readiness by Domain', type: 'bar', data: [
      { domain: 'Clinical Workflow', score: 93 }, { domain: 'Data Mapping', score: 90 },
      { domain: 'Validation', score: 92 }, { domain: 'Submission QA', score: 89 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Readiness %' }] },
    { title: 'eCQM Submission Completeness Trend', type: 'area', data: M12.map((month, index) => ({
      month,
      Completeness: +(89.8 + index * 0.4).toFixed(1),
    })), areas: [{ key: 'Completeness', color: CHART_COLORS.chart1, name: 'Completeness' }] },
  ],
  table: { title: 'eCQM Measure Set', headers: ['Measure', 'Eligible', 'Numerator', 'Rate', 'Readiness', 'Drill'], rows: [
    ['CMS122v12 - Diabetes HbA1c Poor Control', '8,640', '2,240', '74.1%', 'Ready', 'Patients →'],
    ['CMS165v12 - Controlling High Blood Pressure', '9,820', '6,912', '70.4%', 'Ready', 'Patients →'],
    ['CMS138v12 - Preventive Care: Tobacco', '7,200', '5,616', '78.0%', 'Ready', 'Patients →'],
    ['CMS130v12 - Colorectal Cancer Screening', '6,980', '5,612', '80.4%', 'Ready', 'Patients →'],
    ['CMS2v13 - Depression Screening & Follow-Up', '9,540', '6,961', '73.0%', 'In Review', 'Patients →'],
  ] },
};

const mipsDashboard: DashboardData = {
  greeting: 'MIPS',
  subtitle: 'Merit-based quality reporting performance for eligible clinicians and groups',
  kpis: [
    { label: 'Composite Rate', value: '79.8', prev: '76.3', icon: Trophy, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Eligible Clinicians', value: '318', prev: '302', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Measures Submitted', value: '14', prev: '12', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Total Gaps', value: '2,914', prev: '3,482', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'MIPS Clinician Performance Distribution', type: 'bar', data: [
      { bucket: '90-100', clinicians: 64 }, { bucket: '80-89', clinicians: 112 },
      { bucket: '70-79', clinicians: 88 }, { bucket: '60-69', clinicians: 42 },
      { bucket: '<60', clinicians: 12 },
    ], bars: [{ key: 'clinicians', color: CHART_COLORS.chart2, name: 'Clinicians' }] },
    { title: 'MIPS Composite Trend', type: 'line', data: [
      { year: '2023', Composite: 72.8 }, { year: '2024', Composite: 75.6 },
      { year: '2025', Composite: 76.3 }, { year: '2026', Composite: 79.8 },
    ], lines: [{ key: 'Composite', color: CHART_COLORS.chart1 }] },
  ],
  table: { title: 'MIPS Clinician Measure Detail', headers: ['Clinician Group', 'Composite', 'Measures', 'Gaps', 'Eligible Patients', 'Drill'], rows: [
    ['Primary Care Group A', '84.1%', '14/14', '482', '6,420', 'Patients →'],
    ['Primary Care Group B', '80.6%', '13/14', '624', '7,114', 'Patients →'],
    ['Specialty Group - Cardiology', '78.2%', '12/14', '508', '4,220', 'Patients →'],
    ['Specialty Group - Endocrinology', '76.8%', '12/14', '436', '3,842', 'Patients →'],
    ['Community Health Group', '71.4%', '11/14', '864', '5,880', 'Patients →'],
  ] },
};

const msspDashboard: DashboardData = {
  greeting: 'MSSP',
  subtitle: 'Medicare Shared Savings Program quality and attributed population performance',
  kpis: [
    { label: 'Quality Score', value: '93.4', prev: '90.1', icon: Star, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Attributed Lives', value: '62,840', prev: '60,420', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Total Gaps', value: '4,126', prev: '4,882', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Measures Reported', value: '23', prev: '22', icon: FileSearch, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'MSSP Quality Score & Savings Trend', type: 'line', data: [
      { year: 'PY2023', Quality: 87.2, Savings: 4.2 }, { year: 'PY2024', Quality: 90.1, Savings: 6.4 },
      { year: 'PY2025', Quality: 91.8, Savings: 8.1 }, { year: 'PY2026', Quality: 93.4, Savings: 9.6 },
    ], lines: [{ key: 'Quality', color: CHART_COLORS.chart1 }, { key: 'Savings', color: CHART_COLORS.chart2 }] },
    { title: 'MSSP Gaps by Quality Domain', type: 'bar', data: [
      { domain: 'Preventive Health', gaps: 1180 }, { domain: 'At-Risk Population', gaps: 1426 },
      { domain: 'Care Coordination', gaps: 920 }, { domain: 'Patient Experience', gaps: 600 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart3, name: 'Open Gaps' }] },
  ],
  table: { title: 'MSSP Measure Summary', headers: ['Measure Domain', 'Score', 'Target', 'Gaps', 'Attributed Patients', 'Drill'], rows: [
    ['Preventive Health', '90.8%', '92.0%', '1,180', '18,420', 'Patients →'],
    ['At-Risk Population', '89.2%', '91.0%', '1,426', '22,640', 'Patients →'],
    ['Care Coordination / Safety', '95.1%', '94.0%', '920', '12,880', 'Patients →'],
    ['Patient/Caregiver Experience', '94.4%', '95.0%', '600', '8,900', 'Patients →'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   POPULATION HEALTH — Sub-pages
   ═══════════════════════════════════════════════════════════════════ */

const chronicDisease: DashboardData = {
  greeting: 'Chronic Disease Management',
  subtitle: 'Disease prevalence, control rates, and intervention outcomes',
  kpis: [
    { label: 'Chronic Members', value: '412K', prev: '398K', icon: HeartPulse, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Avg Conditions/Member', value: '2.8', prev: '2.7', icon: Activity, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Control Rate', value: '68.4', prev: '64.2', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'ER Avoidance Rate', value: '72.1', prev: '68.8', icon: TrendingDown, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Chronic Condition Prevalence', type: 'bar', data: [
      { condition: 'Hypertension', pct: 38 }, { condition: 'Diabetes', pct: 28 },
      { condition: 'Heart Failure', pct: 14 }, { condition: 'COPD', pct: 12 },
      { condition: 'CKD', pct: 11 }, { condition: 'Depression', pct: 22 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart2, name: 'Prevalence %' }] },
    { title: 'Disease Control Rates — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Diabetes: +(62 + i * 0.6).toFixed(1), HTN: +(58 + i * 0.5).toFixed(1),
      CHF: +(64 + i * 0.4).toFixed(1),
    })), lines: [{ key: 'Diabetes', color: CHART_COLORS.chart2 }, { key: 'HTN', color: CHART_COLORS.chart2 }, { key: 'CHF', color: CHART_COLORS.chart3 }] },
  ],
  table: { title: 'Chronic Disease Programs', headers: ['Condition', 'Members', 'Enrolled', 'Control Rate', 'Readmit Rate', 'Status'], filterableColumns: [0, 5], rows: [
    ['Diabetes Type 2', '118,200', '89,400 (75.6%)', '72.8%', '8.4%', 'on-track'],
    ['Hypertension', '160,400', '112,800 (70.3%)', '61.4%', '5.2%', 'at-risk'],
    ['Heart Failure', '59,100', '48,200 (81.6%)', '64.2%', '18.1%', 'improving'],
    ['COPD', '50,600', '38,400 (75.9%)', '58.4%', '14.8%', 'at-risk'],
    ['CKD (Stage 3+)', '46,400', '34,800 (75.0%)', '66.1%', '12.2%', 'improving'],
    ['Major Depression', '92,800', '58,200 (62.7%)', '54.8%', '6.8%', 'at-risk'],
  ] },
};

const cohorts: DashboardData = {
  greeting: 'Patient Cohorts',
  subtitle: 'Population segmentation by risk tier, age, and clinical profile',
  kpis: [
    { label: 'Total Population', value: ENTERPRISE_MEMBERSHIP_DISPLAY.totalMembers, prev: ENTERPRISE_MEMBERSHIP_DISPLAY.priorTotalMembers, icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'High-Risk Tier', value: '91.3K', prev: '88.4K', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Rising Risk', value: '182K', prev: '186K', icon: TrendingUp, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Low Risk/Healthy', value: '639K', prev: '607K', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Risk Tier Distribution', type: 'bar', data: [
      { tier: 'Healthy', members: 639, color: CHART_COLORS.chart1 }, { tier: 'Rising Risk', members: 182, color: CHART_COLORS.chart4 },
      { tier: 'High Risk', members: 91, color: CHART_COLORS.chart2 },
    ], bars: [{ key: 'members', color: CHART_COLORS.chart2, name: 'Members (K)' }] },
    { title: 'Age Distribution', type: 'bar', data: [
      { age: '<40', members: 46 }, { age: '40-54', members: 93 }, { age: '55-64', members: 134 },
      { age: '65-74', members: 345 }, { age: '75-84', members: 215 }, { age: '85+', members: 80 },
    ], bars: [{ key: 'members', color: CHART_COLORS.chart3, name: 'Members (K)' }] },
  ],
  table: { title: 'Cohort Summary', headers: ['Cohort', 'Members', 'Avg RAF', 'Avg Age', 'PMPM', 'Status'], filterableColumns: [0, 5], rows: [
    ['Healthy / Low Risk', '639,800', '0.72', '58', '$218', 'on-track'],
    ['Rising Risk — Chronic', '117,400', '1.14', '68', '$486', 'at-risk'],
    ['Rising Risk — Behavioral', '64,800', '1.08', '52', '$412', 'at-risk'],
    ['High Risk — Multi-chronic', '56,800', '1.86', '74', '$1,240', 'at-risk'],
    ['High Risk — ESRD', '9,100', '3.21', '71', '$4,820', 'on-track'],
    ['High Risk — SNP/Dual', '25,300', '2.12', '69', '$1,680', 'improving'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   RISK — Sub-pages
   ═══════════════════════════════════════════════════════════════════ */

const adjustment: DashboardData = {
  greeting: 'Risk Adjustment',
  subtitle: 'RAF optimization, coding accuracy, and revenue recovery',
  kpis: [
    { label: 'Avg RAF Score', value: '1.24', prev: '1.18', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Coding Accuracy', value: '94.2', prev: '91.8', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Revenue Impact', value: '$18.4M', prev: '$14.1M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Provider Compliance', value: '87.6', prev: '82.4', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'RAF Distribution by Population', type: 'bar', data: [
      { pop: 'MA <65', raf: 0.87 }, { pop: 'MA 65-74', raf: 1.12 }, { pop: 'MA 75-84', raf: 1.48 },
      { pop: 'MA 85+', raf: 1.92 }, { pop: 'D-SNP', raf: 1.82 }, { pop: 'ESRD', raf: 3.21 },
    ], bars: [{ key: 'raf', color: CHART_COLORS.chart2, name: 'Avg RAF' }] },
    { title: 'Monthly Revenue Recovery ($M)', type: 'area', data: M12.map((m, i) => ({
      month: m, Revenue: +(1.2 + i * 0.1 + Math.random() * 0.2).toFixed(1),
    })), areas: [{ key: 'Revenue', color: CHART_COLORS.chart2, name: 'Recovery ($M)' }] },
  ],
  table: { title: 'Risk Adjustment by LOB', headers: ['Line of Business', 'Members', 'Avg RAF', 'Δ vs Prior', 'Revenue Impact', 'Status'], rows: [
    ['MA — HMO', '312,000', '1.18', '+0.05', '+$8.4M', 'on-track'],
    ['MA — PPO', '236,000', '1.22', '+0.04', '+$5.2M', 'on-track'],
    ['Medicaid', '187,000', '1.08', '+0.03', '+$2.1M', 'improving'],
    ['D-SNP', '62,000', '1.82', '+0.08', '+$2.8M', 'exceeding'],
    ['ESRD', '8,400', '3.21', '+0.07', '+$0.3M', 'on-track'],
  ] },
};

const stratification: DashboardData = {
  greeting: 'Risk Stratification',
  subtitle: 'Population risk tiering and predictive risk scoring — filter by cohort to drill to patient level',
  kpis: [
    { label: 'High-Risk Members', value: '91.3K', prev: '88.4K', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Rising Risk', value: '182K', prev: '186K', icon: TrendingUp, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Model Accuracy', value: '91.3', prev: '88.7', icon: Brain, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Impactability Score', value: '72.4', prev: '68.1', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Risk Score Distribution', type: 'area', data: M12.map((m, i) => ({
      month: m, 'High Risk': 84000 + i * 200, 'Rising Risk': 172000 - i * 350,
    })), areas: [{ key: 'Rising Risk', color: CHART_COLORS.chart4, name: 'Rising Risk' }, { key: 'High Risk', color: CHART_COLORS.chart2, name: 'High Risk' }] },
    { title: 'Risk Tier Transitions (Last 6mo)', type: 'bar', data: [
      { direction: 'Low→Rising', members: 4200 }, { direction: 'Rising→High', members: 1800 },
      { direction: 'High→Rising', members: 2400 }, { direction: 'Rising→Low', members: 5800 },
    ], bars: [{ key: 'members', color: CHART_COLORS.chart3, name: 'Members' }] },
  ],
  table: { title: 'Risk Stratification — Cohort Detail', headers: ['Cohort', 'Risk Tier', 'Members', 'Avg Risk Score', 'Top Condition', 'Intervention', 'Status'], filterableColumns: [0, 1, 6], rows: [
    ['Multi-chronic (3+)', 'High', '32,400', '2.14', 'DM + HTN + CHF', 'Care Management', 'active'],
    ['High Utilizer (5+ admits/yr)', 'High', '12,800', '2.86', 'CHF', 'Transition of Care', 'active'],
    ['Behavioral + Medical', 'High', '18,200', '1.92', 'Depression + DM', 'Integrated BH', 'active'],
    ['Dual Eligible High-Risk', 'High', '14,600', '2.42', 'CKD + ESRD', 'SNP Coordination', 'active'],
    ['Post-Acute / SNF', 'High', '6,200', '2.68', 'Hip Fracture', 'Rehab Coordination', 'active'],
    ['Uncontrolled Chronic', 'Rising', '68,000', '1.24', 'HTN + DM', 'Disease Mgmt', 'at-risk'],
    ['Behavioral Health', 'Rising', '38,000', '1.08', 'Depression', 'BH Integration', 'at-risk'],
    ['Social Determinants', 'Rising', '28,000', '1.02', 'Food Insecurity', 'SDOH Program', 'improving'],
    ['Polypharmacy', 'Rising', '22,000', '1.14', 'Multi-med', 'Med Review', 'on-track'],
    ['High ED Utilization', 'Rising', '12,000', '0.98', 'Asthma + COPD', 'Care Coord', 'at-risk'],
    ['Active < 65 Healthy', 'Low', '142,000', '0.48', 'None', 'Preventive', 'on-track'],
    ['65-74 Stable', 'Low', '218,000', '0.72', 'HTN (controlled)', 'AWV Outreach', 'on-track'],
    ['75+ Stable', 'Low', '124,000', '0.82', 'Osteoarthritis', 'Fall Prevention', 'on-track'],
    ['Young Healthy', 'Low', '82,000', '0.34', 'None', 'Wellness', 'on-track'],
    ['Newly Enrolled', 'Low', '23,400', '0.62', 'TBD', 'HRA Outreach', 'improving'],
  ] },
};

const careGaps: DashboardData = {
  greeting: 'Care Gaps',
  subtitle: 'Open care gaps by measure, member, and closure progress',
  kpis: [
    { label: 'Total Open Gaps', value: '42.8K', prev: '58.2K', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Closure Rate', value: '34.2', prev: '28.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Gaps/Member (Avg)', value: '1.4', prev: '1.7', icon: Target, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Revenue at Risk', value: '$12.8M', prev: '$16.4M', icon: DollarSign, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'Gap Closure Progress — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Open: Math.max(38000, 58200 - i * 1800), Closed: i * 1800,
    })), areas: [{ key: 'Open', color: CHART_COLORS.chart4, name: 'Open' }, { key: 'Closed', color: CHART_COLORS.chart1, name: 'Closed' }] },
    { title: 'Gaps by Measure', type: 'bar', data: [
      { measure: 'CBP', gaps: 8677 }, { measure: 'BCS', gaps: 4490 }, { measure: 'SPC', gaps: 4811 },
      { measure: 'MAD', gaps: 4269 }, { measure: 'FUA', gaps: 3228 }, { measure: 'CDC', gaps: 3120 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart4, name: 'Open Gaps' }] },
  ],
  table: { title: 'Care Gap Priority List', headers: ['Measure', 'Open Gaps', 'Revenue Impact', 'Outreach Sent', 'Closed (MTD)', 'Status'], rows: [
    ['CBP — Blood Pressure', '8,677', '$3.2M', '6,400', '420', 'at-risk'],
    ['SPC — Statin Therapy', '4,811', '$2.1M', '3,800', '380', 'improving'],
    ['BCS — Breast Cancer', '4,490', '$1.8M', '3,200', '310', 'improving'],
    ['MAD — Med Adherence DM', '4,269', '$1.6M', '3,400', '290', 'improving'],
    ['FUA — ED Follow-Up', '3,228', '$1.4M', '2,100', '140', 'declining'],
    ['CDC — Diabetes A1c', '3,120', '$1.2M', '2,600', '260', 'improving'],
  ] },
};

const careGapsMeasures: DashboardData = {
  greeting: 'Gaps by Measure',
  subtitle: 'HEDIS care gap performance by individual measure — star-level impact and closure velocity',
  kpis: [
    { label: 'Measures Tracked', value: '13', prev: '12', icon: Clipboard, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'At 4-Star Target', value: '7', prev: '5', icon: Star, trend: 'up', suffix: '/13', color: CHART_COLORS.chart1 },
    { label: 'Highest Gap', value: 'CBP', prev: 'CBP', icon: AlertTriangle, trend: 'up', suffix: ' 8.7K', color: CHART_COLORS.chart5 },
    { label: 'Best Closure', value: 'CDC', prev: 'AWV', icon: CheckCircle2, trend: 'up', suffix: ' 8.3%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Open Gaps by Measure Category', type: 'bar', data: [
      { measure: 'Chronic', gaps: 15917 }, { measure: 'Prevention', gaps: 8710 },
      { measure: 'Medication', gaps: 9080 }, { measure: 'Behavioral', gaps: 3228 },
      { measure: 'Access', gaps: 5873 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart4, name: 'Open Gaps' }] },
    { title: 'Closure Rate by Measure — 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, CBP: 28 + i * 1.4, BCS: 32 + i * 1.2, CDC: 38 + i * 1.8, MAD: 30 + i * 1.6, FUA: 22 + i * 0.8,
    })), areas: [
      { key: 'CBP', color: CHART_COLORS.chart5, name: 'CBP' },
      { key: 'BCS', color: CHART_COLORS.chart4, name: 'BCS' },
      { key: 'CDC', color: CHART_COLORS.chart1, name: 'CDC' },
      { key: 'MAD', color: CHART_COLORS.chart2, name: 'MAD' },
      { key: 'FUA', color: CHART_COLORS.chart6, name: 'FUA' },
    ] },
  ],
  table: { title: 'Measure-Level Gap Detail', headers: ['Measure', 'Domain', 'Open', 'Closure Rate', 'Star Impact', 'Revenue at Risk', 'Status'], rows: [
    ['CBP — Blood Pressure', 'Chronic', '8,677', '4.8%', '3★ → 4★', '$3.2M', 'at-risk'],
    ['BCS — Breast Cancer', 'Prevention', '4,490', '6.9%', '3★ → 4★', '$1.8M', 'improving'],
    ['SPC — Statin Therapy', 'Medication', '4,811', '7.9%', '3★ → 4★', '$2.1M', 'improving'],
    ['MAD — Med Adherence', 'Medication', '4,269', '6.8%', '3★ → 4★', '$1.6M', 'improving'],
    ['FUA — ED Follow-Up', 'Access', '3,228', '4.3%', '2★ → 3★', '$1.4M', 'declining'],
    ['CDC — Diabetes A1c', 'Chronic', '3,120', '8.3%', '4★', '$1.2M', 'on-track'],
    ['COL — Colorectal', 'Prevention', '4,220', '7.2%', '5★', '$0.9M', 'exceeding'],
    ['AWV — Annual Wellness', 'Access', '2,645', '9.1%', '5★', '$0.6M', 'exceeding'],
    ['CDC-Eye — Retinal Exam', 'Chronic', '4,120', '5.4%', '3★ → 4★', '$1.1M', 'improving'],
    ['KED — Kidney Eval', 'Chronic', '3,482', '5.8%', '3★ → 4★', '$0.8M', 'improving'],
    ['MAD-RAS — RAS Adherence', 'Medication', '2,840', '6.2%', '4★', '$0.7M', 'on-track'],
    ['MAD-Statin — Statin PDC', 'Medication', '2,410', '7.1%', '4★', '$0.6M', 'on-track'],
    ['FMC — MH Follow-Up', 'Behavioral', '3,228', '5.1%', '4★', '$0.8M', 'improving'],
  ] },
};

const careGapsOutreach: DashboardData = {
  greeting: 'Outreach & Campaigns',
  subtitle: 'Gap closure campaign performance, outreach pipeline, and member engagement',
  kpis: [
    { label: 'Active Campaigns', value: '8', prev: '6', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members Contacted', value: '28.4K', prev: '22.1K', icon: Phone, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Engagement Rate', value: '42.8', prev: '38.4', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Closures from Outreach', value: '4,280', prev: '3,100', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Campaign Funnel — All Measures', type: 'bar', data: [
      { stage: 'Identified', count: 42800 }, { stage: 'Outreach Sent', count: 28400 },
      { stage: 'Engaged', count: 12160 }, { stage: 'Scheduled', count: 8200 },
      { stage: 'Closed', count: 4280 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Members' }] },
    { title: 'Outreach Engagement — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Contacted: 18000 + i * 900, Engaged: 7200 + i * 440, Closed: 2400 + i * 160,
    })), areas: [
      { key: 'Contacted', color: CHART_COLORS.chart4, name: 'Contacted' },
      { key: 'Engaged', color: CHART_COLORS.chart2, name: 'Engaged' },
      { key: 'Closed', color: CHART_COLORS.chart1, name: 'Closed' },
    ] },
  ],
  table: { title: 'Campaign Performance', headers: ['Campaign', 'Measure', 'Target Pop', 'Contacted', 'Engaged', 'Closed', 'Status'], rows: [
    ['CBP Gap Closure', 'CBP', '8,677', '6,400', '2,180', '420', 'active'],
    ['BCS Mammogram Outreach', 'BCS', '4,490', '3,200', '1,840', '310', 'active'],
    ['Diabetes A1c Control', 'CDC', '3,120', '2,600', '1,480', '260', 'active'],
    ['Statin Therapy', 'SPC', '4,811', '3,800', '1,620', '380', 'active'],
    ['Med Adherence — DM', 'MAD-DM', '4,269', '3,400', '1,290', '290', 'active'],
    ['ED Follow-Up', 'FUA', '3,228', '2,100', '680', '140', 'at-risk'],
    ['Retinal Eye Exam', 'CDC-Eye', '4,120', '3,200', '1,380', '220', 'active'],
    ['Annual Wellness Visit', 'AWV', '2,645', '2,100', '1,240', '480', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CARE MANAGEMENT — Sub-pages
   ═══════════════════════════════════════════════════════════════════ */

const cmTimeline: DashboardData = {
  greeting: 'Member Timeline',
  subtitle: 'Longitudinal view of member care events, interactions, and milestones',
  kpis: [
    { label: 'Active Members', value: '18,420', prev: '16,800', icon: Stethoscope, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Events Logged', value: '142K', prev: '118K', icon: Calendar, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Avg Events / Member', value: '7.7', prev: '7.0', icon: Activity, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Engagement Score', value: '82.4', prev: '78.1', icon: Heart, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Care Events — 12mo Trend', type: 'area', data: M12.map((m, i) => ({
      month: m, Events: 10200 + i * 480, Interactions: 4800 + i * 320,
    })), areas: [{ key: 'Events', color: CHART_COLORS.chart2, name: 'Care Events' }, { key: 'Interactions', color: CHART_COLORS.chart3, name: 'Member Interactions' }] },
    { title: 'Event Types', type: 'bar', data: [
      { type: 'Clinical Visit', count: 42800 }, { type: 'Phone Call', count: 31200 },
      { type: 'Lab / Rx', count: 28400 }, { type: 'Referral', count: 18600 },
      { type: 'ER / Inpatient', count: 8200 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Event Count' }] },
  ],
  table: { title: 'Recent Care Events', headers: ['Member', 'Event Type', 'Date', 'Provider', 'Program', 'Status'], rows: [
    ['Charles Hall', 'Clinical Visit', '06/12/2025', 'Dr. Chen', 'CHF Mgmt', 'completed'],
    ['Kathleen Price', 'Phone Outreach', '06/11/2025', 'CM Team A', 'Diabetes Mgmt', 'completed'],
    ['Emily Peterson', 'Lab Results', '06/11/2025', 'Quest Labs', 'Preventive', 'on-track'],
    ['Pamela Miller', 'ER Visit', '06/10/2025', 'Memorial ER', 'Complex Care', 'at-risk'],
    ['Jennifer Jones', 'Referral Sent', '06/10/2025', 'Dr. Patel', 'BH Integration', 'on-track'],
    ['Patricia King', 'Rx Refill', '06/09/2025', 'CVS Pharmacy', 'Med Adherence', 'completed'],
  ] },
};

const cmCarePlans: DashboardData = {
  greeting: 'Care Plans',
  subtitle: 'Active and historical care plans, goals, and interdisciplinary interventions',
  kpis: [
    { label: 'Active Plans', value: '14,280', prev: '12,600', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Avg Goals / Plan', value: '4.2', prev: '3.8', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'On-Track Rate', value: '76.8', prev: '72.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Plans Updated (30d)', value: '8,940', prev: '7,200', icon: FileText, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Care Plan Volume — 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Active: 11400 + i * 260, New: 800 + Math.floor(i * 40),
    })), areas: [{ key: 'Active', color: CHART_COLORS.chart2, name: 'Active Plans' }, { key: 'New', color: CHART_COLORS.chart1, name: 'New Plans' }] },
    { title: 'Plan Status Distribution', type: 'bar', data: [
      { status: 'On Track', count: 10960 }, { status: 'Needs Review', count: 1856 },
      { status: 'Overdue', count: 714 }, { status: 'Completed', count: 4200 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Plans' }] },
  ],
  table: { title: 'Care Plan Summary by Program', headers: ['Program', 'Active Plans', 'Avg Goals', 'On-Track %', 'Overdue', 'Status'], rows: [
    ['CHF Management', '3,240', '4.8', '82.4%', '42', 'exceeding'],
    ['Diabetes Management', '4,180', '4.2', '76.8%', '118', 'on-track'],
    ['Transition of Care', '2,810', '3.4', '84.2%', '34', 'exceeding'],
    ['Behavioral Health', '1,420', '5.1', '68.4%', '186', 'improving'],
    ['Complex / Palliative', '830', '6.2', '72.1%', '92', 'on-track'],
    ['Preventive Wellness', '1,800', '2.8', '88.6%', '22', 'exceeding'],
  ] },
};

const cmAssessments: DashboardData = {
  greeting: 'Assessments',
  subtitle: 'Health risk assessments, screening tools, and clinical evaluations',
  kpis: [
    { label: 'Assessments (YTD)', value: '34,680', prev: '28,400', icon: FileText, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Completion Rate', value: '91.2', prev: '86.8', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'High Risk Identified', value: '4,210', prev: '3,600', icon: ShieldAlert, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Avg Score', value: '68.4', prev: '65.2', icon: Gauge, trend: 'up', suffix: '/100', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Assessments Completed — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Completed: 2400 + i * 180, Pending: 800 - i * 30,
    })), areas: [{ key: 'Completed', color: CHART_COLORS.chart1, name: 'Completed' }, { key: 'Pending', color: CHART_COLORS.chart4, name: 'Pending' }] },
    { title: 'Assessment Types', type: 'bar', data: [
      { type: 'HRA', count: 12400 }, { type: 'PHQ-9', count: 8200 },
      { type: 'Fall Risk', count: 4800 }, { type: 'Functional', count: 3600 },
      { type: 'Nutritional', count: 2800 }, { type: 'SDOH Screen', count: 2880 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart3, name: 'Count' }] },
  ],
  table: { title: 'Assessment Completion by Type', headers: ['Assessment', 'Total', 'Completed', 'Rate', 'High Risk', 'Status'], rows: [
    ['Health Risk Assessment (HRA)', '13,200', '12,400', '93.9%', '1,480', 'exceeding'],
    ['PHQ-9 Depression Screen', '8,800', '8,200', '93.2%', '1,230', 'exceeding'],
    ['Fall Risk Assessment', '5,200', '4,800', '92.3%', '624', 'on-track'],
    ['Functional Status', '4,000', '3,600', '90.0%', '396', 'on-track'],
    ['Nutritional Screening', '3,200', '2,800', '87.5%', '280', 'improving'],
    ['SDOH Screening', '3,400', '2,880', '84.7%', '200', 'improving'],
  ] },
};

const cmTasks: DashboardData = {
  greeting: 'Tasks',
  subtitle: 'Care team task management, assignments, and completion tracking',
  kpis: [
    { label: 'Open Tasks', value: '8,240', prev: '9,100', icon: Target, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Completed (30d)', value: '12,680', prev: '10,400', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Overdue', value: '1,420', prev: '1,840', icon: Clock, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Avg Time to Close', value: '3.2', prev: '4.1', icon: Timer, trend: 'down', suffix: ' days', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'Task Volume — 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Created: 1800 + Math.floor(i * 80), Completed: 1600 + Math.floor(i * 100),
    })), areas: [{ key: 'Created', color: CHART_COLORS.chart2, name: 'Created' }, { key: 'Completed', color: CHART_COLORS.chart1, name: 'Completed' }] },
    { title: 'Tasks by Priority', type: 'bar', data: [
      { priority: 'Critical', count: 820 }, { priority: 'High', count: 2140 },
      { priority: 'Medium', count: 3480 }, { priority: 'Low', count: 1800 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Open Tasks' }] },
  ],
  table: { title: 'Task Summary by Category', headers: ['Category', 'Open', 'In Progress', 'Completed', 'Overdue', 'Status'], rows: [
    ['Follow-Up Calls', '1,840', '620', '4,200', '280', 'on-track'],
    ['Assessment Scheduling', '1,420', '480', '2,800', '340', 'improving'],
    ['Referral Processing', '1,180', '340', '1,960', '220', 'on-track'],
    ['Care Plan Updates', '1,640', '520', '1,880', '180', 'on-track'],
    ['Documentation', '1,280', '280', '1,240', '260', 'improving'],
    ['Authorization Requests', '880', '160', '600', '140', 'at-risk'],
  ] },
};

const cmOutreaches: DashboardData = {
  greeting: 'Outreaches',
  subtitle: 'Member outreach campaigns, contact rates, and engagement outcomes',
  kpis: [
    { label: 'Campaigns Active', value: '14', prev: '11', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members Contacted', value: '124K', prev: '98K', icon: Phone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Contact Rate', value: '68.4', prev: '62.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Conversion Rate', value: '34.2', prev: '28.6', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Outreach Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Contacted: 8200 + i * 800, Engaged: 2800 + i * 400,
    })), areas: [{ key: 'Contacted', color: CHART_COLORS.chart3, name: 'Contacted' }, { key: 'Engaged', color: CHART_COLORS.chart1, name: 'Engaged' }] },
    { title: 'Channel Effectiveness', type: 'bar', data: [
      { channel: 'Phone', rate: 42 }, { channel: 'Text/SMS', rate: 68 },
      { channel: 'Email', rate: 24 }, { channel: 'Mail', rate: 12 },
      { channel: 'In-Person', rate: 78 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart3, name: 'Engagement %' }] },
  ],
  table: { title: 'Active Campaigns', headers: ['Campaign', 'Target', 'Contacted', 'Engaged', 'Conversion', 'Status'], rows: [
    ['HEDIS Gap Closure — BCS', '4,490', '3,200', '1,840', '34.2%', 'active'],
    ['HEDIS Gap Closure — CBP', '8,677', '6,400', '2,180', '28.4%', 'active'],
    ['Annual Wellness Visit', '42,000', '28,400', '14,200', '50.0%', 'active'],
    ['Medication Adherence', '4,269', '3,400', '1,620', '47.6%', 'active'],
    ['Risk Assessment Scheduling', '12,847', '8,400', '4,200', '50.0%', 'active'],
    ['SDOH Screening', '18,000', '12,200', '8,400', '68.9%', 'exceeding'],
  ] },
};

const cmGoals: DashboardData = {
  greeting: 'Goals',
  subtitle: 'Member care goals, progress tracking, and outcome measurements',
  kpis: [
    { label: 'Active Goals', value: '48,200', prev: '42,600', icon: Star, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Met (YTD)', value: '18,400', prev: '14,200', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Achievement Rate', value: '74.2', prev: '68.8', icon: TrendingUp, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg Time to Goal', value: '62', prev: '78', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'Goal Achievement — 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Set: 3200 + i * 140, Met: 2100 + i * 160,
    })), areas: [{ key: 'Set', color: CHART_COLORS.chart2, name: 'Goals Set' }, { key: 'Met', color: CHART_COLORS.chart1, name: 'Goals Met' }] },
    { title: 'Goals by Domain', type: 'bar', data: [
      { domain: 'Clinical', count: 18200 }, { domain: 'Behavioral', count: 8400 },
      { domain: 'Medication', count: 7800 }, { domain: 'Lifestyle', count: 6400 },
      { domain: 'Social', count: 4200 }, { domain: 'Functional', count: 3200 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Active Goals' }] },
  ],
  table: { title: 'Goal Progress by Category', headers: ['Category', 'Active', 'On Track', 'Met', 'Achievement %', 'Status'], rows: [
    ['A1c Control (<7%)', '8,400', '6,200', '4,800', '78.4%', 'exceeding'],
    ['Blood Pressure Control', '7,200', '5,100', '3,600', '72.6%', 'on-track'],
    ['Medication Adherence', '6,800', '4,800', '3,200', '74.2%', 'on-track'],
    ['Weight Management', '5,400', '3,200', '1,800', '62.4%', 'improving'],
    ['Depression Screening', '4,200', '3,600', '2,800', '82.1%', 'exceeding'],
    ['Fall Prevention', '3,800', '2,800', '2,200', '76.8%', 'on-track'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CONTRACT MANAGEMENT
   ═══════════════════════════════════════════════════════════════════ */

const contractManagement: DashboardData = {
  greeting: 'Contract Management',
  subtitle: 'Payer contract performance, quality bonus payments, and SLA tracking',
  kpis: [
    { label: 'Total Contract Value', value: '$412M', prev: '$388M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Avg Performance', value: '101.2', prev: '98.4', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'QBP Earned', value: '$28.6M', prev: '$22.1M', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'At-Risk Amount', value: '$42M', prev: '$38M', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'Contract Performance by LOB', type: 'bar', data: [
      { lob: 'MA Region 1', pct: 103.2, color: CHART_COLORS.chart1 }, { lob: 'MA Region 2', pct: 97.8, color: CHART_COLORS.chart4 },
      { lob: 'Medicaid', pct: 101.1, color: CHART_COLORS.chart1 }, { lob: 'Commercial', pct: 94.2, color: CHART_COLORS.chart2 },
      { lob: 'D-SNP', pct: 108.4, color: CHART_COLORS.chart1 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart1, name: 'Performance %' }] },
    { title: 'QBP Earned vs Available ($M)', type: 'bar', data: [
      { contract: 'MA R1', earned: 8.4, available: 12.4 }, { contract: 'MA R2', earned: 5.2, available: 8.8 },
      { contract: 'Medicaid', earned: 6.8, available: 9.2 }, { contract: 'D-SNP', earned: 4.1, available: 3.8 },
      { contract: 'ASO', earned: 4.1, available: 2.0 },
    ], bars: [{ key: 'earned', color: CHART_COLORS.chart1, name: 'Earned ($M)' }] },
  ],
  table: { title: 'Contract Detail', headers: ['Contract', 'Annual Value', 'Performance', 'QBP Earned', 'SLAs Met', 'Status'], rows: [
    ['MA — Region 1 (HMO)', '$124M', '103.2%', '$8.4M', '12/12', 'exceeding'],
    ['MA — Region 2 (PPO)', '$98M', '97.8%', '$5.2M', '10/12', 'at-risk'],
    ['Medicaid Managed Care', '$87M', '101.1%', '$6.8M', '11/12', 'exceeding'],
    ['Commercial ASO', '$62M', '94.2%', '$4.1M', '8/12', 'at-risk'],
    ['Dual Eligible SNP', '$41M', '108.4%', '$4.1M', '12/12', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CONTRACT MANAGEMENT — Physician Performance
   ═══════════════════════════════════════════════════════════════════ */
const physicianPerformance: DashboardData = {
  greeting: 'Physician Performance',
  subtitle: 'Provider-level quality measure performance — sortable by specialty and practice',
  kpis: [
    { label: 'Physicians Tracked', value: '1,247', prev: '1,184', icon: Stethoscope, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Avg Composite Score', value: '78.4', prev: '74.2', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Meeting All Targets', value: '412', prev: '328', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Below Threshold', value: '186', prev: '224', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'Avg Quality Score by Specialty', type: 'bar', data: [
      { specialty: 'Family Med', score: 82.1 }, { specialty: 'Internal Med', score: 79.4 },
      { specialty: 'Pediatrics', score: 84.6 }, { specialty: 'Cardiology', score: 76.2 },
      { specialty: 'Endocrinology', score: 81.8 }, { specialty: 'OB/GYN', score: 80.3 },
      { specialty: 'Pulmonology', score: 73.4 }, { specialty: 'Nephrology', score: 71.2 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Quality Score %' }] },
    { title: 'Quality Score Distribution — All Physicians', type: 'bar', data: [
      { range: '90-100%', count: 148 }, { range: '80-89%', count: 312 },
      { range: '70-79%', count: 418 }, { range: '60-69%', count: 246 },
      { range: '<60%', count: 123 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart3, name: 'Physicians' }] },
  ],
  table: { title: 'Top Physicians by Composite Score', headers: ['Physician', 'Specialty', 'Practice', 'Panel Size', 'Composite', 'HEDIS', 'Gaps Closed', 'Status'], rows: [
    ['Dr. Angela Torres', 'Family Medicine', 'Bay Area Primary Care', '2,140', '94.2%', '92.1%', '88/94', 'exceeding'],
    ['Dr. Michael Chen', 'Internal Medicine', 'Peninsula Medical Group', '1,860', '93.8%', '91.4%', '76/82', 'exceeding'],
    ['Dr. Priya Patel', 'Pediatrics', 'Valley Kids Pediatrics', '1,420', '93.1%', '94.8%', '102/108', 'exceeding'],
    ['Dr. Robert Kim', 'Endocrinology', 'Central Valley Endocrine', '980', '91.7%', '89.2%', '44/50', 'exceeding'],
    ['Dr. Sarah Johnson', 'Family Medicine', 'Coastal Health Partners', '2,280', '91.2%', '88.6%', '82/92', 'exceeding'],
    ['Dr. James Rivera', 'Cardiology', 'HeartCare Associates', '1,640', '90.4%', '87.1%', '52/58', 'exceeding'],
    ['Dr. Linda Wu', 'OB/GYN', 'Women\'s Health Network', '1,380', '89.8%', '90.2%', '68/74', 'on-track'],
    ['Dr. David Brown', 'Internal Medicine', 'Metro Internal Med', '2,420', '88.4%', '86.2%', '92/110', 'on-track'],
    ['Dr. Emily Zhang', 'Pulmonology', 'Pacific Lung Center', '860', '72.1%', '68.4%', '22/38', 'at-risk'],
    ['Dr. Mark Thompson', 'Nephrology', 'Renal Care Specialists', '740', '68.8%', '64.2%', '18/32', 'at-risk'],
  ] },
};

const practiceScorecard: DashboardData = {
  greeting: 'Practice Scorecard',
  subtitle: 'Practice-level aggregated quality performance and measure compliance',
  kpis: [
    { label: 'Practices Tracked', value: '184', prev: '172', icon: Building2, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Avg Practice Score', value: '76.8', prev: '72.4', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'P4P Qualifying', value: '88', prev: '72', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Corrective Action', value: '14', prev: '22', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'Practice Score by Size Tier', type: 'bar', data: [
      { tier: 'Large (50+ MDs)', score: 80.4 }, { tier: 'Mid (20-49)', score: 77.8 },
      { tier: 'Small (5-19)', score: 74.2 }, { tier: 'Solo/Micro (<5)', score: 68.6 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Avg Score %' }] },
    { title: 'Practice Score Trend — 12mo', type: 'line', data: M12.map((m, i) => ({
      month: m, Score: +(72.4 + i * 0.37).toFixed(1),
    })), lines: [{ key: 'Score', color: CHART_COLORS.chart1 }] },
  ],
  table: { title: 'Practice Rankings', headers: ['Practice', 'Type', 'Physicians', 'Members', 'Score', 'HEDIS', 'Gaps Open', 'Status'], rows: [
    ['Bay Area Primary Care', 'Multi-Specialty', '48', '42,800', '88.4%', '86.2%', '824', 'exceeding'],
    ['Peninsula Medical Group', 'Multi-Specialty', '36', '34,200', '86.1%', '84.8%', '942', 'exceeding'],
    ['Valley Kids Pediatrics', 'Pediatrics', '18', '12,400', '85.8%', '88.4%', '284', 'exceeding'],
    ['Coastal Health Partners', 'Primary Care', '28', '28,600', '84.2%', '82.4%', '1,148', 'on-track'],
    ['Central Valley Endocrine', 'Specialty', '12', '8,400', '83.1%', '80.2%', '312', 'on-track'],
    ['HeartCare Associates', 'Cardiology', '22', '18,200', '80.4%', '78.8%', '624', 'on-track'],
    ['Women\'s Health Network', 'OB/GYN', '16', '14,800', '79.8%', '80.2%', '482', 'on-track'],
    ['Metro Internal Med', 'Primary Care', '32', '38,400', '76.2%', '74.1%', '1,842', 'at-risk'],
    ['Pacific Lung Center', 'Pulmonology', '8', '4,800', '68.4%', '64.8%', '348', 'at-risk'],
    ['Renal Care Specialists', 'Nephrology', '6', '3,200', '62.1%', '58.4%', '284', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CONTRACT MANAGEMENT — Network Leakage
   ═══════════════════════════════════════════════════════════════════ */

const networkLeakage: DashboardData = {
  greeting: 'Network Leakage',
  subtitle: 'Out-of-network utilization, financial impact, and steerage opportunities',
  kpis: [
    { label: 'Leakage Rate', value: '8.7', prev: '10.2', icon: Network, trend: 'down', suffix: '%', color: CHART_COLORS.chart5 },
    { label: 'OON Spend', value: '$64.2M', prev: '$72.8M', icon: DollarSign, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Steerable Volume', value: '42,600', prev: '38,400', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Recovery Opportunity', value: '$18.4M', prev: '$14.2M', icon: TrendingUp, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Leakage Rate by Service Category', type: 'bar', data: [
      { category: 'Imaging', rate: 14.2 }, { category: 'Lab', rate: 11.8 },
      { category: 'Surgical', rate: 9.4 }, { category: 'Behavioral Health', rate: 8.6 },
      { category: 'Specialty Consults', rate: 7.2 }, { category: 'ED/Urgent', rate: 5.8 },
      { category: 'Primary Care', rate: 3.1 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart5, name: 'Leakage %' }] },
    { title: 'Monthly Leakage Trend', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(10.2 - i * 0.13 + Math.random() * 0.3).toFixed(1),
    })), areas: [{ key: 'Rate', color: CHART_COLORS.chart5, name: 'Leakage %' }] },
  ],
  table: { title: 'Leakage by LOB & Service Type', headers: ['Service Category', 'In-Network Claims', 'OON Claims', 'Leakage %', 'OON Spend', 'Avg Cost Δ', 'Status'], rows: [
    ['Imaging — Advanced', '42,800', '7,100', '14.2%', '$18.6M', '+62%', 'at-risk'],
    ['Lab — Reference', '124,600', '16,600', '11.8%', '$8.4M', '+48%', 'at-risk'],
    ['Surgical — Ortho', '8,400', '880', '9.5%', '$12.2M', '+84%', 'at-risk'],
    ['Behavioral Health', '86,200', '8,100', '8.6%', '$6.8M', '+38%', 'improving'],
    ['Specialty Consults', '148,000', '11,500', '7.2%', '$9.4M', '+42%', 'improving'],
    ['ED / Urgent Care', '64,800', '4,000', '5.8%', '$5.2M', '+56%', 'on-track'],
    ['Primary Care', '412,000', '13,200', '3.1%', '$3.6M', '+28%', 'on-track'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CONTRACT MANAGEMENT — Referral Analysis
   ═══════════════════════════════════════════════════════════════════ */

const referralAnalysis: DashboardData = {
  greeting: 'Referral Analysis',
  subtitle: 'Referral patterns, specialist utilization, and authorization efficiency',
  kpis: [
    { label: 'Total Referrals', value: '148,200', prev: '134,600', icon: GitMerge, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'In-Network Rate', value: '91.3', prev: '88.6', icon: Network, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Auth Approval Rate', value: '94.8', prev: '92.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg Days to Appt', value: '8.4', prev: '11.2', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Referral Volume by Specialty', type: 'bar', data: [
      { specialty: 'Cardiology', volume: 24800 }, { specialty: 'Orthopedics', volume: 22400 },
      { specialty: 'Dermatology', volume: 18600 }, { specialty: 'Gastro', volume: 16200 },
      { specialty: 'Neurology', volume: 14800 }, { specialty: 'Endocrine', volume: 12400 },
      { specialty: 'Behavioral Health', volume: 11200 }, { specialty: 'Pulmonology', volume: 9800 },
    ], bars: [{ key: 'volume', color: CHART_COLORS.chart2, name: 'Referrals' }] },
    { title: 'Referral-to-Appointment Trend (Days)', type: 'line', data: M12.map((m, i) => ({
      month: m, Days: +(11.2 - i * 0.23 + Math.random() * 0.4).toFixed(1),
    })), lines: [{ key: 'Days', color: CHART_COLORS.chart4 }] },
  ],
  table: { title: 'Top Referral Patterns', headers: ['Referring Specialty', 'Receiving Specialty', 'Volume', 'In-Network %', 'Avg Wait (days)', 'Completion Rate', 'Status'], rows: [
    ['PCP', 'Cardiology', '18,400', '93.2%', '6.8', '88.4%', 'on-track'],
    ['PCP', 'Orthopedics', '16,200', '91.8%', '9.2', '84.6%', 'on-track'],
    ['PCP', 'Dermatology', '14,600', '89.4%', '14.2', '78.2%', 'at-risk'],
    ['PCP', 'Gastroenterology', '12,800', '92.6%', '8.4', '86.8%', 'on-track'],
    ['PCP', 'Behavioral Health', '11,200', '86.8%', '12.8', '72.4%', 'at-risk'],
    ['ED', 'Cardiology', '6,400', '94.2%', '2.4', '92.8%', 'exceeding'],
    ['Ortho', 'Physical Therapy', '8,800', '96.4%', '4.2', '94.2%', 'exceeding'],
    ['Cardiology', 'Cardiac Surgery', '3,200', '97.8%', '5.6', '96.4%', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   DATA QUALITY — Sub-pages
   ═══════════════════════════════════════════════════════════════════ */

const dataQualityOverview: DashboardData = {
  greeting: 'Data Quality Overview',
  subtitle: 'Enterprise data quality performance across completeness, conformance, validity, timeliness, and feed health',
  kpis: [
    { label: 'Overall Quality Score', value: '93.4', prev: '90.8', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Domains Passing', value: '9', prev: '7', icon: CheckCircle2, trend: 'up', suffix: '/12', color: CHART_COLORS.chart2 },
    { label: 'Critical Issues Open', value: '18', prev: '26', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Feeds Within SLA', value: '98.2', prev: '94.6', icon: Signal, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'Quality Domain Scorecard',
      type: 'bar',
      data: [
        { domain: 'Completeness', score: 94.2 },
        { domain: 'Conformance', score: 93.8 },
        { domain: 'Validity', score: 91.6 },
        { domain: 'Timeliness', score: 89.4 },
        { domain: 'Feed Scores', score: 97.3 },
      ],
      bars: [{ key: 'score', color: CHART_COLORS.chart1, name: 'Score %' }],
    },
    {
      title: '30-Day Issue Trend',
      type: 'line',
      data: [
        { week: 'W1', Issues: 31, Resolved: 22 },
        { week: 'W2', Issues: 27, Resolved: 24 },
        { week: 'W3', Issues: 24, Resolved: 21 },
        { week: 'W4', Issues: 18, Resolved: 26 },
      ],
      lines: [
        { key: 'Issues', color: CHART_COLORS.chart4 },
        { key: 'Resolved', color: CHART_COLORS.chart2 },
      ],
    },
  ],
  table: {
    title: 'Priority Quality Domains',
    headers: ['Domain', 'Score', 'Primary Risk', 'Feeds', 'Open Issues', 'Owner', 'Status'],
    rows: [
      ['Completeness', '94.2%', 'Lab result sparsity', '14', '6', 'Data Ops', 'passing'],
      ['Conformance', '93.8%', 'HL7/837 mapping drift', '12', '5', 'Integration Team', 'passing'],
      ['Validity', '91.6%', 'Cross-field rule failures', '11', '4', 'Clinical Data QA', 'at-risk'],
      ['Timeliness', '89.4%', 'Clinical latency spikes', '9', '3', 'Platform Engineering', 'at-risk'],
      ['Feed Scores', '97.3%', 'Vendor file variance', '18', '0', 'Data Partnerships', 'passing'],
    ],
  },
};

const completeness: DashboardData = {
  greeting: 'Data Completeness',
  subtitle: 'Field-level completeness scoring across all data domains',
  kpis: [
    { label: 'Overall Score', value: '94.2', prev: '91.8', icon: PieChart, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Critical Fields', value: '98.1', prev: '97.2', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Domains Passing', value: '10', prev: '8', icon: CheckCircle2, trend: 'up', suffix: '/12', color: CHART_COLORS.chart1 },
    { label: 'Records/30d', value: '48.2M', prev: '44.1M', icon: Database, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Completeness by Domain', type: 'bar', data: [
      { domain: 'Demographics', score: 98 }, { domain: 'Clinical Dx', score: 95 },
      { domain: 'Claims Prof', score: 97 }, { domain: 'Claims Inst', score: 95 },
      { domain: 'Pharmacy', score: 97 }, { domain: 'Lab Results', score: 88 },
      { domain: 'Provider Dir', score: 86 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart3, name: 'Completeness %' }] },
    { title: 'Completeness Trend — 12mo', type: 'line', data: M12.map((m, i) => ({
      month: m, Score: +(90.5 + i * 0.33).toFixed(1),
    })), lines: [{ key: 'Score', color: CHART_COLORS.chart3 }] },
  ],
  table: { title: 'Domain Detail', headers: ['Domain', 'Source System', 'Score', 'Critical Fields', 'Null Rate', 'Top Gap', 'Status'], filterableColumns: [0, 1, 6], rows: [
    ['Demographics', 'Epic EHR', '98.4%', '99.2%', '1.6%', 'Email (12% null)', 'passing'],
    ['Demographics', 'QNXT', '97.8%', '98.6%', '2.2%', 'Phone (8% null)', 'passing'],
    ['Clinical Diagnoses', 'Epic EHR', '96.2%', '98.4%', '3.8%', 'Onset Date (6%)', 'passing'],
    ['Clinical Diagnoses', 'Cerner', '93.4%', '96.8%', '6.6%', 'Onset Date (12%)', 'at-risk'],
    ['Claims (Professional)', 'Facets', '97.4%', '99.4%', '2.6%', 'Rendering NPI (3%)', 'passing'],
    ['Claims (Professional)', 'TriZetto', '96.1%', '98.8%', '3.9%', 'Modifier (5%)', 'passing'],
    ['Claims (Institutional)', 'Facets', '95.8%', '98.8%', '4.2%', 'Admit Source (5%)', 'passing'],
    ['Claims (Institutional)', 'TriZetto', '94.4%', '97.8%', '5.6%', 'DRG Code (7%)', 'at-risk'],
    ['Pharmacy', 'CVS Caremark', '97.8%', '99.1%', '2.2%', 'Prescriber NPI (2%)', 'passing'],
    ['Pharmacy', 'Express Scripts', '96.2%', '98.4%', '3.8%', 'DAW Code (4%)', 'passing'],
    ['Lab Results', 'Quest', '90.1%', '93.8%', '9.9%', 'LOINC Code (11%)', 'at-risk'],
    ['Lab Results', 'LabCorp', '86.2%', '90.1%', '13.8%', 'LOINC Code (18%)', 'at-risk'],
    ['Provider Directory', 'CAQH', '88.4%', '92.1%', '11.6%', 'Specialty (14%)', 'at-risk'],
    ['Provider Directory', 'NPPES', '83.8%', '88.4%', '16.2%', 'Taxonomy (22%)', 'at-risk'],
  ] },
};

const conformance: DashboardData = {
  greeting: 'Conformance',
  subtitle: 'Data format compliance, code set validation, and schema adherence',
  kpis: [
    { label: 'Conformance Score', value: '93.8', prev: '91.4', icon: Ruler, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Schema Violations', value: '0.4', prev: '0.8', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Code Set Validity', value: '97.2', prev: '95.8', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Format Compliance', value: '98.4', prev: '97.1', icon: FileText, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Conformance by Feed Type', type: 'bar', data: [
      { feed: '837P', score: 96 }, { feed: '837I', score: 94 }, { feed: '834', score: 97 },
      { feed: 'NCPDP', score: 93 }, { feed: 'ADT', score: 90 }, { feed: 'ORU', score: 86 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Conformance %' }] },
    { title: 'Violation Rate — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Rate: +(1.2 - i * 0.07).toFixed(2),
    })), lines: [{ key: 'Rate', color: CHART_COLORS.chart2 }] },
  ],
  table: { title: 'Top Conformance Issues', headers: ['Issue', 'Source System', 'Feed', 'Occurrence', 'Impact', 'Resolution', 'Status'], filterableColumns: [1, 2, 6], rows: [
    ['Invalid ICD-10 Code', 'Facets', 'Claims 837', '0.3%', 'Medium', 'Code mapping update', 'in-progress'],
    ['Invalid ICD-10 Code', 'TriZetto', 'Claims 837', '0.5%', 'High', 'Vendor patch pending', 'in-progress'],
    ['Missing NPI Checksum', 'CAQH', 'Provider Dir', '2.1%', 'Low', 'Validation rule added', 'resolved'],
    ['Missing NPI Checksum', 'NPPES', 'Provider Dir', '1.4%', 'Low', 'Upstream fix applied', 'resolved'],
    ['Date Format Mismatch', 'Quest', 'Lab ORU', '1.2%', 'High', 'Parser update', 'in-progress'],
    ['Date Format Mismatch', 'LabCorp', 'Lab ORU', '2.4%', 'High', 'HL7 config change', 'in-progress'],
    ['Duplicate Claim Lines', 'Facets', 'Claims 837I', '0.4%', 'High', 'Dedup logic deployed', 'resolved'],
    ['Duplicate Claim Lines', 'TriZetto', 'Claims 837I', '0.8%', 'High', 'Dedup rule v2 staged', 'in-progress'],
    ['Invalid NDC Code', 'CVS Caremark', 'Pharmacy', '0.2%', 'Medium', 'NDC crosswalk update', 'resolved'],
    ['Invalid NDC Code', 'Express Scripts', 'Pharmacy', '0.6%', 'Medium', 'NDC crosswalk update', 'in-progress'],
  ] },
};

const validity: DashboardData = {
  greeting: 'Data Validity',
  subtitle: 'Logical consistency, cross-field validation, and business rule compliance',
  kpis: [
    { label: 'Validity Score', value: '91.6', prev: '88.4', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Business Rule Pass', value: '96.8', prev: '94.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Cross-Field Errors', value: '0.8', prev: '1.4', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Orphan Records', value: '0.2', prev: '0.5', icon: CircleDot, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Validity by Domain', type: 'bar', data: [
      { domain: 'Demographics', score: 97 }, { domain: 'Claims', score: 94 },
      { domain: 'Clinical', score: 91 }, { domain: 'Pharmacy', score: 93 },
      { domain: 'Eligibility', score: 96 }, { domain: 'Provider', score: 84 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart1, name: 'Validity %' }] },
    { title: 'Validation Error Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Errors: +(2.4 - i * 0.14).toFixed(1),
    })), lines: [{ key: 'Errors', color: CHART_COLORS.chart2 }] },
  ],
  table: { title: 'Validation Rule Results', headers: ['Rule', 'Source System', 'Domain', 'Pass Rate', 'Failures', 'Severity', 'Status'], filterableColumns: [1, 2, 6], rows: [
    ['DOB > Claim Date', 'Facets', 'Claims', '99.9%', '184', 'Critical', 'passing'],
    ['DOB > Claim Date', 'TriZetto', 'Claims', '99.6%', '228', 'Critical', 'passing'],
    ['Member in Eligibility', 'Facets', 'Claims', '99.8%', '412', 'Critical', 'passing'],
    ['Member in Eligibility', 'QNXT', 'Claims', '99.2%', '412', 'Critical', 'passing'],
    ['Dx matches Gender', 'Epic EHR', 'Clinical', '98.8%', '1,420', 'Warning', 'passing'],
    ['Dx matches Gender', 'Cerner', 'Clinical', '97.4%', '1,820', 'Warning', 'at-risk'],
    ['Provider in Network', 'Facets', 'Claims', '97.1%', '3,240', 'Warning', 'passing'],
    ['Provider in Network', 'TriZetto', 'Claims', '95.4%', '4,240', 'Warning', 'at-risk'],
    ['Lab in Valid Range', 'Quest', 'Lab Results', '95.2%', '3,840', 'Warning', 'passing'],
    ['Lab in Valid Range', 'LabCorp', 'Lab Results', '92.8%', '4,580', 'Warning', 'at-risk'],
  ] },
};

const timeliness: DashboardData = {
  greeting: 'Timeliness',
  subtitle: 'Data freshness, processing latency, and SLA performance',
  kpis: [
    { label: 'Timeliness Score', value: '89.4', prev: '84.2', icon: Timer, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
    { label: 'Avg Latency', value: '2.4', prev: '3.8', icon: Clock, trend: 'down', suffix: 'h', color: CHART_COLORS.chart3 },
    { label: 'SLAs Met', value: '98.2', prev: '94.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Stale Data %', value: '1.8', prev: '4.2', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Processing Latency — 12mo', type: 'line', data: M12.map((m, i) => ({
      month: m, Latency: +(3.8 - i * 0.12).toFixed(1), SLA: 4.0,
    })), lines: [{ key: 'Latency', color: CHART_COLORS.chart4 }, { key: 'SLA', color: CHART_COLORS.chart4 }] },
    { title: 'Latency by Pipeline', type: 'bar', data: [
      { pipeline: 'Claims', hours: 1.2 }, { pipeline: 'Eligibility', hours: 0.8 },
      { pipeline: 'Clinical', hours: 3.4 }, { pipeline: 'Quality', hours: 2.8 },
      { pipeline: 'Risk Score', hours: 4.2 }, { pipeline: 'Analytics', hours: 1.8 },
    ], bars: [{ key: 'hours', color: CHART_COLORS.chart4, name: 'Hours' }] },
  ],
  table: { title: 'Pipeline Performance', headers: ['Pipeline', 'Source System', 'Avg Latency', 'P95', 'SLA', 'Breaches (30d)', 'Status'], filterableColumns: [0, 1, 6], rows: [
    ['Claims Ingestion', 'Facets', '1.0h', '2.1h', '3h', '0', 'passing'],
    ['Claims Ingestion', 'TriZetto', '1.4h', '2.8h', '3h', '0', 'passing'],
    ['Eligibility Sync', 'QNXT', '0.6h', '1.2h', '2h', '0', 'passing'],
    ['Eligibility Sync', 'Epic EHR', '1.1h', '2.0h', '2h', '0', 'passing'],
    ['Clinical Processing', 'Epic EHR', '2.8h', '4.6h', '6h', '0', 'passing'],
    ['Clinical Processing', 'Cerner', '4.2h', '7.1h', '6h', '1', 'at-risk'],
    ['Quality Calculation', 'Cotiviti', '2.8h', '4.2h', '6h', '0', 'passing'],
    ['Risk Score Refresh', 'Cotiviti', '3.8h', '6.2h', '8h', '0', 'passing'],
    ['Risk Score Refresh', 'Inovalon', '4.6h', '8.0h', '8h', '0', 'at-risk'],
    ['Analytics Refresh', 'Databricks', '1.4h', '2.8h', '4h', '0', 'passing'],
    ['Analytics Refresh', 'Snowflake', '2.2h', '3.6h', '4h', '0', 'passing'],
  ] },
};

const feedScores: DashboardData = {
  greeting: 'Data Feed Scores',
  subtitle: 'Composite quality scores for all active data feeds',
  kpis: [
    { label: 'Avg Feed Score', value: '87.6', prev: '83.4', icon: Signal, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Active Feeds', value: '24', prev: '22', icon: Cable, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Feeds Above 90', value: '14', prev: '10', icon: CheckCircle2, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Feeds Below 80', value: '3', prev: '6', icon: AlertTriangle, trend: 'down', suffix: '/24', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Feed Score Distribution', type: 'bar', data: [
      { feed: 'Claims 837P', score: 94 }, { feed: 'Claims 837I', score: 92 },
      { feed: 'Eligibility', score: 91 }, { feed: 'Pharmacy', score: 89 },
      { feed: 'Clinical ADT', score: 87 }, { feed: 'Lab ORU', score: 82 },
      { feed: 'Provider Dir', score: 78 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Score' }] },
    { title: 'Avg Feed Score — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Score: +(82 + i * 0.5).toFixed(1),
    })), lines: [{ key: 'Score', color: CHART_COLORS.chart2 }] },
  ],
  table: { title: 'Feed Detail', headers: ['Feed', 'Source System', 'Score', 'Latency', 'Error Rate', 'Volume/Day', 'SLA', 'Status'], filterableColumns: [0, 1, 7], rows: [
    ['Claims 837P', 'Facets', '95', '1.0h', '0.2%', '86K', 'Met', 'passing'],
    ['Claims 837P', 'TriZetto', '93', '1.4h', '0.4%', '56K', 'Met', 'passing'],
    ['Claims 837I', 'Facets', '93', '1.6h', '0.4%', '28K', 'Met', 'passing'],
    ['Claims 837I', 'TriZetto', '91', '2.0h', '0.6%', '20K', 'Met', 'passing'],
    ['Eligibility 834', 'QNXT', '92', '0.6h', '0.3%', '18K', 'Met', 'passing'],
    ['Eligibility 834', 'Epic EHR', '90', '1.0h', '0.5%', '10K', 'Met', 'passing'],
    ['Pharmacy NCPDP', 'CVS Caremark', '91', '1.8h', '0.6%', '52K', 'Met', 'passing'],
    ['Pharmacy NCPDP', 'Express Scripts', '87', '2.4h', '1.0%', '35K', 'Met', 'at-risk'],
    ['Clinical ADT', 'Epic EHR', '89', '2.8h', '0.9%', '22K', 'Met', 'passing'],
    ['Clinical ADT', 'Cerner', '84', '4.2h', '1.6%', '12K', 'At-Risk', 'at-risk'],
    ['Lab Results ORU', 'Quest', '84', '4.2h', '1.8%', '14K', 'At-Risk', 'at-risk'],
    ['Lab Results ORU', 'LabCorp', '79', '5.6h', '2.4%', '8K', 'Breached', 'at-risk'],
    ['Provider Directory', 'CAQH', '80', '18h', '2.8%', '1.2K', 'At-Risk', 'at-risk'],
    ['Provider Directory', 'NPPES', '75', '30h', '4.2%', '0.8K', 'Breached', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   SDOH — Sub-pages
   ═══════════════════════════════════════════════════════════════════ */

const sdohCoverage: DashboardData = {
  greeting: 'SDOH Data Coverage',
  subtitle: 'Social determinants screening rates and data capture across domains',
  kpis: [
    { label: 'Screening Rate', value: '34.2', prev: '22.1', icon: Eye, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Members Screened', value: '124K', prev: '86K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Z-Code Capture', value: '28.4', prev: '18.2', icon: Clipboard, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Positive Screen Rate', value: '42.1', prev: '38.4', icon: AlertTriangle, trend: 'up', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Screening Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Screened: 6000 + i * 800, Positive: 2400 + i * 350,
    })), areas: [{ key: 'Screened', color: CHART_COLORS.chart2, name: 'Screened' }, { key: 'Positive', color: CHART_COLORS.chart4, name: 'Positive' }] },
    { title: 'Coverage by Domain', type: 'bar', data: [
      { domain: 'Food Insecurity', pct: 38 }, { domain: 'Housing', pct: 32 },
      { domain: 'Transportation', pct: 42 }, { domain: 'Financial Strain', pct: 28 },
      { domain: 'Social Isolation', pct: 18 }, { domain: 'Education', pct: 22 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart2, name: 'Coverage %' }] },
  ],
  table: { title: 'SDOH Domain Detail', headers: ['Domain', 'Screened', 'Positive', 'Referred', 'Resolved', 'Status'], rows: [
    ['Food Insecurity', '42,000', '8,400 (20%)', '7,200', '4,800 (67%)', 'on-track'],
    ['Housing Instability', '35,000', '6,300 (18%)', '5,100', '2,900 (57%)', 'at-risk'],
    ['Transportation', '46,000', '12,000 (26%)', '10,800', '8,400 (78%)', 'exceeding'],
    ['Financial Strain', '30,000', '9,600 (32%)', '7,200', '3,600 (50%)', 'at-risk'],
    ['Social Isolation', '20,000', '5,400 (27%)', '3,800', '1,900 (50%)', 'at-risk'],
    ['Education/Literacy', '24,000', '4,800 (20%)', '3,200', '2,100 (66%)', 'on-track'],
  ] },
};

const hotspots: DashboardData = {
  greeting: 'Hotspot Density',
  subtitle: 'Geographic concentration of SDOH risk factors',
  kpis: [
    { label: 'Hotspot ZIPs', value: '48', prev: '52', icon: Flame, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Members in Hotspots', value: '142K', prev: '156K', icon: Users, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Avg Risk Score', value: '1.62', prev: '1.58', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Resource Deployed', value: '82', prev: '64', icon: Building2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Top Hotspot ZIPs — Risk Density', type: 'bar', data: [
      { zip: '30312', density: 4.8 }, { zip: '30314', density: 4.2 }, { zip: '30318', density: 3.9 },
      { zip: '30331', density: 3.6 }, { zip: '30344', density: 3.2 },
    ], bars: [{ key: 'density', color: CHART_COLORS.chart2, name: 'Risk Density Score' }] },
    { title: 'Hotspot Members — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Members: 156000 - i * 1200,
    })), lines: [{ key: 'Members', color: CHART_COLORS.chart2 }] },
  ],
  table: { title: 'Hotspot Detail', headers: ['ZIP Code', 'Members', 'Risk Density', 'Top SDOH Factor', 'Resources', 'Status'], rows: [
    ['30312', '8,420', '4.8', 'Food + Housing', '3 CBOs deployed', 'active'],
    ['30314', '7,280', '4.2', 'Transportation', 'Ride-share program', 'active'],
    ['30318', '6,840', '3.9', 'Financial Strain', '2 CBOs deployed', 'active'],
    ['30331', '5,920', '3.6', 'Social Isolation', 'Community health worker', 'active'],
    ['30344', '5,180', '3.2', 'Food Insecurity', 'Food bank partnership', 'active'],
  ] },
};

const riskConcentration: DashboardData = {
  greeting: 'Risk Concentration',
  subtitle: 'Concentration of clinical + social risk factors by geography and cohort',
  kpis: [
    { label: 'High Concentration', value: '12', prev: '14', icon: Focus, trend: 'down', suffix: ' ZIPs', color: CHART_COLORS.chart5 },
    { label: 'Dual Risk Members', value: '48.2K', prev: '52.1K', icon: Users, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Avg Combined Score', value: '3.4', prev: '3.2', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Intervention Coverage', value: '68', prev: '54', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Clinical vs Social Risk Quadrant', type: 'bar', data: [
      { quadrant: 'Low Clin + Low Soc', members: 480 }, { quadrant: 'Low Clin + High Soc', members: 124 },
      { quadrant: 'High Clin + Low Soc', members: 98 }, { quadrant: 'High Clin + High Soc', members: 48 },
    ], bars: [{ key: 'members', color: CHART_COLORS.chart2, name: 'Members (K)' }] },
    { title: 'Combined Risk Score Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Score: +(3.6 - i * 0.02).toFixed(2),
    })), lines: [{ key: 'Score', color: CHART_COLORS.chart2 }] },
  ],
  table: { title: 'High-Concentration Cohorts', headers: ['Cohort', 'Members', 'Clinical Risk', 'Social Risk', 'Combined', 'Status'], rows: [
    ['DM + Food Insecurity', '14,200', '1.42', '2.1', '3.52', 'active'],
    ['CHF + Housing Unstable', '8,400', '1.86', '1.8', '3.66', 'active'],
    ['COPD + Transportation', '6,800', '1.34', '1.6', '2.94', 'active'],
    ['Depression + Social Isolation', '12,400', '1.08', '2.4', '3.48', 'active'],
    ['CKD + Financial Strain', '6,400', '1.62', '1.9', '3.52', 'active'],
  ] },
};

const disparity: DashboardData = {
  greeting: 'Disparity Delta',
  subtitle: 'Health equity metrics — outcome disparities by race, ethnicity, geography',
  kpis: [
    { label: 'Max Disparity Gap', value: '14.2', prev: '16.8', icon: Scale, trend: 'down', suffix: 'pp', color: CHART_COLORS.chart5 },
    { label: 'Measures with Gap >5pp', value: '8', prev: '11', icon: AlertTriangle, trend: 'down', suffix: '/28', color: CHART_COLORS.chart5 },
    { label: 'Equity Index', value: '74.2', prev: '70.8', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Targeted Programs', value: '6', prev: '4', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'HEDIS Disparity — Key Measures', type: 'bar', data: [
      { measure: 'BCS', gap: 12.4 }, { measure: 'CBP', gap: 14.2 }, { measure: 'CDC', gap: 8.6 },
      { measure: 'MAD', gap: 6.8 }, { measure: 'FUA', gap: 11.4 },
    ], bars: [{ key: 'gap', color: CHART_COLORS.chart2, name: 'Max Disparity Gap (pp)' }] },
    { title: 'Equity Index — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Index: +(70 + i * 0.38).toFixed(1),
    })), lines: [{ key: 'Index', color: CHART_COLORS.chart1 }] },
  ],
  table: { title: 'Disparity Analysis', headers: ['Measure', 'Highest Group', 'Lowest Group', 'Gap', 'Targeted Program', 'Status'], rows: [
    ['CBP — Blood Pressure', 'Asian (72.1%)', 'Black (57.9%)', '14.2pp', 'Community HTN Program', 'active'],
    ['BCS — Breast Cancer', 'White (74.8%)', 'Hispanic (62.4%)', '12.4pp', 'Mobile Mammography', 'active'],
    ['FUA — ED Follow-Up', 'White (58.2%)', 'Black (46.8%)', '11.4pp', 'Post-ED Outreach', 'active'],
    ['CDC — Diabetes Control', 'Asian (78.4%)', 'Black (69.8%)', '8.6pp', 'Culturally-tailored DM', 'active'],
    ['MAD — Med Adherence', 'White (80.2%)', 'Hispanic (73.4%)', '6.8pp', 'Bilingual Pharmacy', 'active'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   OPERATIONS — Sub-pages
   ═══════════════════════════════════════════════════════════════════ */

const dataFeeds: DashboardData = {
  greeting: 'Data Feeds',
  subtitle: 'Feed ingestion monitoring, error tracking, and throughput metrics',
  kpis: [
    { label: 'Active Feeds', value: '24', prev: '22', icon: Cable, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Daily Volume', value: '4.2M', prev: '3.8M', icon: Database, trend: 'up', suffix: ' rec', color: CHART_COLORS.chart2 },
    { label: 'Error Rate', value: '0.6', prev: '1.1', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Uptime', value: '99.7', prev: '99.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Daily Ingestion Volume (M records)', type: 'area', data: M12.map((m, i) => ({
      month: m, Volume: +(3.6 + i * 0.05 + Math.random() * 0.2).toFixed(1),
    })), areas: [{ key: 'Volume', color: CHART_COLORS.chart2, name: 'Volume (M)' }] },
    { title: 'Error Rate by Feed', type: 'bar', data: [
      { feed: '837P', rate: 0.3 }, { feed: '837I', rate: 0.5 }, { feed: '834', rate: 0.4 },
      { feed: 'NCPDP', rate: 0.8 }, { feed: 'ADT', rate: 1.2 }, { feed: 'ORU', rate: 2.1 },
      { feed: 'Provider', rate: 3.4 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Error %' }] },
  ],
  table: { title: 'Feed Operations', headers: ['Feed', 'Status', 'Last Run', 'Volume', 'Errors', 'Latency', 'Status'], rows: [
    ['Claims 837P (Professional)', 'Running', '12 min ago', '142,000/day', '426 (0.3%)', '1.2h', 'passing'],
    ['Claims 837I (Institutional)', 'Running', '18 min ago', '48,000/day', '240 (0.5%)', '1.8h', 'passing'],
    ['Eligibility 834', 'Running', '8 min ago', '28,000/day', '112 (0.4%)', '0.8h', 'passing'],
    ['Pharmacy NCPDP', 'Running', '22 min ago', '87,000/day', '696 (0.8%)', '2.1h', 'passing'],
    ['Clinical ADT', 'Running', '34 min ago', '34,000/day', '408 (1.2%)', '3.4h', 'at-risk'],
    ['Lab Results ORU', 'Delayed', '2.4h ago', '22,000/day', '462 (2.1%)', '4.8h', 'at-risk'],
    ['Provider Directory', 'Scheduled', '24h ago', '2,000/day', '68 (3.4%)', '24h', 'at-risk'],
  ] },
};

const audit: DashboardData = {
  greeting: 'Audit',
  subtitle: 'Data governance audit trail, access logs, and compliance tracking',
  kpis: [
    { label: 'Audit Events (30d)', value: '2.4M', prev: '2.1M', icon: FileSearch, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Policy Violations', value: '12', prev: '28', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Access Reviews Due', value: '4', prev: '8', icon: Clock, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Compliance Score', value: '96.8', prev: '94.2', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Audit Events — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Events: 180000 + i * 15000,
    })), areas: [{ key: 'Events', color: CHART_COLORS.chart2, name: 'Events' }] },
    { title: 'Violations by Category', type: 'bar', data: [
      { cat: 'Unauthorized Access', count: 3 }, { cat: 'Data Export', count: 2 },
      { cat: 'PHI Exposure', count: 1 }, { cat: 'Policy Override', count: 4 },
      { cat: 'Retention Violation', count: 2 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Count' }] },
  ],
  table: { title: 'Recent Audit Findings', headers: ['Finding', 'Severity', 'Date', 'Owner', 'Remediation', 'Status'], rows: [
    ['Excessive data export — analyst', 'Medium', 'Jan 28', 'IT Security', 'Access revoked', 'resolved'],
    ['PHI in log files', 'High', 'Jan 22', 'Engineering', 'Log scrubbing deployed', 'resolved'],
    ['Stale admin accounts (4)', 'Medium', 'Jan 15', 'IT Ops', 'Accounts deactivated', 'resolved'],
    ['Missing BAA — vendor', 'High', 'Jan 10', 'Compliance', 'BAA executed', 'resolved'],
    ['Overdue access review — Finance', 'Low', 'Feb 1', 'Finance', 'Review scheduled', 'in-progress'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   AI INSIGHTS
   ═══════════════════════════════════════════════════════════════════ */

const aiInsights: DashboardData = {
  greeting: 'CareInMotion AI Foundry',
  subtitle: 'Platform infrastructure AI, Semantic OS, serving endpoints, prediction pipelines, RAG agents, drift monitoring, and governance',
  kpis: [
    { label: 'Total AI Models', value: '50', prev: '33', icon: Cpu, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Predictions/Day', value: '2.4M', prev: '1.8M', icon: Zap, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Avg Accuracy', value: '95.8', prev: '94.7', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Platform Uptime', value: '99.97', prev: '99.91', icon: Shield, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Endpoint Accuracy — Weekly Trend', type: 'line', data: Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      'Claims Risk': +(93.8 + i * 0.08).toFixed(1),
      'Care Gap': +(95.2 + i * 0.06).toFixed(1),
      'RAG Agent': +(91.4 + i * 0.12).toFixed(1),
    })), lines: [{ key: 'Claims Risk', color: CHART_COLORS.chart1 }, { key: 'Care Gap', color: CHART_COLORS.chart2 }, { key: 'RAG Agent', color: CHART_COLORS.chart6 }] },
    { title: 'AI Model Inventory by Tier', type: 'bar', data: [
      { tier: 'Core', Platform: 9, UseCase: 0 }, { tier: 'Ingestion', Platform: 2, UseCase: 0 },
      { tier: 'Quality', Platform: 4, UseCase: 0 }, { tier: 'Semantic OS', Platform: 20, UseCase: 0 },
      { tier: 'Activation', Platform: 5, UseCase: 0 }, { tier: 'Endpoints', Platform: 0, UseCase: 10 },
    ], bars: [{ key: 'Platform', color: CHART_COLORS.chart6, name: 'Platform AI' }, { key: 'UseCase', color: CHART_COLORS.chart1, name: 'Use Case AI' }] },
  ],
  table: {
    title: 'AI Model Inventory — All Components',
    headers: ['Model', 'Category', 'Tier', 'Type', 'Metric', 'Drift', 'Status'],
    filterableColumns: [1, 2, 6],
    rows: [
      // ── Platform AI: Tier 0 — Core Components ──
      ['Audit Tables',                     'Platform AI', 'Core',         'Tables',              '100%',     'Stable',    'active'],
      ['LLM Judges',                       'Platform AI', 'Core',         'LLM',                 '97.2%',    'Stable',    'active'],
      ['Genie Spaces',                     'Platform AI', 'Core',         'Interpreter',         '99.1%',    'Stable',    'active'],
      ['Guard Rails',                      'Platform AI', 'Core',         'LLM Small Models',    '99.8%',    'Stable',    'active'],
      ['AI Toolkit',                       'Platform AI', 'Core',         'Code Repo',           '100%',     'N/A',       'active'],
      ['Tools',                            'Platform AI', 'Core',         'Functions',           '99.9%',    'Stable',    'active'],
      ['MCP Server',                       'Platform AI', 'Core',         'Protocol',            '99.97%',   'Stable',    'active'],
      ['UC Metrics',                       'Platform AI', 'Core',         'Table View',          '100%',     'N/A',       'active'],
      ['Vector Stores',                    'Platform AI', 'Core',         'Vector Tables',       '99.6%',    'Stable',    'active'],
      // ── Platform AI: Tier 1 — Ingestion / Ingress ──
      ['Anomaly Detection',                'Platform AI', 'Ingestion',    'ML',                  '93.4%',    'Stable',    'active'],
      ['Early Semantic Checks',            'Platform AI', 'Ingestion',    'Agent',               '96.1%',    'Stable',    'active'],
      // ── Platform AI: Tier 2 — Quality & Transformation ──
      ['Data Quality Monitoring',          'Platform AI', 'Quality',      'Agent Coordinator',   '98.2%',    'Stable',    'active'],
      ['Liquid Template Mapping',          'Platform AI', 'Quality',      'Agent Coding',        '95.7%',    'Stable',    'active'],
      ['Triage Agent',                     'Platform AI', 'Quality',      'Agent / RAG',         '94.3%',    'Stable',    'active'],
      ['Research / Explainability',        'Platform AI', 'Quality',      'Agent / Genie',       '—',        '—',         'development'],
      ['Code Mapping',                     'Platform AI', 'Semantic OS',  'Agent',               '97.1%',    'Stable',    'active'],
      ['NER / Extraction',                 'Platform AI', 'Semantic OS',  'LLM',                 '92.8%',    'Stable',    'active'],
      ['Entity to Concept Mapper',         'Platform AI', 'Semantic OS',  'RAG Pipeline',        '94.6%',    'Stable',    'active'],
      ['Schema Inference Engine',          'Platform AI', 'Semantic OS',  'ML',                  '96.3%',    'Stable',    'active'],
      ['Data Lineage Tracker',             'Platform AI', 'Semantic OS',  'Agent Coordinator',   '99.1%',    'Stable',    'active'],
      ['Data Profiling Agent',             'Platform AI', 'Semantic OS',  'Agent Coordinator',   '98.0%',    'Stable',    'active'],
      ['Semantic Validator',               'Platform AI', 'Semantic OS',  'Rules Engine',        '97.8%',    'Stable',    'active'],
      ['Conformance Checker',              'Platform AI', 'Semantic OS',  'Rules Engine',        '98.6%',    'Stable',    'active'],
      ['Clinical Terminology Normalizer',  'Platform AI', 'Semantic OS',  'RAG Pipeline',        '95.1%',    'Stable',    'active'],
      ['Record Linkage & Deduplication',   'Platform AI', 'Semantic OS',  'ML',                  '93.9%',    'Stable',    'active'],
      ['Temporal Alignment Agent',         'Platform AI', 'Semantic OS',  'Agent',               '94.7%',    'Stable',    'active'],
      ['Pharmacy Semantic Aligner',        'Platform AI', 'Semantic OS',  'Ensemble',            '95.9%',    'Stable',    'active'],
      ['Semantic Enrichment Agent',        'Platform AI', 'Semantic OS',  'Agent / RAG',         '91.8%',    'Stable',    'mvp'],
      ['Clinical Relationship Extractor',  'Platform AI', 'Semantic OS',  'LLM',                 '89.6%',    'Warning',   'mvp'],
      ['Clinical Knowledge Graph Builder', 'Platform AI', 'Semantic OS',  'Graph Neural Net',    '88.4%',    'Stable',    'development'],
      ['Measure Denom / Numer Engine',     'Platform AI', 'Semantic OS',  'Rules Engine',        '97.4%',    'Stable',    'active'],
      ['FHIR Format Standardizer',         'Platform AI', 'Semantic OS',  'Agent Coding',        '96.8%',    'Stable',    'active'],
      ['De-identification & Masking',      'Platform AI', 'Semantic OS',  'Agent',               '99.4%',    'Stable',    'active'],
      ['Cross-Source Reconciliation',      'Platform AI', 'Semantic OS',  'Agent',               '92.3%',    'Stable',    'active'],
      ['Provenance Registry',              'Platform AI', 'Semantic OS',  'Agent Coordinator',   '100%',     'N/A',       'active'],
      // ── Platform AI: Tier 3 — Activation ──
      ['Quality Measure Readiness',        'Platform AI', 'Activation',   'Agent / RAG / Genie', '91.4%',    'Stable',    'mvp'],
      ['PII/PHI Safety & Governance',      'Platform AI', 'Activation',   'Agent & UC Tagging',  '99.2%',    'Stable',    'mvp'],
      ['PII/PHI Leakage Detection',        'Platform AI', 'Activation',   'Agent Genie',         '—',        '—',         'development'],
      ['Evidence Generation',              'Platform AI', 'Activation',   'Agent RAG / Genie',   '—',        '—',         'development'],
      ['Gap Closer Suggestion',            'Platform AI', 'Activation',   'Agent RAG / Genie',   '—',        '—',         'planned'],
      // ── Use Case AI: Serving Endpoints ──
      ['Claims Risk Scorer',              'Use Case AI', 'Endpoint',     'ML Classification',   '95.4%',    'Stable',    'active'],
      ['Care Gap Prioritizer',            'Use Case AI', 'Endpoint',     'ML Classification',   '96.2%',    'Stable',    'active'],
      ['Fraud Detection Engine',          'Use Case AI', 'Endpoint',     'ML Anomaly',          '93.8%',    'Stable',    'active'],
      ['Prior Auth Recommender',          'Use Case AI', 'Endpoint',     'ML + Rules',          '94.1%',    'Stable',    'active'],
      ['HCC Risk Stratifier',            'Use Case AI', 'Endpoint',     'ML Regression',       '92.8%',    'Warning',   'active'],
      ['Member Churn Predictor',          'Use Case AI', 'Endpoint',     'ML Classification',   '91.2%',    'Declining', 'retraining'],
      ['Benefits Inquiry Agent',          'Use Case AI', 'Endpoint',     'RAG Pipeline',        '96.8%',    'Stable',    'active'],
      ['Clinical Note Summarizer',        'Use Case AI', 'Endpoint',     'LLM Serving',         '94.2%',    'Stable',    'active'],
      ['Formulary Lookup Agent',          'Use Case AI', 'Endpoint',     'RAG Pipeline',        '95.4%',    'Stable',    'active'],
      ['SDoH Risk Assessor',             'Use Case AI', 'Endpoint',     'ML Classification',   '89.8%',    'Stable',    'active'],
    ],
  },
};

/* ── AI Foundry: Tier 0 — Core Infrastructure ── */
const aiCore: DashboardData = {
  greeting: 'Core Infrastructure',
  subtitle: 'Foundational AI platform components — audit tables, LLM judges, guardrails, vector stores, and toolkit',
  kpis: [
    { label: 'Core Components', value: '9', prev: '7', icon: Cpu, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Avg Uptime', value: '99.8', prev: '99.5', icon: Shield, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'LLM Judge Accuracy', value: '97.2', prev: '95.8', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Guardrail Block Rate', value: '99.8', prev: '99.4', icon: ShieldAlert, trend: 'up', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Core Component Uptime — Weekly Trend', type: 'line', data: Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      'MCP Server': +(99.90 + i * 0.006).toFixed(2),
      'Guard Rails': +(99.70 + i * 0.008).toFixed(2),
      'Vector Stores': +(99.50 + i * 0.01).toFixed(2),
    })), lines: [{ key: 'MCP Server', color: CHART_COLORS.chart6 }, { key: 'Guard Rails', color: CHART_COLORS.chart1 }, { key: 'Vector Stores', color: CHART_COLORS.chart4 }] },
    { title: 'Core Components by Type', type: 'bar', data: [
      { type: 'Tables', count: 2 }, { type: 'LLM', count: 2 }, { type: 'Protocol', count: 1 },
      { type: 'Functions', count: 1 }, { type: 'Code Repo', count: 1 }, { type: 'Interpreter', count: 1 }, { type: 'Vector', count: 1 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart6, name: 'Components' }] },
  ],
  table: {
    title: 'Core Infrastructure Components',
    headers: ['Model', 'Type', 'Metric', 'Drift', 'Version', 'Deployed', 'Status'],
    filterableColumns: [1, 6],
    rows: [
      ['Audit Tables',    'Tables',           '100%',   'Stable', 'v2.1', '2025-06-10', 'active'],
      ['LLM Judges',      'LLM',              '97.2%',  'Stable', 'v1.8', '2025-08-22', 'active'],
      ['Genie Spaces',    'Interpreter',       '99.1%',  'Stable', 'v2.0', '2025-07-15', 'active'],
      ['Guard Rails',     'LLM Small Models',  '99.8%',  'Stable', 'v3.0', '2025-09-15', 'active'],
      ['AI Toolkit',      'Code Repo',         '100%',   'N/A',    'v4.1', '2025-05-20', 'active'],
      ['Tools',           'Functions',          '99.9%',  'Stable', 'v2.3', '2025-08-01', 'active'],
      ['MCP Server',      'Protocol',           '99.97%', 'Stable', 'v1.5', '2025-09-28', 'active'],
      ['UC Metrics',      'Table View',         '100%',   'N/A',    'v1.2', '2025-06-05', 'active'],
      ['Vector Stores',   'Vector Tables',      '99.6%',  'Stable', 'v2.4', '2025-07-01', 'active'],
    ],
  },
};

/* ── AI Foundry: Tier 1 — Ingestion & Ingress ── */
const aiIngestion: DashboardData = {
  greeting: 'Ingestion & Ingress',
  subtitle: 'AI-powered anomaly detection and semantic validation at the data ingestion layer',
  kpis: [
    { label: 'Ingestion Models', value: '2', prev: '1', icon: Cpu, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Anomalies Caught/Day', value: '1,847', prev: '1,204', icon: Zap, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Anomaly Accuracy', value: '93.4', prev: '90.1', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Semantic Check Pass', value: '96.1', prev: '93.8', icon: ShieldAlert, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Anomalies Detected — Weekly Trend', type: 'line', data: Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      'Anomaly Detection': +(1200 + i * 55).toFixed(0),
      'Semantic Checks': +(340 + i * 18).toFixed(0),
    })), lines: [{ key: 'Anomaly Detection', color: CHART_COLORS.chart4 }, { key: 'Semantic Checks', color: CHART_COLORS.chart2 }] },
    { title: 'Ingestion Volume by Feed', type: 'bar', data: [
      { feed: 'Claims', records: 2400000 }, { feed: 'Clinical', records: 980000 },
      { feed: 'Eligibility', records: 1500000 }, { feed: 'Pharmacy', records: 870000 },
    ], bars: [{ key: 'records', color: CHART_COLORS.chart6, name: 'Records/Day' }] },
  ],
  table: {
    title: 'Ingestion Layer Models',
    headers: ['Model', 'Type', 'Accuracy', 'Anomalies/Day', 'False Pos Rate', 'Drift', 'Status'],
    filterableColumns: [6],
    rows: [
      ['Anomaly Detection',     'ML',    '93.4%', '1,847', '2.1%', 'Stable', 'active'],
      ['Early Semantic Checks', 'Agent', '96.1%', '342',   '1.4%', 'Stable', 'active'],
    ],
  },
};

/* ── AI Foundry: Tier 2 — Quality & Transformation (Semantic OS) ── */
const aiQuality: DashboardData = {
  greeting: 'Quality & Transformation',
  subtitle: 'CareInMotion data quality and Semantic OS — 24 AI models and agents spanning data quality, semantic mapping, schema discovery, normalization, enrichment, measures, and governance',
  kpis: [
    { label: 'Total Models', value: '24', prev: '7', icon: Cpu, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Records Processed/Day', value: '18.6M', prev: '4.2M', icon: Zap, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Avg Accuracy', value: '96.1', prev: '93.2', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'In Development', value: '2', prev: '3', icon: Clock, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Semantic OS Agent Accuracy — Weekly Trend', type: 'line', data: Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      'DQ Monitor': +(97.5 + i * 0.06).toFixed(1),
      'Terminology Norm.': +(94.6 + i * 0.04).toFixed(1),
      'FHIR Standardizer': +(96.2 + i * 0.05).toFixed(1),
      'Measure Engine': +(96.8 + i * 0.05).toFixed(1),
    })), lines: [{ key: 'DQ Monitor', color: CHART_COLORS.chart6 }, { key: 'Terminology Norm.', color: CHART_COLORS.chart1 }, { key: 'FHIR Standardizer', color: CHART_COLORS.chart4 }, { key: 'Measure Engine', color: CHART_COLORS.chart2 }] },
    { title: 'Models by Category', type: 'bar', data: [
      { category: 'Data Quality', count: 4 }, { category: 'Semantic Mapping', count: 3 },
      { category: 'Schema & Discovery', count: 3 }, { category: 'Validation', count: 2 },
      { category: 'Normalization', count: 4 }, { category: 'Enrichment', count: 3 },
      { category: 'Measure & Std', count: 2 }, { category: 'Governance', count: 3 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart6, name: 'Models' }] },
  ],
  table: {
    title: 'Semantic OS — All Models & Agents',
    headers: ['Model', 'Category', 'Type', 'Accuracy', 'Records/Day', 'Drift', 'Version', 'Status'],
    filterableColumns: [1, 2, 7],
    rows: [
      // ── Data Quality ──
      ['Data Quality Monitoring',        'Data Quality',              'Agent Coordinator', '98.2%',  '1.8M',   'Stable',  'v1.6', 'active'],
      ['Liquid Template Mapping',        'Data Quality',              'Agent Coding',      '95.7%',  '920K',   'Stable',  'v2.1', 'active'],
      ['Triage Agent',                   'Data Quality',              'Agent / RAG',       '94.3%',  '680K',   'Stable',  'v1.4', 'active'],
      ['Research / Explainability',      'Data Quality',              'Agent / Genie',     '—',      '—',      '—',       'v0.3', 'development'],
      ['Code Mapping',                   'Semantic Mapping',          'Agent',             '97.1%',  '540K',   'Stable',  'v2.0', 'active'],
      ['NER / Extraction',               'Semantic Mapping',          'LLM',               '92.8%',  '260K',   'Stable',  'v2.0', 'active'],
      ['Entity to Concept Mapper',       'Semantic Mapping',          'RAG Pipeline',      '94.6%',  '180K',   'Stable',  'v1.3', 'active'],
      // ── Schema & Discovery ──
      ['Schema Inference Engine',        'Schema & Discovery',        'ML',                '96.3%',  '1.6M',   'Stable',  'v1.2', 'active'],
      ['Data Lineage Tracker',           'Schema & Discovery',        'Agent Coordinator', '99.1%',  '1.8M',   'Stable',  'v1.0', 'active'],
      ['Data Profiling Agent',           'Schema & Discovery',        'Agent Coordinator', '98.0%',  '1.4M',   'Stable',  'v1.4', 'active'],
      // ── Validation & Conformance ──
      ['Semantic Validator',             'Validation & Conformance',  'Rules Engine',      '97.8%',  '1.2M',   'Stable',  'v2.3', 'active'],
      ['Conformance Checker',            'Validation & Conformance',  'Rules Engine',      '98.6%',  '1.4M',   'Stable',  'v1.9', 'active'],
      // ── Normalization & Resolution ──
      ['Clinical Terminology Normalizer','Normalization & Resolution','RAG Pipeline',      '95.1%',  '820K',   'Stable',  'v1.7', 'active'],
      ['Record Linkage & Deduplication', 'Normalization & Resolution','ML',                '93.9%',  '1.2M',   'Stable',  'v2.0', 'active'],
      ['Temporal Alignment Agent',       'Normalization & Resolution','Agent',             '94.7%',  '640K',   'Stable',  'v1.1', 'active'],
      ['Pharmacy Semantic Aligner',      'Normalization & Resolution','Ensemble',          '95.9%',  '480K',   'Stable',  'v1.2', 'active'],
      // ── Enrichment & Extraction ──
      ['Semantic Enrichment Agent',      'Enrichment & Extraction',   'Agent / RAG',       '91.8%',  '380K',   'Stable',  'v1.0', 'mvp'],
      ['Clinical Relationship Extractor','Enrichment & Extraction',   'LLM',               '89.6%',  '210K',   'Warning', 'v0.8', 'mvp'],
      ['Clinical Knowledge Graph Builder','Enrichment & Extraction',  'Graph Neural Net',  '88.4%',  '—',      'Stable',  'v0.6', 'development'],
      // ── Measure & Standards ──
      ['Measure Denom / Numer Engine',   'Measure & Standards',       'Rules Engine',      '97.4%',  '740K',   'Stable',  'v2.2', 'active'],
      ['FHIR Format Standardizer',       'Measure & Standards',       'Agent Coding',      '96.8%',  '860K',   'Stable',  'v2.0', 'active'],
      // ── Governance & Compliance ──
      ['De-identification & Masking',    'Governance & Compliance',   'Agent',             '99.4%',  '1.0M',   'Stable',  'v1.5', 'active'],
      ['Cross-Source Reconciliation',    'Governance & Compliance',   'Agent',             '92.3%',  '520K',   'Stable',  'v1.1', 'active'],
      ['Provenance Registry',            'Governance & Compliance',   'Agent Coordinator', '100%',   '1.8M',   'N/A',     'v1.3', 'active'],
    ],
  },
};

/* ── AI Foundry: Tier 3 — Activation ── */
const aiActivation: DashboardData = {
  greeting: 'Activation',
  subtitle: 'AI-driven quality measure readiness, PII/PHI governance, evidence generation, and gap closure',
  kpis: [
    { label: 'Activation Models', value: '5', prev: '2', icon: Cpu, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Active / MVP', value: '2', prev: '1', icon: Zap, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'In Development', value: '2', prev: '1', icon: Clock, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Planned', value: '1', prev: '2', icon: Calendar, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Activation Model Maturity', type: 'bar', data: [
      { status: 'MVP', count: 2 }, { status: 'Development', count: 2 }, { status: 'Planned', count: 1 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart6, name: 'Models' }] },
    { title: 'PII/PHI Governance — Detection Rate', type: 'line', data: Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      'Safety Score': +(98.4 + i * 0.07).toFixed(1),
      'Leakage Prevention': +(94.0 + i * 0.15).toFixed(1),
    })), lines: [{ key: 'Safety Score', color: CHART_COLORS.chart1 }, { key: 'Leakage Prevention', color: CHART_COLORS.chart4 }] },
  ],
  table: {
    title: 'Activation Layer Models',
    headers: ['Model', 'Type', 'Metric', 'Drift', 'Version', 'Target GA', 'Status'],
    filterableColumns: [6],
    rows: [
      ['Quality Measure Readiness',  'Agent / RAG / Genie',  '91.4%', 'Stable', 'v0.9', 'Q2 2026', 'mvp'],
      ['PII/PHI Safety & Governance','Agent & UC Tagging',   '99.2%', 'Stable', 'v0.8', 'Q2 2026', 'mvp'],
      ['PII/PHI Leakage Detection',  'Agent Genie',          '—',     '—',      'v0.2', 'Q3 2026', 'development'],
      ['Evidence Generation',        'Agent RAG / Genie',    '—',     '—',      'v0.1', 'Q3 2026', 'development'],
      ['Gap Closer Suggestion',      'Agent RAG / Genie',    '—',     '—',      '—',    'Q4 2026', 'planned'],
    ],
  },
};

/* ── AI Foundry: Serving Endpoints (Use Case AI) ── */
const aiEndpoints: DashboardData = {
  greeting: 'Serving Endpoints',
  subtitle: 'Production ML and RAG endpoints — claims risk, care gaps, fraud detection, clinical NLP, and member-facing agents',
  kpis: [
    { label: 'Active Endpoints', value: '10', prev: '7', icon: Network, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'Predictions/Day', value: '2.4M', prev: '1.8M', icon: Zap, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Avg Accuracy', value: '94.0', prev: '92.4', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Monthly Cost', value: '$163K', prev: '$198K', icon: DollarSign, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Endpoint Accuracy — Weekly Trend', type: 'line', data: Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      'Claims Risk': +(93.8 + i * 0.08).toFixed(1),
      'Care Gap': +(95.2 + i * 0.06).toFixed(1),
      'Fraud Detection': +(92.4 + i * 0.10).toFixed(1),
    })), lines: [{ key: 'Claims Risk', color: CHART_COLORS.chart1 }, { key: 'Care Gap', color: CHART_COLORS.chart2 }, { key: 'Fraud Detection', color: CHART_COLORS.chart4 }] },
    { title: 'Daily Prediction Volume by Endpoint', type: 'bar', data: [
      { endpoint: 'Claims Risk', volume: 520000 }, { endpoint: 'Care Gap', volume: 480000 },
      { endpoint: 'Fraud', volume: 380000 }, { endpoint: 'Prior Auth', volume: 310000 },
      { endpoint: 'HCC Risk', volume: 280000 }, { endpoint: 'Churn', volume: 210000 },
    ], bars: [{ key: 'volume', color: CHART_COLORS.chart6, name: 'Predictions/Day' }] },
  ],
  table: {
    title: 'Serving Endpoints — All Use Case AI',
    headers: ['Endpoint', 'Type', 'Accuracy', 'Predictions/Day', 'Cost/Pred', 'Drift', 'Status'],
    filterableColumns: [1, 6],
    rows: [
      ['Claims Risk Scorer',      'ML Classification', '95.4%', '520,000', '$0.0008', 'Stable',    'active'],
      ['Care Gap Prioritizer',    'ML Classification', '96.2%', '480,000', '$0.0012', 'Stable',    'active'],
      ['Fraud Detection Engine',  'ML Anomaly',        '93.8%', '380,000', '$0.0004', 'Stable',    'active'],
      ['Prior Auth Recommender',  'ML + Rules',        '94.1%', '310,000', '$0.0018', 'Stable',    'active'],
      ['HCC Risk Stratifier',     'ML Regression',     '92.8%', '280,000', '$0.0010', 'Warning',   'active'],
      ['Member Churn Predictor',  'ML Classification', '91.2%', '210,000', '$0.0014', 'Declining', 'retraining'],
      ['Benefits Inquiry Agent',  'RAG Pipeline',      '96.8%', '42,000',  '$0.033',  'Stable',    'active'],
      ['Clinical Note Summarizer','LLM Serving',       '94.2%', '28,000',  '$0.048',  'Stable',    'active'],
      ['Formulary Lookup Agent',  'RAG Pipeline',      '95.4%', '18,000',  '$0.022',  'Stable',    'active'],
      ['SDoH Risk Assessor',      'ML Classification', '89.8%', '102,000', '$0.0006', 'Stable',    'active'],
    ],
  },
};

const costUtilization: DashboardData = {
  greeting: 'Cost & Utilization',
  subtitle: 'Total cost of care, avoidable utilization, and PMPM trend for attributed ACO populations',
  kpis: [
    { label: 'Total Cost PMPM', value: '$624', prev: '$642', icon: DollarSign, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'ED Visits / 1K', value: '212', prev: '228', icon: Activity, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Admissions / 1K', value: '84', prev: '89', icon: Building2, trend: 'down', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Readmission Rate', value: '11.2', prev: '12.6', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'PMPM Trend by Service Category', type: 'line', data: M12.map((m, i) => ({ month: m, Medical: 498 - i * 1.4, Pharmacy: 122 + i * 0.5, Total: 620 - i * 1.1 })), lines: [{ key: 'Medical', color: CHART_COLORS.chart2 }, { key: 'Pharmacy', color: CHART_COLORS.chart4 }, { key: 'Total', color: CHART_COLORS.chart1 }] },
    { title: 'Utilization Rate Trend per 1K', type: 'bar', data: M12.map((m, i) => ({ month: m, ED: 238 - i * 2, Admit: 95 - i * 1.0, Readmit: 14 - i * 0.25 })), bars: [{ key: 'ED', color: CHART_COLORS.chart4, name: 'ED' }, { key: 'Admit', color: CHART_COLORS.chart2, name: 'Admit' }] },
  ],
  table: { title: 'Cost & Utilization Segment Detail', headers: ['Segment', 'Members', 'PMPM', 'ED/1K', 'Admit/1K', 'Status'], rows: [
    ['High-Risk Multi-Chronic', '18,400', '$1,242', '412', '168', 'at-risk'],
    ['Rising Risk Chronic', '42,100', '$714', '236', '96', 'monitoring'],
    ['Post-Acute Transition', '6,840', '$1,018', '302', '134', 'improving'],
    ['Preventive Focus', '38,700', '$402', '118', '42', 'on-track'],
  ] },
};

const providerPerformanceAco: DashboardData = {
  greeting: 'Provider Performance',
  subtitle: 'Quality, efficiency, leakage, and referral performance across ACO aligned providers',
  kpis: [
    { label: 'Top Quartile Providers', value: '64', prev: '58', icon: UserCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Referral Leakage', value: '13.8', prev: '15.4', icon: GitMerge, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Cost-Quality Balance', value: '87', prev: '83', icon: Scale, trend: 'up', suffix: '/100', color: CHART_COLORS.chart2 },
    { label: 'Provider Quality Avg', value: '4.1', prev: '3.9', icon: Trophy, trend: 'up', suffix: '/5', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'Provider Quality Ranking', type: 'bar', data: [{ provider: 'Northside Primary', score: 4.6 }, { provider: 'Lakeshore Medical', score: 4.4 }, { provider: 'Riverbend Family', score: 4.2 }, { provider: 'Summit Internal', score: 4.1 }, { provider: 'Westgate Clinic', score: 3.8 }], bars: [{ key: 'score', color: CHART_COLORS.chart1, name: 'Quality Score' }] },
    { title: 'Referral Leakage by Specialty', type: 'bar', data: [{ specialty: 'Cardiology', leakage: 11.2 }, { specialty: 'Endocrinology', leakage: 15.6 }, { specialty: 'Behavioral', leakage: 18.1 }, { specialty: 'Ortho', leakage: 12.9 }], bars: [{ key: 'leakage', color: CHART_COLORS.chart5, name: 'Leakage %' }] },
  ],
  table: { title: 'Provider Performance Detail', headers: ['Provider', 'Attributed Lives', 'Quality', 'PMPM', 'Leakage', 'Status'], rows: [
    ['Northside Primary', '6,240', '4.6', '$482', '9.2%', 'exceeding'],
    ['Lakeshore Medical', '5,940', '4.4', '$496', '10.8%', 'exceeding'],
    ['Riverbend Family', '5,220', '4.2', '$518', '12.4%', 'on-track'],
    ['Summit Internal', '4,880', '4.1', '$526', '13.9%', 'on-track'],
    ['Westgate Clinic', '4,310', '3.8', '$552', '16.2%', 'at-risk'],
  ] },
};

const attribution: DashboardData = {
  greeting: 'Attribution',
  subtitle: 'Attribution panel stability, alignment quality, and out-of-network drift for ACO lives',
  kpis: [
    { label: 'Attributed Lives', value: '128.4K', prev: '125.1K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Prospective Alignment', value: '91.6', prev: '90.2', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Attribution Churn', value: '4.8', prev: '5.5', icon: TrendingDown, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Out-of-Network Drift', value: '7.2', prev: '8.3', icon: ArrowDownRight, trend: 'down', suffix: '%', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'Attribution Growth Trend', type: 'line', data: M12.map((m, i) => ({ month: m, Attributed: 121200 + i * 620 })), lines: [{ key: 'Attributed', color: CHART_COLORS.chart1 }] },
    { title: 'Attribution by Provider Segment', type: 'bar', data: [{ segment: 'Primary Care', lives: 74200 }, { segment: 'Specialist-Led', lives: 21400 }, { segment: 'Dual Eligible', lives: 13200 }, { segment: 'Post-Acute', lives: 9600 }], bars: [{ key: 'lives', color: CHART_COLORS.chart2, name: 'Lives' }] },
  ],
  table: { title: 'Attribution Integrity Detail', headers: ['Cohort', 'Lives', 'Stability', 'Leakage', 'PCP Match', 'Status'], rows: [
    ['Sandhill ACO - Medicare', '62,400', '94.1%', '6.2%', '92.8%', 'strong'],
    ['Medicaid Shared Savings', '22,800', '88.7%', '9.4%', '89.1%', 'monitoring'],
    ['Sandhill ACO - Commercial', '31,100', '90.4%', '7.5%', '91.3%', 'on-track'],
    ['Dual Eligible', '12,100', '86.9%', '10.8%', '87.6%', 'at-risk'],
  ] },
};

const patientEngagement: DashboardData = {
  greeting: 'Patient Engagement',
  subtitle: 'Outreach execution, response performance, and channel effectiveness for attributed populations',
  kpis: [
    { label: 'Patients Needing Outreach', value: '6,482', prev: '7,204', icon: Phone, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Outreach Success Rate', value: '42.8', prev: '39.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Engaged in 30 Days', value: '74.6', prev: '70.9', icon: Users, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'No-Contact Risk', value: '9.1', prev: '10.6', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'Outreach Attempt Outcomes', type: 'bar', data: [{ outcome: 'Reached', count: 4210 }, { outcome: 'Voicemail', count: 2880 }, { outcome: 'No Answer', count: 1894 }, { outcome: 'Declined', count: 462 }], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Attempts' }] },
    { title: 'Preferred Channel Performance', type: 'line', data: M12.map((m, i) => ({ month: m, Phone: 36 + i * 0.5, SMS: 28 + i * 0.7, Portal: 18 + i * 0.4 })), lines: [{ key: 'Phone', color: CHART_COLORS.chart1 }, { key: 'SMS', color: CHART_COLORS.chart2 }, { key: 'Portal', color: CHART_COLORS.chart4 }] },
  ],
  table: { title: 'Engagement Worklist Segments', headers: ['Segment', 'Members', 'Open Outreach', 'Engagement Rate', 'Preferred Channel', 'Status'], rows: [
    ['High Risk Chronic', '12,420', '2,180', '38.4%', 'Phone', 'at-risk'],
    ['Behavioral Health Follow-up', '4,280', '1,040', '44.1%', 'SMS', 'monitoring'],
    ['Transition of Care', '2,860', '620', '61.5%', 'Phone', 'on-track'],
    ['Preventive Outreach', '18,340', '2,642', '49.6%', 'Portal', 'improving'],
  ] },
};

const acoCommandCenter: DashboardData = {
  greeting: 'ACO Command Center',
  subtitle: 'Real-time value-based care performance across quality, risk, cost, attribution, and care operations',
  kpis: [
    { label: 'Attributed Lives', value: '128,420', prev: '125,100', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Shared Savings Forecast', value: '$12.4M', prev: '$9.8M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Quality Score', value: '4.3', prev: '4.0', icon: Trophy, trend: 'up', suffix: '/5', color: CHART_COLORS.chart3 },
    { label: 'Average RAF Score', value: '1.52', prev: '1.47', icon: Shield, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Total Cost PMPM', value: '$624', prev: '$642', icon: BarChart3, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Gap Closure Rate', value: '36.8', prev: '31.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Quality Performance & Gap Closure Progress', type: 'line', data: M12.map((m, i) => ({ month: m, QualityScore: +(3.9 + i * 0.03).toFixed(2), GapClosure: +(28 + i * 0.8).toFixed(1) })), lines: [{ key: 'QualityScore', color: CHART_COLORS.chart1 }, { key: 'GapClosure', color: CHART_COLORS.chart2 }] },
    { title: 'Risk Adjustment RAF Trend & Suspected Conditions', type: 'bar', data: M12.map((m, i) => ({ month: m, RAF: +(1.42 + i * 0.01).toFixed(2), Suspected: 8420 - i * 180 })), bars: [{ key: 'Suspected', color: CHART_COLORS.chart4, name: 'Suspected Conditions' }] },
    { title: 'Cost & Utilization (ED/Admit/Readmit)', type: 'line', data: M12.map((m, i) => ({ month: m, EDPer1K: 236 - i * 2, AdmitPer1K: 91 - i, ReadmitRate: +(13.8 - i * 0.2).toFixed(1), PMPM: 648 - i * 2 })), lines: [{ key: 'EDPer1K', color: CHART_COLORS.chart5 }, { key: 'AdmitPer1K', color: CHART_COLORS.chart2 }, { key: 'ReadmitRate', color: CHART_COLORS.chart3 }] },
    { title: 'Population Insights (High Risk, Chronic, Preventive, SDOH)', type: 'bar', data: [{ metric: 'High Risk Population', value: 18240 }, { metric: 'Chronic Disease Mix', value: 73410 }, { metric: 'Preventive Compliance', value: 78 }, { metric: 'SDOH Risk Distribution', value: 31 }], bars: [{ key: 'value', color: CHART_COLORS.chart1, name: 'Value' }] },
    { title: 'Provider Performance (Quality, Cost-Quality, Leakage)', type: 'bar', data: [{ provider: 'Northside Primary', quality: 4.6, leakage: 9.2 }, { provider: 'Lakeshore Medical', quality: 4.4, leakage: 10.8 }, { provider: 'Summit Internal', quality: 4.1, leakage: 13.9 }, { provider: 'Westgate Clinic', quality: 3.8, leakage: 16.2 }], bars: [{ key: 'quality', color: CHART_COLORS.chart2, name: 'Quality' }] },
    { title: 'Care Management Ops (Programs, Outreach, TOC, Workload)', type: 'bar', data: [{ op: 'Active Care Programs', value: 148 }, { op: 'Need Outreach', value: 6482 }, { op: 'Transitions of Care', value: 944 }, { op: 'Care Team Workload', value: 82 }], bars: [{ key: 'value', color: CHART_COLORS.chart3, name: 'Volume' }] },
  ],
  table: { title: 'AI Insights Worklist', headers: ['Insight', 'Members', 'Priority', 'Owner', 'Action', 'Status'], rows: [
    ['Predicted high-cost patients', '1,284', 'High', 'Risk Ops', 'Open patient cohort', 'active'],
    ['Quality measures at risk', '2,106', 'High', 'Quality Team', 'Open quality gap list', 'active'],
    ['Coding opportunity alerts', '834', 'Medium', 'Coding Team', 'Open RAF recapture list', 'active'],
    ['Patients needing outreach', '6,482', 'High', 'Care Management', 'Open outreach worklist', 'active'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MASTER EXPORT
   ═══════════════════════════════════════════════════════════════════ */
export const NAV_PAGE_DATA: Record<string, DashboardData> = {
  // Quality Programs — existing (mapped to prefixed IDs for sidebar nav)
  'all-programs': allPrograms,
  'ma-overall-star': overallStar,
  'ma-part-c-star': partCStar,
  'ma-part-d-star': partDStar,
  'ma-hedis-current': hedisMy2025,
  'ma-hedis-trending': hedisTrending,
  'ma-cahps-survey': cahpsSurvey,
  'ma-member-complaints': memberComplaints,
  // Quality Programs — ACO Quality Measures
  'app_plus': appPlusDashboard,
  'ecqm': ecqmDashboard,
  'mips': mipsDashboard,
  'mssp': msspDashboard,
  // Quality Programs — Medicare (generated)
  ...MEDICARE_PROGRAM_DATA,
  // Quality Programs — Medicaid (generated)
  ...MEDICAID_PAGE_DATA,
  // Quality Programs — CA Medi-Cal (generated)
  ...CALIFORNIA_PAGE_DATA,
  // Quality Programs — Commercial (generated)
  ...COMMERCIAL_DASHBOARDS,
  // Quality Programs — Health System (generated)
  ...HEALTH_SYSTEM_PAGE_DATA,
  // Population Health
  'chronic-disease': chronicDisease,
  'cohorts': cohorts,
  'stratification': stratification,
  // Risk
  'adjustment': adjustment,
  'care-gaps': careGaps,
  'care-gaps-measures': careGapsMeasures,
  'care-gaps-outreach': careGapsOutreach,
  // ACO modules
  'cost-utilization': costUtilization,
  'provider-performance': providerPerformanceAco,
  'attribution': attribution,
  'patient-engagement': patientEngagement,
  'aco-command-center': acoCommandCenter,
  // Care Management
  'cm-timeline': cmTimeline,
  'cm-care-plans': cmCarePlans,
  'cm-assessments': cmAssessments,
  'cm-tasks': cmTasks,
  'cm-outreaches': cmOutreaches,
  'cm-goals': cmGoals,
  // Contract Management
  'contract-management': contractManagement,
  'physician-performance': physicianPerformance,
  'practice-scorecard': practiceScorecard,
  'network-leakage': networkLeakage,
  'referral-analysis': referralAnalysis,
  // Data Quality
  'data-quality': dataQualityOverview,
  'completeness': completeness,
  'conformance': conformance,
  'validity': validity,
  'timeliness': timeliness,
  'feed-scores': feedScores,
  // SDOH
  'coverage': sdohCoverage,
  'hotspots': hotspots,
  'risk-concentration': riskConcentration,
  'disparity': disparity,
  // Operations
  'data-feeds': dataFeeds,
  'audit': audit,
  // CareInMotion AI Foundry
  'ai-insights': aiInsights,
  'ai-core': aiCore,
  'ai-ingestion': aiIngestion,
  'ai-quality': aiQuality,
  'ai-activation': aiActivation,
  'ai-endpoints': aiEndpoints,
  // Vancouver Health Authority
  ...VANCOUVER_PAGE_DATA,
};
