import {
  Star, Gauge, MessageCircle, AlertTriangle, Target, CheckCircle2,
  DollarSign, Users, TrendingDown, Heart, Database, Signal, Brain,
  Clock, Activity, ShieldAlert, Stethoscope, FileText, BarChart3,
  Megaphone, MapPin, Eye, Flame, Focus, Scale, Cable,
  FileSearch, Sparkles, Layers, CircleDot, PieChart, Ruler,
  ShieldCheck, Timer, Percent, ArrowDownRight, ArrowUpRight,
  Zap, Settings, Clipboard, TrendingUp, UserCheck, Phone,
  HeartPulse, Building2, ScanLine, Wrench, Trophy,
  Network, Shield, Bot, Cpu, Calendar, ClipboardList, Pill,
} from 'lucide-react';
import { COLORS, CHART_COLORS } from './tokens';
import type { DashboardData } from '@/types';

const M12 = ['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];

/* ═══════════════════════════════════════════════════════════════════
   MEDICAID QUALITY MEASURES
   ═══════════════════════════════════════════════════════════════════ */

const mcaidHedisCurrent: DashboardData = {
  greeting: 'HEDIS MY2025',
  subtitle: 'Medicaid HEDIS current measurement year rates — 187K members',
  kpis: [
    { label: 'Composite Rate', value: '64.8', prev: '60.2', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Measures at Goal', value: '14', prev: '11', icon: CheckCircle2, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Open Care Gaps', value: '68.4K', prev: '81.2K', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Gap Closure Rate', value: '28.6', prev: '22.4', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'HEDIS Rate by Domain — Medicaid', type: 'bar', data: [
      { domain: 'Prevention', rate: 62, target: 68 },
      { domain: 'Maternal/Child', rate: 71, target: 75 },
      { domain: 'Behavioral Health', rate: 48, target: 55 },
      { domain: 'Chronic', rate: 58, target: 65 },
      { domain: 'Access', rate: 78, target: 80 },
      { domain: 'Utilization', rate: 72, target: 70 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Current Rate' }] },
    { title: 'Monthly Gap Closure — Rolling 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Closed: 1800 + i * 240, Opened: 1400 - i * 30,
    })), areas: [
      { key: 'Closed', color: CHART_COLORS.chart1, name: 'Gaps Closed' },
      { key: 'Opened', color: CHART_COLORS.chart5, name: 'Gaps Opened' },
    ] },
  ],
  table: { title: 'Measures Requiring Attention', headers: ['Measure', 'Current Rate', 'NCQA 50th', 'Gap', 'Trend', 'Status'], rows: [
    ['Well-Child Visits (W30)', '58.4%', '65.0%', '-6.6%', 'Improving', 'at-risk'],
    ['FUH — 30 Day', '42.1%', '50.0%', '-7.9%', 'Flat', 'at-risk'],
    ['Prenatal Care (PPC-Pre)', '74.2%', '80.0%', '-5.8%', 'Improving', 'at-risk'],
    ['Childhood Immunizations (CIS)', '61.8%', '68.0%', '-6.2%', 'Improving', 'at-risk'],
    ['Depression Screening (DSF)', '48.2%', '55.0%', '-6.8%', 'Improving', 'at-risk'],
    ['ADHD Med Management (ADD)', '44.6%', '52.0%', '-7.4%', 'Declining', 'below'],
  ] },
};

const mcaidHedisTrending: DashboardData = {
  greeting: 'HEDIS Trending',
  subtitle: 'Medicaid HEDIS multi-year performance trends across measurement years',
  kpis: [
    { label: '3-Year Improvement', value: '+8.4', prev: '+5.2', icon: TrendingUp, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'Measures Improving', value: '18', prev: '14', icon: ArrowUpRight, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Measures Declining', value: '3', prev: '5', icon: ArrowDownRight, trend: 'down', suffix: '/24', color: CHART_COLORS.chart4 },
    { label: 'MY2025 Composite', value: '64.8', prev: '60.2', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Composite Rate — 5 Year Trend', type: 'line', data: [
      { year: 'MY2021', Composite: 52.4, 'State Avg': 58.1 },
      { year: 'MY2022', Composite: 55.8, 'State Avg': 59.2 },
      { year: 'MY2023', Composite: 58.6, 'State Avg': 60.4 },
      { year: 'MY2024', Composite: 60.2, 'State Avg': 61.8 },
      { year: 'MY2025', Composite: 64.8, 'State Avg': 63.1 },
    ], lines: [
      { key: 'Composite', color: CHART_COLORS.chart2, name: 'Plan Rate' },
      { key: 'State Avg', color: CHART_COLORS.chart4, name: 'State Average' },
    ] },
    { title: 'Domain Trends — MY2023 vs MY2025', type: 'bar', data: [
      { domain: 'Prevention', MY2023: 54, MY2025: 62 },
      { domain: 'Maternal', MY2023: 64, MY2025: 71 },
      { domain: 'BH', MY2023: 38, MY2025: 48 },
      { domain: 'Chronic', MY2023: 50, MY2025: 58 },
      { domain: 'Access', MY2023: 72, MY2025: 78 },
    ], bars: [
      { key: 'MY2023', color: CHART_COLORS.chart3, name: 'MY2023' },
      { key: 'MY2025', color: CHART_COLORS.chart2, name: 'MY2025' },
    ] },
  ],
  table: { title: 'Measure-Level Trends', headers: ['Measure', 'MY2023', 'MY2024', 'MY2025', '3yr Change', 'Status'], rows: [
    ['Well-Child (W30)', '50.1%', '54.8%', '58.4%', '+8.3pp', 'improving'],
    ['Prenatal Care (PPC-Pre)', '68.4%', '71.2%', '74.2%', '+5.8pp', 'improving'],
    ['Childhood Immunizations (CIS)', '54.2%', '58.1%', '61.8%', '+7.6pp', 'improving'],
    ['FUH 30-Day', '38.2%', '40.4%', '42.1%', '+3.9pp', 'slow'],
    ['Depression Screening (DSF)', '38.4%', '44.2%', '48.2%', '+9.8pp', 'improving'],
    ['ADHD Med Mgmt (ADD)', '48.2%', '46.8%', '44.6%', '-3.6pp', 'declining'],
    ['Lead Screening (LSC)', '62.4%', '66.8%', '70.1%', '+7.7pp', 'improving'],
  ] },
};

const mcaidCoreSetChild: DashboardData = {
  greeting: 'Child Core Set',
  subtitle: 'CMS Child Core Set measures — performance and reporting for members under 21',
  kpis: [
    { label: 'Core Set Composite', value: '62.4', prev: '58.1', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Measures Reported', value: '22', prev: '20', icon: FileText, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Above State Median', value: '14', prev: '11', icon: CheckCircle2, trend: 'up', suffix: '/22', color: CHART_COLORS.chart1 },
    { label: 'Children Enrolled', value: '98.4K', prev: '94.2K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Child Core Set Performance vs State Median', type: 'bar', data: [
      { measure: 'W30', plan: 58, state: 62 },
      { measure: 'CIS-10', plan: 62, state: 58 },
      { measure: 'IMA', plan: 48, state: 52 },
      { measure: 'ADD', plan: 45, state: 50 },
      { measure: 'FUH', plan: 42, state: 46 },
      { measure: 'WCV', plan: 52, state: 55 },
    ], bars: [
      { key: 'plan', color: CHART_COLORS.chart2, name: 'Plan Rate' },
      { key: 'state', color: CHART_COLORS.chart3, name: 'State Median' },
    ] },
    { title: 'Reporting Progress — 12mo', type: 'line', data: M12.map((m, i) => ({
      month: m, Reported: Math.min(22, 16 + Math.floor(i * 0.6)), Total: 24,
    })), lines: [
      { key: 'Reported', color: CHART_COLORS.chart2, name: 'Reported' },
      { key: 'Total', color: CHART_COLORS.chart4, name: 'Required' },
    ] },
  ],
  table: { title: 'Child Core Set Measure Detail', headers: ['Measure', 'Plan Rate', 'State Median', 'Rank', 'Change YoY', 'Status'], rows: [
    ['Well-Child First 30 Mo (W30)', '58.4%', '62.1%', '28th', '+4.2pp', 'improving'],
    ['Childhood Immunizations (CIS-10)', '61.8%', '58.4%', '62nd', '+3.6pp', 'above'],
    ['Immunizations — Adolescent (IMA)', '47.6%', '52.1%', '24th', '+2.8pp', 'below'],
    ['ADHD Med Follow-Up (ADD)', '44.6%', '49.8%', '22nd', '-2.2pp', 'declining'],
    ['Follow-Up After Hospitalization (FUH)', '42.1%', '46.4%', '28th', '+1.8pp', 'below'],
    ['Well-Child 3-21 (WCV)', '52.4%', '55.2%', '34th', '+3.1pp', 'improving'],
    ['Lead Screening (LSC)', '70.1%', '68.4%', '58th', '+3.4pp', 'above'],
  ] },
};

