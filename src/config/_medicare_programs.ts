import {
  Star, Gauge, Target, CheckCircle2, DollarSign, AlertTriangle,
  TrendingUp, TrendingDown, Clock, Activity, ShieldAlert, FileSearch,
  Sparkles, Layers, CircleDot, ShieldCheck, Timer, Percent, Zap,
  Clipboard, UserCheck, HeartPulse, ScanLine, Wrench, Trophy,
  Shield, Brain, Calendar, ClipboardList, Pill, Users, Megaphone,
  Phone, FileText, BarChart3, Heart, Eye, Settings, Stethoscope,
  ArrowUpRight, ArrowDownRight, Database, Cpu, Ruler, Scale,
  MessageCircle, PieChart, Flame, Focus,
} from 'lucide-react';
import { COLORS, CHART_COLORS } from './tokens';
import type { DashboardData } from '@/types';

const M12 = ['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];

/* ═══════════════════════════════════════════════════════════════════
   MA STAR RATINGS
   ═══════════════════════════════════════════════════════════════════ */

const maImprovement: DashboardData = {
  greeting: 'Star Improvement Plan',
  subtitle: 'Action plans, initiative tracking, and milestone progress toward 4.5★',
  kpis: [
    { label: 'Active Initiatives', value: '24', prev: '18', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Milestones Met', value: '68', prev: '52', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Measures Improved', value: '22', prev: '17', icon: TrendingUp, trend: 'up', suffix: '/28', color: CHART_COLORS.chart1 },
    { label: 'Projected Rating', value: '4.25', prev: '4.0', icon: Star, trend: 'up', suffix: '★', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Initiative Milestone Progress — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Completed: Math.round(42 + i * 2.4), 'On Track': Math.round(28 + i * 1.2), 'At Risk': Math.max(6, Math.round(18 - i * 1.1)),
    })), areas: [
      { key: 'Completed', color: CHART_COLORS.chart1, name: 'Completed' },
      { key: 'On Track', color: CHART_COLORS.chart2, name: 'On Track' },
      { key: 'At Risk', color: CHART_COLORS.chart4, name: 'At Risk' },
    ] },
    { title: 'Star Category Improvement Opportunity', type: 'bar', data: [
      { cat: 'C01 Staying Healthy', gap: 0.3 }, { cat: 'C02 Chronic', gap: 0.5 },
      { cat: 'C03 Experience', gap: 0.75 }, { cat: 'C04 Complaints', gap: 0.25 },
      { cat: 'D01 Drug Safety', gap: 0.1 }, { cat: 'D02 Adherence', gap: 0.5 },
    ], bars: [{ key: 'gap', color: CHART_COLORS.chart4, name: 'Gap to 4.5★' }] },
  ],
  table: { title: 'Active Improvement Initiatives', headers: ['Initiative', 'Category', 'Owner', 'Target Date', 'Milestone %', 'Status'], rows: [
    ['BCS Mammography Expansion', 'C01 Prevention', 'Quality Ops', 'Sep 2025', '72%', 'on-track'],
    ['CBP Hypertension Protocol', 'C02 Chronic', 'Clinical Ops', 'Dec 2025', '48%', 'at-risk'],
    ['CAHPS Experience Redesign', 'C03 Experience', 'Member Svcs', 'Jun 2026', '34%', 'on-track'],
    ['CTM Complaint Reduction', 'C04 Complaints', 'Grievance Team', 'Mar 2026', '62%', 'exceeding'],
    ['PDC Adherence Outreach', 'D02 Adherence', 'Pharmacy Ops', 'Oct 2025', '58%', 'on-track'],
    ['Statin Therapy Compliance', 'D02 Adherence', 'Clinical Pharmacy', 'Nov 2025', '44%', 'improving'],
    ['ED Follow-Up Workflow', 'C02 Chronic', 'Care Management', 'Aug 2025', '81%', 'exceeding'],
  ] },
};

