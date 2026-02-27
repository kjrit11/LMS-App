import {
  Star,
  Gauge,
  MessageCircle,
  AlertTriangle,
  Target,
  CheckCircle2,
  DollarSign,
  Users,
  TrendingDown,
  TrendingUp,
  Heart,
  Activity,
  ShieldAlert,
  Stethoscope,
  FileText,
  BarChart3,
  Megaphone,
  MapPin,
  Eye,
  Flame,
  Focus,
  Scale,
  FileSearch,
  Sparkles,
  Layers,
  CircleDot,
  PieChart,
  Ruler,
  ShieldCheck,
  Timer,
  Percent,
  ArrowDownRight,
  ArrowUpRight,
  Zap,
  Clipboard,
  UserCheck,
  Phone,
  HeartPulse,
  Building2,
  Trophy,
  Network,
  Shield,
  Calendar,
  ClipboardList,
  Pill,
} from 'lucide-react';
import { COLORS, CHART_COLORS } from './tokens';
import type { DashboardData } from '@/types';

const M12 = ['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];

/* ═══════════════════════════════════════════════════════════════
   COMMERCIAL QUALITY MEASURES
   ═══════════════════════════════════════════════════════════════ */

/* ---------------------------------------------------------------
   1. commHedisCurrent → 'comm-hedis-current'
   HEDIS MY2025 — Commercial HEDIS rates
   --------------------------------------------------------------- */
const commHedisCurrent: DashboardData = {
  greeting: 'HEDIS MY2025',
  subtitle: 'Commercial HEDIS performance rates — Measurement Year 2025',
  kpis: [
    { label: 'HEDIS Composite', value: '81.2', prev: '78.6', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Measures at Goal', value: '28', prev: '24', icon: CheckCircle2, trend: 'up', suffix: '/36', color: CHART_COLORS.chart1 },
    { label: 'Measures Below 50th', value: '4', prev: '7', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Commercial Members', value: '241K', prev: '234K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'HEDIS Rates by Domain — Commercial',
      type: 'bar',
      data: [
        { domain: 'Prevention', rate: 84.1, target: 85, benchmark: 82 },
        { domain: 'Womens Health', rate: 79.6, target: 82, benchmark: 78 },
        { domain: 'Chronic Care', rate: 78.3, target: 80, benchmark: 76 },
        { domain: 'Behavioral', rate: 73.8, target: 78, benchmark: 72 },
        { domain: 'Access/Avail', rate: 88.2, target: 87, benchmark: 85 },
        { domain: 'Utilization', rate: 82.7, target: 83, benchmark: 80 },
      ],
      bars: [
        { key: 'rate', color: CHART_COLORS.chart2, name: 'Current Rate' },
        { key: 'benchmark', color: CHART_COLORS.chart3, name: 'NCQA 75th' },
      ],
    },
    {
      title: 'Year-over-Year HEDIS Composite Trend',
      type: 'line',
      data: [
        { year: '2021', Composite: 74.2, Target: 80 },
        { year: '2022', Composite: 76.1, Target: 80 },
        { year: '2023', Composite: 77.8, Target: 80 },
        { year: '2024', Composite: 78.6, Target: 82 },
        { year: '2025', Composite: 81.2, Target: 82 },
      ],
      lines: [
        { key: 'Composite', color: CHART_COLORS.chart2, name: 'HEDIS Composite' },
        { key: 'Target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
  ],
  table: {
    title: 'HEDIS Measures Below Goal — Commercial',
    headers: ['Measure', 'Current Rate', 'NCQA 75th', 'Gap', 'Trend'],
    rows: [
      ['Cervical Cancer Screening (CCS)', '72.4%', '78.0%', '-5.6%', 'improving'],
      ['Depression Screening (DSF)', '68.1%', '75.0%', '-6.9%', 'flat'],
      ['Chlamydia Screening (CHL)', '64.8%', '72.0%', '-7.2%', 'improving'],
      ['Follow-Up After ED Visit (FUA)', '55.3%', '62.0%', '-6.7%', 'declining'],
      ['Prenatal & Postpartum (PPC)', '76.2%', '82.0%', '-5.8%', 'improving'],
      ['Well-Child Visits (W30)', '71.9%', '78.0%', '-6.1%', 'flat'],
    ],
  },
};

/* ---------------------------------------------------------------
   2. commHedisTrending → 'comm-hedis-trending'
   HEDIS Trending — Commercial HEDIS trends
   --------------------------------------------------------------- */
const commHedisTrending: DashboardData = {
  greeting: 'HEDIS Trending',
  subtitle: 'Multi-year Commercial HEDIS trend analysis and projections',
  kpis: [
    { label: '3-Yr Improvement', value: '+4.8', prev: '+3.2', icon: TrendingUp, trend: 'up', suffix: 'pts', color: CHART_COLORS.chart1 },
    { label: 'Measures Improving', value: '29', prev: '25', icon: ArrowUpRight, trend: 'up', suffix: '/36', color: CHART_COLORS.chart2 },
    { label: 'Measures Declining', value: '3', prev: '5', icon: ArrowDownRight, trend: 'down', suffix: '/36', color: CHART_COLORS.chart5 },
    { label: 'Projected MY2026', value: '83.1', prev: '81.2', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
  ],
  charts: [
    {
      title: 'Prevention Domain Trending — 5yr',
      type: 'line',
      data: [
        { year: '2021', BCS: 72.1, CCS: 66.8, CHL: 58.4, WCV: 68.3 },
        { year: '2022', BCS: 73.8, CCS: 68.2, CHL: 60.1, WCV: 69.7 },
        { year: '2023', BCS: 75.4, CCS: 69.9, CHL: 62.0, WCV: 71.2 },
        { year: '2024', BCS: 77.2, CCS: 71.4, CHL: 63.5, WCV: 71.9 },
        { year: '2025', BCS: 79.1, CCS: 72.4, CHL: 64.8, WCV: 73.4 },
      ],
      lines: [
        { key: 'BCS', color: CHART_COLORS.chart2, name: 'Breast Cancer Screening' },
        { key: 'CCS', color: CHART_COLORS.chart1, name: 'Cervical Cancer Screening' },
        { key: 'CHL', color: CHART_COLORS.chart6, name: 'Chlamydia Screening' },
        { key: 'WCV', color: CHART_COLORS.chart3, name: 'Well-Child Visits' },
      ],
    },
    {
      title: 'Chronic Care Domain Trending — 5yr',
      type: 'area',
      data: [
        { year: '2021', Diabetes: 70.2, Hypertension: 68.4, Asthma: 72.1 },
        { year: '2022', Diabetes: 72.0, Hypertension: 70.1, Asthma: 73.4 },
        { year: '2023', Diabetes: 74.1, Hypertension: 72.3, Asthma: 74.8 },
        { year: '2024', Diabetes: 75.8, Hypertension: 73.9, Asthma: 76.1 },
        { year: '2025', Diabetes: 77.6, Hypertension: 75.2, Asthma: 77.5 },
      ],
      areas: [
        { key: 'Diabetes', color: CHART_COLORS.chart2, name: 'Diabetes Mgmt' },
        { key: 'Hypertension', color: CHART_COLORS.chart1, name: 'BP Control' },
        { key: 'Asthma', color: CHART_COLORS.chart4, name: 'Asthma Mgmt' },
      ],
    },
  ],
  table: {
    title: 'Fastest Improving Measures — Commercial',
    headers: ['Measure', 'MY2023', 'MY2024', 'MY2025', '2-Yr Change', 'Trajectory'],
    rows: [
      ['Adult BMI Assessment (ABA)', '74.1%', '78.3%', '83.2%', '+9.1 pts', 'accelerating'],
      ['Depression Remission (DRR)', '32.4%', '36.8%', '41.2%', '+8.8 pts', 'steady'],
      ['Breast Cancer Screening (BCS)', '72.1%', '77.2%', '79.1%', '+7.0 pts', 'steady'],
      ['Childhood Immunizations (CIS)', '68.9%', '72.4%', '75.6%', '+6.7 pts', 'accelerating'],
      ['Prenatal Care (PPC)', '70.8%', '73.5%', '76.2%', '+5.4 pts', 'steady'],
      ['Diabetes A1c Control (CDC)', '71.4%', '74.6%', '77.6%', '+6.2 pts', 'accelerating'],
    ],
  },
};

/* ---------------------------------------------------------------
   3. commQrs → 'comm-qrs'
   QHP Quality Rating System
   --------------------------------------------------------------- */
const commQrs: DashboardData = {
  greeting: 'QHP Quality Rating (QRS)',
  subtitle: 'Qualified Health Plan Quality Rating System — Exchange performance',
  kpis: [
    { label: 'QRS Overall Rating', value: '3.5', prev: '3.0', icon: Star, trend: 'up', suffix: '★', color: CHART_COLORS.chart1 },
    { label: 'Clinical Quality', value: '78.4', prev: '74.8', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Member Experience', value: '76.2', prev: '73.1', icon: Heart, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Plan Efficiency', value: '81.7', prev: '79.4', icon: Zap, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'QRS Domain Scores — Current Year',
      type: 'bar',
      data: [
        { domain: 'Clinical Quality', score: 78.4, benchmark: 74.0 },
        { domain: 'Member Experience', score: 76.2, benchmark: 72.0 },
        { domain: 'Plan Efficiency', score: 81.7, benchmark: 78.0 },
        { domain: 'Access to Care', score: 84.1, benchmark: 80.0 },
        { domain: 'Care Coordination', score: 72.8, benchmark: 70.0 },
      ],
      bars: [
        { key: 'score', color: CHART_COLORS.chart2, name: 'Plan Score' },
        { key: 'benchmark', color: CHART_COLORS.chart3, name: 'National Avg' },
      ],
    },
    {
      title: 'QRS Rating Trend — 5yr',
      type: 'line',
      data: [
        { year: '2021', Overall: 2.5, Clinical: 2.5, Experience: 2.0 },
        { year: '2022', Overall: 3.0, Clinical: 3.0, Experience: 2.5 },
        { year: '2023', Overall: 3.0, Clinical: 3.0, Experience: 3.0 },
        { year: '2024', Overall: 3.0, Clinical: 3.5, Experience: 3.0 },
        { year: '2025', Overall: 3.5, Clinical: 3.5, Experience: 3.5 },
      ],
      lines: [
        { key: 'Overall', color: CHART_COLORS.chart1, name: 'Overall Rating' },
        { key: 'Clinical', color: CHART_COLORS.chart2, name: 'Clinical Quality' },
        { key: 'Experience', color: CHART_COLORS.chart6, name: 'Member Experience' },
      ],
    },
  ],
  table: {
    title: 'QRS Measure Performance Detail',
    headers: ['Measure', 'Plan Rate', 'National Avg', 'Rating', 'Improvement Opp.'],
    rows: [
      ['Breast Cancer Screening', '79.1%', '75.2%', '4 ★', 'Low'],
      ['Colorectal Cancer Screening', '72.8%', '68.4%', '3 ★', 'Medium'],
      ['Diabetes A1c Control', '77.6%', '72.1%', '4 ★', 'Low'],
      ['Depression Screening', '68.1%', '64.8%', '3 ★', 'High'],
      ['Plan All-Cause Readmissions', '10.2%', '11.8%', '4 ★', 'Low'],
      ['Getting Care Quickly', '76.2%', '73.4%', '3 ★', 'Medium'],
      ['Customer Service', '82.4%', '78.6%', '4 ★', 'Low'],
    ],
  },
};

/* ---------------------------------------------------------------
   4. commNcqaAccreditation → 'comm-ncqa-accreditation'
   NCQA Accreditation — Commercial
   --------------------------------------------------------------- */
const commNcqaAccreditation: DashboardData = {
  greeting: 'NCQA Accreditation',
  subtitle: 'Commercial NCQA accreditation status and standards compliance',
  kpis: [
    { label: 'Accreditation Status', value: 'Excellent', prev: 'Commendable', icon: ShieldCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Standards Met', value: '57', prev: '54', icon: CheckCircle2, trend: 'up', suffix: '/60', color: CHART_COLORS.chart2 },
    { label: 'Overall Score', value: '92.4', prev: '88.7', icon: Star, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Next Survey Due', value: 'Mar 2027', prev: 'Mar 2024', icon: Calendar, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'NCQA Standard Category Scores',
      type: 'bar',
      data: [
        { category: 'Quality Mgmt', score: 94.2, threshold: 85 },
        { category: 'Utilization Mgmt', score: 91.8, threshold: 85 },
        { category: 'Credentialing', score: 96.1, threshold: 85 },
        { category: 'Member Rights', score: 93.4, threshold: 85 },
        { category: 'Member Connect', score: 88.7, threshold: 85 },
        { category: 'Population Health', score: 90.3, threshold: 85 },
      ],
      bars: [
        { key: 'score', color: CHART_COLORS.chart2, name: 'Plan Score' },
        { key: 'threshold', color: CHART_COLORS.chart4, name: 'Threshold' },
      ],
    },
    {
      title: 'Accreditation Score Trend',
      type: 'line',
      data: [
        { cycle: '2018', Score: 82.1, Threshold: 85 },
        { cycle: '2020', Score: 85.4, Threshold: 85 },
        { cycle: '2022', Score: 88.7, Threshold: 85 },
        { cycle: '2024', Score: 92.4, Threshold: 85 },
      ],
      lines: [
        { key: 'Score', color: CHART_COLORS.chart2, name: 'Overall Score' },
        { key: 'Threshold', color: CHART_COLORS.chart4, name: 'Excellent Threshold' },
      ],
    },
  ],
  table: {
    title: 'Standards Requiring Improvement',
    headers: ['Standard', 'Category', 'Score', 'Threshold', 'Action Needed'],
    rows: [
      ['Complex Case Mgmt (UM 9)', 'Utilization Mgmt', '86.2%', '85%', 'Process documentation'],
      ['Language Access (MR 4)', 'Member Rights', '84.8%', '85%', 'Interpreter availability'],
      ['Digital Access (MC 7)', 'Member Connect', '83.1%', '85%', 'Portal enhancements'],
      ['Behavioral Integration (QM 12)', 'Quality Mgmt', '87.4%', '90%', 'Workflow integration'],
      ['Delegation Oversight (CR 6)', 'Credentialing', '88.9%', '90%', 'Audit schedule'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   COMMERCIAL CAHPS
   ═══════════════════════════════════════════════════════════════ */

/* ---------------------------------------------------------------
   5. commCahpsSurvey → 'comm-cahps-survey'
   CAHPS Survey Results — Commercial member satisfaction
   --------------------------------------------------------------- */
const commCahpsSurvey: DashboardData = {
  greeting: 'CAHPS Survey Results',
  subtitle: 'Commercial member satisfaction survey performance — MY2025',
  kpis: [
    { label: 'Overall Satisfaction', value: '82.1', prev: '79.4', icon: Star, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Getting Needed Care', value: '84.7', prev: '82.1', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Getting Care Quickly', value: '78.3', prev: '76.8', icon: Timer, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
    { label: 'Customer Service', value: '85.2', prev: '82.6', icon: Phone, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
  ],
  charts: [
    {
      title: 'CAHPS Composite Scores — Commercial',
      type: 'bar',
      data: [
        { composite: 'Overall Rating', score: 82.1, benchmark: 78.4 },
        { composite: 'Getting Needed Care', score: 84.7, benchmark: 80.2 },
        { composite: 'Getting Care Quickly', score: 78.3, benchmark: 76.1 },
        { composite: 'Health Plan Info', score: 80.6, benchmark: 77.3 },
        { composite: 'Customer Service', score: 85.2, benchmark: 81.8 },
        { composite: 'Coordination of Care', score: 76.9, benchmark: 74.2 },
      ],
      bars: [
        { key: 'score', color: CHART_COLORS.chart2, name: 'Plan Score' },
        { key: 'benchmark', color: CHART_COLORS.chart3, name: 'NCQA 75th' },
      ],
    },
    {
      title: 'Monthly Member Satisfaction Trend',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        Satisfaction: +(78.0 + i * 0.38 + Math.random() * 1.2).toFixed(1),
        Target: 82,
      })),
      lines: [
        { key: 'Satisfaction', color: CHART_COLORS.chart2, name: 'Overall Satisfaction' },
        { key: 'Target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
  ],
  table: {
    title: 'CAHPS Improvement Opportunities',
    headers: ['Composite', 'Plan Score', 'NCQA 75th', 'Gap', 'Priority'],
    rows: [
      ['Coordination of Care', '76.9%', '80.0%', '-3.1%', 'High'],
      ['Getting Care Quickly', '78.3%', '81.0%', '-2.7%', 'High'],
      ['Health Plan Info', '80.6%', '82.5%', '-1.9%', 'Medium'],
      ['Rating of Specialist', '79.4%', '81.8%', '-2.4%', 'Medium'],
      ['Rating of All Health Care', '80.2%', '82.0%', '-1.8%', 'Medium'],
      ['Shared Decision Making', '74.1%', '78.0%', '-3.9%', 'High'],
    ],
  },
};

/* ---------------------------------------------------------------
   6. commCahpsTrending → 'comm-cahps-trending'
   CAHPS Trending — Commercial CAHPS trends
   --------------------------------------------------------------- */
const commCahpsTrending: DashboardData = {
  greeting: 'CAHPS Trending',
  subtitle: 'Multi-year Commercial CAHPS trend analysis and benchmarking',
  kpis: [
    { label: '3-Yr Satisfaction Gain', value: '+5.2', prev: '+3.8', icon: TrendingUp, trend: 'up', suffix: 'pts', color: CHART_COLORS.chart1 },
    { label: 'Composites Improving', value: '7', prev: '5', icon: ArrowUpRight, trend: 'up', suffix: '/8', color: CHART_COLORS.chart2 },
    { label: 'Composites Declining', value: '1', prev: '2', icon: ArrowDownRight, trend: 'down', suffix: '/8', color: CHART_COLORS.chart5 },
    { label: 'Projected MY2026', value: '83.8', prev: '82.1', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
  ],
  charts: [
    {
      title: 'Overall Satisfaction Trend — 5yr',
      type: 'line',
      data: [
        { year: '2021', Plan: 74.8, 'NCQA 50th': 76.0, 'NCQA 75th': 80.0 },
        { year: '2022', Plan: 76.2, 'NCQA 50th': 76.5, 'NCQA 75th': 80.5 },
        { year: '2023', Plan: 76.9, 'NCQA 50th': 77.0, 'NCQA 75th': 81.0 },
        { year: '2024', Plan: 79.4, 'NCQA 50th': 77.5, 'NCQA 75th': 81.5 },
        { year: '2025', Plan: 82.1, 'NCQA 50th': 78.0, 'NCQA 75th': 82.0 },
      ],
      lines: [
        { key: 'Plan', color: CHART_COLORS.chart2, name: 'Plan Score' },
        { key: 'NCQA 50th', color: CHART_COLORS.chart4, name: 'NCQA 50th %ile' },
        { key: 'NCQA 75th', color: CHART_COLORS.chart1, name: 'NCQA 75th %ile' },
      ],
    },
    {
      title: 'Composite Score Changes — YoY',
      type: 'bar',
      data: [
        { composite: 'Overall Rating', change: 2.7 },
        { composite: 'Needed Care', change: 2.6 },
        { composite: 'Care Quickly', change: 1.5 },
        { composite: 'Plan Info', change: 1.8 },
        { composite: 'Customer Svc', change: 2.6 },
        { composite: 'Coordination', change: 1.2 },
        { composite: 'Shared Decisions', change: -0.4 },
      ],
      bars: [{ key: 'change', color: CHART_COLORS.chart2, name: 'YoY Change (pts)' }],
    },
  ],
  table: {
    title: 'CAHPS 5-Year Composite Trends',
    headers: ['Composite', 'MY2021', 'MY2023', 'MY2025', '4-Yr Change', 'Direction'],
    rows: [
      ['Overall Satisfaction', '74.8%', '76.9%', '82.1%', '+7.3 pts', 'accelerating'],
      ['Getting Needed Care', '79.2%', '81.4%', '84.7%', '+5.5 pts', 'steady'],
      ['Getting Care Quickly', '74.1%', '75.8%', '78.3%', '+4.2 pts', 'steady'],
      ['Customer Service', '79.8%', '81.2%', '85.2%', '+5.4 pts', 'accelerating'],
      ['Health Plan Info', '76.1%', '78.2%', '80.6%', '+4.5 pts', 'steady'],
      ['Coordination of Care', '73.4%', '74.8%', '76.9%', '+3.5 pts', 'steady'],
    ],
  },
};

/* ---------------------------------------------------------------
   7. commNps → 'comm-nps'
   Net Promoter Score — NPS tracking and analysis
   --------------------------------------------------------------- */
const commNps: DashboardData = {
  greeting: 'Net Promoter Score',
  subtitle: 'Commercial NPS tracking, segmentation, and driver analysis',
  kpis: [
    { label: 'Current NPS', value: '42', prev: '36', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Promoters', value: '58.4', prev: '54.1', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Detractors', value: '16.2', prev: '18.4', icon: TrendingDown, trend: 'down', suffix: '%', color: CHART_COLORS.chart5 },
    { label: 'Response Rate', value: '34.8', prev: '31.2', icon: MessageCircle, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'NPS Trend — Rolling 12 Months',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        NPS: +(34 + i * 0.72 + Math.random() * 2).toFixed(0),
        Target: 45,
      })),
      lines: [
        { key: 'NPS', color: CHART_COLORS.chart2, name: 'NPS Score' },
        { key: 'Target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
    {
      title: 'NPS by Member Segment',
      type: 'bar',
      data: [
        { segment: 'Individual', nps: 38 },
        { segment: 'Small Group', nps: 44 },
        { segment: 'Large Group', nps: 48 },
        { segment: 'Exchange', nps: 32 },
        { segment: 'Self-Insured', nps: 46 },
      ],
      bars: [{ key: 'nps', color: CHART_COLORS.chart2, name: 'NPS Score' }],
    },
  ],
  table: {
    title: 'NPS Drivers — Top Themes from Comments',
    headers: ['Theme', 'Mentions', 'Impact on NPS', 'Sentiment', 'Trend'],
    rows: [
      ['Provider Network Access', '2,847', '+8.4 pts', 'mixed', 'improving'],
      ['Claims Processing Speed', '2,214', '+6.2 pts', 'positive', 'stable'],
      ['Premium Value', '1,968', '-4.8 pts', 'negative', 'declining'],
      ['Digital Tools/Portal', '1,742', '+5.1 pts', 'positive', 'improving'],
      ['Customer Service Quality', '1,523', '+7.3 pts', 'positive', 'improving'],
      ['Prior Authorization', '1,341', '-6.7 pts', 'negative', 'improving'],
      ['Prescription Coverage', '1,128', '-3.2 pts', 'mixed', 'stable'],
    ],
  },
};

/* ---------------------------------------------------------------
   8. commMemberComplaints → 'comm-member-complaints'
   Complaints & Appeals — Commercial complaints
   --------------------------------------------------------------- */
const commMemberComplaints: DashboardData = {
  greeting: 'Complaints & Appeals',
  subtitle: 'Commercial member complaint tracking, appeals, and resolution analysis',
  kpis: [
    { label: 'Complaint Rate', value: '1.82', prev: '2.14', icon: ShieldAlert, trend: 'down', suffix: '/1K', color: CHART_COLORS.chart1 },
    { label: 'Avg Resolution Time', value: '8.4', prev: '11.2', icon: Timer, trend: 'down', suffix: 'days', color: CHART_COLORS.chart2 },
    { label: 'Appeals Overturned', value: '22.1', prev: '26.8', icon: Scale, trend: 'down', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Open Complaints', value: '347', prev: '412', icon: FileText, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    {
      title: 'Monthly Complaint Volume — Commercial',
      type: 'area',
      data: M12.map((m, i) => ({
        month: m,
        Complaints: Math.round(520 - i * 14 + Math.random() * 30),
        Appeals: Math.round(185 - i * 6 + Math.random() * 15),
      })),
      areas: [
        { key: 'Complaints', color: CHART_COLORS.chart5, name: 'Complaints' },
        { key: 'Appeals', color: CHART_COLORS.chart4, name: 'Appeals' },
      ],
    },
    {
      title: 'Complaints by Category',
      type: 'bar',
      data: [
        { category: 'Claims/Billing', count: 142 },
        { category: 'Access/Network', count: 98 },
        { category: 'Prior Auth', count: 87 },
        { category: 'Customer Service', count: 64 },
        { category: 'Rx Coverage', count: 58 },
        { category: 'Quality of Care', count: 41 },
      ],
      bars: [{ key: 'count', color: CHART_COLORS.chart5, name: 'Open Complaints' }],
    },
  ],
  table: {
    title: 'Top Complaint Drivers — Commercial',
    headers: ['Category', 'Volume', 'Avg Days to Resolve', 'Resolved Rate', 'Trend'],
    rows: [
      ['Claims Processing Errors', '142', '6.8 days', '94.2%', 'improving'],
      ['Network Access Issues', '98', '12.4 days', '87.6%', 'flat'],
      ['Prior Authorization Delays', '87', '14.1 days', '82.3%', 'improving'],
      ['Customer Service Quality', '64', '4.2 days', '96.8%', 'improving'],
      ['Prescription Coverage Denials', '58', '9.7 days', '88.4%', 'flat'],
      ['Quality of Care Concerns', '41', '18.3 days', '78.1%', 'declining'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   EMPLOYER & GROUP PERFORMANCE
   ═══════════════════════════════════════════════════════════════ */

/* ---------------------------------------------------------------
   9. commEmployerScorecard → 'comm-employer-scorecard'
   Employer Scorecards — employer group performance
   --------------------------------------------------------------- */
const commEmployerScorecard: DashboardData = {
  greeting: 'Employer Scorecards',
  subtitle: 'Commercial employer group performance and engagement metrics',
  kpis: [
    { label: 'Avg Employer Score', value: '84.2', prev: '81.6', icon: Building2, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Groups Above Goal', value: '72', prev: '64', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Employer Retention', value: '94.8', prev: '93.1', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Active Employer Groups', value: '1,247', prev: '1,189', icon: Building2, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'Employer Group Score Distribution',
      type: 'bar',
      data: [
        { tier: '<70%', groups: 68 },
        { tier: '70-79%', groups: 187 },
        { tier: '80-89%', groups: 524 },
        { tier: '90-95%', groups: 348 },
        { tier: '>95%', groups: 120 },
      ],
      bars: [{ key: 'groups', color: CHART_COLORS.chart2, name: 'Employer Groups' }],
    },
    {
      title: 'Avg Employer Score Trend — Monthly',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        Score: +(80.4 + i * 0.34 + Math.random() * 0.8).toFixed(1),
        Target: 85,
      })),
      lines: [
        { key: 'Score', color: CHART_COLORS.chart2, name: 'Avg Score' },
        { key: 'Target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
  ],
  table: {
    title: 'Top Employer Groups by Score',
    headers: ['Employer Group', 'Members', 'Score', 'Utilization', 'Retention'],
    rows: [
      ['Acme Manufacturing', '4,812', '96.4%', 'Below Avg', '98.2%'],
      ['TechCorp Inc.', '3,247', '95.1%', 'Average', '97.8%'],
      ['Metro Health Systems', '2,891', '94.8%', 'Average', '96.4%'],
      ['Pacific Financial Group', '2,478', '93.2%', 'Below Avg', '95.1%'],
      ['Redwood Education Dist.', '2,134', '92.7%', 'Above Avg', '97.2%'],
      ['Summit Energy Corp.', '1,968', '91.4%', 'Average', '94.8%'],
      ['Harbor Logistics Inc.', '1,742', '90.8%', 'Above Avg', '93.6%'],
    ],
  },
};

/* ---------------------------------------------------------------
   10. commGroupUtilization → 'comm-group-utilization'
   Group Utilization — utilization by employer group
   --------------------------------------------------------------- */
const commGroupUtilization: DashboardData = {
  greeting: 'Group Utilization',
  subtitle: 'Utilization patterns and cost analysis by employer group',
  kpis: [
    { label: 'Avg PMPM', value: '$412', prev: '$428', icon: DollarSign, trend: 'down', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'ER Rate (per 1K)', value: '128', prev: '141', icon: Activity, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Admit Rate (per 1K)', value: '42.1', prev: '45.8', icon: HeartPulse, trend: 'down', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Rx PMPM', value: '$124', prev: '$131', icon: Pill, trend: 'down', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'PMPM Cost Trend by Service Category',
      type: 'area',
      data: M12.map((m, i) => ({
        month: m,
        Inpatient: Math.round(142 - i * 1.2 + Math.random() * 6),
        Outpatient: Math.round(128 + i * 0.4 + Math.random() * 4),
        Professional: Math.round(96 - i * 0.3 + Math.random() * 3),
        Pharmacy: Math.round(124 - i * 0.6 + Math.random() * 4),
      })),
      areas: [
        { key: 'Inpatient', color: CHART_COLORS.chart5, name: 'Inpatient' },
        { key: 'Outpatient', color: CHART_COLORS.chart2, name: 'Outpatient' },
        { key: 'Professional', color: CHART_COLORS.chart1, name: 'Professional' },
        { key: 'Pharmacy', color: CHART_COLORS.chart6, name: 'Pharmacy' },
      ],
    },
    {
      title: 'Top Utilization Drivers by Group Size',
      type: 'bar',
      data: [
        { size: '<100', pmpm: 448, erRate: 152 },
        { size: '100-500', pmpm: 421, erRate: 134 },
        { size: '500-1K', pmpm: 398, erRate: 121 },
        { size: '1K-5K', pmpm: 387, erRate: 118 },
        { size: '>5K', pmpm: 372, erRate: 108 },
      ],
      bars: [
        { key: 'pmpm', color: CHART_COLORS.chart2, name: 'PMPM ($)' },
      ],
    },
  ],
  table: {
    title: 'Employer Groups — Highest Utilization',
    headers: ['Employer Group', 'Members', 'PMPM', 'ER/1K', 'IP Admits/1K', 'Trend'],
    rows: [
      ['Bayshore Construction', '824', '$542', '198', '68.4', 'worsening'],
      ['Valley Manufacturing', '1,247', '$498', '174', '58.2', 'flat'],
      ['Westside Hospitality', '642', '$487', '168', '54.1', 'improving'],
      ['Mountain Retail Group', '1,812', '$472', '162', '52.8', 'flat'],
      ['Coastal Food Services', '534', '$468', '158', '51.4', 'improving'],
      ['River Transport Inc.', '948', '$456', '151', '48.7', 'improving'],
    ],
  },
};

/* ---------------------------------------------------------------
   11. commWellnessPrograms → 'comm-wellness-programs'
   Wellness Programs — employer wellness program ROI
   --------------------------------------------------------------- */
const commWellnessPrograms: DashboardData = {
  greeting: 'Wellness Programs',
  subtitle: 'Employer wellness program participation, outcomes, and ROI analysis',
  kpis: [
    { label: 'Program Participation', value: '64.2', prev: '58.7', icon: Users, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Wellness ROI', value: '2.8', prev: '2.4', icon: DollarSign, trend: 'up', suffix: ':1', color: CHART_COLORS.chart1 },
    { label: 'Health Risk Reduction', value: '18.4', prev: '14.2', icon: TrendingDown, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Programs Active', value: '12', prev: '9', icon: Sparkles, trend: 'up', suffix: '', color: CHART_COLORS.chart6 },
  ],
  charts: [
    {
      title: 'Wellness Program Participation Trend',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        Participation: +(56.1 + i * 0.74 + Math.random() * 1.5).toFixed(1),
        Target: 65,
      })),
      lines: [
        { key: 'Participation', color: CHART_COLORS.chart2, name: 'Participation Rate' },
        { key: 'Target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
    {
      title: 'ROI by Wellness Program Type',
      type: 'bar',
      data: [
        { program: 'Biometric Screen', roi: 3.2, participation: 72 },
        { program: 'Tobacco Cessation', roi: 4.1, participation: 28 },
        { program: 'Weight Mgmt', roi: 2.4, participation: 34 },
        { program: 'Stress Mgmt', roi: 1.8, participation: 42 },
        { program: 'Fitness Challenge', roi: 2.1, participation: 58 },
        { program: 'Flu Vaccination', roi: 3.8, participation: 68 },
      ],
      bars: [
        { key: 'roi', color: CHART_COLORS.chart1, name: 'ROI Ratio' },
      ],
    },
  ],
  table: {
    title: 'Wellness Programs — Performance Summary',
    headers: ['Program', 'Participants', 'Completion', 'Cost Savings', 'ROI', 'Status'],
    rows: [
      ['Annual Biometric Screening', '154,248', '72.4%', '$4.2M', '3.2:1', 'active'],
      ['Tobacco Cessation', '12,847', '48.2%', '$3.8M', '4.1:1', 'active'],
      ['Weight Management', '18,412', '42.1%', '$2.1M', '2.4:1', 'active'],
      ['Stress & Resilience', '22,148', '58.4%', '$1.4M', '1.8:1', 'active'],
      ['Fitness Challenge', '38,742', '64.8%', '$1.8M', '2.1:1', 'active'],
      ['Flu Vaccination Incentive', '163,824', '68.1%', '$3.6M', '3.8:1', 'active'],
      ['Diabetes Prevention (DPP)', '8,247', '52.4%', '$2.8M', '3.4:1', 'expanding'],
    ],
  },
};

/* ---------------------------------------------------------------
   12. commDiseaseMgmt → 'comm-disease-mgmt'
   Disease Management — Commercial disease management
   --------------------------------------------------------------- */
const commDiseaseMgmt: DashboardData = {
  greeting: 'Disease Management',
  subtitle: 'Commercial disease management program outcomes and enrollment',
  kpis: [
    { label: 'DM Enrollment', value: '28,412', prev: '24,847', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Engagement Rate', value: '72.4', prev: '68.1', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'ER Avoidance', value: '1,847', prev: '1,424', icon: Activity, trend: 'up', suffix: 'visits', color: CHART_COLORS.chart1 },
    { label: 'Cost Savings', value: '$14.2M', prev: '$11.8M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'DM Enrollment by Condition — Commercial',
      type: 'bar',
      data: [
        { condition: 'Diabetes', enrolled: 8412, eligible: 12840 },
        { condition: 'Asthma', enrolled: 6247, eligible: 8920 },
        { condition: 'Hypertension', enrolled: 5842, eligible: 9140 },
        { condition: 'Heart Disease', enrolled: 3214, eligible: 4680 },
        { condition: 'Depression', enrolled: 2847, eligible: 5210 },
        { condition: 'COPD', enrolled: 1850, eligible: 2810 },
      ],
      bars: [
        { key: 'enrolled', color: CHART_COLORS.chart2, name: 'Enrolled' },
        { key: 'eligible', color: CHART_COLORS.chart3, name: 'Eligible' },
      ],
    },
    {
      title: 'DM Cost Impact — Rolling 12mo',
      type: 'area',
      data: M12.map((m, i) => ({
        month: m,
        Savings: +(0.8 + i * 0.12 + Math.random() * 0.15).toFixed(2),
        Investment: +(0.42 + Math.random() * 0.04).toFixed(2),
      })),
      areas: [
        { key: 'Savings', color: CHART_COLORS.chart1, name: 'Cost Savings ($M)' },
        { key: 'Investment', color: CHART_COLORS.chart2, name: 'Program Cost ($M)' },
      ],
    },
  ],
  table: {
    title: 'Disease Management Program Outcomes',
    headers: ['Program', 'Enrolled', 'Engagement', 'ER Reduction', 'Cost Savings', 'ROI'],
    rows: [
      ['Diabetes Management', '8,412', '78.4%', '-24.1%', '$4.8M', '3.1:1'],
      ['Asthma Control', '6,247', '74.2%', '-31.2%', '$3.2M', '2.8:1'],
      ['Hypertension Mgmt', '5,842', '68.1%', '-18.4%', '$2.4M', '2.2:1'],
      ['Cardiac Rehab', '3,214', '82.1%', '-28.7%', '$2.1M', '3.4:1'],
      ['Depression Support', '2,847', '62.4%', '-14.2%', '$1.2M', '1.8:1'],
      ['COPD Management', '1,850', '71.8%', '-22.8%', '$0.5M', '2.4:1'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   PREVENTIVE & WELLNESS
   ═══════════════════════════════════════════════════════════════ */

/* ---------------------------------------------------------------
   13. commPreventiveScreen → 'comm-preventive-screen'
   Preventive Screenings — preventive screening rates
   --------------------------------------------------------------- */
const commPreventiveScreen: DashboardData = {
  greeting: 'Preventive Screenings',
  subtitle: 'Commercial preventive screening rates, gaps, and completion analysis',
  kpis: [
    { label: 'Overall Screening Rate', value: '74.8', prev: '71.2', icon: Eye, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Members Fully Current', value: '142K', prev: '131K', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Screenings This Month', value: '18,247', prev: '16,412', icon: Clipboard, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Overdue Screenings', value: '38,412', prev: '44,820', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    {
      title: 'Screening Rates by Type — Commercial',
      type: 'bar',
      data: [
        { screening: 'Annual Physical', rate: 82.4, target: 85 },
        { screening: 'Breast Cancer', rate: 79.1, target: 82 },
        { screening: 'Cervical Cancer', rate: 72.4, target: 78 },
        { screening: 'Colorectal', rate: 68.2, target: 75 },
        { screening: 'Cholesterol', rate: 78.4, target: 80 },
        { screening: 'Diabetes (A1c)', rate: 76.8, target: 80 },
      ],
      bars: [
        { key: 'rate', color: CHART_COLORS.chart2, name: 'Current Rate' },
        { key: 'target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
    {
      title: 'Monthly Screening Completions',
      type: 'area',
      data: M12.map((m, i) => ({
        month: m,
        Completed: Math.round(14200 + i * 380 + Math.random() * 800),
        Target: 16500,
      })),
      areas: [
        { key: 'Completed', color: CHART_COLORS.chart2, name: 'Completed' },
        { key: 'Target', color: CHART_COLORS.target, name: 'Monthly Target' },
      ],
    },
  ],
  table: {
    title: 'Screening Gaps by Demographic',
    headers: ['Demographic', 'Population', 'Screening Rate', 'Gap Rate', 'Priority'],
    rows: [
      ['Males 40-49', '28,412', '62.4%', '37.6%', 'High'],
      ['Females 21-29', '34,247', '64.8%', '35.2%', 'High'],
      ['Males 30-39', '42,148', '68.2%', '31.8%', 'Medium'],
      ['Females 50-64', '18,412', '78.4%', '21.6%', 'Medium'],
      ['Males 50-64', '16,847', '72.1%', '27.9%', 'Medium'],
      ['Females 30-39', '38,742', '74.2%', '25.8%', 'Low'],
    ],
  },
};

/* ---------------------------------------------------------------
   14. commImmunizations → 'comm-immunizations'
   Adult Immunizations — adult immunization rates
   --------------------------------------------------------------- */
const commImmunizations: DashboardData = {
  greeting: 'Adult Immunizations',
  subtitle: 'Commercial adult immunization rates and vaccination campaign tracking',
  kpis: [
    { label: 'Flu Vaccination Rate', value: '52.4', prev: '48.1', icon: Shield, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Tdap Up-to-Date', value: '68.2', prev: '64.8', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'COVID Booster', value: '38.4', prev: '32.1', icon: Pill, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Shingles (50+)', value: '44.8', prev: '41.2', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'Immunization Rates by Vaccine — Commercial',
      type: 'bar',
      data: [
        { vaccine: 'Flu (Annual)', rate: 52.4, target: 60 },
        { vaccine: 'Tdap', rate: 68.2, target: 72 },
        { vaccine: 'COVID Booster', rate: 38.4, target: 50 },
        { vaccine: 'Shingles (50+)', rate: 44.8, target: 55 },
        { vaccine: 'Pneumonia (65+)', rate: 58.1, target: 65 },
        { vaccine: 'Hepatitis B', rate: 62.4, target: 70 },
      ],
      bars: [
        { key: 'rate', color: CHART_COLORS.chart2, name: 'Current Rate' },
        { key: 'target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
    {
      title: 'Monthly Flu Vaccination Volume',
      type: 'area',
      data: M12.map((m, i) => {
        // Flu season peaks in Oct-Dec
        const seasonalMultiplier = [1.0, 1.4, 3.2, 4.8, 3.6, 1.8, 0.6, 0.3, 0.2, 0.2, 0.2, 0.4][i];
        return {
          month: m,
          Vaccinations: Math.round(2400 * seasonalMultiplier + Math.random() * 500),
        };
      }),
      areas: [
        { key: 'Vaccinations', color: CHART_COLORS.chart2, name: 'Flu Shots Administered' },
      ],
    },
  ],
  table: {
    title: 'Immunization Gaps by Age Group',
    headers: ['Age Group', 'Members', 'Flu Rate', 'Tdap Rate', 'Overall Gap', 'Outreach Status'],
    rows: [
      ['18-29', '62,148', '34.2%', '58.4%', '42.1%', 'active campaign'],
      ['30-39', '58,412', '42.8%', '64.2%', '34.8%', 'active campaign'],
      ['40-49', '48,247', '54.1%', '68.8%', '28.4%', 'targeted outreach'],
      ['50-59', '42,812', '62.4%', '72.4%', '22.1%', 'targeted outreach'],
      ['60-64', '28,148', '68.2%', '78.1%', '18.4%', 'monitoring'],
    ],
  },
};

/* ---------------------------------------------------------------
   15. commPha → 'comm-pha'
   Health Assessments — personal health assessment completion
   --------------------------------------------------------------- */
const commPha: DashboardData = {
  greeting: 'Health Assessments',
  subtitle: 'Personal health assessment completion rates and risk identification',
  kpis: [
    { label: 'PHA Completion Rate', value: '48.2', prev: '42.8', icon: ClipboardList, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Completed This Year', value: '116K', prev: '101K', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'High-Risk Identified', value: '14,247', prev: '12,412', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Referred to Programs', value: '8,412', prev: '6,847', icon: Stethoscope, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'PHA Completion Rate Trend',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        Rate: +(40.2 + i * 0.72 + Math.random() * 1.5).toFixed(1),
        Target: 50,
      })),
      lines: [
        { key: 'Rate', color: CHART_COLORS.chart2, name: 'Completion Rate' },
        { key: 'Target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
    {
      title: 'Risk Stratification from PHAs',
      type: 'bar',
      data: [
        { risk: 'Low Risk', members: 68412 },
        { risk: 'Moderate Risk', members: 28142 },
        { risk: 'High Risk', members: 14247 },
        { risk: 'Very High Risk', members: 5412 },
      ],
      bars: [{ key: 'members', color: CHART_COLORS.chart2, name: 'Members' }],
    },
  ],
  table: {
    title: 'PHA Completion by Employer Group',
    headers: ['Employer Group', 'Eligible', 'Completed', 'Rate', 'Incentive', 'Status'],
    rows: [
      ['TechCorp Inc.', '3,247', '2,412', '74.3%', '$50 gift card', 'exceeding'],
      ['Acme Manufacturing', '4,812', '3,148', '65.4%', '$25 premium credit', 'on-track'],
      ['Metro Health Systems', '2,891', '1,724', '59.6%', 'PTO hours', 'on-track'],
      ['Pacific Financial', '2,478', '1,284', '51.8%', '$50 gift card', 'at-risk'],
      ['Redwood Education', '2,134', '1,024', '48.0%', 'None', 'at-risk'],
      ['Summit Energy', '1,968', '842', '42.8%', '$25 gift card', 'below goal'],
      ['Harbor Logistics', '1,742', '648', '37.2%', 'None', 'below goal'],
    ],
  },
};

/* ---------------------------------------------------------------
   16. commChronicMgmt → 'comm-chronic-mgmt'
   Chronic Condition Management — commercial chronic disease management
   --------------------------------------------------------------- */
const commChronicMgmt: DashboardData = {
  greeting: 'Chronic Condition Mgmt',
  subtitle: 'Commercial chronic disease management quality and outcomes tracking',
  kpis: [
    { label: 'Chronic Condition Rate', value: '22.4', prev: '21.8', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'In Active Mgmt', value: '38,412', prev: '34,247', icon: UserCheck, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Control Rate (A1c/BP)', value: '74.2', prev: '71.4', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'ER Utilization (Chronic)', value: '84', prev: '98', icon: Activity, trend: 'down', suffix: '/1K', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'Chronic Condition Prevalence — Commercial',
      type: 'bar',
      data: [
        { condition: 'Hypertension', prevalence: 8.4, controlled: 72.1 },
        { condition: 'Diabetes', prevalence: 5.2, controlled: 76.4 },
        { condition: 'Asthma', prevalence: 4.8, controlled: 78.2 },
        { condition: 'Depression', prevalence: 6.1, controlled: 62.4 },
        { condition: 'Hyperlipidemia', prevalence: 7.2, controlled: 68.8 },
        { condition: 'Obesity', prevalence: 9.4, controlled: 42.1 },
      ],
      bars: [
        { key: 'prevalence', color: CHART_COLORS.chart2, name: 'Prevalence (%)' },
        { key: 'controlled', color: CHART_COLORS.chart1, name: 'Control Rate (%)' },
      ],
    },
    {
      title: 'Chronic Care Quality Metrics Trend',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        'A1c Control': +(70.2 + i * 0.36 + Math.random() * 1.0).toFixed(1),
        'BP Control': +(68.4 + i * 0.38 + Math.random() * 1.2).toFixed(1),
        'Med Adherence': +(74.8 + i * 0.28 + Math.random() * 0.8).toFixed(1),
      })),
      lines: [
        { key: 'A1c Control', color: CHART_COLORS.chart2, name: 'Diabetes A1c <8' },
        { key: 'BP Control', color: CHART_COLORS.chart1, name: 'BP <140/90' },
        { key: 'Med Adherence', color: CHART_COLORS.chart6, name: 'Medication Adherence' },
      ],
    },
  ],
  table: {
    title: 'Chronic Condition Quality Measures',
    headers: ['Measure', 'Eligible', 'Compliant', 'Rate', 'Goal', 'Status'],
    rows: [
      ['Diabetes A1c <8.0%', '12,412', '9,484', '76.4%', '80%', 'on-track'],
      ['BP Control <140/90', '20,148', '14,527', '72.1%', '78%', 'at-risk'],
      ['Asthma Medication Ratio', '11,524', '9,012', '78.2%', '80%', 'on-track'],
      ['Depression Follow-Up', '14,648', '9,140', '62.4%', '72%', 'below goal'],
      ['Statin Therapy (ASCVD)', '17,247', '11,876', '68.8%', '75%', 'at-risk'],
      ['Diabetes Eye Exam', '12,412', '7,824', '63.1%', '70%', 'at-risk'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   NETWORK QUALITY
   ═══════════════════════════════════════════════════════════════ */

/* ---------------------------------------------------------------
   17. commProviderScorecard → 'comm-provider-scorecard'
   Provider Scorecards — provider quality scores
   --------------------------------------------------------------- */
const commProviderScorecard: DashboardData = {
  greeting: 'Provider Scorecards',
  subtitle: 'Commercial provider quality scores, outcomes, and network rankings',
  kpis: [
    { label: 'Avg Provider Score', value: '82.4', prev: '79.8', icon: Trophy, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Providers in Network', value: '14,247', prev: '13,412', icon: Network, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Top Tier (>90%)', value: '3,412', prev: '2,847', icon: Star, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Below Threshold', value: '824', prev: '1,042', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    {
      title: 'Provider Score Distribution',
      type: 'bar',
      data: [
        { tier: '<60%', count: 248 },
        { tier: '60-69%', count: 576 },
        { tier: '70-79%', count: 3842 },
        { tier: '80-89%', count: 6169 },
        { tier: '90-100%', count: 3412 },
      ],
      bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Providers' }],
    },
    {
      title: 'Avg Provider Score Trend — Monthly',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        PCP: +(78.2 + i * 0.38 + Math.random() * 0.8).toFixed(1),
        Specialist: +(76.4 + i * 0.42 + Math.random() * 1.0).toFixed(1),
        Facility: +(82.1 + i * 0.24 + Math.random() * 0.6).toFixed(1),
      })),
      lines: [
        { key: 'PCP', color: CHART_COLORS.chart2, name: 'Primary Care' },
        { key: 'Specialist', color: CHART_COLORS.chart6, name: 'Specialists' },
        { key: 'Facility', color: CHART_COLORS.chart1, name: 'Facilities' },
      ],
    },
  ],
  table: {
    title: 'Provider Quality Rankings — Top Performers',
    headers: ['Provider/Group', 'Type', 'Score', 'Members Assigned', 'HEDIS Rate', 'Tier'],
    rows: [
      ['Lakeview Medical Group', 'PCP Group', '96.8%', '4,812', '88.4%', 'Gold'],
      ['Metro Cardiology Assoc.', 'Specialty', '95.4%', '2,148', '92.1%', 'Gold'],
      ['Valley Womens Health', 'OB/GYN', '94.2%', '3,247', '86.8%', 'Gold'],
      ['Summit Internal Medicine', 'PCP Group', '93.8%', '2,842', '84.2%', 'Gold'],
      ['Pacific Orthopedic Inst.', 'Specialty', '92.4%', '1,624', '90.4%', 'Gold'],
      ['Harbor Family Practice', 'PCP', '91.8%', '1,248', '82.8%', 'Gold'],
      ['Bayshore Pediatrics', 'Pediatrics', '91.2%', '2,412', '85.1%', 'Gold'],
    ],
  },
};

/* ---------------------------------------------------------------
   18. commNetworkAdequacy → 'comm-network-adequacy'
   Network Adequacy — network access standards
   --------------------------------------------------------------- */
const commNetworkAdequacy: DashboardData = {
  greeting: 'Network Adequacy',
  subtitle: 'Commercial network access standards, geo-access, and provider availability',
  kpis: [
    { label: 'Adequacy Score', value: '94.2', prev: '91.8', icon: MapPin, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Standards Met', value: '42', prev: '39', icon: CheckCircle2, trend: 'up', suffix: '/45', color: CHART_COLORS.chart2 },
    { label: 'Avg Distance PCP', value: '4.2', prev: '4.8', icon: Ruler, trend: 'down', suffix: 'mi', color: CHART_COLORS.chart1 },
    { label: 'Appt Wait (PCP)', value: '6.8', prev: '8.2', icon: Timer, trend: 'down', suffix: 'days', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'Network Adequacy by Specialty',
      type: 'bar',
      data: [
        { specialty: 'Primary Care', adequacy: 97.2, standard: 95 },
        { specialty: 'Cardiology', adequacy: 94.8, standard: 90 },
        { specialty: 'OB/GYN', adequacy: 96.1, standard: 95 },
        { specialty: 'Behavioral', adequacy: 84.2, standard: 90 },
        { specialty: 'Dermatology', adequacy: 88.4, standard: 90 },
        { specialty: 'Orthopedics', adequacy: 92.1, standard: 90 },
      ],
      bars: [
        { key: 'adequacy', color: CHART_COLORS.chart2, name: 'Adequacy %' },
        { key: 'standard', color: CHART_COLORS.chart4, name: 'Standard' },
      ],
    },
    {
      title: 'Appointment Wait Time Trend — Days',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        PCP: +(8.4 - i * 0.14 + Math.random() * 0.5).toFixed(1),
        Specialist: +(18.2 - i * 0.22 + Math.random() * 1.0).toFixed(1),
        Behavioral: +(24.1 - i * 0.18 + Math.random() * 1.5).toFixed(1),
      })),
      lines: [
        { key: 'PCP', color: CHART_COLORS.chart2, name: 'Primary Care' },
        { key: 'Specialist', color: CHART_COLORS.chart6, name: 'Specialist' },
        { key: 'Behavioral', color: CHART_COLORS.chart5, name: 'Behavioral Health' },
      ],
    },
  ],
  table: {
    title: 'Network Adequacy Gaps by Region',
    headers: ['Region', 'Members', 'PCP Gap', 'Specialist Gap', 'BH Gap', 'Action'],
    rows: [
      ['Rural West County', '8,412', 'None', 'Cardiology', 'Psychiatry', 'recruiting'],
      ['South Metro', '14,247', 'None', 'Dermatology', 'None', 'contracting'],
      ['East Suburban', '22,148', 'None', 'None', 'Psychiatry', 'telehealth'],
      ['North Rural', '6,842', 'PCP (2 needed)', 'Orthopedics', 'All BH', 'recruiting'],
      ['Central Urban', '48,412', 'None', 'None', 'Child Psych', 'telehealth'],
    ],
  },
};

/* ---------------------------------------------------------------
   19. commP4p → 'comm-p4p'
   Pay for Performance — P4P program performance
   --------------------------------------------------------------- */
const commP4p: DashboardData = {
  greeting: 'Pay for Performance',
  subtitle: 'Commercial P4P incentive program performance and provider payouts',
  kpis: [
    { label: 'P4P Pool', value: '$18.4M', prev: '$15.2M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Providers Earning', value: '68.4', prev: '62.1', icon: Percent, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg Payout/Provider', value: '$12,847', prev: '$10,412', icon: Trophy, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Quality Improvement', value: '+4.2', prev: '+2.8', icon: TrendingUp, trend: 'up', suffix: 'pts', color: CHART_COLORS.chart3 },
  ],
  charts: [
    {
      title: 'P4P Earnings Distribution',
      type: 'bar',
      data: [
        { tier: 'No Bonus', providers: 4478 },
        { tier: '<$5K', providers: 2847 },
        { tier: '$5K-$15K', providers: 3412 },
        { tier: '$15K-$30K', providers: 2148 },
        { tier: '>$30K', providers: 1362 },
      ],
      bars: [{ key: 'providers', color: CHART_COLORS.chart2, name: 'Providers' }],
    },
    {
      title: 'P4P Quality Score Trend',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        'P4P Avg': +(72.4 + i * 0.38 + Math.random() * 1.0).toFixed(1),
        'Non-P4P Avg': +(68.1 + i * 0.18 + Math.random() * 0.8).toFixed(1),
      })),
      lines: [
        { key: 'P4P Avg', color: CHART_COLORS.chart2, name: 'P4P Providers' },
        { key: 'Non-P4P Avg', color: CHART_COLORS.chart4, name: 'Non-P4P Providers' },
      ],
    },
  ],
  table: {
    title: 'P4P Measures & Performance',
    headers: ['Measure', 'Weight', 'Avg Rate', 'Goal', 'Providers at Goal', 'Payout Impact'],
    rows: [
      ['Diabetes A1c Control', '20%', '76.4%', '80%', '62.4%', '$3.7M'],
      ['Breast Cancer Screening', '15%', '79.1%', '82%', '58.1%', '$2.8M'],
      ['BP Control', '20%', '72.1%', '78%', '54.2%', '$3.7M'],
      ['Depression Follow-Up', '15%', '62.4%', '72%', '38.4%', '$2.8M'],
      ['Colorectal Screening', '15%', '68.2%', '75%', '48.8%', '$2.8M'],
      ['Medication Adherence', '15%', '74.8%', '80%', '52.1%', '$2.8M'],
    ],
  },
};

/* ---------------------------------------------------------------
   20. commVbp → 'comm-vbp'
   Value-Based Programs — VBP contract performance
   --------------------------------------------------------------- */
const commVbp: DashboardData = {
  greeting: 'Value-Based Programs',
  subtitle: 'Commercial value-based payment contract performance and outcomes',
  kpis: [
    { label: 'VBP Lives', value: '124K', prev: '108K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Shared Savings', value: '$8.4M', prev: '$6.2M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'VBP Contracts', value: '42', prev: '36', icon: FileText, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Quality Score (Avg)', value: '84.2', prev: '81.4', icon: Star, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    {
      title: 'VBP Lives Growth — Rolling 12mo',
      type: 'area',
      data: M12.map((m, i) => ({
        month: m,
        Lives: Math.round(104000 + i * 1820 + Math.random() * 1000),
        Target: 108000 + i * 1500,
      })),
      areas: [
        { key: 'Target', color: CHART_COLORS.target, name: 'Target' },
        { key: 'Lives', color: CHART_COLORS.chart2, name: 'VBP Lives' },
      ],
    },
    {
      title: 'VBP Performance by Contract Type',
      type: 'bar',
      data: [
        { type: 'Shared Savings', contracts: 18, quality: 86.2 },
        { type: 'Shared Risk', contracts: 12, quality: 84.8 },
        { type: 'Capitation', contracts: 6, quality: 82.4 },
        { type: 'Bundled Payment', contracts: 4, quality: 88.1 },
        { type: 'P4P Only', contracts: 2, quality: 78.4 },
      ],
      bars: [
        { key: 'quality', color: CHART_COLORS.chart1, name: 'Quality Score (%)' },
      ],
    },
  ],
  table: {
    title: 'Value-Based Contract Performance',
    headers: ['Contract/Group', 'Model', 'Lives', 'Quality Score', 'Savings', 'Status'],
    rows: [
      ['Lakeview Health Partners', 'Shared Savings', '18,412', '92.4%', '$2.1M', 'exceeding'],
      ['Metro ACO', 'Shared Risk', '14,247', '88.1%', '$1.8M', 'on-track'],
      ['Pacific Primary Network', 'Capitation', '12,842', '86.4%', '$1.4M', 'on-track'],
      ['Valley Orthopedic Bundle', 'Bundled Payment', '8,412', '90.2%', '$1.2M', 'exceeding'],
      ['Summit Health Group', 'Shared Savings', '10,148', '82.8%', '$0.8M', 'at-risk'],
      ['Harbor Medical Assoc.', 'Shared Risk', '8,247', '80.4%', '$0.6M', 'at-risk'],
      ['Bayshore IPA', 'Shared Savings', '6,842', '84.2%', '$0.5M', 'on-track'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   COMMERCIAL CARE GAPS
   ═══════════════════════════════════════════════════════════════ */

/* ---------------------------------------------------------------
   21. commGapsDashboard → 'comm-gaps-dashboard'
   Gap Closure Dashboard — Commercial care gap overview
   --------------------------------------------------------------- */
const commGapsDashboard: DashboardData = {
  greeting: 'Gap Closure Dashboard',
  subtitle: 'Commercial care gap overview — open gaps, closure rates, and trends',
  kpis: [
    { label: 'Open Gaps', value: '84,247', prev: '98,412', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Closure Rate', value: '68.4', prev: '62.1', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Gaps Closed (YTD)', value: '182K', prev: '148K', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members w/ 3+ Gaps', value: '12,847', prev: '16,412', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
  ],
  charts: [
    {
      title: 'Care Gap Closure Trend — Rolling 12mo',
      type: 'area',
      data: M12.map((m, i) => ({
        month: m,
        Closed: Math.round(12400 + i * 680 + Math.random() * 800),
        Opened: Math.round(8200 - i * 120 + Math.random() * 400),
      })),
      areas: [
        { key: 'Closed', color: CHART_COLORS.chart1, name: 'Gaps Closed' },
        { key: 'Opened', color: CHART_COLORS.chart5, name: 'New Gaps Opened' },
      ],
    },
    {
      title: 'Gap Closure Rate by Domain',
      type: 'bar',
      data: [
        { domain: 'Prevention', rate: 74.2, target: 80 },
        { domain: 'Chronic Care', rate: 68.4, target: 75 },
        { domain: 'Womens Health', rate: 72.1, target: 78 },
        { domain: 'Behavioral', rate: 58.4, target: 70 },
        { domain: 'Immunizations', rate: 62.8, target: 72 },
      ],
      bars: [
        { key: 'rate', color: CHART_COLORS.chart2, name: 'Closure Rate' },
        { key: 'target', color: CHART_COLORS.chart1, name: 'Goal' },
      ],
    },
  ],
  table: {
    title: 'Care Gap Summary by Category',
    headers: ['Category', 'Open Gaps', 'Closed (YTD)', 'Closure Rate', 'Priority'],
    rows: [
      ['Breast Cancer Screening', '8,412', '21,247', '71.6%', 'High'],
      ['Cervical Cancer Screening', '12,148', '18,412', '60.2%', 'High'],
      ['Colorectal Screening', '14,847', '16,824', '53.1%', 'Critical'],
      ['Diabetes A1c Testing', '6,412', '14,248', '68.9%', 'Medium'],
      ['Blood Pressure Control', '10,247', '12,842', '55.6%', 'High'],
      ['Depression Screening', '18,412', '14,148', '43.5%', 'Critical'],
      ['Annual Wellness Visit', '13,769', '24,412', '63.9%', 'Medium'],
    ],
  },
};

/* ---------------------------------------------------------------
   22. commGapsByMeasure → 'comm-gaps-by-measure'
   Gaps by Measure — measure-level Commercial gaps
   --------------------------------------------------------------- */
const commGapsByMeasure: DashboardData = {
  greeting: 'Gaps by Measure',
  subtitle: 'Measure-level Commercial care gap analysis and provider attribution',
  kpis: [
    { label: 'Active Measures', value: '36', prev: '32', icon: Layers, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Avg Gap Rate', value: '31.6', prev: '37.9', icon: Percent, trend: 'down', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Highest Gap Measure', value: 'DSF', prev: 'CCS', icon: Focus, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Most Improved', value: 'BCS', prev: 'ABA', icon: Flame, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    {
      title: 'Open Gap Rate by HEDIS Measure',
      type: 'bar',
      data: [
        { measure: 'DSF', gapRate: 56.5, members: 14648 },
        { measure: 'COL', gapRate: 46.9, members: 14847 },
        { measure: 'CBP', gapRate: 44.4, members: 10247 },
        { measure: 'CHL', gapRate: 42.8, members: 8412 },
        { measure: 'FUA', gapRate: 38.2, members: 6148 },
        { measure: 'CCS', gapRate: 36.4, members: 12148 },
        { measure: 'BCS', gapRate: 28.4, members: 8412 },
        { measure: 'CDC', gapRate: 24.2, members: 6412 },
      ],
      bars: [{ key: 'gapRate', color: CHART_COLORS.chart5, name: 'Gap Rate (%)' }],
    },
    {
      title: 'Gap Closure Velocity — Top 5 Measures',
      type: 'line',
      data: M12.map((m, i) => ({
        month: m,
        BCS: +(38.2 - i * 0.88 + Math.random() * 1.0).toFixed(1),
        CCS: +(44.8 - i * 0.72 + Math.random() * 1.2).toFixed(1),
        CDC: +(32.4 - i * 0.74 + Math.random() * 0.8).toFixed(1),
        CBP: +(52.1 - i * 0.68 + Math.random() * 1.0).toFixed(1),
        COL: +(54.2 - i * 0.64 + Math.random() * 1.2).toFixed(1),
      })),
      lines: [
        { key: 'BCS', color: CHART_COLORS.chart2, name: 'Breast Cancer Screening' },
        { key: 'CCS', color: CHART_COLORS.chart1, name: 'Cervical Cancer' },
        { key: 'CDC', color: CHART_COLORS.chart6, name: 'Diabetes Care' },
        { key: 'CBP', color: CHART_COLORS.chart4, name: 'BP Control' },
        { key: 'COL', color: CHART_COLORS.chart5, name: 'Colorectal' },
      ],
    },
  ],
  table: {
    title: 'Measure-Level Gap Detail',
    headers: ['Measure', 'Eligible', 'Open Gaps', 'Gap Rate', 'Top Provider Gap', 'Action'],
    rows: [
      ['Depression Screening (DSF)', '14,648', '8,276', '56.5%', 'Valley Medical (412)', 'outreach active'],
      ['Colorectal Screening (COL)', '14,847', '6,964', '46.9%', 'Metro Primary (384)', 'FIT kit mailing'],
      ['BP Control (CBP)', '10,247', '4,550', '44.4%', 'Summit Health (248)', 'nurse follow-up'],
      ['Chlamydia Screening (CHL)', '8,412', '3,600', '42.8%', 'Pacific OB (212)', 'provider alert'],
      ['ED Follow-Up (FUA)', '6,148', '2,349', '38.2%', 'Harbor Urgent (184)', 'care coordination'],
      ['Cervical Cancer (CCS)', '12,148', '4,422', '36.4%', 'Bayshore OB (298)', 'outreach active'],
    ],
  },
};

/* ---------------------------------------------------------------
   23. commGapsOutreach → 'comm-gaps-outreach'
   Outreach & Campaigns — Commercial outreach campaigns
   --------------------------------------------------------------- */
const commGapsOutreach: DashboardData = {
  greeting: 'Outreach & Campaigns',
  subtitle: 'Commercial care gap outreach campaigns and member engagement tracking',
  kpis: [
    { label: 'Active Campaigns', value: '14', prev: '11', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members Reached', value: '68,412', prev: '54,247', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Response Rate', value: '24.8', prev: '21.2', icon: MessageCircle, trend: 'up', suffix: '%', color: CHART_COLORS.chart3 },
    { label: 'Gaps Closed via Outreach', value: '12,847', prev: '9,412', icon: CheckCircle2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    {
      title: 'Outreach Volume & Response — Monthly',
      type: 'area',
      data: M12.map((m, i) => ({
        month: m,
        Sent: Math.round(4800 + i * 240 + Math.random() * 400),
        Responded: Math.round(1020 + i * 84 + Math.random() * 120),
        Completed: Math.round(580 + i * 62 + Math.random() * 80),
      })),
      areas: [
        { key: 'Sent', color: CHART_COLORS.chart2, name: 'Outreach Sent' },
        { key: 'Responded', color: CHART_COLORS.chart3, name: 'Member Responded' },
        { key: 'Completed', color: CHART_COLORS.chart1, name: 'Gap Closed' },
      ],
    },
    {
      title: 'Outreach Effectiveness by Channel',
      type: 'bar',
      data: [
        { channel: 'Phone Call', responseRate: 34.2, closureRate: 18.4 },
        { channel: 'Text/SMS', responseRate: 28.4, closureRate: 14.2 },
        { channel: 'Email', responseRate: 18.2, closureRate: 8.4 },
        { channel: 'Mail/Letter', responseRate: 12.4, closureRate: 6.8 },
        { channel: 'Portal Alert', responseRate: 22.8, closureRate: 12.1 },
        { channel: 'Provider Alert', responseRate: 42.1, closureRate: 28.4 },
      ],
      bars: [
        { key: 'responseRate', color: CHART_COLORS.chart2, name: 'Response Rate (%)' },
        { key: 'closureRate', color: CHART_COLORS.chart1, name: 'Closure Rate (%)' },
      ],
    },
  ],
  table: {
    title: 'Active Outreach Campaigns',
    headers: ['Campaign', 'Target Measure', 'Members', 'Channel', 'Response Rate', 'Status'],
    rows: [
      ['Mammogram Reminder Q1', 'BCS', '8,412', 'Phone + Mail', '32.4%', 'active'],
      ['Colorectal FIT Kit Mailing', 'COL', '14,847', 'Mail + Text', '18.2%', 'active'],
      ['Cervical Screening Outreach', 'CCS', '12,148', 'Phone + Portal', '24.8%', 'active'],
      ['Diabetes Eye Exam Reminder', 'CDC-Eye', '6,412', 'Text + Email', '22.1%', 'active'],
      ['Depression Screening Push', 'DSF', '14,648', 'Provider Alert', '38.4%', 'active'],
      ['BP Check Follow-Up', 'CBP', '10,247', 'Phone + Text', '28.4%', 'active'],
      ['Annual Wellness Visit', 'AWV', '13,769', 'Email + Portal', '16.8%', 'active'],
      ['Flu Vaccine Campaign', 'FLU', '82,412', 'Multi-channel', '42.1%', 'seasonal'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   EXPORT MAP
   ═══════════════════════════════════════════════════════════════ */
export const COMMERCIAL_DASHBOARDS: Record<string, DashboardData> = {
  'comm-hedis-current': commHedisCurrent,
  'comm-hedis-trending': commHedisTrending,
  'comm-qrs': commQrs,
  'comm-ncqa-accreditation': commNcqaAccreditation,
  'comm-cahps-survey': commCahpsSurvey,
  'comm-cahps-trending': commCahpsTrending,
  'comm-nps': commNps,
  'comm-member-complaints': commMemberComplaints,
  'comm-employer-scorecard': commEmployerScorecard,
  'comm-group-utilization': commGroupUtilization,
  'comm-wellness-programs': commWellnessPrograms,
  'comm-disease-mgmt': commDiseaseMgmt,
  'comm-preventive-screen': commPreventiveScreen,
  'comm-immunizations': commImmunizations,
  'comm-pha': commPha,
  'comm-chronic-mgmt': commChronicMgmt,
  'comm-provider-scorecard': commProviderScorecard,
  'comm-network-adequacy': commNetworkAdequacy,
  'comm-p4p': commP4p,
  'comm-vbp': commVbp,
  'comm-gaps-dashboard': commGapsDashboard,
  'comm-gaps-by-measure': commGapsByMeasure,
  'comm-gaps-outreach': commGapsOutreach,
};
