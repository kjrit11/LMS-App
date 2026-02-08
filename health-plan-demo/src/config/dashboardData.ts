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
  Heart,
  Database,
  Signal,
  Brain,
  Clock,
} from 'lucide-react';
import { COLORS } from './tokens';
import type { DashboardData } from '@/types';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

/* ═══════════════════════════════════════════════════════════════
   QUALITY DIRECTOR
   ═══════════════════════════════════════════════════════════════ */
const qualityDirector: DashboardData = {
  greeting: 'Quality Performance Dashboard',
  subtitle: 'Star Ratings & HEDIS performance for Plan Year 2025',
  kpis: [
    { label: 'Overall Star Rating', value: '4.0', prev: '3.75', icon: Star, trend: 'up', suffix: '★', color: COLORS.blue },
    { label: 'HEDIS Composite', value: '78.4', prev: '74.1', icon: Gauge, trend: 'up', suffix: '%', color: COLORS.emerald },
    { label: 'CAHPS Overall', value: '82.1', prev: '80.6', icon: MessageCircle, trend: 'up', suffix: '%', color: COLORS.violet },
    { label: 'Measures Below Threshold', value: '7', prev: '12', icon: AlertTriangle, trend: 'down', suffix: '', color: COLORS.amber },
  ],
  charts: [
    {
      title: 'Star Rating Trend by Category',
      type: 'line',
      data: [
        { year: '2021', 'Part C': 3.5, 'Part D': 3.0, Overall: 3.25 },
        { year: '2022', 'Part C': 3.5, 'Part D': 3.5, Overall: 3.5 },
        { year: '2023', 'Part C': 3.75, 'Part D': 3.5, Overall: 3.5 },
        { year: '2024', 'Part C': 4.0, 'Part D': 3.75, Overall: 3.75 },
        { year: '2025', 'Part C': 4.25, 'Part D': 4.0, Overall: 4.0 },
      ],
      lines: [
        { key: 'Part C', color: '#2563eb' },
        { key: 'Part D', color: '#7c3aed' },
        { key: 'Overall', color: '#059669' },
      ],
    },
    {
      title: 'HEDIS Measures by Domain',
      type: 'bar',
      data: [
        { domain: 'Prevention', rate: 82, target: 85 },
        { domain: 'Chronic', rate: 76, target: 80 },
        { domain: 'Behavioral', rate: 71, target: 75 },
        { domain: 'Access', rate: 88, target: 85 },
        { domain: 'Medication', rate: 79, target: 82 },
        { domain: 'Utilization', rate: 84, target: 80 },
      ],
      bars: [{ key: 'rate', color: '#2563eb', name: 'Current Rate' }],
    },
  ],
  table: {
    title: 'Measures Requiring Attention',
    headers: ['Measure', 'Current Rate', 'Target', 'Gap', 'Trend'],
    rows: [
      ['Breast Cancer Screening (BCS)', '68.2%', '75.0%', '-6.8%', 'improving'],
      ['Controlling Blood Pressure (CBP)', '61.4%', '70.0%', '-8.6%', 'flat'],
      ['Medication Adherence — Diabetes (MAD)', '77.1%', '82.0%', '-4.9%', 'improving'],
      ['Follow-Up After ED Visit (FUA)', '52.8%', '60.0%', '-7.2%', 'declining'],
      ['Statin Therapy (SPC)', '70.3%', '78.0%', '-7.7%', 'improving'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   RISK ADJUSTMENT DIRECTOR
   ═══════════════════════════════════════════════════════════════ */
const riskDirector: DashboardData = {
  greeting: 'Risk Adjustment Dashboard',
  subtitle: 'RAF optimization and HCC capture performance',
  kpis: [
    { label: 'Avg RAF Score', value: '1.24', prev: '1.18', icon: Target, trend: 'up', suffix: '', color: COLORS.rose },
    { label: 'HCC Capture Rate', value: '84.7', prev: '79.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: COLORS.emerald },
    { label: 'Suspected Conditions', value: '12,847', prev: '14,310', icon: AlertTriangle, trend: 'down', suffix: '', color: COLORS.amber },
    { label: 'Revenue Recaptured', value: '$18.4M', prev: '$14.1M', icon: DollarSign, trend: 'up', suffix: '', color: COLORS.blue },
  ],
  charts: [
    {
      title: 'RAF Score Distribution — Rolling 12mo',
      type: 'area',
      data: MONTHS.map((m, i) => ({
        month: m,
        actual: +(1.12 + i * 0.011 + Math.random() * 0.02).toFixed(3),
        expected: +(1.10 + i * 0.012).toFixed(3),
      })),
      areas: [
        { key: 'expected', color: '#e2e8f0', name: 'Expected' },
        { key: 'actual', color: '#dc2626', name: 'Actual RAF' },
      ],
    },
    {
      title: 'HCC Category Capture Rate',
      type: 'bar',
      data: [
        { category: 'Diabetes', captured: 91 },
        { category: 'Heart Failure', captured: 87 },
        { category: 'CKD', captured: 82 },
        { category: 'COPD', captured: 78 },
        { category: 'Vascular', captured: 85 },
        { category: 'Behavioral', captured: 72 },
      ],
      bars: [{ key: 'captured', color: '#dc2626', name: 'Capture Rate %' }],
    },
  ],
  table: {
    title: 'Top Suspected Conditions — Unconfirmed',
    headers: ['Condition', 'Members', 'Est. RAF Impact', 'Priority', 'Status'],
    rows: [
      ['Diabetes w/ Complications (HCC 18)', '2,340', '+0.31', 'Critical', 'outreach'],
      ['Major Depression (HCC 59)', '1,890', '+0.26', 'High', 'outreach'],
      ['CHF (HCC 85)', '1,245', '+0.34', 'Critical', 'chart-review'],
      ['CKD Stage 4 (HCC 137)', '987', '+0.29', 'High', 'chart-review'],
      ['Vascular Disease (HCC 108)', '864', '+0.22', 'Medium', 'pending'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   EXECUTIVE
   ═══════════════════════════════════════════════════════════════ */
const executive: DashboardData = {
  greeting: 'Executive Performance Summary',
  subtitle: 'Enterprise overview — membership, quality, financial',
  kpis: [
    { label: 'Total Members', value: '842K', prev: '814K', icon: Users, trend: 'up', suffix: '', color: COLORS.navy },
    { label: 'Star Rating', value: '4.0', prev: '3.75', icon: Star, trend: 'up', suffix: '★', color: COLORS.blue },
    { label: 'Medical Loss Ratio', value: '84.6', prev: '86.2', icon: TrendingDown, trend: 'down', suffix: '%', color: COLORS.emerald },
    { label: 'Net Promoter Score', value: '47', prev: '42', icon: Heart, trend: 'up', suffix: '', color: COLORS.rose },
  ],
  charts: [
    {
      title: 'Membership Growth',
      type: 'area',
      data: MONTHS.map((m, i) => ({
        month: m,
        members: 790000 + i * 4500 + Math.floor(Math.random() * 2000),
        target: 790000 + i * 5000,
      })),
      areas: [
        { key: 'target', color: '#e2e8f0', name: 'Plan Target' },
        { key: 'members', color: '#0f172a', name: 'Actual Members' },
      ],
    },
    {
      title: 'Performance Scorecard',
      type: 'radar',
      data: [
        { metric: 'Star Rating', score: 80, target: 85 },
        { metric: 'HEDIS', score: 78, target: 82 },
        { metric: 'Member Sat.', score: 82, target: 80 },
        { metric: 'Risk Accuracy', score: 85, target: 80 },
        { metric: 'Data Quality', score: 88, target: 85 },
        { metric: 'Ops Efficiency', score: 76, target: 80 },
      ],
    },
  ],
  table: {
    title: 'Strategic Initiatives — Status',
    headers: ['Initiative', 'Owner', 'Target Date', 'Status', 'Impact'],
    rows: [
      ['Star Rating Improvement (4.0→4.5)', 'Quality', 'Dec 2026', 'on-track', 'High'],
      ['Risk Adjustment Optimization', 'Risk', 'Jun 2026', 'on-track', 'Critical'],
      ['Interoperability — FHIR Rollout', 'IT', 'Mar 2026', 'at-risk', 'Medium'],
      ['SDOH Data Integration', 'Analytics', 'Sep 2026', 'on-track', 'High'],
      ['Member Experience Redesign', 'CX', 'Dec 2025', 'complete', 'Medium'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   CFO
   ═══════════════════════════════════════════════════════════════ */
const cfo: DashboardData = {
  greeting: 'Financial Performance Dashboard',
  subtitle: 'Cost management, contract performance, and revenue optimization',
  kpis: [
    { label: 'Medical Loss Ratio', value: '84.6', prev: '86.2', icon: TrendingDown, trend: 'down', suffix: '%', color: COLORS.emerald },
    { label: 'PMPM Cost', value: '$487', prev: '$512', icon: DollarSign, trend: 'down', suffix: '', color: COLORS.blue },
    { label: 'Revenue at Risk', value: '$42M', prev: '$38M', icon: AlertTriangle, trend: 'up', suffix: '', color: COLORS.amber },
    { label: 'QBP Earned', value: '$28.6M', prev: '$22.1M', icon: CheckCircle2, trend: 'up', suffix: '', color: COLORS.emerald },
  ],
  charts: [
    {
      title: 'PMPM Cost Trend',
      type: 'area',
      data: MONTHS.map((m, i) => ({
        month: m,
        actual: 520 - i * 3 + Math.floor(Math.random() * 8),
        budget: 510 - i * 2,
      })),
      areas: [
        { key: 'budget', color: '#e2e8f0', name: 'Budget' },
        { key: 'actual', color: '#059669', name: 'Actual PMPM' },
      ],
    },
    {
      title: 'Revenue by Category ($M)',
      type: 'bar',
      data: [
        { category: 'Premium', value: 312, color: '#0f172a' },
        { category: 'QBP', value: 28.6, color: '#059669' },
        { category: 'Risk Adj.', value: 18.4, color: '#2563eb' },
        { category: 'Rebates', value: 14.2, color: '#7c3aed' },
        { category: 'Other', value: 8.1, color: '#64748b' },
      ],
      bars: [{ key: 'value', color: '#059669', name: 'Revenue $M' }],
    },
  ],
  table: {
    title: 'Contract Performance Summary',
    headers: ['Contract', 'Annual Value', 'Performance', 'QBP Earned', 'Status'],
    rows: [
      ['Medicare Advantage — Region 1', '$124M', '103.2%', '$8.4M', 'exceeding'],
      ['Medicare Advantage — Region 2', '$98M', '97.8%', '$5.2M', 'on-target'],
      ['Medicaid Managed Care', '$87M', '101.1%', '$6.8M', 'exceeding'],
      ['Commercial ASO', '$62M', '94.2%', '$4.1M', 'at-risk'],
      ['Dual Eligible SNP', '$41M', '108.4%', '$4.1M', 'exceeding'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   ANALYTICS DIRECTOR
   ═══════════════════════════════════════════════════════════════ */
const analyticsDirector: DashboardData = {
  greeting: 'Analytics & Data Intelligence',
  subtitle: 'Data quality, model performance, and operational analytics',
  kpis: [
    { label: 'Data Completeness', value: '94.2', prev: '91.8', icon: Database, trend: 'up', suffix: '%', color: COLORS.violet },
    { label: 'Feed Score (Avg)', value: '87.6', prev: '83.4', icon: Signal, trend: 'up', suffix: '', color: COLORS.blue },
    { label: 'Model Accuracy', value: '91.3', prev: '88.7', icon: Brain, trend: 'up', suffix: '%', color: COLORS.emerald },
    { label: 'Processing Latency', value: '2.4h', prev: '3.8h', icon: Clock, trend: 'down', suffix: '', color: COLORS.cyan },
  ],
  charts: [
    {
      title: 'Data Quality Scores — Rolling 12mo',
      type: 'line',
      data: MONTHS.map((m, i) => ({
        month: m,
        Completeness: +(88 + i * 0.5 + Math.random() * 1.5).toFixed(1),
        Conformance: +(91 + i * 0.3 + Math.random()).toFixed(1),
        Validity: +(85 + i * 0.6 + Math.random() * 2).toFixed(1),
        Timeliness: +(82 + i * 0.7 + Math.random() * 1.5).toFixed(1),
      })),
      lines: [
        { key: 'Completeness', color: '#7c3aed' },
        { key: 'Conformance', color: '#2563eb' },
        { key: 'Validity', color: '#059669' },
        { key: 'Timeliness', color: '#d97706' },
      ],
    },
    {
      title: 'Data Feed Health',
      type: 'bar',
      data: [
        { feed: 'Claims 837', score: 94 },
        { feed: 'Eligibility 834', score: 91 },
        { feed: 'Clinical ADT', score: 87 },
        { feed: 'Lab Results', score: 82 },
        { feed: 'Pharmacy', score: 89 },
        { feed: 'Provider Dir.', score: 78 },
      ],
      bars: [{ key: 'score', color: '#7c3aed', name: 'Feed Score' }],
    },
  ],
  table: {
    title: 'AI Model Performance — Production',
    headers: ['Model', 'Accuracy', 'F1 Score', 'Last Retrained', 'Status'],
    rows: [
      ['Readmission Predictor', '91.3%', '0.87', '2025-12-14', 'active'],
      ['HCC Suspecting Engine', '88.7%', '0.84', '2026-01-08', 'active'],
      ['Member Churn Model', '85.2%', '0.81', '2025-11-22', 'retraining'],
      ['Care Gap Prioritizer', '92.1%', '0.89', '2026-01-15', 'active'],
      ['Cost Anomaly Detector', '87.4%', '0.83', '2025-12-28', 'active'],
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════
   EXPORT MAP
   ═══════════════════════════════════════════════════════════════ */
export const PERSONA_DASHBOARDS: Record<string, DashboardData> = {
  'quality-director': qualityDirector,
  'risk-director': riskDirector,
  'executive': executive,
  'cfo': cfo,
  'analytics-director': analyticsDirector,
};