const maCutPoints: DashboardData = {
  greeting: 'Cut Point Analysis',
  subtitle: 'CMS cut-point thresholds, buffer analysis, and regression risk by measure',
  kpis: [
    { label: 'Measures Above Cut', value: '22', prev: '18', icon: CheckCircle2, trend: 'up', suffix: '/28', color: CHART_COLORS.chart1 },
    { label: 'Avg Buffer', value: '+2.4', prev: '+1.1', icon: Target, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart2 },
    { label: 'Regression Risk', value: '4', prev: '6', icon: AlertTriangle, trend: 'down', suffix: ' measures', color: CHART_COLORS.chart4 },
    { label: 'Star Impact ($)', value: '$18.4M', prev: '$12.2M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Buffer to Next Cut Point (pp)', type: 'bar', data: [
      { measure: 'BCS', buffer: -1.8 }, { measure: 'CBP', buffer: -3.6 },
      { measure: 'CDC-A1c', buffer: 0.8 }, { measure: 'COL', buffer: 9.1 },
      { measure: 'MAD-DM', buffer: -0.9 }, { measure: 'SPC', buffer: -2.7 },
      { measure: 'FUA', buffer: -4.2 }, { measure: 'MTM', buffer: 7.1 },
    ], bars: [{ key: 'buffer', color: CHART_COLORS.chart2, name: 'Buffer (pp)' }] },
    { title: 'Cut Point Migration — 3yr', type: 'line', data: [
      { year: '2023', 'At 4★+': 14, 'At 3★': 10, 'Below 3★': 4 },
      { year: '2024', 'At 4★+': 17, 'At 3★': 8, 'Below 3★': 3 },
      { year: '2025', 'At 4★+': 22, 'At 3★': 5, 'Below 3★': 1 },
    ], lines: [
      { key: 'At 4★+', color: CHART_COLORS.chart1 },
      { key: 'At 3★', color: CHART_COLORS.chart4 },
      { key: 'Below 3★', color: CHART_COLORS.chart5 },
    ] },
  ],
  table: { title: 'Measure Cut Point Detail', headers: ['Measure', 'Rate', '4★ Cut', 'Buffer', 'Regression Risk', 'Status'], rows: [
    ['BCS — Breast Cancer Screening', '68.2%', '70.0%', '-1.8pp', 'High', 'at-risk'],
    ['CBP — Blood Pressure Control', '61.4%', '65.0%', '-3.6pp', 'Critical', 'at-risk'],
    ['CDC — Diabetes A1c Control', '72.8%', '72.0%', '+0.8pp', 'Medium', 'on-track'],
    ['COL — Colorectal Screening', '89.1%', '80.0%', '+9.1pp', 'Low', 'exceeding'],
    ['MAD — Med Adherence DM', '77.1%', '78.0%', '-0.9pp', 'High', 'at-risk'],
    ['SPC — Statin Therapy', '70.3%', '73.0%', '-2.7pp', 'High', 'at-risk'],
    ['FUA — ED Follow-Up', '52.8%', '57.0%', '-4.2pp', 'Critical', 'declining'],
    ['MTM — CMR Completion', '92.1%', '85.0%', '+7.1pp', 'Low', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICARE HEDIS
   ═══════════════════════════════════════════════════════════════════ */

const maHedisHybrid: DashboardData = {
  greeting: 'Hybrid Chart Review',
  subtitle: 'Chart chase progress, overread accuracy, and supplemental data findings',
  kpis: [
    { label: 'Charts Requested', value: '14,820', prev: '12,400', icon: FileSearch, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Charts Retrieved', value: '12,194', prev: '9,800', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Retrieval Rate', value: '82.3', prev: '79.0', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Overread Accuracy', value: '96.4', prev: '94.8', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Chart Chase Progress — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Requested: Math.round(8400 + i * 580), Retrieved: Math.round(6200 + i * 540),
    })), areas: [
      { key: 'Requested', color: CHART_COLORS.chart4, name: 'Requested' },
      { key: 'Retrieved', color: CHART_COLORS.chart1, name: 'Retrieved' },
    ] },
    { title: 'Retrieval Rate by Measure', type: 'bar', data: [
      { measure: 'BCS', rate: 88 }, { measure: 'CBP', rate: 78 },
      { measure: 'CDC-A1c', rate: 84 }, { measure: 'CDC-Eye', rate: 76 },
      { measure: 'CCS', rate: 82 }, { measure: 'COA', rate: 80 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Retrieval %' }] },
  ],
  table: { title: 'Chart Review by Measure', headers: ['Measure', 'Requested', 'Retrieved', 'Rate', 'Overread Errors', 'Status'], rows: [
    ['BCS — Breast Cancer Screening', '2,480', '2,182', '88.0%', '12', 'on-track'],
    ['CBP — Blood Pressure Control', '3,210', '2,504', '78.0%', '28', 'at-risk'],
    ['CDC — Diabetes A1c Control', '2,640', '2,218', '84.0%', '18', 'on-track'],
    ['CDC-Eye — Retinal Exam', '2,180', '1,657', '76.0%', '22', 'at-risk'],
    ['CCS — Cervical Cancer Screen', '1,840', '1,509', '82.0%', '8', 'on-track'],
    ['COA — Care for Older Adults', '2,470', '1,976', '80.0%', '14', 'on-track'],
  ] },
};

const maHedisSupplemental: DashboardData = {
  greeting: 'Supplemental Data',
  subtitle: 'Supplemental data sources, submission rates, and impact on HEDIS rates',
  kpis: [
    { label: 'Supplemental Sources', value: '18', prev: '14', icon: Database, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Records Submitted', value: '284K', prev: '218K', icon: Layers, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Rate Lift', value: '+4.8', prev: '+3.2', icon: TrendingUp, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'Acceptance Rate', value: '91.2', prev: '88.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Supplemental Data Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Submitted: Math.round(18000 + i * 2200), Accepted: Math.round(16400 + i * 2010),
    })), areas: [
      { key: 'Submitted', color: CHART_COLORS.chart2, name: 'Submitted' },
      { key: 'Accepted', color: CHART_COLORS.chart1, name: 'Accepted' },
    ] },
    { title: 'Rate Impact by Measure (pp Lift)', type: 'bar', data: [
      { measure: 'BCS', lift: 6.2 }, { measure: 'CBP', lift: 3.8 },
      { measure: 'CDC-A1c', lift: 4.4 }, { measure: 'COL', lift: 7.1 },
      { measure: 'CDC-Eye', lift: 5.2 }, { measure: 'CCS', lift: 3.1 },
    ], bars: [{ key: 'lift', color: CHART_COLORS.chart1, name: 'Rate Lift (pp)' }] },
  ],
  table: { title: 'Supplemental Data Source Detail', headers: ['Source', 'Records', 'Accepted', 'Rate', 'Measures Impacted', 'Status'], rows: [
    ['HIE — Regional Health Exchange', '68,200', '63,400', '93.0%', 'BCS, CBP, CDC', 'active'],
    ['Lab Vendor — Quest Diagnostics', '52,400', '49,800', '95.0%', 'CDC-A1c, CKD', 'active'],
    ['Lab Vendor — LabCorp', '41,800', '39,200', '93.8%', 'CDC-A1c, COL', 'active'],
    ['Immunization Registry', '34,600', '31,200', '90.2%', 'FLU, PNU', 'active'],
    ['EHR Direct — Epic Connect', '48,200', '42,800', '88.8%', 'All HEDIS', 'active'],
    ['Pharmacy Claims Supplement', '28,400', '26,100', '91.9%', 'MAD, SPC, PDC', 'active'],
    ['Radiology Vendor Data', '10,800', '9,400', '87.0%', 'BCS, CDC-Eye', 'improving'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICARE CAHPS
   ═══════════════════════════════════════════════════════════════════ */

const maCahpsTrending: DashboardData = {
  greeting: 'CAHPS Trending',
  subtitle: 'Multi-year CAHPS trends by dimension and national percentile ranking',
  kpis: [
    { label: '3yr Improvement', value: '+5.9', prev: '+3.2', icon: TrendingUp, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'Dimensions Improving', value: '5', prev: '4', icon: ArrowUpRight, trend: 'up', suffix: '/6', color: CHART_COLORS.chart1 },
    { label: 'Nat Percentile Δ', value: '+8', prev: '+4', icon: Trophy, trend: 'up', suffix: 'pts', color: CHART_COLORS.chart2 },
    { label: 'Projected 2026', value: '83.8', prev: '82.1', icon: Sparkles, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Overall CAHPS Score — 5yr Trend', type: 'line', data: [
      { year: '2021', Score: 76.2, 'Nat Avg': 78.4 }, { year: '2022', Score: 78.8, 'Nat Avg': 79.1 },
      { year: '2023', Score: 79.5, 'Nat Avg': 79.6 }, { year: '2024', Score: 80.6, 'Nat Avg': 80.0 },
      { year: '2025', Score: 82.1, 'Nat Avg': 80.3 },
    ], lines: [
      { key: 'Score', color: CHART_COLORS.chart3 },
      { key: 'Nat Avg', color: CHART_COLORS.chart4 },
    ] },
    { title: 'Dimension Improvement (pp) — 3yr', type: 'bar', data: [
      { dim: 'Getting Care', delta: 4.8 }, { dim: 'Care Quickly', delta: 5.2 },
      { dim: 'Customer Svc', delta: 3.4 }, { dim: 'Coordination', delta: 6.1 },
      { dim: 'Rating of Plan', delta: 5.6 }, { dim: 'Admin', delta: 2.8 },
    ], bars: [{ key: 'delta', color: CHART_COLORS.chart3, name: '3yr Change (pp)' }] },
  ],
  table: { title: 'CAHPS Dimension Trending', headers: ['Dimension', '2022', '2023', '2024', '2025', '3yr Δ', 'Status'], rows: [
    ['Getting Needed Care', '81.6%', '83.2%', '84.2%', '86.4%', '+4.8pp', 'exceeding'],
    ['Getting Care Quickly', '78.5%', '80.4%', '82.1%', '83.7%', '+5.2pp', 'exceeding'],
    ['Customer Service', '79.0%', '80.2%', '81.8%', '82.4%', '+3.4pp', 'on-track'],
    ['Care Coordination', '74.1%', '76.8%', '78.4%', '80.2%', '+6.1pp', 'improving'],
    ['Rating of Plan', '75.7%', '78.1%', '80.0%', '81.3%', '+5.6pp', 'exceeding'],
    ['Plan Administration', '72.0%', '72.8%', '73.6%', '74.8%', '+2.8pp', 'at-risk'],
  ] },
};

const maCti: DashboardData = {
  greeting: 'CTI / Appeals',
  subtitle: 'Coverage determinations, appeals, timeliness, and CTI compliance',
  kpis: [
    { label: 'Total Determinations', value: '18,420', prev: '16,200', icon: FileText, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Appeal Rate', value: '8.4', prev: '9.8', icon: Scale, trend: 'down', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Timeliness Compliance', value: '96.8', prev: '94.2', icon: Timer, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Overturn Rate', value: '22.4', prev: '26.8', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Coverage Determinations — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Approved: Math.round(1200 + i * 40), Denied: Math.round(340 - i * 8),
    })), areas: [
      { key: 'Approved', color: CHART_COLORS.chart1, name: 'Approved' },
      { key: 'Denied', color: CHART_COLORS.chart5, name: 'Denied' },
    ] },
    { title: 'Appeals by Category', type: 'bar', data: [
      { cat: 'Pre-Auth Denials', count: 620 }, { cat: 'Claim Denials', count: 340 },
      { cat: 'Part B Drugs', count: 280 }, { cat: 'DME', count: 160 },
      { cat: 'SNF Stays', count: 120 }, { cat: 'Other', count: 28 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Appeals' }] },
  ],
  table: { title: 'Determination & Appeal Detail', headers: ['Category', 'Determinations', 'Denials', 'Appeals', 'Overturn Rate', 'Status'], rows: [
    ['Pre-Service Standard', '8,420', '1,180', '620', '24.2%', 'at-risk'],
    ['Pre-Service Expedited', '2,840', '480', '280', '28.6%', 'at-risk'],
    ['Post-Service Claims', '4,210', '840', '340', '18.4%', 'on-track'],
    ['Part B Drug Coverage', '1,680', '320', '280', '32.1%', 'at-risk'],
    ['DME & Equipment', '820', '240', '160', '16.2%', 'on-track'],
    ['SNF / Skilled Nursing', '450', '140', '120', '14.8%', 'on-track'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICARE RISK ADJUSTMENT
   ═══════════════════════════════════════════════════════════════════ */

const maRafScores: DashboardData = {
  greeting: 'RAF Score Dashboard',
  subtitle: 'Risk Adjustment Factor optimization and population RAF distribution',
  kpis: [
    { label: 'Avg RAF Score', value: '1.24', prev: '1.18', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Revenue Impact', value: '$18.4M', prev: '$14.1M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'RAF Accuracy', value: '94.2', prev: '91.8', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Coding Gap ($)', value: '$8.2M', prev: '$12.4M', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Average RAF Score — Rolling 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Actual: +(1.12 + i * 0.011).toFixed(3), Expected: +(1.10 + i * 0.012).toFixed(3),
    })), areas: [
      { key: 'Expected', color: CHART_COLORS.target, name: 'Expected' },
      { key: 'Actual', color: CHART_COLORS.chart2, name: 'Actual RAF' },
    ] },
    { title: 'RAF Distribution by Population', type: 'bar', data: [
      { pop: 'MA <65', raf: 0.87 }, { pop: 'MA 65-74', raf: 1.12 },
      { pop: 'MA 75-84', raf: 1.48 }, { pop: 'MA 85+', raf: 1.92 },
      { pop: 'D-SNP', raf: 1.82 }, { pop: 'ESRD', raf: 3.21 },
    ], bars: [{ key: 'raf', color: CHART_COLORS.chart2, name: 'Avg RAF' }] },
  ],
  table: { title: 'RAF Score by Segment', headers: ['Segment', 'Members', 'Avg RAF', 'Prior Year', 'Δ RAF', 'Revenue Impact'], rows: [
    ['MA — HMO Under 65', '86,400', '0.87', '0.82', '+0.05', '+$2.4M'],
    ['MA — HMO 65-74', '142,800', '1.12', '1.08', '+0.04', '+$3.8M'],
    ['MA — HMO 75-84', '98,200', '1.48', '1.42', '+0.06', '+$4.2M'],
    ['MA — HMO 85+', '42,600', '1.92', '1.84', '+0.08', '+$2.8M'],
    ['MA — PPO (All Ages)', '236,000', '1.22', '1.18', '+0.04', '+$5.2M'],
    ['D-SNP Dual Eligible', '62,000', '1.82', '1.74', '+0.08', '+$2.8M'],
    ['ESRD', '8,400', '3.21', '3.14', '+0.07', '+$0.3M'],
  ] },
};

const maHccCapture: DashboardData = {
  greeting: 'HCC Capture Rate',
  subtitle: 'Hierarchical Condition Category coding completeness and recapture performance',
  kpis: [
    { label: 'Overall Capture Rate', value: '84.7', prev: '79.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'HCCs Recaptured', value: '124,800', prev: '108,400', icon: Target, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Open Suspicions', value: '12,847', prev: '14,310', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Recapture Revenue', value: '$14.2M', prev: '$10.8M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'HCC Capture Rate — Rolling 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(78 + i * 0.6).toFixed(1), Target: 85,
    })), areas: [
      { key: 'Target', color: CHART_COLORS.target, name: 'Target' },
      { key: 'Rate', color: CHART_COLORS.chart1, name: 'Capture Rate' },
    ] },
    { title: 'Capture Rate by HCC Category', type: 'bar', data: [
      { category: 'Diabetes', captured: 91 }, { category: 'Heart Failure', captured: 87 },
      { category: 'CKD', captured: 82 }, { category: 'COPD', captured: 78 },
      { category: 'Vascular', captured: 85 }, { category: 'Behavioral', captured: 72 },
    ], bars: [{ key: 'captured', color: CHART_COLORS.chart1, name: 'Capture Rate %' }] },
  ],
  table: { title: 'HCC Capture by Condition Category', headers: ['HCC Category', 'Eligible', 'Captured', 'Rate', 'Revenue Gap', 'Status'], rows: [
    ['Diabetes w/ Complications (HCC 18)', '42,800', '38,948', '91.0%', '$1.2M', 'exceeding'],
    ['CHF (HCC 85)', '28,400', '24,708', '87.0%', '$2.4M', 'on-track'],
    ['CKD Stage 3-5 (HCC 137-138)', '22,600', '18,532', '82.0%', '$2.8M', 'improving'],
    ['COPD (HCC 111)', '18,200', '14,196', '78.0%', '$1.8M', 'at-risk'],
    ['Vascular Disease (HCC 108)', '16,400', '13,940', '85.0%', '$1.4M', 'on-track'],
    ['Major Depression (HCC 59)', '24,800', '17,856', '72.0%', '$3.2M', 'at-risk'],
    ['Morbid Obesity (HCC 22)', '12,600', '9,828', '78.0%', '$1.4M', 'improving'],
  ] },
};

const maSuspectedHcc: DashboardData = {
  greeting: 'Suspected HCCs',
  subtitle: 'AI-identified suspected HCCs, recapture opportunities, and provider outreach',
  kpis: [
    { label: 'Suspected Conditions', value: '12,847', prev: '14,310', icon: Brain, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'AI Confidence (Avg)', value: '87.4', prev: '84.2', icon: Cpu, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Est. Revenue at Risk', value: '$8.2M', prev: '$10.4M', icon: DollarSign, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Outreach Conversion', value: '42.8', prev: '36.4', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Suspected HCC Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Identified: Math.round(14800 - i * 180), Confirmed: Math.round(5200 + i * 240),
    })), areas: [
      { key: 'Identified', color: CHART_COLORS.chart4, name: 'Open Suspicions' },
      { key: 'Confirmed', color: CHART_COLORS.chart1, name: 'Confirmed/Closed' },
    ] },
    { title: 'Top Suspected HCC Categories', type: 'bar', data: [
      { hcc: 'Diabetes Comp.', count: 2340 }, { hcc: 'Depression', count: 1890 },
      { hcc: 'CHF', count: 1245 }, { hcc: 'CKD Stage 4', count: 987 },
      { hcc: 'Vascular', count: 864 }, { hcc: 'Morbid Obesity', count: 742 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart6, name: 'Suspected Members' }] },
  ],
  table: { title: 'Suspected HCC Detail — Top Conditions', headers: ['Condition (HCC)', 'Members', 'AI Confidence', 'Est. RAF Impact', 'Outreach Status', 'Priority'], rows: [
    ['Diabetes w/ Complications (HCC 18)', '2,340', '92.1%', '+0.31', '1,680 contacted', 'Critical'],
    ['Major Depression (HCC 59)', '1,890', '88.4%', '+0.26', '1,240 contacted', 'High'],
    ['CHF (HCC 85)', '1,245', '91.8%', '+0.34', '980 chart-review', 'Critical'],
    ['CKD Stage 4 (HCC 137)', '987', '86.2%', '+0.29', '720 chart-review', 'High'],
    ['Vascular Disease (HCC 108)', '864', '84.6%', '+0.22', '480 pending', 'Medium'],
    ['Morbid Obesity (HCC 22)', '742', '82.8%', '+0.18', '340 pending', 'Medium'],
    ['COPD w/ Exacerbation (HCC 111)', '618', '89.4%', '+0.24', '420 contacted', 'High'],
  ] },
};

