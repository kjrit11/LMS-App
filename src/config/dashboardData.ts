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
  FileText,
  Activity,
  Phone,
  ClipboardList,
  Calendar,
  UserCheck,
  HeartPulse,
  Stethoscope,
  TrendingUp,
  Zap,
  ShieldCheck,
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
  alerts: [
    { type: 'warning', title: 'HEDIS Submission Deadline', message: 'MY2025 final submission due in 18 days. 3 measures still require supplemental data review.' },
    { type: 'positive', title: 'Star Rating Improvement', message: 'Overall Star Rating projected at 4.0★ — on track to meet 4.5★ target by 2026.' },
  ],
  kpis: [
    { label: 'Overall Star Rating', value: '4.0', prev: '3.75', icon: Star, trend: 'up', suffix: '★', color: COLORS.emerald },
    { label: 'HEDIS Composite', value: '78.4', prev: '74.1', icon: Gauge, trend: 'up', suffix: '%', color: COLORS.blue },
    { label: 'CAHPS Overall', value: '82.1', prev: '80.6', icon: MessageCircle, trend: 'up', suffix: '%', color: COLORS.emerald },
    { label: 'Measures Below Threshold', value: '7', prev: '12', icon: AlertTriangle, trend: 'down', suffix: '', color: COLORS.amber },
  ],
  progressItems: [
    { label: 'BCS Gap Closure', value: 68, target: 75, color: COLORS.blue, suffix: '%' },
    { label: 'CBP Gap Closure', value: 61, target: 70, color: COLORS.amber, suffix: '%' },
    { label: 'HEDIS Hybrid Chart Review', value: 1840, target: 2000, color: COLORS.emerald },
    { label: 'CAHPS Response Rate', value: 34, target: 40, color: COLORS.cyan, suffix: '%' },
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
        { key: 'Part C', color: COLORS.blue },
        { key: 'Part D', color: COLORS.cyan },
        { key: 'Overall', color: COLORS.emerald },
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
      bars: [{ key: 'rate', color: COLORS.blue, name: 'Current Rate' }],
    },
  ],
  donuts: [
    {
      title: 'Measure Status Distribution',
      centerValue: '42',
      centerLabel: 'Total Measures',
      segments: [
        { name: 'Above Target', value: 18, color: COLORS.emerald },
        { name: 'Near Target', value: 12, color: COLORS.amber },
        { name: 'Below Target', value: 7, color: COLORS.rose },
        { name: 'Under Review', value: 5, color: '#94a3b8' },
      ],
    },
    {
      title: 'Star Category Breakdown',
      centerValue: '4.0★',
      centerLabel: 'Overall',
      segments: [
        { name: '5 Star', value: 2, color: COLORS.emerald },
        { name: '4 Star', value: 8, color: COLORS.blue },
        { name: '3 Star', value: 4, color: COLORS.amber },
        { name: '<3 Star', value: 1, color: COLORS.rose },
      ],
    },
    {
      title: 'Care Gap Outreach Status',
      centerValue: '74%',
      centerLabel: 'Contacted',
      segments: [
        { name: 'Closed', value: 42, color: COLORS.emerald },
        { name: 'In Progress', value: 28, color: COLORS.blue },
        { name: 'Not Started', value: 18, color: '#94a3b8' },
        { name: 'Unreachable', value: 12, color: COLORS.rose },
      ],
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
  activities: [
    { time: '10 min ago', label: 'BCS rate updated', detail: 'Supplemental data added 240 new compliant members', icon: TrendingUp, color: COLORS.emerald },
    { time: '42 min ago', label: 'CAHPS alert triggered', detail: 'Getting Needed Care score dropped below 3.5★ threshold', icon: AlertTriangle, color: COLORS.amber },
    { time: '1h ago', label: 'Hybrid chart review batch complete', detail: '186 charts reviewed — 94% confirmed compliant', icon: FileText, color: COLORS.blue },
    { time: '2h ago', label: 'Part D adherence improved', detail: 'MAD measure up 1.2pp from last week', icon: CheckCircle2, color: COLORS.emerald },
    { time: '3h ago', label: 'New HEDIS data feed ingested', detail: 'Claims 837 batch — 14,200 records processed', icon: Database, color: COLORS.cyan },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   RISK ADJUSTMENT DIRECTOR
   ═══════════════════════════════════════════════════════════════ */
const riskDirector: DashboardData = {
  greeting: 'Risk Adjustment Dashboard',
  subtitle: 'RAF optimization and HCC capture performance',
  alerts: [
    { type: 'info', title: 'RADV Audit Preparation', message: 'CMS RADV audit sampling period opens Mar 15. 2,340 charts flagged for pre-audit review.' },
    { type: 'positive', title: 'Revenue Recapture Milestone', message: 'HCC recapture efforts have yielded $18.4M in recovered revenue — 130% of annual target.' },
  ],
  kpis: [
    { label: 'Avg RAF Score', value: '1.24', prev: '1.18', icon: Target, trend: 'up', suffix: '', color: COLORS.blue },
    { label: 'HCC Capture Rate', value: '84.7', prev: '79.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: COLORS.emerald },
    { label: 'Suspected Conditions', value: '12,847', prev: '14,310', icon: AlertTriangle, trend: 'down', suffix: '', color: COLORS.amber },
    { label: 'Revenue Recaptured', value: '$18.4M', prev: '$14.1M', icon: DollarSign, trend: 'up', suffix: '', color: COLORS.emerald },
  ],
  progressItems: [
    { label: 'Annual Wellness Visits', value: 68, target: 85, color: COLORS.blue, suffix: '%' },
    { label: 'Chart Reviews Completed', value: 8420, target: 10000, color: COLORS.emerald },
    { label: 'Suspected HCC Resolution', value: 71, target: 90, color: COLORS.amber, suffix: '%' },
    { label: 'RADV Readiness Score', value: 82, target: 95, color: COLORS.violet, suffix: '%' },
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
        { key: 'actual', color: COLORS.blue, name: 'Actual RAF' },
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
      bars: [{ key: 'captured', color: COLORS.emerald, name: 'Capture Rate %' }],
    },
  ],
  donuts: [
    {
      title: 'HCC Confirmation Status',
      centerValue: '85%',
      centerLabel: 'Confirmed',
      segments: [
        { name: 'Confirmed', value: 85, color: COLORS.emerald },
        { name: 'Pending Review', value: 10, color: COLORS.amber },
        { name: 'Unconfirmed', value: 5, color: COLORS.rose },
      ],
    },
    {
      title: 'Risk Tier Distribution',
      centerValue: '842K',
      centerLabel: 'Members',
      segments: [
        { name: 'High Risk', value: 18, color: COLORS.rose },
        { name: 'Rising Risk', value: 27, color: COLORS.amber },
        { name: 'Moderate', value: 30, color: COLORS.blue },
        { name: 'Low Risk', value: 25, color: COLORS.emerald },
      ],
    },
    {
      title: 'Provider Coding Accuracy',
      centerValue: '91%',
      centerLabel: 'Accuracy',
      segments: [
        { name: 'Accurate', value: 91, color: COLORS.emerald },
        { name: 'Under-Coded', value: 6, color: COLORS.amber },
        { name: 'Over-Coded', value: 3, color: COLORS.rose },
      ],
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
  activities: [
    { time: '5 min ago', label: 'Chart review batch complete', detail: '312 charts reviewed — 94% HCC confirmed', icon: FileText, color: COLORS.emerald },
    { time: '22 min ago', label: 'Suspected HCC alert', detail: '47 new suspected conditions identified from claims batch', icon: AlertTriangle, color: COLORS.amber },
    { time: '1h ago', label: 'RAF score recalculated', detail: 'Monthly recalculation — avg RAF up 0.02 from last period', icon: Target, color: COLORS.blue },
    { time: '3h ago', label: 'Provider outreach scheduled', detail: '186 AWV scheduling calls queued for high-risk cohort', icon: Phone, color: COLORS.violet },
    { time: '5h ago', label: 'RADV prep milestone', detail: 'Pre-audit chart sampling 82% complete', icon: ShieldCheck, color: COLORS.cyan },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   EXECUTIVE
   ═══════════════════════════════════════════════════════════════ */
const executive: DashboardData = {
  greeting: 'Executive Performance Summary',
  subtitle: 'Enterprise overview — membership, quality, financial',
  alerts: [
    { type: 'positive', title: 'Star Rating Milestone', message: 'Plan has achieved 4.0★ overall — first time in plan history. QBP bonus projected at $28.6M.' },
    { type: 'warning', title: 'FHIR Interoperability', message: 'CMS interoperability mandate deadline approaching. FHIR rollout is at-risk — currently 68% complete.' },
  ],
  kpis: [
    { label: 'Total Members', value: '842K', prev: '814K', icon: Users, trend: 'up', suffix: '', color: COLORS.blue },
    { label: 'Star Rating', value: '4.0', prev: '3.75', icon: Star, trend: 'up', suffix: '★', color: COLORS.emerald },
    { label: 'Medical Loss Ratio', value: '84.6', prev: '86.2', icon: TrendingDown, trend: 'down', suffix: '%', color: COLORS.emerald },
    { label: 'Net Promoter Score', value: '47', prev: '42', icon: Heart, trend: 'up', suffix: '', color: COLORS.blue },
  ],
  progressItems: [
    { label: 'Star Rating Goal (4.5★)', value: 4.0, target: 4.5, color: COLORS.emerald },
    { label: 'Membership Target', value: 842, target: 900, color: COLORS.blue, suffix: 'K' },
    { label: 'MLR Reduction Goal', value: 84.6, target: 82, color: COLORS.amber, suffix: '%' },
    { label: 'Strategic Initiatives', value: 4, target: 5, color: COLORS.cyan },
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
        { key: 'members', color: COLORS.blue, name: 'Actual Members' },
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
  donuts: [
    {
      title: 'Membership by LOB',
      centerValue: '842K',
      centerLabel: 'Total Members',
      segments: [
        { name: 'Medicare', value: 340, color: COLORS.blue },
        { name: 'Medicaid', value: 220, color: COLORS.emerald },
        { name: 'Commercial', value: 180, color: COLORS.cyan },
        { name: 'D-SNP', value: 102, color: COLORS.violet },
      ],
    },
    {
      title: 'Revenue Composition',
      centerValue: '$381M',
      centerLabel: 'Total Revenue',
      segments: [
        { name: 'Premium', value: 312, color: COLORS.blue },
        { name: 'QBP', value: 28.6, color: COLORS.emerald },
        { name: 'Risk Adj.', value: 18.4, color: COLORS.cyan },
        { name: 'Other', value: 22.3, color: '#94a3b8' },
      ],
    },
    {
      title: 'Initiative Progress',
      centerValue: '72%',
      centerLabel: 'On Track',
      segments: [
        { name: 'Complete', value: 1, color: COLORS.emerald },
        { name: 'On Track', value: 3, color: COLORS.blue },
        { name: 'At Risk', value: 1, color: COLORS.amber },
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
  activities: [
    { time: '15 min ago', label: 'Board report generated', detail: 'Q4 executive summary auto-compiled from all LOBs', icon: FileText, color: COLORS.blue },
    { time: '1h ago', label: 'Star Rating projected', detail: '4.0★ confirmed in CMS preview — QBP tier unlocked', icon: Star, color: COLORS.emerald },
    { time: '2h ago', label: 'MLR alert', detail: 'Medicaid MLR trending 1.2pp above target — review scheduled', icon: AlertTriangle, color: COLORS.amber },
    { time: '4h ago', label: 'Membership milestone', detail: 'Commercial group renewal added 12,400 new members', icon: Users, color: COLORS.cyan },
    { time: '6h ago', label: 'NPS survey complete', detail: 'Q4 NPS score improved to 47 from 42', icon: Heart, color: COLORS.violet },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   CFO
   ═══════════════════════════════════════════════════════════════ */
const cfo: DashboardData = {
  greeting: 'Financial Performance Dashboard',
  subtitle: 'Cost management, contract performance, and revenue optimization',
  alerts: [
    { type: 'negative', title: 'Revenue at Risk Increase', message: 'Revenue at risk increased $4M QoQ. Commercial ASO contract underperforming at 94.2% — corrective action recommended.' },
    { type: 'positive', title: 'QBP Bonus Exceeds Forecast', message: 'Quality Bonus Payment earned $28.6M vs $24M forecast — driven by Star Rating improvement to 4.0★.' },
  ],
  kpis: [
    { label: 'Medical Loss Ratio', value: '84.6', prev: '86.2', icon: TrendingDown, trend: 'down', suffix: '%', color: COLORS.emerald },
    { label: 'PMPM Cost', value: '$487', prev: '$512', icon: DollarSign, trend: 'down', suffix: '', color: COLORS.emerald },
    { label: 'Revenue at Risk', value: '$42M', prev: '$38M', icon: AlertTriangle, trend: 'up', suffix: '', color: COLORS.rose },
    { label: 'QBP Earned', value: '$28.6M', prev: '$22.1M', icon: CheckCircle2, trend: 'up', suffix: '', color: COLORS.emerald },
  ],
  progressItems: [
    { label: 'MLR Target (≤83%)', value: 84.6, target: 83, color: COLORS.amber, suffix: '%' },
    { label: 'QBP Attainment', value: 28.6, target: 24, color: COLORS.emerald, suffix: 'M' },
    { label: 'PMPM Reduction Goal', value: 487, target: 470, color: COLORS.blue, suffix: '' },
    { label: 'Contract Renewals', value: 4, target: 5, color: COLORS.cyan },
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
        { key: 'actual', color: COLORS.emerald, name: 'Actual PMPM' },
      ],
    },
    {
      title: 'Revenue by Category ($M)',
      type: 'bar',
      data: [
        { category: 'Premium', value: 312, color: COLORS.blue },
        { category: 'QBP', value: 28.6, color: COLORS.emerald },
        { category: 'Risk Adj.', value: 18.4, color: COLORS.cyan },
        { category: 'Rebates', value: 14.2, color: COLORS.violet },
        { category: 'Other', value: 8.1, color: '#94a3b8' },
      ],
      bars: [{ key: 'value', color: COLORS.blue, name: 'Revenue $M' }],
    },
  ],
  donuts: [
    {
      title: 'Cost Distribution by LOB',
      centerValue: '$487',
      centerLabel: 'Avg PMPM',
      segments: [
        { name: 'Medicare', value: 42, color: COLORS.blue },
        { name: 'Medicaid', value: 28, color: COLORS.emerald },
        { name: 'Commercial', value: 20, color: COLORS.cyan },
        { name: 'D-SNP', value: 10, color: COLORS.violet },
      ],
    },
    {
      title: 'Contract Performance',
      centerValue: '4/5',
      centerLabel: 'On Target',
      segments: [
        { name: 'Exceeding', value: 3, color: COLORS.emerald },
        { name: 'On Target', value: 1, color: COLORS.blue },
        { name: 'At Risk', value: 1, color: COLORS.amber },
      ],
    },
    {
      title: 'Expense Breakdown',
      centerValue: '84.6%',
      centerLabel: 'MLR',
      segments: [
        { name: 'Medical', value: 84.6, color: COLORS.rose },
        { name: 'Admin', value: 8.2, color: COLORS.amber },
        { name: 'SG&A', value: 4.1, color: COLORS.blue },
        { name: 'Margin', value: 3.1, color: COLORS.emerald },
      ],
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
  activities: [
    { time: '8 min ago', label: 'Cost anomaly detected', detail: 'Inpatient admit surge in Region 2 — $1.2M above forecast', icon: AlertTriangle, color: COLORS.rose },
    { time: '30 min ago', label: 'QBP calculation updated', detail: 'Projected QBP increased to $28.6M after Star Rating confirmation', icon: DollarSign, color: COLORS.emerald },
    { time: '2h ago', label: 'Contract review scheduled', detail: 'Commercial ASO corrective action meeting set for Mar 3', icon: Calendar, color: COLORS.amber },
    { time: '4h ago', label: 'Monthly close complete', detail: 'Jan 2026 financial close — MLR at 84.6%', icon: CheckCircle2, color: COLORS.blue },
    { time: '6h ago', label: 'Rebate reconciliation', detail: 'Q4 pharmacy rebates reconciled — $14.2M confirmed', icon: FileText, color: COLORS.cyan },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   ANALYTICS DIRECTOR
   ═══════════════════════════════════════════════════════════════ */
const analyticsDirector: DashboardData = {
  greeting: 'Analytics & Data Intelligence',
  subtitle: 'Data quality, model performance, and operational analytics',
  alerts: [
    { type: 'warning', title: 'Lab Results Feed Degraded', message: 'Lab Results feed score dropped to 82 — missing records from 2 partner labs. Investigation in progress.' },
    { type: 'info', title: 'Model Retraining Scheduled', message: 'Member Churn Model retraining starting tonight. Expected improved F1 from 0.81 to 0.86.' },
  ],
  kpis: [
    { label: 'Data Completeness', value: '94.2', prev: '91.8', icon: Database, trend: 'up', suffix: '%', color: COLORS.emerald },
    { label: 'Feed Score (Avg)', value: '87.6', prev: '83.4', icon: Signal, trend: 'up', suffix: '', color: COLORS.blue },
    { label: 'AI Endpoint Accuracy', value: '94.7', prev: '92.1', icon: Brain, trend: 'up', suffix: '%', color: COLORS.violet },
    { label: 'Processing Latency', value: '2.4h', prev: '3.8h', icon: Clock, trend: 'down', suffix: '', color: COLORS.cyan },
  ],
  progressItems: [
    { label: 'Data Completeness Target', value: 94.2, target: 98, color: COLORS.emerald, suffix: '%' },
    { label: 'Model Accuracy Target', value: 94.7, target: 96, color: COLORS.violet, suffix: '%' },
    { label: 'Feed Integration', value: 14, target: 16, color: COLORS.blue },
    { label: 'Latency SLA (<2h)', value: 2.4, target: 2, color: COLORS.amber, suffix: 'h' },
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
        { key: 'Completeness', color: COLORS.emerald },
        { key: 'Conformance', color: COLORS.blue },
        { key: 'Validity', color: COLORS.violet },
        { key: 'Timeliness', color: COLORS.cyan },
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
      bars: [{ key: 'score', color: COLORS.blue, name: 'Feed Score' }],
    },
  ],
  donuts: [
    {
      title: 'AI Model Status',
      centerValue: '5',
      centerLabel: 'Production Models',
      segments: [
        { name: 'Active', value: 4, color: COLORS.emerald },
        { name: 'Retraining', value: 1, color: COLORS.amber },
      ],
    },
    {
      title: 'Data Quality by Domain',
      centerValue: '94%',
      centerLabel: 'Avg Score',
      segments: [
        { name: 'Claims', value: 94, color: COLORS.emerald },
        { name: 'Clinical', value: 87, color: COLORS.blue },
        { name: 'Eligibility', value: 91, color: COLORS.cyan },
        { name: 'Pharmacy', value: 89, color: COLORS.violet },
      ],
    },
    {
      title: 'Processing Pipeline',
      centerValue: '2.4h',
      centerLabel: 'Avg Latency',
      segments: [
        { name: 'Ingestion', value: 35, color: COLORS.blue },
        { name: 'Transform', value: 25, color: COLORS.cyan },
        { name: 'Validation', value: 20, color: COLORS.violet },
        { name: 'Load', value: 20, color: COLORS.emerald },
      ],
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
  activities: [
    { time: '3 min ago', label: 'Claims batch processed', detail: '14,200 records ingested — 99.8% passed validation', icon: Database, color: COLORS.emerald },
    { time: '18 min ago', label: 'Lab feed alert', detail: 'Quest Diagnostics feed delayed 45 min — monitoring', icon: AlertTriangle, color: COLORS.amber },
    { time: '1h ago', label: 'Model prediction served', detail: 'Readmission Predictor flagged 24 high-risk discharges', icon: Brain, color: COLORS.violet },
    { time: '2h ago', label: 'Data quality scan complete', detail: 'Weekly DQ scan — 3 new anomalies detected in ADT feed', icon: Signal, color: COLORS.blue },
    { time: '4h ago', label: 'Pipeline optimization', detail: 'Transform stage latency reduced from 1.2h to 0.8h', icon: Zap, color: COLORS.cyan },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   CARE COORDINATOR
   ═══════════════════════════════════════════════════════════════ */
const careCoordinator: DashboardData = {
  greeting: 'Care Coordination Dashboard',
  subtitle: 'Patient outreach, care plan management, and daily task tracking',
  alerts: [
    { type: 'warning', title: '12 Overdue Tasks', message: '12 patient outreach calls are overdue by more than 48 hours. Prioritize high-risk patients first.' },
    { type: 'info', title: 'New Care Gap Batch', message: '38 new care gap alerts assigned to your panel this morning. Review and prioritize by risk level.' },
  ],
  kpis: [
    { label: 'Active Patients', value: '284', prev: '261', icon: Users, trend: 'up', suffix: '', color: COLORS.blue },
    { label: 'Tasks Completed Today', value: '18', prev: '14', icon: CheckCircle2, trend: 'up', suffix: '', color: COLORS.emerald },
    { label: 'Open Care Gaps', value: '142', prev: '168', icon: AlertTriangle, trend: 'down', suffix: '', color: COLORS.amber },
    { label: 'CCM Minutes (MTD)', value: '1,847', prev: '1,620', icon: Clock, trend: 'up', suffix: 'min', color: COLORS.cyan },
  ],
  progressItems: [
    { label: 'Daily Tasks', value: 18, target: 24, color: COLORS.emerald },
    { label: 'Weekly Outreach Calls', value: 42, target: 60, color: COLORS.blue },
    { label: 'Care Plans Updated', value: 28, target: 35, color: COLORS.cyan },
    { label: 'CCM Minutes Target', value: 1847, target: 2400, color: COLORS.violet, suffix: '' },
  ],
  charts: [
    {
      title: 'Tasks Completed — Last 12 Weeks',
      type: 'bar',
      data: Array.from({ length: 12 }, (_, i) => ({
        week: `W${i + 1}`,
        completed: 85 + Math.floor(Math.random() * 30),
        target: 100,
      })),
      bars: [{ key: 'completed', color: COLORS.blue, name: 'Tasks Completed' }],
    },
    {
      title: 'Care Gap Closure Trend',
      type: 'area',
      data: MONTHS.map((m, i) => ({
        month: m,
        closed: 120 + i * 8 + Math.floor(Math.random() * 10),
        opened: 140 - i * 3 + Math.floor(Math.random() * 8),
      })),
      areas: [
        { key: 'opened', color: '#e2e8f0', name: 'Gaps Opened' },
        { key: 'closed', color: COLORS.emerald, name: 'Gaps Closed' },
      ],
    },
  ],
  donuts: [
    {
      title: 'Patient Risk Distribution',
      centerValue: '284',
      centerLabel: 'Active Patients',
      segments: [
        { name: 'High Risk', value: 64, color: COLORS.rose },
        { name: 'Rising Risk', value: 98, color: COLORS.amber },
        { name: 'Moderate', value: 72, color: COLORS.blue },
        { name: 'Low Risk', value: 50, color: COLORS.emerald },
      ],
    },
    {
      title: 'Outreach Outcomes',
      centerValue: '78%',
      centerLabel: 'Contact Rate',
      segments: [
        { name: 'Reached', value: 78, color: COLORS.emerald },
        { name: 'Voicemail', value: 12, color: COLORS.amber },
        { name: 'No Answer', value: 7, color: '#94a3b8' },
        { name: 'Wrong #', value: 3, color: COLORS.rose },
      ],
    },
    {
      title: 'Care Gap Categories',
      centerValue: '142',
      centerLabel: 'Open Gaps',
      segments: [
        { name: 'Preventive', value: 48, color: COLORS.blue },
        { name: 'Chronic', value: 36, color: COLORS.amber },
        { name: 'Medication', value: 32, color: COLORS.violet },
        { name: 'Behavioral', value: 26, color: COLORS.cyan },
      ],
    },
  ],
  table: {
    title: 'Priority Patient Outreach',
    headers: ['Patient', 'Risk Level', 'Open Gaps', 'Last Contact', 'Next Action', 'Status'],
    rows: [
      ['Maria Santos', 'High', '4', 'Feb 12', 'AWV Scheduling', 'outreach'],
      ['James Howard', 'High', '3', 'Feb 8', 'Med Reconciliation', 'outreach'],
      ['Dorothy Chen', 'High', '5', 'Feb 1', 'BCS Follow-Up', 'outreach'],
      ['Robert Williams', 'Rising', '3', 'Feb 14', 'A1c Recheck', 'pending'],
      ['Linda Patel', 'Rising', '2', 'Feb 10', 'BP Monitoring', 'chart-review'],
    ],
  },
  activities: [
    { time: '2 min ago', label: 'Outreach completed', detail: 'Maria Santos — scheduled AWV for Mar 5', icon: Phone, color: COLORS.emerald },
    { time: '15 min ago', label: 'Care plan updated', detail: 'James Howard — added diabetes management goals', icon: ClipboardList, color: COLORS.blue },
    { time: '32 min ago', label: 'Assessment completed', detail: 'Dorothy Chen — PHQ-9 score improved from 14 to 8', icon: HeartPulse, color: COLORS.emerald },
    { time: '1h ago', label: 'New referral received', detail: 'Robert Williams — PCP referral for cardiology consult', icon: Stethoscope, color: COLORS.violet },
    { time: '1.5h ago', label: 'Task assigned', detail: '38 new care gap alerts added to panel', icon: Activity, color: COLORS.amber },
    { time: '2h ago', label: 'CCM billing captured', detail: '45 minutes logged for complex care coordination', icon: UserCheck, color: COLORS.cyan },
  ],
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
  'care-coordinator': careCoordinator,
};