const mcaidCoreSetAdult: DashboardData = {
  greeting: 'Adult Core Set',
  subtitle: 'CMS Adult Core Set measures — performance and reporting for members 21+',
  kpis: [
    { label: 'Core Set Composite', value: '58.2', prev: '54.6', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Measures Reported', value: '26', prev: '24', icon: FileText, trend: 'up', suffix: '/28', color: CHART_COLORS.chart1 },
    { label: 'Above State Median', value: '15', prev: '12', icon: CheckCircle2, trend: 'up', suffix: '/26', color: CHART_COLORS.chart1 },
    { label: 'Adults Enrolled', value: '88.6K', prev: '84.1K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Adult Core Set — Key Measure Rates', type: 'bar', data: [
      { measure: 'PPC-Pre', plan: 74, state: 78 },
      { measure: 'PPC-Post', plan: 68, state: 72 },
      { measure: 'FUH-30', plan: 42, state: 48 },
      { measure: 'FUM-30', plan: 52, state: 56 },
      { measure: 'CDF', plan: 48, state: 54 },
      { measure: 'PQI', plan: 38, state: 42 },
    ], bars: [
      { key: 'plan', color: CHART_COLORS.chart2, name: 'Plan Rate' },
      { key: 'state', color: CHART_COLORS.chart3, name: 'State Median' },
    ] },
    { title: 'Adult Composite — 4 Year Trend', type: 'line', data: [
      { year: 'MY2022', Plan: 50.1, State: 54.2 },
      { year: 'MY2023', Plan: 52.4, State: 55.8 },
      { year: 'MY2024', Plan: 54.6, State: 57.1 },
      { year: 'MY2025', Plan: 58.2, State: 58.4 },
    ], lines: [
      { key: 'Plan', color: CHART_COLORS.chart2, name: 'Plan' },
      { key: 'State', color: CHART_COLORS.chart4, name: 'State Median' },
    ] },
  ],
  table: { title: 'Adult Core Set Measure Detail', headers: ['Measure', 'Plan Rate', 'State Median', 'Rank', 'Change YoY', 'Status'], rows: [
    ['Prenatal Care (PPC-Pre)', '74.2%', '78.1%', '32nd', '+3.0pp', 'improving'],
    ['Postpartum Care (PPC-Post)', '68.4%', '72.4%', '28th', '+4.2pp', 'improving'],
    ['FUH — 30 Day', '42.1%', '48.2%', '24th', '+1.8pp', 'below'],
    ['FUM — 30 Day', '52.4%', '56.1%', '34th', '+2.4pp', 'improving'],
    ['Screening for Depression (CDF)', '48.2%', '54.2%', '26th', '+4.6pp', 'improving'],
    ['PQI Admissions', '38.4/1K', '42.1/1K', '62nd', '-2.1', 'above'],
    ['Initiation of SUD Treatment (IET)', '44.8%', '48.2%', '32nd', '+3.2pp', 'improving'],
  ] },
};

const mcaidEpsdt: DashboardData = {
  greeting: 'EPSDT Screening',
  subtitle: 'Early & Periodic Screening, Diagnostic, and Treatment rates — children under 21',
  kpis: [
    { label: 'EPSDT Screening Rate', value: '72.4', prev: '68.1', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Total Eligible', value: '98.4K', prev: '94.2K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Screens Completed', value: '71.2K', prev: '64.1K', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Referral Follow-Up', value: '64.8', prev: '58.2', icon: Activity, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Screening Rate by Age Group', type: 'bar', data: [
      { age: '<1 yr', rate: 88 },
      { age: '1-2 yr', rate: 82 },
      { age: '3-5 yr', rate: 74 },
      { age: '6-11 yr', rate: 68 },
      { age: '12-17 yr', rate: 58 },
      { age: '18-20 yr', rate: 42 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Screening Rate %' }] },
    { title: 'Monthly Screening Volume', type: 'area', data: M12.map((m, i) => ({
      month: m, Screened: 5200 + i * 180, Eligible: 7800 + i * 120,
    })), areas: [
      { key: 'Eligible', color: CHART_COLORS.target, name: 'Eligible' },
      { key: 'Screened', color: CHART_COLORS.chart1, name: 'Screened' },
    ] },
  ],
  table: { title: 'EPSDT Component Detail', headers: ['Component', 'Rate', 'Prior Year', 'Change', 'Target', 'Status'], rows: [
    ['Well-Child Visits', '72.4%', '68.1%', '+4.3pp', '80.0%', 'improving'],
    ['Vision Screening', '48.2%', '44.8%', '+3.4pp', '60.0%', 'below'],
    ['Hearing Screening', '52.4%', '48.1%', '+4.3pp', '60.0%', 'improving'],
    ['Dental Screening', '54.8%', '50.2%', '+4.6pp', '65.0%', 'improving'],
    ['Developmental Screening', '42.1%', '36.4%', '+5.7pp', '55.0%', 'improving'],
    ['Blood Lead Testing', '70.1%', '66.8%', '+3.3pp', '75.0%', 'on-track'],
    ['Immunizations', '61.8%', '58.1%', '+3.7pp', '68.0%', 'improving'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICAID CAHPS
   ═══════════════════════════════════════════════════════════════════ */

const mcaidCahpsSurvey: DashboardData = {
  greeting: 'CAHPS Survey Results',
  subtitle: 'Medicaid member satisfaction — CAHPS 5.1H survey composites and ratings',
  kpis: [
    { label: 'Overall Satisfaction', value: '72.4', prev: '69.8', icon: MessageCircle, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Rating of Health Plan', value: '68.2', prev: '65.1', icon: Star, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Response Rate', value: '24.8', prev: '22.1', icon: Users, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Composites Above Avg', value: '4', prev: '3', icon: CheckCircle2, trend: 'up', suffix: '/6', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'CAHPS Composites — Plan vs State Avg', type: 'bar', data: [
      { composite: 'Getting Needed Care', plan: 74, state: 72 },
      { composite: 'Getting Care Quickly', plan: 70, state: 74 },
      { composite: 'How Well Drs Communicate', plan: 82, state: 80 },
      { composite: 'Customer Service', plan: 78, state: 76 },
      { composite: 'Shared Decision Making', plan: 68, state: 70 },
      { composite: 'Health Promotion', plan: 62, state: 64 },
    ], bars: [
      { key: 'plan', color: CHART_COLORS.chart2, name: 'Plan' },
      { key: 'state', color: CHART_COLORS.chart3, name: 'State Avg' },
    ] },
    { title: 'Member Rating Distribution', type: 'bar', data: [
      { rating: '9-10', pct: 42 },
      { rating: '7-8', pct: 28 },
      { rating: '5-6', pct: 18 },
      { rating: '3-4', pct: 8 },
      { rating: '0-2', pct: 4 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart1, name: '% Members' }] },
  ],
  table: { title: 'CAHPS Composite Detail', headers: ['Composite', 'Rate', 'State Avg', 'Diff', 'Prior Year', 'Status'], rows: [
    ['Getting Needed Care', '74.2%', '72.1%', '+2.1pp', '71.4%', 'above'],
    ['Getting Care Quickly', '70.4%', '74.2%', '-3.8pp', '68.2%', 'below'],
    ['How Well Drs Communicate', '82.1%', '80.4%', '+1.7pp', '80.6%', 'above'],
    ['Customer Service', '78.4%', '76.2%', '+2.2pp', '74.8%', 'above'],
    ['Shared Decision Making', '68.2%', '70.1%', '-1.9pp', '66.4%', 'below'],
    ['Health Promotion & Education', '62.4%', '64.2%', '-1.8pp', '60.1%', 'below'],
  ] },
};

const mcaidCahpsTrending: DashboardData = {
  greeting: 'CAHPS Trending',
  subtitle: 'Medicaid CAHPS multi-year performance trends and improvement tracking',
  kpis: [
    { label: '3-Year Improvement', value: '+4.8', prev: '+2.2', icon: TrendingUp, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'Composites Improving', value: '5', prev: '3', icon: ArrowUpRight, trend: 'up', suffix: '/6', color: CHART_COLORS.chart1 },
    { label: 'Rating 9-10 Trend', value: '+6.2', prev: '+3.1', icon: Star, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'Response Rate Trend', value: '+4.8', prev: '+1.8', icon: Users, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Overall Satisfaction — 5yr Trend', type: 'line', data: [
      { year: '2021', Plan: 62.4, State: 68.2 },
      { year: '2022', Plan: 65.8, State: 69.1 },
      { year: '2023', Plan: 67.6, State: 70.2 },
      { year: '2024', Plan: 69.8, State: 71.4 },
      { year: '2025', Plan: 72.4, State: 72.8 },
    ], lines: [
      { key: 'Plan', color: CHART_COLORS.chart2, name: 'Plan' },
      { key: 'State', color: CHART_COLORS.chart4, name: 'State Avg' },
    ] },
    { title: 'Composite Trends — 3yr Change (pp)', type: 'bar', data: [
      { composite: 'Needed Care', change: 5.2 },
      { composite: 'Care Quickly', change: 3.8 },
      { composite: 'Dr Communication', change: 4.1 },
      { composite: 'Customer Svc', change: 6.4 },
      { composite: 'Shared Decision', change: 3.2 },
      { composite: 'Health Promo', change: 2.8 },
    ], bars: [{ key: 'change', color: CHART_COLORS.chart1, name: '3yr Change (pp)' }] },
  ],
  table: { title: 'Year-over-Year Composite Trends', headers: ['Composite', '2023', '2024', '2025', '2yr Change', 'Direction'], rows: [
    ['Getting Needed Care', '69.0%', '71.4%', '74.2%', '+5.2pp', 'Improving'],
    ['Getting Care Quickly', '66.6%', '68.2%', '70.4%', '+3.8pp', 'Improving'],
    ['Dr Communication', '78.0%', '80.6%', '82.1%', '+4.1pp', 'Improving'],
    ['Customer Service', '72.0%', '74.8%', '78.4%', '+6.4pp', 'Improving'],
    ['Shared Decision Making', '65.0%', '66.4%', '68.2%', '+3.2pp', 'Improving'],
    ['Health Promotion', '59.6%', '60.1%', '62.4%', '+2.8pp', 'Slow'],
  ] },
};

const mcaidMemberComplaints: DashboardData = {
  greeting: 'Complaints & Grievances',
  subtitle: 'Medicaid member complaints, grievances, and appeals tracking',
  kpis: [
    { label: 'Complaint Rate', value: '2.8', prev: '3.4', icon: AlertTriangle, trend: 'down', suffix: '/1K', color: CHART_COLORS.chart4 },
    { label: 'Total Complaints (YTD)', value: '524', prev: '638', icon: MessageCircle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Avg Resolution Days', value: '12.4', prev: '18.2', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart1 },
    { label: 'Resolved in SLA', value: '88.4', prev: '82.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Complaints by Category', type: 'bar', data: [
      { category: 'Access to Care', count: 142 },
      { category: 'Billing/Claims', count: 118 },
      { category: 'Provider Issues', count: 96 },
      { category: 'Pharmacy', count: 78 },
      { category: 'Customer Service', count: 52 },
      { category: 'Other', count: 38 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Complaints' }] },
    { title: 'Complaint Rate — Monthly Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Rate: +(3.6 - i * 0.07).toFixed(1), Target: 2.5,
    })), lines: [
      { key: 'Rate', color: CHART_COLORS.chart4, name: 'Rate/1K' },
      { key: 'Target', color: CHART_COLORS.chart1, name: 'Target' },
    ] },
  ],
  table: { title: 'Recent Complaint Categories', headers: ['Category', 'Count', 'Rate/1K', 'Avg Days', 'In SLA', 'Trend'], rows: [
    ['Access to Care', '142', '0.76', '14.2', '84%', 'improving'],
    ['Billing/Claims', '118', '0.63', '11.8', '90%', 'improving'],
    ['Provider Network', '96', '0.51', '16.4', '78%', 'flat'],
    ['Pharmacy/Rx', '78', '0.42', '8.4', '94%', 'improving'],
    ['Customer Service', '52', '0.28', '6.2', '96%', 'improving'],
    ['Quality of Care', '38', '0.20', '18.6', '72%', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICAID ACCREDITATION
   ═══════════════════════════════════════════════════════════════════ */

const mcaidNcqaAccreditation: DashboardData = {
  greeting: 'NCQA Accreditation',
  subtitle: 'Medicaid Managed Care NCQA accreditation status, scores, and renewal tracking',
  kpis: [
    { label: 'Accreditation Status', value: 'Accredited', prev: 'Accredited', icon: ShieldCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Overall Score', value: '82.4', prev: '78.1', icon: Star, trend: 'up', suffix: '/100', color: CHART_COLORS.chart2 },
    { label: 'Standards Met', value: '54', prev: '50', icon: CheckCircle2, trend: 'up', suffix: '/60', color: CHART_COLORS.chart1 },
    { label: 'Next Review', value: 'Mar 2027', prev: 'Mar 2024', icon: Calendar, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'NCQA Domain Scores', type: 'bar', data: [
      { domain: 'QI Program', score: 88 },
      { domain: 'Network Adequacy', score: 76 },
      { domain: 'UM Program', score: 84 },
      { domain: 'Credentialing', score: 92 },
      { domain: 'Member Rights', score: 86 },
      { domain: 'HEDIS/CAHPS', score: 72 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Score' }] },
    { title: 'Accreditation Score — Trend', type: 'line', data: [
      { year: '2018', Score: 72.4 }, { year: '2021', Score: 76.8 },
      { year: '2024', Score: 82.4 },
    ], lines: [{ key: 'Score', color: CHART_COLORS.chart2, name: 'Score' }] },
  ],
  table: { title: 'NCQA Standard Compliance', headers: ['Standard', 'Score', 'Max', 'Findings', 'CAP Required', 'Status'], rows: [
    ['Quality Improvement', '88/100', '100', '2 Minor', 'No', 'met'],
    ['Network Adequacy', '76/100', '100', '4 Minor, 1 Major', 'Yes', 'partial'],
    ['Utilization Management', '84/100', '100', '1 Minor', 'No', 'met'],
    ['Credentialing', '92/100', '100', '1 Minor', 'No', 'met'],
    ['Member Rights & Responsibilities', '86/100', '100', '2 Minor', 'No', 'met'],
    ['HEDIS/CAHPS Performance', '72/100', '100', '3 Minor, 1 Major', 'Yes', 'partial'],
  ] },
};

const mcaidEqro: DashboardData = {
  greeting: 'EQRO Reviews',
  subtitle: 'External Quality Review Organization findings, recommendations, and follow-up',
  kpis: [
    { label: 'Overall Compliance', value: '86.2', prev: '82.4', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Open Findings', value: '8', prev: '14', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Recommendations', value: '12', prev: '18', icon: ClipboardList, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'PIPs Active', value: '3', prev: '2', icon: Activity, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'EQRO Compliance by Protocol', type: 'bar', data: [
      { protocol: 'Quality Strategy', score: 92 },
      { protocol: 'HEDIS Validation', score: 88 },
      { protocol: 'PIP Validation', score: 84 },
      { protocol: 'Network Adequacy', score: 78 },
      { protocol: 'Encounter Data', score: 86 },
      { protocol: 'Member Services', score: 82 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Compliance %' }] },
    { title: 'Open Findings — Monthly Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Open: Math.max(8, 16 - i), Closed: i * 1.2,
    })), lines: [
      { key: 'Open', color: CHART_COLORS.chart4, name: 'Open' },
      { key: 'Closed', color: CHART_COLORS.chart1, name: 'Closed' },
    ] },
  ],
  table: { title: 'EQRO Findings & Recommendations', headers: ['Finding', 'Protocol', 'Severity', 'Due Date', 'Owner', 'Status'], rows: [
    ['Incomplete encounter data submission', 'Encounter Data', 'Major', 'Jun 2026', 'Data Ops', 'in-progress'],
    ['Network adequacy gaps — BH specialty', 'Network Adequacy', 'Major', 'Sep 2026', 'Network Mgmt', 'in-progress'],
    ['PIP methodology documentation', 'PIP Validation', 'Minor', 'Mar 2026', 'Quality', 'in-progress'],
    ['HEDIS measure specification alignment', 'HEDIS Validation', 'Minor', 'Apr 2026', 'Quality', 'in-progress'],
    ['Member grievance timeliness', 'Member Services', 'Minor', 'May 2026', 'Member Svcs', 'in-progress'],
    ['Quality strategy evaluation plan', 'Quality Strategy', 'Minor', 'Jul 2026', 'Quality', 'open'],
  ] },
};

const mcaidStateScorecard: DashboardData = {
  greeting: 'State Scorecard',
  subtitle: 'State-level Medicaid managed care performance ranking and incentive tracking',
  kpis: [
    { label: 'State Ranking', value: '3rd', prev: '5th', icon: Trophy, trend: 'up', suffix: '/8 MCOs', color: CHART_COLORS.chart1 },
    { label: 'Scorecard Score', value: '78.4', prev: '72.1', icon: Star, trend: 'up', suffix: '/100', color: CHART_COLORS.chart2 },
    { label: 'Incentive Earned', value: '$4.2M', prev: '$2.8M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Penalty Risk', value: '$0.8M', prev: '$1.4M', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Scorecard Domain Scores', type: 'bar', data: [
      { domain: 'Quality Measures', score: 82 },
      { domain: 'Access', score: 76 },
      { domain: 'Member Experience', score: 74 },
      { domain: 'Financial Perf', score: 80 },
      { domain: 'Compliance', score: 84 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Score' }] },
    { title: 'State Ranking — 4yr Trend', type: 'line', data: [
      { year: '2022', Rank: 6 }, { year: '2023', Rank: 5 },
      { year: '2024', Rank: 5 }, { year: '2025', Rank: 3 },
    ], lines: [{ key: 'Rank', color: CHART_COLORS.chart1, name: 'Rank (lower is better)' }] },
  ],
  table: { title: 'Scorecard Measures vs Peer MCOs', headers: ['Domain', 'Plan Score', 'MCO Avg', 'Best MCO', 'Rank', 'Status'], rows: [
    ['Quality Measures', '82/100', '76', '88', '3rd', 'above-avg'],
    ['Access & Availability', '76/100', '74', '84', '4th', 'above-avg'],
    ['Member Experience', '74/100', '72', '82', '4th', 'above-avg'],
    ['Financial Performance', '80/100', '78', '86', '3rd', 'above-avg'],
    ['Compliance & Reporting', '84/100', '80', '90', '2nd', 'above-avg'],
    ['Innovation & SDOH', '72/100', '68', '78', '3rd', 'above-avg'],
  ] },
};

const mcaidCorrectiveAction: DashboardData = {
  greeting: 'Corrective Action Plans',
  subtitle: 'CAP tracking — state and NCQA corrective action plan progress and milestones',
  kpis: [
    { label: 'Active CAPs', value: '4', prev: '6', icon: ClipboardList, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Milestones On-Track', value: '12', prev: '8', icon: CheckCircle2, trend: 'up', suffix: '/16', color: CHART_COLORS.chart1 },
    { label: 'Overdue Items', value: '2', prev: '5', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Avg Days to Close', value: '84', prev: '112', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'CAP Status Distribution', type: 'bar', data: [
      { status: 'On-Track', count: 12 },
      { status: 'At-Risk', count: 2 },
      { status: 'Overdue', count: 2 },
      { status: 'Completed', count: 8 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Milestones' }] },
    { title: 'Active CAPs — Monthly Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Active: Math.max(4, 8 - Math.floor(i * 0.4)), Closed: Math.floor(i * 0.4),
    })), lines: [
      { key: 'Active', color: CHART_COLORS.chart4, name: 'Active' },
      { key: 'Closed', color: CHART_COLORS.chart1, name: 'Closed' },
    ] },
  ],
  table: { title: 'Active Corrective Action Plans', headers: ['CAP', 'Source', 'Issue', 'Due Date', 'Progress', 'Status'], rows: [
    ['CAP-2025-01', 'State', 'Network adequacy — BH providers', 'Sep 2026', '60%', 'on-track'],
    ['CAP-2025-02', 'NCQA', 'HEDIS rate improvement plan', 'Jun 2026', '75%', 'on-track'],
    ['CAP-2025-03', 'State', 'Encounter data completeness', 'Aug 2026', '40%', 'at-risk'],
    ['CAP-2025-04', 'EQRO', 'Grievance resolution timeliness', 'Apr 2026', '85%', 'on-track'],
    ['CAP-2024-08', 'State', 'Provider credentialing backlog', 'Mar 2026', '92%', 'near-close'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MATERNAL & CHILD HEALTH
   ═══════════════════════════════════════════════════════════════════ */

const mcaidPrenatal: DashboardData = {
  greeting: 'Prenatal Care',
  subtitle: 'Prenatal visit rates, trimester of entry, and pregnancy outcomes — Medicaid maternity',
  kpis: [
    { label: 'Prenatal Rate (PPC-Pre)', value: '74.2', prev: '71.2', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: '1st Trimester Entry', value: '68.4', prev: '64.1', icon: Calendar, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Active Pregnancies', value: '4,820', prev: '4,540', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Prenatal Visits Avg', value: '9.2', prev: '8.4', icon: Stethoscope, trend: 'up', suffix: ' visits', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Trimester of Entry Distribution', type: 'bar', data: [
      { trimester: '1st Trimester', pct: 68 },
      { trimester: '2nd Trimester', pct: 22 },
      { trimester: '3rd Trimester', pct: 8 },
      { trimester: 'No Prenatal', pct: 2 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart2, name: '% of Pregnancies' }] },
    { title: 'Prenatal Rate — Monthly Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Rate: +(70.2 + i * 0.36).toFixed(1), Target: 80,
    })), lines: [
      { key: 'Rate', color: CHART_COLORS.chart2, name: 'PPC-Pre Rate' },
      { key: 'Target', color: CHART_COLORS.chart4, name: 'Target' },
    ] },
  ],
  table: { title: 'Prenatal Care Detail', headers: ['Metric', 'Rate', 'Prior Year', 'Change', 'Target', 'Status'], rows: [
    ['PPC — Timeliness of Prenatal', '74.2%', '71.2%', '+3.0pp', '80.0%', 'improving'],
    ['1st Trimester Entry', '68.4%', '64.1%', '+4.3pp', '75.0%', 'improving'],
    ['High-Risk Identified', '28.4%', '24.2%', '+4.2pp', '30.0%', 'on-track'],
    ['Care Coordination Enrolled', '82.1%', '76.4%', '+5.7pp', '90.0%', 'improving'],
    ['Substance Use Screening', '64.8%', '58.2%', '+6.6pp', '75.0%', 'improving'],
    ['Depression Screening — Prenatal', '58.4%', '52.1%', '+6.3pp', '70.0%', 'improving'],
  ] },
};

const mcaidPostpartum: DashboardData = {
  greeting: 'Postpartum Care',
  subtitle: 'Postpartum visit completion rates and follow-up tracking — Medicaid maternity',
  kpis: [
    { label: 'Postpartum Rate (PPC-Post)', value: '68.4', prev: '64.2', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Visit Within 7 Days', value: '42.1', prev: '38.4', icon: Clock, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Depression Screen — PP', value: '58.2', prev: '52.4', icon: Brain, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Contraception Provided', value: '54.8', prev: '48.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Postpartum Visit Timing', type: 'bar', data: [
      { timing: '0-7 days', pct: 42 },
      { timing: '8-21 days', pct: 14 },
      { timing: '22-56 days', pct: 12 },
      { timing: 'No Visit', pct: 32 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart2, name: '% of Deliveries' }] },
    { title: 'Postpartum Rate — Monthly Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Rate: +(63.2 + i * 0.47).toFixed(1), Target: 75,
    })), lines: [
      { key: 'Rate', color: CHART_COLORS.chart2, name: 'PPC-Post Rate' },
      { key: 'Target', color: CHART_COLORS.chart4, name: 'Target' },
    ] },
  ],
  table: { title: 'Postpartum Care Detail', headers: ['Metric', 'Rate', 'Prior Year', 'Change', 'Target', 'Status'], rows: [
    ['PPC — Postpartum Visit', '68.4%', '64.2%', '+4.2pp', '75.0%', 'improving'],
    ['Visit Within 7 Days', '42.1%', '38.4%', '+3.7pp', '50.0%', 'improving'],
    ['Depression Screening (PP)', '58.2%', '52.4%', '+5.8pp', '70.0%', 'improving'],
    ['Contraceptive Provision', '54.8%', '48.2%', '+6.6pp', '65.0%', 'improving'],
    ['Breastfeeding Support', '48.4%', '42.1%', '+6.3pp', '60.0%', 'improving'],
    ['Substance Use Follow-Up', '34.2%', '28.4%', '+5.8pp', '50.0%', 'at-risk'],
  ] },
};

const mcaidWellChild: DashboardData = {
  greeting: 'Well-Child Visits',
  subtitle: 'Well-child visit rates — W30, W15, AWC measures for Medicaid children',
  kpis: [
    { label: 'W30 Rate', value: '58.4', prev: '54.8', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'W15 Rate', value: '62.1', prev: '58.4', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'AWC Rate', value: '52.4', prev: '48.8', icon: Activity, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Children Eligible', value: '98.4K', prev: '94.2K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Well-Child Rates by Age Group', type: 'bar', data: [
      { age: 'W30 (0-30mo)', rate: 58 },
      { age: 'W15 (0-15mo)', rate: 62 },
      { age: 'AWC (3-21yr)', rate: 52 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Rate %' }] },
    { title: 'W30 Rate — Monthly Trend', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(53.4 + i * 0.45).toFixed(1), Target: 65,
    })), areas: [
      { key: 'Rate', color: CHART_COLORS.chart2, name: 'W30 Rate' },
    ] },
  ],
  table: { title: 'Well-Child Measure Detail', headers: ['Measure', 'Rate', 'NCQA 50th', 'Gap', 'Prior Year', 'Status'], rows: [
    ['W30 — 6+ Visits (0-30mo)', '58.4%', '65.0%', '-6.6pp', '54.8%', 'improving'],
    ['W15 — 6+ Visits (0-15mo)', '62.1%', '68.0%', '-5.9pp', '58.4%', 'improving'],
    ['AWC — Well Visit (3-21yr)', '52.4%', '56.0%', '-3.6pp', '48.8%', 'improving'],
    ['WCV — Adolescent (12-21yr)', '48.2%', '52.0%', '-3.8pp', '44.6%', 'improving'],
    ['W30 — Low Income Subset', '54.2%', '60.0%', '-5.8pp', '50.1%', 'improving'],
    ['AWC — Rural Counties', '44.8%', '52.0%', '-7.2pp', '42.1%', 'at-risk'],
  ] },
};

const mcaidImmunizations: DashboardData = {
  greeting: 'Childhood Immunizations',
  subtitle: 'CIS-10 and IMA immunization rates — Medicaid children and adolescents',
  kpis: [
    { label: 'CIS-10 Rate', value: '61.8', prev: '58.1', icon: Shield, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'IMA Rate', value: '47.6', prev: '44.2', icon: Shield, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Children Eligible (CIS)', value: '12.4K', prev: '11.8K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Adolescents Eligible (IMA)', value: '8.2K', prev: '7.8K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Immunization Rates by Series', type: 'bar', data: [
      { series: 'DTaP', rate: 78 },
      { series: 'IPV', rate: 82 },
      { series: 'MMR', rate: 84 },
      { series: 'HepB', rate: 86 },
      { series: 'VZV', rate: 80 },
      { series: 'Combo 10', rate: 62 },
      { series: 'HPV (IMA)', rate: 48 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Rate %' }] },
    { title: 'CIS-10 & IMA Trends', type: 'line', data: [
      { year: 'MY2021', CIS: 50.4, IMA: 38.2 },
      { year: 'MY2022', CIS: 53.8, IMA: 40.8 },
      { year: 'MY2023', CIS: 56.2, IMA: 42.4 },
      { year: 'MY2024', CIS: 58.1, IMA: 44.2 },
      { year: 'MY2025', CIS: 61.8, IMA: 47.6 },
    ], lines: [
      { key: 'CIS', color: CHART_COLORS.chart2, name: 'CIS-10' },
      { key: 'IMA', color: CHART_COLORS.chart3, name: 'IMA' },
    ] },
  ],
  table: { title: 'Immunization Detail', headers: ['Measure', 'Rate', 'NCQA 50th', 'Gap', 'Prior Year', 'Status'], rows: [
    ['CIS-10 Combo', '61.8%', '68.0%', '-6.2pp', '58.1%', 'improving'],
    ['IMA Combo 2', '47.6%', '52.0%', '-4.4pp', '44.2%', 'improving'],
    ['DTaP (4 doses)', '78.4%', '82.0%', '-3.6pp', '76.2%', 'improving'],
    ['MMR', '84.2%', '88.0%', '-3.8pp', '82.4%', 'on-track'],
    ['HPV (IMA component)', '48.2%', '54.0%', '-5.8pp', '44.8%', 'improving'],
    ['Flu — Child (6mo-17yr)', '38.4%', '45.0%', '-6.6pp', '34.2%', 'improving'],
  ] },
};

const mcaidLeadScreening: DashboardData = {
  greeting: 'Lead Screening',
  subtitle: 'Blood lead level testing rates — Medicaid children 12-23 months',
  kpis: [
    { label: 'Lead Screening Rate', value: '70.1', prev: '66.8', icon: ScanLine, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Children Screened', value: '8,420', prev: '7,840', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Elevated Results', value: '3.2', prev: '3.8', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Follow-Up Rate', value: '88.4', prev: '82.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Lead Screening Rate — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(65.4 + i * 0.42).toFixed(1), Target: 80,
    })), areas: [
      { key: 'Rate', color: CHART_COLORS.chart2, name: 'Screening Rate' },
    ] },
    { title: 'Lead Screening by County', type: 'bar', data: [
      { county: 'Urban Core', rate: 74 },
      { county: 'Suburban', rate: 72 },
      { county: 'Rural North', rate: 62 },
      { county: 'Rural South', rate: 58 },
      { county: 'Border', rate: 64 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Rate %' }] },
  ],
  table: { title: 'Lead Screening Detail', headers: ['Metric', 'Value', 'Prior Year', 'Change', 'Target', 'Status'], rows: [
    ['Overall Screening Rate', '70.1%', '66.8%', '+3.3pp', '80.0%', 'improving'],
    ['12-Month Screening', '72.4%', '68.2%', '+4.2pp', '82.0%', 'improving'],
    ['23-Month Screening', '67.8%', '65.4%', '+2.4pp', '78.0%', 'improving'],
    ['Elevated (>5 mcg/dL)', '3.2%', '3.8%', '-0.6pp', '<3.5%', 'met'],
    ['Elevated Follow-Up', '88.4%', '82.1%', '+6.3pp', '95.0%', 'improving'],
    ['Rural Screening Gap', '60.2%', '56.4%', '+3.8pp', '75.0%', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICAID BEHAVIORAL HEALTH
   ═══════════════════════════════════════════════════════════════════ */

const mcaidBhFollowup: DashboardData = {
  greeting: 'BH Follow-Up (FUH/FUM)',
  subtitle: 'Follow-up after psychiatric hospitalization (FUH) and ED visits (FUM)',
  kpis: [
    { label: 'FUH 30-Day Rate', value: '42.1', prev: '38.4', icon: Brain, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'FUH 7-Day Rate', value: '28.4', prev: '24.8', icon: Clock, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'FUM 30-Day Rate', value: '52.4', prev: '48.2', icon: Activity, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'FUM 7-Day Rate', value: '36.8', prev: '32.4', icon: Clock, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Follow-Up Rates — FUH & FUM', type: 'bar', data: [
      { measure: 'FUH 7-Day', rate: 28, target: 35 },
      { measure: 'FUH 30-Day', rate: 42, target: 50 },
      { measure: 'FUM 7-Day', rate: 37, target: 42 },
      { measure: 'FUM 30-Day', rate: 52, target: 58 },
    ], bars: [
      { key: 'rate', color: CHART_COLORS.chart6, name: 'Rate' },
    ] },
    { title: 'FUH 30-Day — Monthly Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, FUH: +(37.4 + i * 0.42).toFixed(1), FUM: +(46.8 + i * 0.5).toFixed(1),
    })), lines: [
      { key: 'FUH', color: CHART_COLORS.chart6, name: 'FUH 30-Day' },
      { key: 'FUM', color: CHART_COLORS.chart2, name: 'FUM 30-Day' },
    ] },
  ],
  table: { title: 'BH Follow-Up Detail', headers: ['Measure', 'Rate', 'NCQA 50th', 'Gap', 'Prior Year', 'Status'], rows: [
    ['FUH — 7-Day', '28.4%', '35.0%', '-6.6pp', '24.8%', 'improving'],
    ['FUH — 30-Day', '42.1%', '50.0%', '-7.9pp', '38.4%', 'improving'],
    ['FUM — 7-Day', '36.8%', '42.0%', '-5.2pp', '32.4%', 'improving'],
    ['FUM — 30-Day', '52.4%', '58.0%', '-5.6pp', '48.2%', 'improving'],
    ['FUH — Child/Adolescent', '38.2%', '45.0%', '-6.8pp', '34.1%', 'improving'],
    ['FUH — Adult', '44.8%', '52.0%', '-7.2pp', '40.2%', 'improving'],
  ] },
};

const mcaidSudTreatment: DashboardData = {
  greeting: 'SUD Treatment',
  subtitle: 'Substance use disorder initiation, engagement, and treatment continuity rates',
  kpis: [
    { label: 'IET Initiation', value: '44.8', prev: '40.2', icon: Pill, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'IET Engagement', value: '18.4', prev: '14.8', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'MAT Enrollment', value: '2,840', prev: '2,420', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
    { label: 'SUD ED Visits', value: '1,240', prev: '1,480', icon: AlertTriangle, trend: 'down', suffix: '/mo', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'IET Rates by Substance', type: 'bar', data: [
      { substance: 'Alcohol', initiation: 48, engagement: 22 },
      { substance: 'Opioid', initiation: 42, engagement: 18 },
      { substance: 'Cannabis', initiation: 38, engagement: 12 },
      { substance: 'Stimulant', initiation: 34, engagement: 10 },
      { substance: 'Other', initiation: 40, engagement: 14 },
    ], bars: [
      { key: 'initiation', color: CHART_COLORS.chart2, name: 'Initiation' },
      { key: 'engagement', color: CHART_COLORS.chart1, name: 'Engagement' },
    ] },
    { title: 'SUD Treatment Trend — 12mo', type: 'line', data: M12.map((m, i) => ({
      month: m, Initiation: +(39.2 + i * 0.5).toFixed(1), Engagement: +(13.8 + i * 0.42).toFixed(1),
    })), lines: [
      { key: 'Initiation', color: CHART_COLORS.chart2, name: 'Initiation' },
      { key: 'Engagement', color: CHART_COLORS.chart1, name: 'Engagement' },
    ] },
  ],
  table: { title: 'SUD Treatment Detail', headers: ['Measure', 'Rate', 'NCQA 50th', 'Gap', 'Prior Year', 'Status'], rows: [
    ['IET — Initiation (Total)', '44.8%', '48.0%', '-3.2pp', '40.2%', 'improving'],
    ['IET — Engagement (Total)', '18.4%', '22.0%', '-3.6pp', '14.8%', 'improving'],
    ['IET — Opioid Initiation', '42.4%', '46.0%', '-3.6pp', '38.2%', 'improving'],
    ['MAT 180-Day Retention', '52.1%', '58.0%', '-5.9pp', '46.4%', 'improving'],
    ['SUD ED Visit Rate', '6.6/1K', '5.8/1K', '+0.8', '7.9/1K', 'improving'],
    ['Naloxone Distribution', '84.2%', '80.0%', '+4.2pp', '78.4%', 'above'],
  ] },
};

const mcaidDepressionScreen: DashboardData = {
  greeting: 'Depression Screening',
  subtitle: 'PHQ-9/PHQ-A depression screening and follow-up rates — Medicaid members',
  kpis: [
    { label: 'Screening Rate (CDF)', value: '48.2', prev: '44.2', icon: Brain, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Positive Screen Rate', value: '24.8', prev: '22.4', icon: AlertTriangle, trend: 'up', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Follow-Up Documented', value: '62.4', prev: '56.8', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Members Screened', value: '42.8K', prev: '38.2K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Depression Screening by Age Group', type: 'bar', data: [
      { age: '12-17', rate: 52 },
      { age: '18-34', rate: 44 },
      { age: '35-49', rate: 48 },
      { age: '50-64', rate: 42 },
      { age: '65+', rate: 38 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart6, name: 'Screening Rate %' }] },
    { title: 'Screening & Follow-Up Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Screened: +(42.4 + i * 0.52).toFixed(1), FollowUp: +(54.8 + i * 0.68).toFixed(1),
    })), lines: [
      { key: 'Screened', color: CHART_COLORS.chart6, name: 'Screening Rate' },
      { key: 'FollowUp', color: CHART_COLORS.chart1, name: 'Follow-Up Rate' },
    ] },
  ],
  table: { title: 'Depression Screening Detail', headers: ['Metric', 'Rate', 'Prior Year', 'Change', 'Target', 'Status'], rows: [
    ['Overall Screening (CDF)', '48.2%', '44.2%', '+4.0pp', '55.0%', 'improving'],
    ['Adolescent Screening (12-17)', '52.4%', '46.8%', '+5.6pp', '60.0%', 'improving'],
    ['Adult Screening (18+)', '46.2%', '42.8%', '+3.4pp', '52.0%', 'improving'],
    ['Positive Screen — Follow-Up', '62.4%', '56.8%', '+5.6pp', '75.0%', 'improving'],
    ['PHQ-9 > 10 Treatment Initiated', '54.2%', '48.4%', '+5.8pp', '65.0%', 'improving'],
    ['Remission at 12 Months', '22.4%', '18.8%', '+3.6pp', '30.0%', 'at-risk'],
  ] },
};

const mcaidAdhd: DashboardData = {
  greeting: 'ADHD Medication Mgmt',
  subtitle: 'ADHD medication management initiation and continuation rates — Medicaid children',
  kpis: [
    { label: 'ADD Initiation', value: '44.6', prev: '46.8', icon: Pill, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'ADD Continuation', value: '52.8', prev: '54.2', icon: Pill, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Children on ADHD Meds', value: '6,840', prev: '6,520', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Follow-Up Visit Rate', value: '58.4', prev: '62.1', icon: Stethoscope, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'ADD Initiation vs Continuation', type: 'bar', data: [
      { phase: 'Initiation', rate: 45, target: 52 },
      { phase: 'Continuation', rate: 53, target: 60 },
    ], bars: [
      { key: 'rate', color: CHART_COLORS.chart2, name: 'Rate' },
    ] },
    { title: 'ADD Rates — 5yr Trend', type: 'line', data: [
      { year: 'MY2021', Initiation: 48.2, Continuation: 56.4 },
      { year: 'MY2022', Initiation: 47.4, Continuation: 55.8 },
      { year: 'MY2023', Initiation: 46.8, Continuation: 55.2 },
      { year: 'MY2024', Initiation: 46.8, Continuation: 54.2 },
      { year: 'MY2025', Initiation: 44.6, Continuation: 52.8 },
    ], lines: [
      { key: 'Initiation', color: CHART_COLORS.chart2, name: 'Initiation' },
      { key: 'Continuation', color: CHART_COLORS.chart3, name: 'Continuation' },
    ] },
  ],
  table: { title: 'ADHD Measure Detail', headers: ['Measure', 'Rate', 'NCQA 50th', 'Gap', 'Prior Year', 'Status'], rows: [
    ['ADD — Initiation Phase', '44.6%', '52.0%', '-7.4pp', '46.8%', 'declining'],
    ['ADD — Continuation Phase', '52.8%', '60.0%', '-7.2pp', '54.2%', 'declining'],
    ['Follow-Up Visit (30 days)', '58.4%', '65.0%', '-6.6pp', '62.1%', 'declining'],
    ['Follow-Up Visit (init + 2)', '48.2%', '55.0%', '-6.8pp', '50.4%', 'declining'],
    ['Titration Visit Documented', '42.4%', '50.0%', '-7.6pp', '44.8%', 'declining'],
    ['Side Effect Monitoring', '38.2%', '45.0%', '-6.8pp', '40.1%', 'declining'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICAID CARE GAPS
   ═══════════════════════════════════════════════════════════════════ */

const mcaidGapsDashboard: DashboardData = {
  greeting: 'Gap Closure Dashboard',
  subtitle: 'Medicaid care gap overview — 187K members across all quality measures',
  kpis: [
    { label: 'Open Gaps', value: '68.4K', prev: '81.2K', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Closure Rate', value: '28.6', prev: '22.4', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Members with Gaps', value: '94.2K', prev: '102.4K', icon: Users, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Gaps/Member Avg', value: '1.8', prev: '2.2', icon: Layers, trend: 'down', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Gap Closure — Rolling 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Open: 82000 - i * 1200, Closed: 14000 + i * 1100,
    })), areas: [
      { key: 'Open', color: CHART_COLORS.chart5, name: 'Open Gaps' },
      { key: 'Closed', color: CHART_COLORS.chart1, name: 'Gaps Closed' },
    ] },
    { title: 'Gaps by Domain', type: 'bar', data: [
      { domain: 'Prevention', gaps: 18400 },
      { domain: 'Maternal', gaps: 8200 },
      { domain: 'BH', gaps: 14800 },
      { domain: 'Chronic', gaps: 12400 },
      { domain: 'Child Health', gaps: 10200 },
      { domain: 'Immunizations', gaps: 4400 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart2, name: 'Open Gaps' }] },
  ],
  table: { title: 'Gap Closure by Priority', headers: ['Priority', 'Open Gaps', 'Closed YTD', 'Closure %', 'Members', 'Status'], rows: [
    ['Critical (State Incentive)', '12,400', '6,200', '33.3%', '8,400', 'on-track'],
    ['High (Core Set)', '18,600', '8,400', '31.1%', '14,200', 'on-track'],
    ['Medium (HEDIS)', '22,400', '7,800', '25.8%', '18,400', 'at-risk'],
    ['Standard', '15,000', '4,200', '21.9%', '12,800', 'at-risk'],
    ['Total', '68,400', '26,600', '28.0%', '94,200', 'on-track'],
  ] },
};

const mcaidGapsByMeasure: DashboardData = {
  greeting: 'Gaps by Measure',
  subtitle: 'Measure-level care gap detail — open gaps, closure rates, and trending by measure',
  kpis: [
    { label: 'Measures Tracked', value: '24', prev: '22', icon: BarChart3, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Measures at Goal', value: '8', prev: '6', icon: CheckCircle2, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Largest Gap', value: 'FUH-30', prev: 'FUH-30', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Avg Closure Rate', value: '28.6', prev: '22.4', icon: Percent, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Open Gaps by Measure — Top 8', type: 'bar', data: [
      { measure: 'FUH-30', gaps: 8400 },
      { measure: 'AWC', gaps: 7200 },
      { measure: 'CDF', gaps: 6800 },
      { measure: 'W30', gaps: 6400 },
      { measure: 'IMA', gaps: 5800 },
      { measure: 'ADD', gaps: 5200 },
      { measure: 'CIS-10', gaps: 4800 },
      { measure: 'PPC-Post', gaps: 4200 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart5, name: 'Open Gaps' }] },
    { title: 'Closure Rate by Measure — Top 8', type: 'bar', data: [
      { measure: 'LSC', rate: 42 },
      { measure: 'PPC-Pre', rate: 38 },
      { measure: 'CIS-10', rate: 34 },
      { measure: 'W30', rate: 28 },
      { measure: 'CDF', rate: 26 },
      { measure: 'IMA', rate: 22 },
      { measure: 'FUH-30', rate: 18 },
      { measure: 'ADD', rate: 14 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart1, name: 'Closure Rate %' }] },
  ],
  table: { title: 'Measure-Level Gap Detail', headers: ['Measure', 'Open Gaps', 'Eligible', 'Current Rate', 'Goal', 'Closure %', 'Status'], rows: [
    ['FUH — 30 Day', '8,400', '14,500', '42.1%', '50.0%', '18.4%', 'at-risk'],
    ['AWC — Well-Child (3-21)', '7,200', '38,400', '52.4%', '56.0%', '22.8%', 'at-risk'],
    ['CDF — Depression Screen', '6,800', '42,000', '48.2%', '55.0%', '26.1%', 'improving'],
    ['W30 — Well-Child (0-30mo)', '6,400', '15,400', '58.4%', '65.0%', '28.4%', 'improving'],
    ['IMA — Adolescent Immunization', '5,800', '8,200', '47.6%', '52.0%', '22.0%', 'at-risk'],
    ['ADD — ADHD Med Mgmt', '5,200', '6,840', '44.6%', '52.0%', '14.2%', 'below'],
    ['CIS-10 — Child Immunization', '4,800', '12,400', '61.8%', '68.0%', '34.2%', 'improving'],
    ['PPC-Post — Postpartum', '4,200', '4,820', '68.4%', '75.0%', '32.1%', 'improving'],
  ] },
};

const mcaidGapsOutreach: DashboardData = {
  greeting: 'Outreach & Campaigns',
  subtitle: 'Medicaid care gap outreach campaigns, member engagement, and conversion tracking',
  kpis: [
    { label: 'Active Campaigns', value: '12', prev: '8', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members Reached', value: '48.2K', prev: '32.4K', icon: Phone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Engagement Rate', value: '34.2', prev: '28.4', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Gaps Closed via Outreach', value: '8,420', prev: '5,240', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Outreach Channel Effectiveness', type: 'bar', data: [
      { channel: 'Phone', reached: 18400, converted: 4200 },
      { channel: 'Text/SMS', reached: 24800, converted: 6800 },
      { channel: 'Mail', reached: 12400, converted: 1800 },
      { channel: 'Portal', reached: 8200, converted: 2400 },
      { channel: 'CHW', reached: 4800, converted: 2200 },
    ], bars: [
      { key: 'reached', color: CHART_COLORS.chart2, name: 'Reached' },
      { key: 'converted', color: CHART_COLORS.chart1, name: 'Converted' },
    ] },
    { title: 'Monthly Gaps Closed via Outreach', type: 'area', data: M12.map((m, i) => ({
      month: m, Closed: 420 + i * 80,
    })), areas: [
      { key: 'Closed', color: CHART_COLORS.chart1, name: 'Gaps Closed' },
    ] },
  ],
  table: { title: 'Active Campaigns', headers: ['Campaign', 'Target Measure', 'Members', 'Reached', 'Converted', 'Status'], rows: [
    ['Well-Child Reminder — Summer', 'W30/AWC', '14,200', '8,400 (59%)', '2,400 (29%)', 'active'],
    ['Prenatal First Visit', 'PPC-Pre', '2,800', '2,100 (75%)', '840 (40%)', 'active'],
    ['Postpartum Follow-Up', 'PPC-Post', '1,400', '1,120 (80%)', '480 (43%)', 'active'],
    ['Immunization Catch-Up', 'CIS/IMA', '8,400', '5,200 (62%)', '1,800 (35%)', 'active'],
    ['BH Follow-Up — Discharge', 'FUH/FUM', '3,200', '2,400 (75%)', '720 (30%)', 'active'],
    ['Depression Screening Push', 'CDF', '6,800', '4,200 (62%)', '1,200 (29%)', 'active'],
    ['Lead Screening — 12mo', 'LSC', '4,200', '2,800 (67%)', '980 (35%)', 'active'],
  ] },
};

const mcaidChwOutreach: DashboardData = {
  greeting: 'CHW Outreach',
  subtitle: 'Community Health Worker programs — field outreach, engagement, and gap closure',
  kpis: [
    { label: 'Active CHWs', value: '42', prev: '34', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members Engaged', value: '4,820', prev: '3,480', icon: UserCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Home Visits (YTD)', value: '8,240', prev: '5,840', icon: MapPin, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Gaps Closed via CHW', value: '2,180', prev: '1,420', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'CHW Activity — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Visits: 540 + i * 42, Engaged: 320 + i * 28,
    })), areas: [
      { key: 'Visits', color: CHART_COLORS.chart2, name: 'Home Visits' },
      { key: 'Engaged', color: CHART_COLORS.chart1, name: 'Newly Engaged' },
    ] },
    { title: 'CHW Impact by Domain', type: 'bar', data: [
      { domain: 'Prenatal/PP', closed: 480 },
      { domain: 'Well-Child', closed: 620 },
      { domain: 'Immunizations', closed: 340 },
      { domain: 'BH Follow-Up', closed: 280 },
      { domain: 'Lead Screening', closed: 220 },
      { domain: 'SDOH Referral', closed: 240 },
    ], bars: [{ key: 'closed', color: CHART_COLORS.chart1, name: 'Gaps Closed' }] },
  ],
  table: { title: 'CHW Program Performance', headers: ['Region', 'CHWs', 'Members', 'Visits/Mo', 'Gaps Closed', 'Engagement Rate', 'Status'], rows: [
    ['Urban Core — Zone A', '12', '1,420', '280', '640', '72%', 'exceeding'],
    ['Urban Core — Zone B', '10', '1,180', '240', '520', '68%', 'on-track'],
    ['Suburban East', '8', '860', '160', '380', '62%', 'on-track'],
    ['Suburban West', '6', '620', '120', '280', '58%', 'on-track'],
    ['Rural North', '4', '440', '80', '220', '52%', 'at-risk'],
    ['Rural South', '2', '300', '48', '140', '48%', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MASTER EXPORT
   ═══════════════════════════════════════════════════════════════════ */
export const MEDICAID_PAGE_DATA: Record<string, DashboardData> = {
  // Medicaid Quality Measures
  'mcaid-hedis-current': mcaidHedisCurrent,
  'mcaid-hedis-trending': mcaidHedisTrending,
  'mcaid-core-set-child': mcaidCoreSetChild,
  'mcaid-core-set-adult': mcaidCoreSetAdult,
  'mcaid-epsdt': mcaidEpsdt,
  // Medicaid CAHPS
  'mcaid-cahps-survey': mcaidCahpsSurvey,
  'mcaid-cahps-trending': mcaidCahpsTrending,
  'mcaid-member-complaints': mcaidMemberComplaints,
  // Medicaid Accreditation
  'mcaid-ncqa-accreditation': mcaidNcqaAccreditation,
  'mcaid-eqro': mcaidEqro,
  'mcaid-state-scorecard': mcaidStateScorecard,
  'mcaid-corrective-action': mcaidCorrectiveAction,
  // Maternal & Child Health
  'mcaid-prenatal': mcaidPrenatal,
  'mcaid-postpartum': mcaidPostpartum,
  'mcaid-well-child': mcaidWellChild,
  'mcaid-immunizations': mcaidImmunizations,
  'mcaid-lead-screening': mcaidLeadScreening,
  // Medicaid Behavioral Health
  'mcaid-bh-followup': mcaidBhFollowup,
  'mcaid-sud-treatment': mcaidSudTreatment,
  'mcaid-depression-screen': mcaidDepressionScreen,
  'mcaid-adhd': mcaidAdhd,
  // Medicaid Care Gaps
  'mcaid-gaps-dashboard': mcaidGapsDashboard,
  'mcaid-gaps-by-measure': mcaidGapsByMeasure,
  'mcaid-gaps-outreach': mcaidGapsOutreach,
  'mcaid-chw-outreach': mcaidChwOutreach,
};