const maCodingAccuracy: DashboardData = {
  greeting: 'Coding Accuracy',
  subtitle: 'Coding accuracy audits, error rates, and provider coding quality',
  kpis: [
    { label: 'Coding Accuracy', value: '94.2', prev: '91.8', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Audit Volume', value: '8,420', prev: '6,800', icon: FileSearch, trend: 'up', suffix: ' charts', color: CHART_COLORS.chart2 },
    { label: 'Error Rate', value: '5.8', prev: '8.2', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Provider Compliance', value: '87.6', prev: '82.4', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Coding Accuracy — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Accuracy: +(90.2 + i * 0.36).toFixed(1), Benchmark: 95,
    })), lines: [
      { key: 'Accuracy', color: CHART_COLORS.chart1 },
      { key: 'Benchmark', color: CHART_COLORS.chart4 },
    ] },
    { title: 'Error Distribution by Type', type: 'bar', data: [
      { type: 'Unsupported HCC', count: 184 }, { type: 'Missing Specificity', count: 142 },
      { type: 'Wrong Code', count: 68 }, { type: 'Duplicate', count: 42 },
      { type: 'Laterality Error', count: 28 }, { type: 'Other', count: 24 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart5, name: 'Errors' }] },
  ],
  table: { title: 'Coding Audit Results by Provider Group', headers: ['Provider Group', 'Charts Audited', 'Accuracy', 'Error Rate', 'Top Error Type', 'Status'], rows: [
    ['Primary Care — Region 1', '2,480', '96.2%', '3.8%', 'Missing Specificity', 'exceeding'],
    ['Primary Care — Region 2', '1,840', '93.8%', '6.2%', 'Unsupported HCC', 'on-track'],
    ['Cardiology Network', '1,240', '95.4%', '4.6%', 'Missing Specificity', 'on-track'],
    ['Endocrinology', '820', '97.1%', '2.9%', 'Duplicate', 'exceeding'],
    ['Pulmonology', '680', '91.2%', '8.8%', 'Unsupported HCC', 'at-risk'],
    ['Nephrology', '540', '92.8%', '7.2%', 'Wrong Code', 'improving'],
    ['Behavioral Health', '820', '88.4%', '11.6%', 'Missing Specificity', 'at-risk'],
  ] },
};

const maRadvReadiness: DashboardData = {
  greeting: 'RADV Readiness',
  subtitle: 'Risk Adjustment Data Validation audit preparation and documentation completeness',
  kpis: [
    { label: 'Documentation Rate', value: '92.4', prev: '88.1', icon: FileText, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Audit-Ready Charts', value: '94.8', prev: '91.2', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Extrapolation Risk', value: '$4.2M', prev: '$7.8M', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Remediation Queue', value: '1,240', prev: '2,180', icon: Wrench, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'RADV Readiness Score — 12mo', type: 'area', data: M12.map((m, i) => ({
      month: m, Score: +(86 + i * 0.8).toFixed(1), Target: 95,
    })), areas: [
      { key: 'Target', color: CHART_COLORS.target, name: 'Target' },
      { key: 'Score', color: CHART_COLORS.chart1, name: 'Readiness Score' },
    ] },
    { title: 'Documentation Gaps by HCC Category', type: 'bar', data: [
      { hcc: 'Diabetes', gaps: 180 }, { hcc: 'CHF', gaps: 240 },
      { hcc: 'CKD', gaps: 320 }, { hcc: 'COPD', gaps: 210 },
      { hcc: 'Vascular', gaps: 160 }, { hcc: 'Behavioral', gaps: 420 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart4, name: 'Documentation Gaps' }] },
  ],
  table: { title: 'RADV Readiness by HCC Category', headers: ['HCC Category', 'Members', 'Doc Complete', 'Rate', 'Remediation', 'Status'], rows: [
    ['Diabetes (HCC 17-19)', '42,800', '40,624', '94.9%', '84', 'on-track'],
    ['CHF (HCC 85-86)', '28,400', '26,220', '92.3%', '240', 'improving'],
    ['CKD (HCC 136-138)', '22,600', '20,114', '89.0%', '320', 'at-risk'],
    ['COPD (HCC 111-112)', '18,200', '16,926', '93.0%', '210', 'on-track'],
    ['Vascular (HCC 107-108)', '16,400', '15,416', '94.0%', '160', 'on-track'],
    ['Behavioral (HCC 57-60)', '24,800', '21,824', '88.0%', '420', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   PART D PERFORMANCE
   ═══════════════════════════════════════════════════════════════════ */

const maMtm: DashboardData = {
  greeting: 'MTM Program',
  subtitle: 'Medication Therapy Management — CMR completion, TMR volume, and program outcomes',
  kpis: [
    { label: 'CMR Completion', value: '92.1', prev: '88.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Eligible Members', value: '14,820', prev: '13,200', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'TMRs Completed', value: '48,200', prev: '41,600', icon: Pill, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Cost Savings', value: '$4.8M', prev: '$3.6M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'CMR Completion Rate — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(84 + i * 0.7).toFixed(1), Target: 90,
    })), areas: [
      { key: 'Target', color: CHART_COLORS.target, name: 'Target' },
      { key: 'Rate', color: CHART_COLORS.chart1, name: 'CMR Rate' },
    ] },
    { title: 'TMR Recommendations by Category', type: 'bar', data: [
      { cat: 'Drug Interaction', count: 8420 }, { cat: 'Adherence', count: 12800 },
      { cat: 'Cost Optimization', count: 9400 }, { cat: 'Dose Adjustment', count: 6200 },
      { cat: 'Therapy Gap', count: 7800 }, { cat: 'Deprescribing', count: 3580 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart3, name: 'Recommendations' }] },
  ],
  table: { title: 'MTM Program Detail', headers: ['Metric', 'Eligible', 'Completed', 'Rate', 'Interventions', 'Status'], rows: [
    ['Comprehensive Med Review (CMR)', '14,820', '13,653', '92.1%', '8,420', 'exceeding'],
    ['Targeted Med Review — Adherence', '24,600', '22,140', '90.0%', '12,800', 'on-track'],
    ['Targeted Med Review — Safety', '18,400', '16,928', '92.0%', '6,200', 'on-track'],
    ['Targeted Med Review — Cost', '12,800', '11,136', '87.0%', '9,400', 'improving'],
    ['Prescriber Outreach', '8,200', '6,888', '84.0%', '4,240', 'improving'],
    ['Member Follow-Up (90-day)', '13,653', '11,878', '87.0%', '3,580', 'on-track'],
  ] },
};

const maMedicationAdherence: DashboardData = {
  greeting: 'Medication Adherence',
  subtitle: 'Proportion of Days Covered (PDC) rates for three CMS-tracked drug classes',
  kpis: [
    { label: 'PDC — Diabetes', value: '77.1', prev: '74.6', icon: Pill, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'PDC — RAS Antagonists', value: '78.8', prev: '76.2', icon: Pill, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
    { label: 'PDC — Statins', value: '78.2', prev: '75.8', icon: Pill, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Non-Adherent Members', value: '18.4K', prev: '22.8K', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'PDC Rates — Monthly Progression', type: 'line', data: M12.map((m, i) => ({
      month: m, Diabetes: +(72 + i * 0.46).toFixed(1), RAS: +(73 + i * 0.53).toFixed(1), Statins: +(73 + i * 0.47).toFixed(1),
    })), lines: [
      { key: 'Diabetes', color: CHART_COLORS.chart2 },
      { key: 'RAS', color: CHART_COLORS.chart3 },
      { key: 'Statins', color: CHART_COLORS.chart1 },
    ] },
    { title: 'Adherence Distribution (PDC Buckets)', type: 'bar', data: [
      { bucket: '<50%', members: 8200 }, { bucket: '50-59%', members: 4800 },
      { bucket: '60-69%', members: 6400 }, { bucket: '70-79%', members: 12800 },
      { bucket: '80-89%', members: 28400 }, { bucket: '90%+', members: 42200 },
    ], bars: [{ key: 'members', color: CHART_COLORS.chart2, name: 'Members' }] },
  ],
  table: { title: 'Medication Adherence by Drug Class', headers: ['Drug Class', 'Eligible', 'Adherent (PDC≥80%)', 'PDC Rate', '4★ Cut', 'Status'], rows: [
    ['Diabetes Medications (MAD)', '48,200', '37,162', '77.1%', '82%', 'improving'],
    ['RAS Antagonists (MAH)', '62,400', '49,171', '78.8%', '82%', 'improving'],
    ['Statins (MAC)', '54,800', '42,854', '78.2%', '82%', 'improving'],
    ['Diabetes — New to Therapy', '8,400', '5,880', '70.0%', '82%', 'at-risk'],
    ['RAS — Non-adherent Outreach', '12,800', '7,680', '60.0%', '82%', 'at-risk'],
    ['Statins — Age 65+', '32,400', '26,244', '81.0%', '82%', 'on-track'],
  ] },
};

const maDir: DashboardData = {
  greeting: 'DIR Reporting',
  subtitle: 'Direct and Indirect Remuneration fee reporting and pharmacy reimbursement analysis',
  kpis: [
    { label: 'Total DIR Fees', value: '$42.8M', prev: '$38.4M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Pharmacy Rebates', value: '$28.6M', prev: '$24.2M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Net Cost Impact', value: '-$14.2M', prev: '-$14.2M', icon: TrendingDown, trend: 'down', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Reporting Compliance', value: '98.4', prev: '96.8', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'DIR Fee Components — Monthly ($M)', type: 'area', data: M12.map((m, i) => ({
      month: m, 'Pharmacy Fees': +(2.8 + i * 0.12).toFixed(1), Rebates: +(1.9 + i * 0.1).toFixed(1),
    })), areas: [
      { key: 'Pharmacy Fees', color: CHART_COLORS.chart4, name: 'Pharmacy Fees' },
      { key: 'Rebates', color: CHART_COLORS.chart1, name: 'Rebates' },
    ] },
    { title: 'DIR by Category ($M)', type: 'bar', data: [
      { cat: 'Performance Fees', value: 14.2 }, { cat: 'Network Rebates', value: 12.8 },
      { cat: 'Manufacturer Rebates', value: 8.4 }, { cat: 'Admin Fees', value: 4.2 },
      { cat: 'Quality Adjustments', value: 3.2 },
    ], bars: [{ key: 'value', color: CHART_COLORS.chart2, name: 'Amount ($M)' }] },
  ],
  table: { title: 'DIR Fee Detail by Category', headers: ['Category', 'Amount', '% of Total', 'YoY Change', 'Trend', 'Status'], rows: [
    ['Pharmacy Performance Fees', '$14.2M', '33.2%', '+$1.8M', 'Increasing', 'on-track'],
    ['Network Rebates', '$12.8M', '29.9%', '+$1.4M', 'Increasing', 'on-track'],
    ['Manufacturer Rebates', '$8.4M', '19.6%', '+$0.8M', 'Stable', 'on-track'],
    ['Administrative Fees', '$4.2M', '9.8%', '+$0.2M', 'Stable', 'on-track'],
    ['Quality-Based Adjustments', '$3.2M', '7.5%', '+$0.6M', 'Increasing', 'improving'],
  ] },
};

const maFormulary: DashboardData = {
  greeting: 'Formulary Performance',
  subtitle: 'Formulary adherence, generic dispensing rate, and therapeutic substitution outcomes',
  kpis: [
    { label: 'Formulary Adherence', value: '94.8', prev: '92.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Generic Dispensing', value: '89.2', prev: '87.6', icon: Pill, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Non-Formulary Rx', value: '5.2', prev: '7.6', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Cost Avoidance', value: '$12.4M', prev: '$9.8M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Formulary Adherence — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Adherence: +(91.4 + i * 0.31).toFixed(1), 'Generic Rate': +(86.8 + i * 0.22).toFixed(1),
    })), lines: [
      { key: 'Adherence', color: CHART_COLORS.chart1 },
      { key: 'Generic Rate', color: CHART_COLORS.chart2 },
    ] },
    { title: 'Non-Formulary Prescriptions by Therapeutic Class', type: 'bar', data: [
      { cls: 'Specialty', count: 2840 }, { cls: 'Diabetes', count: 1420 },
      { cls: 'Cardiovascular', count: 980 }, { cls: 'Behavioral', count: 1240 },
      { cls: 'Respiratory', count: 680 }, { cls: 'Other', count: 440 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Non-Formulary Rx' }] },
  ],
  table: { title: 'Formulary Performance by Drug Class', headers: ['Drug Class', 'Total Rx', 'Formulary %', 'Generic %', 'Cost Avoidance', 'Status'], rows: [
    ['Diabetes Medications', '142,800', '96.2%', '82.4%', '$2.8M', 'exceeding'],
    ['Cardiovascular / Statins', '184,200', '97.1%', '94.2%', '$4.2M', 'exceeding'],
    ['Antidepressants / BH', '86,400', '93.8%', '91.4%', '$1.8M', 'on-track'],
    ['Respiratory / COPD', '48,200', '91.2%', '78.6%', '$1.4M', 'improving'],
    ['Specialty Medications', '24,600', '84.6%', '12.4%', '$1.2M', 'at-risk'],
    ['Pain Management', '32,800', '95.4%', '88.2%', '$1.0M', 'on-track'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDICARE CARE GAPS
   ═══════════════════════════════════════════════════════════════════ */

const maGapsDashboard: DashboardData = {
  greeting: 'Gap Closure Dashboard',
  subtitle: 'Overall care gap closure metrics for Medicare Advantage population',
  kpis: [
    { label: 'Total Open Gaps', value: '42.8K', prev: '58.2K', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Closure Rate', value: '34.2', prev: '28.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Gaps / Member (Avg)', value: '1.4', prev: '1.7', icon: Target, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Revenue at Risk', value: '$12.8M', prev: '$16.4M', icon: DollarSign, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
  ],
  charts: [
    { title: 'Gap Closure Progress — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Open: Math.max(38000, 58200 - i * 1800), Closed: i * 1800,
    })), areas: [
      { key: 'Open', color: CHART_COLORS.chart4, name: 'Open' },
      { key: 'Closed', color: CHART_COLORS.chart1, name: 'Closed' },
    ] },
    { title: 'Gaps by Priority Tier', type: 'bar', data: [
      { tier: 'Critical (Star Impact)', gaps: 14200 }, { tier: 'High (Revenue)', gaps: 12400 },
      { tier: 'Medium', gaps: 9800 }, { tier: 'Low', gaps: 6400 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart4, name: 'Open Gaps' }] },
  ],
  table: { title: 'Gap Closure Summary by Domain', headers: ['Domain', 'Open Gaps', 'Closed (YTD)', 'Closure Rate', 'Revenue Impact', 'Status'], rows: [
    ['Prevention (BCS, COL, FLU)', '8,710', '4,820', '35.6%', '$3.2M', 'improving'],
    ['Chronic Disease (CBP, CDC)', '15,917', '6,840', '30.1%', '$4.8M', 'at-risk'],
    ['Medication Adherence (MAD, SPC)', '9,080', '4,210', '31.7%', '$2.4M', 'improving'],
    ['Behavioral Health (FUA, FMC)', '3,228', '980', '23.3%', '$1.2M', 'at-risk'],
    ['Access & Wellness (AWV)', '5,873', '3,420', '36.8%', '$1.2M', 'on-track'],
  ] },
};

const maGapsByMeasure: DashboardData = {
  greeting: 'Gaps by Measure',
  subtitle: 'Measure-level gap detail with star impact analysis and closure velocity',
  kpis: [
    { label: 'Measures Tracked', value: '13', prev: '12', icon: Clipboard, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'At 4-Star Target', value: '7', prev: '5', icon: Star, trend: 'up', suffix: '/13', color: CHART_COLORS.chart1 },
    { label: 'Highest Gap', value: 'CBP', prev: 'CBP', icon: AlertTriangle, trend: 'up', suffix: ' 8.7K', color: CHART_COLORS.chart5 },
    { label: 'Best Closure Velocity', value: 'CDC', prev: 'AWV', icon: Zap, trend: 'up', suffix: ' 8.3%/mo', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Open Gaps by Measure', type: 'bar', data: [
      { measure: 'CBP', gaps: 8677 }, { measure: 'SPC', gaps: 4811 },
      { measure: 'BCS', gaps: 4490 }, { measure: 'MAD', gaps: 4269 },
      { measure: 'CDC-Eye', gaps: 4120 }, { measure: 'COL', gaps: 4220 },
      { measure: 'FUA', gaps: 3228 }, { measure: 'CDC-A1c', gaps: 3120 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart4, name: 'Open Gaps' }] },
    { title: 'Closure Rate by Measure — 12mo', type: 'line', data: M12.map((m, i) => ({
      month: m, CBP: +(28 + i * 1.4).toFixed(1), BCS: +(32 + i * 1.2).toFixed(1),
      CDC: +(38 + i * 1.8).toFixed(1), MAD: +(30 + i * 1.6).toFixed(1),
    })), lines: [
      { key: 'CBP', color: CHART_COLORS.chart5 },
      { key: 'BCS', color: CHART_COLORS.chart4 },
      { key: 'CDC', color: CHART_COLORS.chart1 },
      { key: 'MAD', color: CHART_COLORS.chart2 },
    ] },
  ],
  table: { title: 'Measure-Level Gap Detail', headers: ['Measure', 'Domain', 'Open', 'Closure Rate', 'Star Impact', 'Revenue at Risk', 'Status'], rows: [
    ['CBP — Blood Pressure', 'Chronic', '8,677', '4.8%', '3★ → 4★', '$3.2M', 'at-risk'],
    ['BCS — Breast Cancer', 'Prevention', '4,490', '6.9%', '3★ → 4★', '$1.8M', 'improving'],
    ['SPC — Statin Therapy', 'Medication', '4,811', '7.9%', '3★ → 4★', '$2.1M', 'improving'],
    ['MAD — Med Adherence DM', 'Medication', '4,269', '6.8%', '3★ → 4★', '$1.6M', 'improving'],
    ['CDC-Eye — Retinal Exam', 'Chronic', '4,120', '5.4%', '3★ → 4★', '$1.1M', 'improving'],
    ['COL — Colorectal Screen', 'Prevention', '4,220', '7.2%', '5★', '$0.9M', 'exceeding'],
    ['FUA — ED Follow-Up', 'Access', '3,228', '4.3%', '2★ → 3★', '$1.4M', 'declining'],
    ['CDC-A1c — Diabetes', 'Chronic', '3,120', '8.3%', '4★', '$1.2M', 'on-track'],
  ] },
};

const maGapsOutreach: DashboardData = {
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

const maAwaVisits: DashboardData = {
  greeting: 'Annual Wellness Visits',
  subtitle: 'AWV completion rates, scheduling pipeline, and provider capacity',
  kpis: [
    { label: 'AWV Completion', value: '62.4', prev: '54.8', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Visits Completed', value: '124,800', prev: '108,400', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Scheduled (Pending)', value: '18,420', prev: '14,200', icon: Calendar, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'No-Show Rate', value: '8.4', prev: '11.2', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'AWV Completion — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Completed: Math.round(8400 + i * 1200), Target: Math.round(10000 + i * 800),
    })), areas: [
      { key: 'Target', color: CHART_COLORS.target, name: 'Target' },
      { key: 'Completed', color: CHART_COLORS.chart1, name: 'Completed' },
    ] },
    { title: 'AWV by Member Segment', type: 'bar', data: [
      { segment: 'Age 65-74', rate: 68 }, { segment: 'Age 75-84', rate: 58 },
      { segment: 'Age 85+', rate: 42 }, { segment: 'D-SNP', rate: 54 },
      { segment: 'New Members', rate: 38 }, { segment: 'Chronic 3+', rate: 72 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Completion %' }] },
  ],
  table: { title: 'AWV Performance by Region', headers: ['Region', 'Eligible', 'Completed', 'Rate', 'Scheduled', 'No-Show %', 'Status'], rows: [
    ['Region 1 — Northeast', '48,200', '32,776', '68.0%', '4,820', '6.2%', 'exceeding'],
    ['Region 2 — Southeast', '62,400', '38,688', '62.0%', '5,200', '8.4%', 'on-track'],
    ['Region 3 — Midwest', '42,800', '25,680', '60.0%', '3,840', '9.1%', 'on-track'],
    ['Region 4 — Southwest', '28,400', '16,188', '57.0%', '2,480', '10.2%', 'improving'],
    ['Region 5 — West', '18,200', '11,284', '62.0%', '2,080', '8.8%', 'on-track'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   EXPORT MAP
   ═══════════════════════════════════════════════════════════════════ */
export const MEDICARE_PROGRAM_DATA: Record<string, DashboardData> = {
  // MA Star Ratings
  'ma-improvement': maImprovement,
  'ma-cut-points': maCutPoints,
  // Medicare HEDIS
  'ma-hedis-hybrid': maHedisHybrid,
  'ma-hedis-supplemental': maHedisSupplemental,
  // Medicare CAHPS
  'ma-cahps-trending': maCahpsTrending,
  'ma-cti': maCti,
  // Medicare Risk Adjustment
  'ma-raf-scores': maRafScores,
  'ma-hcc-capture': maHccCapture,
  'ma-suspected-hcc': maSuspectedHcc,
  'ma-coding-accuracy': maCodingAccuracy,
  'ma-radv-readiness': maRadvReadiness,
  // Part D Performance
  'ma-mtm': maMtm,
  'ma-medication-adherence': maMedicationAdherence,
  'ma-dir': maDir,
  'ma-formulary': maFormulary,
  // Medicare Care Gaps
  'ma-gaps-dashboard': maGapsDashboard,
  'ma-gaps-by-measure': maGapsByMeasure,
  'ma-gaps-outreach': maGapsOutreach,
  'ma-awa-visits': maAwaVisits,
};
