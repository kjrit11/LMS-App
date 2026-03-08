import { COLORS, CHART_COLORS } from './tokens';
import { ENTERPRISE_MEMBERSHIP, ENTERPRISE_MEMBERSHIP_DISPLAY } from './metricCatalog';
import type { DrillDetail } from '@/types';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

/* ═══════════════════════════════════════════════════════════════
   QUALITY DIRECTOR — DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */

const qd_starRating: DrillDetail = {
  title: 'Overall Star Rating — Detail',
  subtitle: 'CMS Star Ratings breakdown by category and cut-point analysis',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Overall Rating', value: '4.0★', subtext: '+0.25 vs PY' },
    { label: 'Part C Rating', value: '4.25★', subtext: 'Up from 4.0' },
    { label: 'Part D Rating', value: '4.0★', subtext: 'Up from 3.75' },
    { label: 'Cut-Point Buffer', value: '+0.12', subtext: 'Above 4.0 threshold' },
  ],
  breakdownTable: {
    headers: ['Category', 'Current', 'Prior Year', 'Change', 'Cut Point', 'Buffer', 'Status'],
    rows: [
      { Category: 'C01 — Staying Healthy', Current: '4.5', 'Prior Year': '4.0', Change: '+0.5', 'Cut Point': '4.2', Buffer: '+0.3', Status: 'above' },
      { Category: 'C02 — Managing Chronic', Current: '4.0', 'Prior Year': '3.75', Change: '+0.25', 'Cut Point': '3.8', Buffer: '+0.2', Status: 'above' },
      { Category: 'C03 — Member Experience', Current: '3.75', 'Prior Year': '3.5', Change: '+0.25', 'Cut Point': '3.7', Buffer: '+0.05', Status: 'at-risk' },
      { Category: 'C04 — Complaints & Access', Current: '4.0', 'Prior Year': '4.0', Change: '0.0', 'Cut Point': '3.6', Buffer: '+0.4', Status: 'above' },
      { Category: 'D01 — Drug Safety', Current: '4.5', 'Prior Year': '4.25', Change: '+0.25', 'Cut Point': '4.0', Buffer: '+0.5', Status: 'above' },
      { Category: 'D02 — Drug Adherence', Current: '3.75', 'Prior Year': '3.5', Change: '+0.25', 'Cut Point': '3.6', Buffer: '+0.15', Status: 'at-risk' },
    ],
  },
  chart: {
    title: '5-Year Star Rating Trajectory',
    type: 'line',
    data: [
      { year: '2021', Rating: 3.25, 'CMS Avg': 3.5 }, { year: '2022', Rating: 3.5, 'CMS Avg': 3.55 },
      { year: '2023', Rating: 3.5, 'CMS Avg': 3.6 }, { year: '2024', Rating: 3.75, 'CMS Avg': 3.65 },
      { year: '2025', Rating: 4.0, 'CMS Avg': 3.7 },
    ],
    lines: [{ key: 'Rating', color: CHART_COLORS.chart2 }, { key: 'CMS Avg', color: CHART_COLORS.chart4 }],
  },
  insights: [
    { type: 'positive', text: 'First time achieving 4.0+ overall since plan inception — unlocks QBP bonus tier.' },
    { type: 'warning', text: 'C03 Member Experience and D02 Drug Adherence are within 0.15 of cut-point — targeted intervention needed.' },
    { type: 'neutral', text: 'CMS methodology changes for PY2026 may shift C02 cut-points upward by 0.1.' },
  ],
};

const qd_hedisComposite: DrillDetail = {
  title: 'HEDIS Composite Score — Detail',
  subtitle: 'Performance across all HEDIS domains vs NCQA benchmarks',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Composite Score', value: '78.4%', subtext: '+4.3pp vs PY' },
    { label: 'Measures at 4-Star', value: '18 / 28', subtext: '64% of measures' },
    { label: 'Top Performer', value: 'COL', subtext: 'Colorectal Screening 89.1%' },
    { label: 'Biggest Gap', value: 'FUA', subtext: 'ED Follow-Up at 52.8%' },
  ],
  breakdownTable: {
    headers: ['Measure', 'Domain', 'Rate', 'NCQA 50th', 'NCQA 75th', 'Star Level', 'Trend'],
    rows: [
      { Measure: 'BCS — Breast Cancer Screening', Domain: 'Prevention', Rate: '68.2%', 'NCQA 50th': '70.1%', 'NCQA 75th': '76.3%', 'Star Level': '3', Trend: 'improving' },
      { Measure: 'COL — Colorectal Screening', Domain: 'Prevention', Rate: '89.1%', 'NCQA 50th': '72.4%', 'NCQA 75th': '80.2%', 'Star Level': '5', Trend: 'stable' },
      { Measure: 'CBP — Blood Pressure Control', Domain: 'Chronic', Rate: '61.4%', 'NCQA 50th': '64.8%', 'NCQA 75th': '72.1%', 'Star Level': '3', Trend: 'flat' },
      { Measure: 'CDC-A1c — Diabetes A1c Control', Domain: 'Chronic', Rate: '72.8%', 'NCQA 50th': '68.3%', 'NCQA 75th': '75.9%', 'Star Level': '4', Trend: 'improving' },
      { Measure: 'MAD — Med Adherence Diabetes', Domain: 'Medication', Rate: '77.1%', 'NCQA 50th': '78.0%', 'NCQA 75th': '83.4%', 'Star Level': '3', Trend: 'improving' },
      { Measure: 'FUA — ED Follow-Up', Domain: 'Access', Rate: '52.8%', 'NCQA 50th': '58.2%', 'NCQA 75th': '66.4%', 'Star Level': '2', Trend: 'declining' },
      { Measure: 'SPC — Statin Therapy', Domain: 'Medication', Rate: '70.3%', 'NCQA 50th': '71.4%', 'NCQA 75th': '79.8%', 'Star Level': '3', Trend: 'improving' },
      { Measure: 'FMC — Follow-Up Mental Health', Domain: 'Behavioral', Rate: '64.7%', 'NCQA 50th': '60.1%', 'NCQA 75th': '68.9%', 'Star Level': '4', Trend: 'stable' },
    ],
  },
  chart: {
    title: 'Monthly HEDIS Composite Rate',
    type: 'area',
    data: MONTHS.map((m, i) => ({ month: m, Rate: +(74.1 + i * 0.38 + Math.random() * 0.5).toFixed(1), Target: 80 })),
    areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Rate', color: CHART_COLORS.chart1, name: 'Composite Rate' }],
  },
  insights: [
    { type: 'positive', text: '18 of 28 measures now at 4-star level or above, up from 14 prior year.' },
    { type: 'negative', text: 'FUA (ED Follow-Up) declining — root cause is notification lag from contracted ED facilities.' },
    { type: 'positive', text: 'COL (Colorectal Screening) at 5-star level — consider best practices replication for BCS.' },
  ],
};

const qd_cahps: DrillDetail = {
  title: 'CAHPS Performance — Detail',
  subtitle: 'Member experience survey results across all dimensions',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Overall Score', value: '82.1%', subtext: '+1.5pp vs PY' },
    { label: 'Response Rate', value: '34.2%', subtext: 'Above CMS minimum' },
    { label: 'Top Dimension', value: 'Getting Care', subtext: '86.4%' },
    { label: 'Lowest Dimension', value: 'Plan Admin', subtext: '74.8%' },
  ],
  breakdownTable: {
    headers: ['Dimension', 'Score', 'Prior Year', 'Change', 'National Avg', 'Percentile'],
    rows: [
      { Dimension: 'Getting Needed Care', Score: '86.4%', 'Prior Year': '84.2%', Change: '+2.2pp', 'National Avg': '82.1%', Percentile: '78th' },
      { Dimension: 'Getting Care Quickly', Score: '83.7%', 'Prior Year': '82.1%', Change: '+1.6pp', 'National Avg': '80.4%', Percentile: '72nd' },
      { Dimension: 'Customer Service', Score: '82.4%', 'Prior Year': '81.8%', Change: '+0.6pp', 'National Avg': '81.0%', Percentile: '58th' },
      { Dimension: 'Care Coordination', Score: '80.2%', 'Prior Year': '78.4%', Change: '+1.8pp', 'National Avg': '79.1%', Percentile: '55th' },
      { Dimension: 'Rating of Plan', Score: '81.3%', 'Prior Year': '80.0%', Change: '+1.3pp', 'National Avg': '78.7%', Percentile: '64th' },
      { Dimension: 'Plan Administration', Score: '74.8%', 'Prior Year': '73.6%', Change: '+1.2pp', 'National Avg': '76.2%', Percentile: '38th' },
    ],
  },
  chart: {
    title: 'CAHPS Trend — 5 Years',
    type: 'line',
    data: [
      { year: '2021', Score: 76.2, 'Nat Avg': 78.4 }, { year: '2022', Score: 78.8, 'Nat Avg': 79.1 },
      { year: '2023', Score: 79.5, 'Nat Avg': 79.6 }, { year: '2024', Score: 80.6, 'Nat Avg': 80.0 },
      { year: '2025', Score: 82.1, 'Nat Avg': 80.3 },
    ],
    lines: [{ key: 'Score', color: CHART_COLORS.chart3 }, { key: 'Nat Avg', color: CHART_COLORS.chart4 }],
  },
  insights: [
    { type: 'positive', text: 'First time exceeding national average across all composites since 2021.' },
    { type: 'warning', text: 'Plan Administration at 38th percentile — primary driver is prior auth turnaround time.' },
    { type: 'neutral', text: 'Response rate improvement attributed to new text-based survey outreach method.' },
  ],
};

const qd_measuresBelow: DrillDetail = {
  title: 'Measures Below Threshold — Detail',
  subtitle: '7 measures currently below their target star cut-points',
  color: CHART_COLORS.chart4,
  summaryCards: [
    { label: 'Below Threshold', value: '7', subtext: 'Down from 12 prior year' },
    { label: 'Critical (>5pp gap)', value: '3', subtext: 'FUA, CBP, SPC' },
    { label: 'Near Threshold', value: '4', subtext: 'Within 3pp of target' },
    { label: 'Est. Revenue Impact', value: '$8.2M', subtext: 'QBP at risk' },
  ],
  breakdownTable: {
    headers: ['Measure', 'Current Rate', 'Cut-Point', 'Gap', 'Members Needed', 'Intervention', 'Owner'],
    rows: [
      { Measure: 'CBP — Blood Pressure', 'Current Rate': '61.4%', 'Cut-Point': '70.0%', Gap: '-8.6pp', 'Members Needed': '1,420', Intervention: 'Home BP monitoring', Owner: 'Clinical Ops' },
      { Measure: 'FUA — ED Follow-Up', 'Current Rate': '52.8%', 'Cut-Point': '60.0%', Gap: '-7.2pp', 'Members Needed': '890', Intervention: 'Auto-scheduling pilot', Owner: 'Care Mgmt' },
      { Measure: 'SPC — Statin Therapy', 'Current Rate': '70.3%', 'Cut-Point': '78.0%', Gap: '-7.7pp', 'Members Needed': '1,180', Intervention: 'Pharmacy outreach', Owner: 'Pharmacy' },
      { Measure: 'BCS — Breast Cancer Screening', 'Current Rate': '68.2%', 'Cut-Point': '75.0%', Gap: '-6.8pp', 'Members Needed': '960', Intervention: 'Mobile mammography', Owner: 'Quality' },
      { Measure: 'MAD — Med Adherence (DM)', 'Current Rate': '77.1%', 'Cut-Point': '82.0%', Gap: '-4.9pp', 'Members Needed': '680', Intervention: '90-day fills push', Owner: 'Pharmacy' },
      { Measure: 'PBH — Persistent Beta-Blocker', 'Current Rate': '79.2%', 'Cut-Point': '82.0%', Gap: '-2.8pp', 'Members Needed': '340', Intervention: 'Refill reminders', Owner: 'Pharmacy' },
      { Measure: 'OMW — Osteoporosis Mgmt', 'Current Rate': '42.8%', 'Cut-Point': '45.0%', Gap: '-2.2pp', 'Members Needed': '210', Intervention: 'Provider education', Owner: 'Quality' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Reduced from 12 to 7 measures below threshold — 5 measures crossed cut-point this year.' },
    { type: 'negative', text: '3 measures with gaps > 5pp need intensive intervention before year-end close.' },
    { type: 'warning', text: 'Combined $8.2M in QBP revenue contingent on closing gaps in CBP, FUA, and SPC.' },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   RISK DIRECTOR — DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */

const rd_raf: DrillDetail = {
  title: 'Average RAF Score — Detail',
  subtitle: 'Risk Adjustment Factor breakdown by population segment',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Avg RAF Score', value: '1.24', subtext: '+0.06 vs prior' },
    { label: 'MA Population', value: '1.31', subtext: '480K members' },
    { label: 'D-SNP Population', value: '1.82', subtext: '62K members' },
    { label: 'Under-coded Est.', value: '0.08', subtext: '$14.2M opportunity' },
  ],
  breakdownTable: {
    headers: ['Population Segment', 'Members', 'Avg RAF', 'Prior RAF', 'Change', 'Revenue Impact', 'Status'],
    rows: [
      { 'Population Segment': 'MA — Under 65', Members: '124,000', 'Avg RAF': '0.87', 'Prior RAF': '0.84', Change: '+0.03', 'Revenue Impact': '+$2.1M', Status: 'on-track' },
      { 'Population Segment': 'MA — 65-74', Members: '218,000', 'Avg RAF': '1.12', 'Prior RAF': '1.08', Change: '+0.04', 'Revenue Impact': '+$4.8M', Status: 'on-track' },
      { 'Population Segment': 'MA — 75-84', Members: '102,000', 'Avg RAF': '1.48', 'Prior RAF': '1.41', Change: '+0.07', 'Revenue Impact': '+$3.9M', Status: 'on-track' },
      { 'Population Segment': 'MA — 85+', Members: '36,000', 'Avg RAF': '1.92', 'Prior RAF': '1.85', Change: '+0.07', 'Revenue Impact': '+$1.4M', Status: 'on-track' },
      { 'Population Segment': 'D-SNP', Members: '62,000', 'Avg RAF': '1.82', 'Prior RAF': '1.74', Change: '+0.08', 'Revenue Impact': '+$2.8M', Status: 'above-target' },
      { 'Population Segment': 'ESRD', Members: '8,400', 'Avg RAF': '3.21', 'Prior RAF': '3.14', Change: '+0.07', 'Revenue Impact': '+$0.3M', Status: 'on-track' },
    ],
  },
  chart: {
    title: 'RAF Score — Monthly Progression',
    type: 'area',
    data: MONTHS.map((m, i) => ({ month: m, Actual: +(1.12 + i * 0.011).toFixed(3), Target: +(1.10 + i * 0.012).toFixed(3) })),
    areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Actual', color: CHART_COLORS.chart2, name: 'Actual' }],
  },
  insights: [
    { type: 'positive', text: 'RAF improvement of +0.06 translates to approximately $15.3M in incremental revenue.' },
    { type: 'warning', text: 'Under-coding estimate of 0.08 RAF suggests $14.2M in additional recoverable revenue.' },
    { type: 'neutral', text: 'D-SNP population showing strongest RAF improvement due to enhanced dual-eligible documentation.' },
  ],
};

const rd_hccCapture: DrillDetail = {
  title: 'HCC Capture Rate — Detail',
  subtitle: 'Hierarchical Condition Category recapture performance by condition',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Overall Capture', value: '84.7%', subtext: '+5.5pp vs prior' },
    { label: 'Conditions Tracked', value: '86', subtext: 'Active HCC codes' },
    { label: 'Open Gaps', value: '12,847', subtext: 'Across all categories' },
    { label: 'Avg Days to Close', value: '42', subtext: 'Down from 58 days' },
  ],
  breakdownTable: {
    headers: ['HCC Category', 'Prior Dx', 'Recaptured', 'Capture Rate', 'Open Gaps', 'RAF Value', 'Priority'],
    rows: [
      { 'HCC Category': 'Diabetes w/ Complications', 'Prior Dx': '18,420', Recaptured: '16,762', 'Capture Rate': '91.0%', 'Open Gaps': '1,658', 'RAF Value': '0.31', Priority: 'high' },
      { 'HCC Category': 'Heart Failure', 'Prior Dx': '12,340', Recaptured: '10,736', 'Capture Rate': '87.0%', 'Open Gaps': '1,604', 'RAF Value': '0.34', Priority: 'critical' },
      { 'HCC Category': 'CKD (Stages 3-5)', 'Prior Dx': '14,210', Recaptured: '11,652', 'Capture Rate': '82.0%', 'Open Gaps': '2,558', 'RAF Value': '0.29', Priority: 'high' },
      { 'HCC Category': 'COPD', 'Prior Dx': '11,870', Recaptured: '9,259', 'Capture Rate': '78.0%', 'Open Gaps': '2,611', 'RAF Value': '0.22', Priority: 'medium' },
      { 'HCC Category': 'Vascular Disease', 'Prior Dx': '8,940', Recaptured: '7,599', 'Capture Rate': '85.0%', 'Open Gaps': '1,341', 'RAF Value': '0.25', Priority: 'medium' },
      { 'HCC Category': 'Major Depression', 'Prior Dx': '16,890', Recaptured: '12,161', 'Capture Rate': '72.0%', 'Open Gaps': '4,729', 'RAF Value': '0.26', Priority: 'critical' },
    ],
  },
  chart: {
    title: 'Monthly Capture Rate Progression',
    type: 'line',
    data: MONTHS.map((m, i) => ({ month: m, Rate: +(72 + i * 1.1 + Math.random()).toFixed(1), Target: 85 })),
    lines: [{ key: 'Rate', color: CHART_COLORS.chart1 }, { key: 'Target', color: CHART_COLORS.chart4 }],
  },
  insights: [
    { type: 'positive', text: 'Overall capture rate improved 5.5pp — on track to exceed 85% year-end target.' },
    { type: 'negative', text: 'Major Depression capture at 72% — behavioral health documentation remains the biggest gap.' },
    { type: 'warning', text: '4,729 open depression gaps represent $1.2M in recoverable revenue.' },
  ],
};

const rd_suspected: DrillDetail = {
  title: 'Suspected Conditions — Detail',
  subtitle: 'Unconfirmed conditions identified by predictive models awaiting clinical validation',
  color: CHART_COLORS.chart4,
  summaryCards: [
    { label: 'Total Suspected', value: '12,847', subtext: 'Down from 14,310' },
    { label: 'In Outreach', value: '4,230', subtext: '32.9% of total' },
    { label: 'Chart Review Queue', value: '2,232', subtext: '17.4% of total' },
    { label: 'Conversion Rate', value: '68.4%', subtext: 'Of reviewed suspects' },
  ],
  breakdownTable: {
    headers: ['Condition', 'Members', 'Confidence Score', 'RAF Impact', 'Outreach', 'Chart Review', 'Pending'],
    rows: [
      { Condition: 'Diabetes w/ Complications (HCC 18)', Members: '2,340', 'Confidence Score': '87%', 'RAF Impact': '+0.31', Outreach: '890', 'Chart Review': '420', Pending: '1,030' },
      { Condition: 'Major Depression (HCC 59)', Members: '1,890', 'Confidence Score': '82%', 'RAF Impact': '+0.26', Outreach: '710', 'Chart Review': '340', Pending: '840' },
      { Condition: 'CHF (HCC 85)', Members: '1,245', 'Confidence Score': '91%', 'RAF Impact': '+0.34', Outreach: '480', 'Chart Review': '380', Pending: '385' },
      { Condition: 'CKD Stage 4 (HCC 137)', Members: '987', 'Confidence Score': '85%', 'RAF Impact': '+0.29', Outreach: '380', 'Chart Review': '270', Pending: '337' },
      { Condition: 'Vascular Disease (HCC 108)', Members: '864', 'Confidence Score': '79%', 'RAF Impact': '+0.22', Outreach: '310', 'Chart Review': '190', Pending: '364' },
      { Condition: 'Morbid Obesity (HCC 22)', Members: '1,420', 'Confidence Score': '76%', 'RAF Impact': '+0.18', Outreach: '460', 'Chart Review': '232', Pending: '728' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Suspected conditions reduced 10.2% — strong outreach conversion driving closures.' },
    { type: 'neutral', text: '68.4% conversion rate of reviewed suspects confirms model accuracy is strong.' },
    { type: 'warning', text: 'CHF suspects have highest confidence score (91%) — prioritize for immediate chart review.' },
  ],
};

const rd_revenue: DrillDetail = {
  title: 'Revenue Recaptured — Detail',
  subtitle: 'Revenue recovery from risk adjustment optimization activities',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Total Recaptured', value: '$18.4M', subtext: '+$4.3M vs prior' },
    { label: 'Chart Reviews', value: '$8.2M', subtext: '44.6% of total' },
    { label: 'Provider Outreach', value: '$6.8M', subtext: '37.0% of total' },
    { label: 'Retrospective', value: '$3.4M', subtext: '18.5% of total' },
  ],
  breakdownTable: {
    headers: ['Source', 'Q1', 'Q2', 'Q3', 'Q4 (proj)', 'Total', 'YoY Change'],
    rows: [
      { Source: 'In-Home Assessments', Q1: '$1.8M', Q2: '$2.1M', Q3: '$2.4M', 'Q4 (proj)': '$2.2M', Total: '$8.5M', 'YoY Change': '+22%' },
      { Source: 'Chart Review Program', Q1: '$1.2M', Q2: '$1.4M', Q3: '$1.6M', 'Q4 (proj)': '$1.5M', Total: '$5.7M', 'YoY Change': '+18%' },
      { Source: 'Provider Education', Q1: '$0.4M', Q2: '$0.6M', Q3: '$0.8M', 'Q4 (proj)': '$0.8M', Total: '$2.6M', 'YoY Change': '+34%' },
      { Source: 'Retrospective Review', Q1: '$0.3M', Q2: '$0.4M', Q3: '$0.4M', 'Q4 (proj)': '$0.5M', Total: '$1.6M', 'YoY Change': '+12%' },
    ],
  },
  chart: {
    title: 'Monthly Revenue Recovery',
    type: 'bar',
    data: MONTHS.map((m, i) => ({ month: m, Revenue: +(1.2 + i * 0.1 + Math.random() * 0.3).toFixed(1) })),
    bars: [{ key: 'Revenue', color: CHART_COLORS.chart2, name: 'Revenue ($M)' }],
  },
  insights: [
    { type: 'positive', text: 'Revenue recapture up 30.5% YoY — provider education showing highest growth rate.' },
    { type: 'positive', text: 'In-Home Assessments yielding highest ROI at $8.5M on $1.2M program cost.' },
    { type: 'neutral', text: 'Q4 projections suggest full-year recovery will exceed $18.4M target by ~$0.4M.' },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   EXECUTIVE — DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */

const exec_members: DrillDetail = {
  title: 'Total Membership — Detail',
  subtitle: 'Membership growth by product line and region',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Total Members', value: ENTERPRISE_MEMBERSHIP_DISPLAY.totalMembers, subtext: '+31K vs prior' },
    { label: 'MA Members', value: ENTERPRISE_MEMBERSHIP_DISPLAY.byLob.medicare, subtext: '+20K growth' },
    { label: 'Medicaid', value: ENTERPRISE_MEMBERSHIP_DISPLAY.byLob.medicaid, subtext: '+7K growth' },
    { label: 'Retention Rate', value: '94.2%', subtext: '+0.8pp vs prior' },
  ],
  breakdownTable: {
    headers: ['Product Line', 'Current', 'Prior Year', 'Net Change', 'Growth %', 'Retention', 'Region Leader'],
    rows: [
      { 'Product Line': 'Medicare Advantage — HMO', Current: '338,000', 'Prior Year': '323,000', 'Net Change': '+15,000', 'Growth %': '+4.6%', Retention: '95.1%', 'Region Leader': 'Region 1' },
      { 'Product Line': 'Medicare Advantage — PPO', Current: '256,000', 'Prior Year': '248,000', 'Net Change': '+8,000', 'Growth %': '+3.2%', Retention: '93.8%', 'Region Leader': 'Region 2' },
      { 'Product Line': 'Medicaid Managed Care', Current: '203,000', 'Prior Year': '196,000', 'Net Change': '+7,000', 'Growth %': '+3.6%', Retention: '91.4%', 'Region Leader': 'Region 1' },
      { 'Product Line': 'D-SNP', Current: '67,000', 'Prior Year': '63,000', 'Net Change': '+4,000', 'Growth %': '+6.3%', Retention: '96.2%', 'Region Leader': 'Region 3' },
      { 'Product Line': 'Commercial ASO', Current: '49,000', 'Prior Year': '49,000', 'Net Change': '0', 'Growth %': '0.0%', Retention: '89.4%', 'Region Leader': 'Region 2' },
    ],
  },
  insights: [
    { type: 'positive', text: 'D-SNP showing strongest growth rate at 6.9% — driven by expanded SDOH benefits package.' },
    { type: 'warning', text: 'Commercial ASO flat — competitive pressure from disruptors in Region 2.' },
    { type: 'positive', text: 'Overall retention up to 94.2%, exceeding 93% industry benchmark.' },
  ],
};

const exec_star: DrillDetail = { ...qd_starRating, subtitle: 'Strategic view — Star Rating impact on quality bonus payments' };

const exec_mlr: DrillDetail = {
  title: 'Medical Loss Ratio — Detail',
  subtitle: 'MLR breakdown by line of business and component',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Overall MLR', value: '84.6%', subtext: '-1.6pp vs prior' },
    { label: 'Medical Spend', value: '$3.12B', subtext: 'Total claims' },
    { label: 'Admin Ratio', value: '11.2%', subtext: 'Below 12% target' },
    { label: 'Margin', value: '4.2%', subtext: 'Up from 2.6%' },
  ],
  breakdownTable: {
    headers: ['Line of Business', 'Premium', 'Medical Cost', 'MLR', 'Prior MLR', 'Change', 'Target'],
    rows: [
      { 'Line of Business': 'MA — HMO', Premium: '$1.42B', 'Medical Cost': '$1.18B', MLR: '83.1%', 'Prior MLR': '84.8%', Change: '-1.7pp', Target: '85.0%' },
      { 'Line of Business': 'MA — PPO', Premium: '$1.08B', 'Medical Cost': '$0.94B', MLR: '87.0%', 'Prior MLR': '88.4%', Change: '-1.4pp', Target: '86.0%' },
      { 'Line of Business': 'Medicaid', Premium: '$0.87B', 'Medical Cost': '$0.74B', MLR: '85.1%', 'Prior MLR': '86.2%', Change: '-1.1pp', Target: '86.0%' },
      { 'Line of Business': 'D-SNP', Premium: '$0.41B', 'Medical Cost': '$0.35B', MLR: '85.4%', 'Prior MLR': '87.1%', Change: '-1.7pp', Target: '86.0%' },
      { 'Line of Business': 'Commercial ASO', Premium: '$0.31B', 'Medical Cost': '$0.25B', MLR: '80.6%', 'Prior MLR': '82.0%', Change: '-1.4pp', Target: '82.0%' },
    ],
  },
  insights: [
    { type: 'positive', text: 'MLR improved 1.6pp — driven by care management interventions and risk adjustment accuracy.' },
    { type: 'positive', text: 'All lines of business meeting or beating MLR targets for first time.' },
    { type: 'neutral', text: 'MA-PPO still highest MLR at 87% — network optimization initiative expected to reduce by 1pp in PY2026.' },
  ],
};

const exec_nps: DrillDetail = {
  title: 'Net Promoter Score — Detail',
  subtitle: 'Member loyalty and experience across touchpoints',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Overall NPS', value: '47', subtext: '+5 vs prior' },
    { label: 'Promoters', value: '58%', subtext: 'Score 9-10' },
    { label: 'Detractors', value: '11%', subtext: 'Score 0-6' },
    { label: 'Responses', value: '42,800', subtext: '5.1% of members' },
  ],
  breakdownTable: {
    headers: ['Touchpoint', 'NPS', 'Prior', 'Change', 'Promoters', 'Detractors', 'Volume'],
    rows: [
      { Touchpoint: 'Claims Processing', NPS: '52', Prior: '46', Change: '+6', Promoters: '62%', Detractors: '10%', Volume: '12,400' },
      { Touchpoint: 'Provider Access', NPS: '48', Prior: '44', Change: '+4', Promoters: '58%', Detractors: '10%', Volume: '8,900' },
      { Touchpoint: 'Customer Service', NPS: '44', Prior: '40', Change: '+4', Promoters: '55%', Detractors: '11%', Volume: '9,200' },
      { Touchpoint: 'Digital Experience', NPS: '51', Prior: '42', Change: '+9', Promoters: '61%', Detractors: '10%', Volume: '6,800' },
      { Touchpoint: 'Prior Authorization', NPS: '28', Prior: '24', Change: '+4', Promoters: '38%', Detractors: '22%', Volume: '5,500' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Digital Experience NPS jumped +9 points — new member portal driving satisfaction.' },
    { type: 'negative', text: 'Prior Authorization remains lowest NPS at 28 — 22% detractor rate needs immediate attention.' },
    { type: 'neutral', text: 'Industry average NPS for health plans is 38 — we are 9 points above benchmark.' },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   CFO — DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */

const cfo_mlr: DrillDetail = { ...exec_mlr, title: 'Medical Loss Ratio — Financial Detail' };

const cfo_pmpm: DrillDetail = {
  title: 'PMPM Cost — Detail',
  subtitle: 'Per Member Per Month cost breakdown by category of service',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Total PMPM', value: '$487', subtext: '-$25 vs prior' },
    { label: 'Inpatient', value: '$142', subtext: '29.2% of total' },
    { label: 'Outpatient', value: '$118', subtext: '24.2% of total' },
    { label: 'Pharmacy', value: '$98', subtext: '20.1% of total' },
  ],
  breakdownTable: {
    headers: ['Category', 'Current PMPM', 'Prior PMPM', 'Change', '% of Total', 'Trend', 'Budget Var'],
    rows: [
      { Category: 'Inpatient Acute', 'Current PMPM': '$142', 'Prior PMPM': '$158', Change: '-$16', '% of Total': '29.2%', Trend: 'improving', 'Budget Var': '-$8' },
      { Category: 'Outpatient/Ambulatory', 'Current PMPM': '$118', 'Prior PMPM': '$121', Change: '-$3', '% of Total': '24.2%', Trend: 'stable', 'Budget Var': '-$1' },
      { Category: 'Pharmacy', 'Current PMPM': '$98', 'Prior PMPM': '$102', Change: '-$4', '% of Total': '20.1%', Trend: 'improving', 'Budget Var': '-$3' },
      { Category: 'Professional Services', 'Current PMPM': '$67', 'Prior PMPM': '$68', Change: '-$1', '% of Total': '13.8%', Trend: 'stable', 'Budget Var': '$0' },
      { Category: 'Behavioral Health', 'Current PMPM': '$34', 'Prior PMPM': '$31', Change: '+$3', '% of Total': '7.0%', Trend: 'increasing', 'Budget Var': '+$4' },
      { Category: 'Other (DME, SNF, HH)', 'Current PMPM': '$28', 'Prior PMPM': '$32', Change: '-$4', '% of Total': '5.7%', Trend: 'improving', 'Budget Var': '-$2' },
    ],
  },
  chart: {
    title: 'PMPM by Category — 12mo Trend',
    type: 'area',
    data: MONTHS.map((m, i) => ({
      month: m, Inpatient: 158 - i * 1.4, Outpatient: 121 - i * 0.25, Pharmacy: 102 - i * 0.35,
    })),
    areas: [
      { key: 'Inpatient', color: CHART_COLORS.chart2, name: 'Inpatient' },
      { key: 'Outpatient', color: CHART_COLORS.chart3, name: 'Outpatient' },
      { key: 'Pharmacy', color: CHART_COLORS.chart1, name: 'Pharmacy' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Inpatient PMPM down $16 — care management ED diversion and readmission reduction driving savings.' },
    { type: 'warning', text: 'Behavioral health PMPM increasing — driven by higher utilization, not unit cost. Monitor closely.' },
    { type: 'positive', text: 'Pharmacy costs trending favorably due to generic conversion and biosimilar adoption programs.' },
  ],
};

const cfo_revenueRisk: DrillDetail = {
  title: 'Revenue at Risk — Detail',
  subtitle: 'Revenue contingent on quality, performance, and contractual obligations',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Total at Risk', value: '$42M', subtext: '+$4M vs prior' },
    { label: 'Quality-Tied', value: '$28.6M', subtext: '68.1% of total' },
    { label: 'Performance-Tied', value: '$8.4M', subtext: '20.0% of total' },
    { label: 'Regulatory', value: '$5.0M', subtext: '11.9% of total' },
  ],
  breakdownTable: {
    headers: ['Risk Category', 'Amount', 'Probability', 'Expected Loss', 'Mitigation', 'Owner', 'Status'],
    rows: [
      { 'Risk Category': 'Star Rating QBP', Amount: '$18.2M', Probability: '15%', 'Expected Loss': '$2.7M', Mitigation: 'Quality improvement plan', Owner: 'Quality', Status: 'on-track' },
      { 'Risk Category': 'HEDIS Performance', Amount: '$10.4M', Probability: '25%', 'Expected Loss': '$2.6M', Mitigation: 'Gap closure campaigns', Owner: 'Quality', Status: 'at-risk' },
      { 'Risk Category': 'Contract Penalties', Amount: '$5.8M', Probability: '10%', 'Expected Loss': '$0.6M', Mitigation: 'SLA monitoring', Owner: 'Operations', Status: 'on-track' },
      { 'Risk Category': 'MLR Rebates', Amount: '$4.2M', Probability: '5%', 'Expected Loss': '$0.2M', Mitigation: 'Cost management', Owner: 'Finance', Status: 'low-risk' },
      { 'Risk Category': 'CMS Audit Risk', Amount: '$3.4M', Probability: '20%', 'Expected Loss': '$0.7M', Mitigation: 'Compliance review', Owner: 'Compliance', Status: 'at-risk' },
    ],
  },
  insights: [
    { type: 'warning', text: 'HEDIS performance carries $10.4M at risk with 25% probability — focused gap closure critical.' },
    { type: 'positive', text: 'Star Rating QBP probability reduced from 30% to 15% following 4.0 achievement.' },
    { type: 'neutral', text: 'Total expected loss across all categories: $6.8M — within budget contingency of $8M.' },
  ],
};

const cfo_qbp: DrillDetail = {
  title: 'Quality Bonus Payments — Detail',
  subtitle: 'QBP earned by contract and performance tier',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Total QBP Earned', value: '$28.6M', subtext: '+$6.5M vs prior' },
    { label: 'Max Available', value: '$36.2M', subtext: '79% capture rate' },
    { label: 'Tier 1 (4+ Star)', value: '$18.4M', subtext: 'First time qualifying' },
    { label: 'Performance Bonus', value: '$10.2M', subtext: 'Contract incentives' },
  ],
  breakdownTable: {
    headers: ['Contract', 'Max QBP', 'Earned', 'Capture %', 'Tier', 'Key Driver', 'Opportunity'],
    rows: [
      { Contract: 'MA Region 1 — HMO', 'Max QBP': '$12.4M', Earned: '$8.4M', 'Capture %': '67.7%', Tier: '4-Star', 'Key Driver': 'HEDIS improvement', Opportunity: '$4.0M' },
      { Contract: 'MA Region 2 — PPO', 'Max QBP': '$8.8M', Earned: '$5.2M', 'Capture %': '59.1%', Tier: '3.5-Star', 'Key Driver': 'Member experience', Opportunity: '$3.6M' },
      { Contract: 'Medicaid Managed Care', 'Max QBP': '$9.2M', Earned: '$6.8M', 'Capture %': '73.9%', Tier: 'P4P Tier 2', 'Key Driver': 'Quality measures', Opportunity: '$2.4M' },
      { Contract: 'D-SNP', 'Max QBP': '$3.8M', Earned: '$4.1M', 'Capture %': '107.9%', Tier: '4-Star', 'Key Driver': 'Risk accuracy', Opportunity: 'Exceeded' },
      { Contract: 'Commercial ASO', 'Max QBP': '$2.0M', Earned: '$4.1M', 'Capture %': '205.0%', Tier: 'Performance', 'Key Driver': 'Cost savings share', Opportunity: 'Exceeded' },
    ],
  },
  insights: [
    { type: 'positive', text: 'First year qualifying for Tier 1 (4+ Star) QBP — adds $18.4M to revenue base.' },
    { type: 'warning', text: 'Region 2 PPO at 59.1% capture — Member Experience scores limiting tier advancement.' },
    { type: 'positive', text: 'D-SNP and Commercial ASO exceeding max QBP through performance sharing arrangements.' },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   ANALYTICS DIRECTOR — DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */

const ad_completeness: DrillDetail = {
  title: 'Data Completeness — Detail',
  subtitle: 'Completeness scores across data domains and source feeds',
  color: CHART_COLORS.chart1,
  summaryCards: [
    { label: 'Overall Score', value: '94.2%', subtext: '+2.4pp vs prior' },
    { label: 'Domains Scored', value: '12', subtext: 'All domains active' },
    { label: 'Critical Fields', value: '98.1%', subtext: 'Above 97% threshold' },
    { label: 'Records Processed', value: '48.2M', subtext: 'Rolling 30 days' },
  ],
  breakdownTable: {
    headers: ['Domain', 'Completeness', 'Prior', 'Change', 'Critical Fields', 'Null Rate', 'Status'],
    rows: [
      { Domain: 'Demographics', Completeness: '98.4%', Prior: '97.8%', Change: '+0.6pp', 'Critical Fields': '99.2%', 'Null Rate': '1.6%', Status: 'passing' },
      { Domain: 'Clinical Diagnoses', Completeness: '95.1%', Prior: '93.2%', Change: '+1.9pp', 'Critical Fields': '97.8%', 'Null Rate': '4.9%', Status: 'passing' },
      { Domain: 'Claims (Professional)', Completeness: '96.8%', Prior: '95.4%', Change: '+1.4pp', 'Critical Fields': '99.1%', 'Null Rate': '3.2%', Status: 'passing' },
      { Domain: 'Claims (Institutional)', Completeness: '95.2%', Prior: '94.1%', Change: '+1.1pp', 'Critical Fields': '98.4%', 'Null Rate': '4.8%', Status: 'passing' },
      { Domain: 'Pharmacy', Completeness: '97.1%', Prior: '96.4%', Change: '+0.7pp', 'Critical Fields': '98.8%', 'Null Rate': '2.9%', Status: 'passing' },
      { Domain: 'Lab Results', Completeness: '88.4%', Prior: '84.2%', Change: '+4.2pp', 'Critical Fields': '92.1%', 'Null Rate': '11.6%', Status: 'at-risk' },
      { Domain: 'Provider Directory', Completeness: '86.2%', Prior: '82.8%', Change: '+3.4pp', 'Critical Fields': '90.4%', 'Null Rate': '13.8%', Status: 'at-risk' },
    ],
  },
  chart: {
    title: 'Completeness by Domain — 12mo Trend',
    type: 'line',
    data: MONTHS.map((m, i) => ({
      month: m,
      Demographics: +(97.2 + i * 0.1).toFixed(1),
      Clinical: +(91.5 + i * 0.3).toFixed(1),
      Claims: +(94.0 + i * 0.25).toFixed(1),
      Labs: +(82 + i * 0.55).toFixed(1),
    })),
    lines: [
      { key: 'Demographics', color: CHART_COLORS.chart3 }, { key: 'Clinical', color: CHART_COLORS.chart2 },
      { key: 'Claims', color: CHART_COLORS.chart1 }, { key: 'Labs', color: CHART_COLORS.chart4 },
    ],
  },
  insights: [
    { type: 'positive', text: 'Lab Results completeness improved 4.2pp — new Quest and LabCorp integrations contributing.' },
    { type: 'warning', text: 'Provider Directory at 86.2% — NPI and specialty fields have highest null rates.' },
    { type: 'neutral', text: 'Critical field completeness at 98.1% — comfortably above 97% governance threshold.' },
  ],
};

const ad_feedScore: DrillDetail = {
  title: 'Data Feed Scores — Detail',
  subtitle: 'Feed-level quality scoring across all data sources',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Avg Feed Score', value: '87.6', subtext: '+4.2 vs prior' },
    { label: 'Active Feeds', value: '24', subtext: 'All operational' },
    { label: 'Feeds Above 90', value: '14', subtext: '58% of feeds' },
    { label: 'Feeds Below 80', value: '3', subtext: 'Requires attention' },
  ],
  breakdownTable: {
    headers: ['Feed', 'Score', 'Prior', 'Change', 'Latency', 'Error Rate', 'Volume/Day', 'SLA Status'],
    rows: [
      { Feed: 'Claims 837P (Professional)', Score: '94', Prior: '91', Change: '+3', Latency: '1.2h', 'Error Rate': '0.3%', 'Volume/Day': '142K', 'SLA Status': 'met' },
      { Feed: 'Claims 837I (Institutional)', Score: '92', Prior: '89', Change: '+3', Latency: '1.8h', 'Error Rate': '0.5%', 'Volume/Day': '48K', 'SLA Status': 'met' },
      { Feed: 'Eligibility 834', Score: '91', Prior: '88', Change: '+3', Latency: '0.8h', 'Error Rate': '0.4%', 'Volume/Day': '28K', 'SLA Status': 'met' },
      { Feed: 'Pharmacy NCPDP', Score: '89', Prior: '86', Change: '+3', Latency: '2.1h', 'Error Rate': '0.8%', 'Volume/Day': '87K', 'SLA Status': 'met' },
      { Feed: 'Clinical ADT', Score: '87', Prior: '82', Change: '+5', Latency: '3.4h', 'Error Rate': '1.2%', 'Volume/Day': '34K', 'SLA Status': 'met' },
      { Feed: 'Lab Results (ORU)', Score: '82', Prior: '76', Change: '+6', Latency: '4.8h', 'Error Rate': '2.1%', 'Volume/Day': '22K', 'SLA Status': 'at-risk' },
      { Feed: 'Provider Directory', Score: '78', Prior: '72', Change: '+6', Latency: '24h', 'Error Rate': '3.4%', 'Volume/Day': '2K', 'SLA Status': 'breached' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Average feed score improved 4.2 points — all feeds showing positive trajectory.' },
    { type: 'negative', text: 'Provider Directory SLA breached — 24h latency exceeds 12h target. Vendor escalation in progress.' },
    { type: 'positive', text: 'Lab Results feed improved +6 — new HL7 FHIR integration replacing legacy flat-file interface.' },
  ],
};

const ad_modelAccuracy: DrillDetail = {
  title: 'AI Endpoint Accuracy — Detail',
  subtitle: 'Serving endpoint accuracy, drift monitoring (PSI), and retraining queue',
  color: CHART_COLORS.chart6,
  summaryCards: [
    { label: 'Avg Accuracy', value: '94.7%', subtext: '+2.6pp vs prior' },
    { label: 'Active Endpoints', value: '18', subtext: '4 staging' },
    { label: 'Drift Alerts', value: '3', subtext: '2 retraining' },
    { label: 'Avg Latency P95', value: '142ms', subtext: '-26ms vs prior' },
  ],
  breakdownTable: {
    headers: ['Endpoint', 'Type', 'Accuracy', 'F1', 'AUC-ROC', 'Drift (PSI)', 'Latency P95', 'Status'],
    rows: [
      { Endpoint: 'Claims Risk Scorer', Type: 'ML Classification', Accuracy: '95.4%', F1: '0.93', 'AUC-ROC': '0.97', 'Drift (PSI)': '0.04', 'Latency P95': '89ms', Status: 'active' },
      { Endpoint: 'Care Gap Prioritizer', Type: 'ML Classification', Accuracy: '96.2%', F1: '0.94', 'AUC-ROC': '0.98', 'Drift (PSI)': '0.03', 'Latency P95': '112ms', Status: 'active' },
      { Endpoint: 'Fraud Detection', Type: 'ML Anomaly', Accuracy: '93.8%', F1: '0.91', 'AUC-ROC': '0.96', 'Drift (PSI)': '0.06', 'Latency P95': '45ms', Status: 'active' },
      { Endpoint: 'Prior Auth Recommender', Type: 'ML + Rules', Accuracy: '94.1%', F1: '0.92', 'AUC-ROC': '0.96', 'Drift (PSI)': '0.05', 'Latency P95': '168ms', Status: 'active' },
      { Endpoint: 'HCC Risk Stratifier', Type: 'ML Regression', Accuracy: '92.8%', F1: '0.89', 'AUC-ROC': '0.94', 'Drift (PSI)': '0.18', 'Latency P95': '134ms', Status: 'active' },
      { Endpoint: 'Member Churn', Type: 'ML Classification', Accuracy: '91.2%', F1: '0.87', 'AUC-ROC': '0.93', 'Drift (PSI)': '0.24', 'Latency P95': '98ms', Status: 'retraining' },
      { Endpoint: 'Benefits Agent', Type: 'RAG Pipeline', Accuracy: '96.8%', F1: '—', 'AUC-ROC': '—', 'Drift (PSI)': '—', 'Latency P95': '2,400ms', Status: 'active' },
      { Endpoint: 'Note Summarizer', Type: 'LLM Serving', Accuracy: '94.2%', F1: '—', 'AUC-ROC': '—', 'Drift (PSI)': '—', 'Latency P95': '3,200ms', Status: 'active' },
    ],
  },
  chart: {
    title: 'Endpoint Accuracy — Weekly Monitoring',
    type: 'line',
    data: Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      'ML Avg': +(93.8 + i * 0.08).toFixed(1),
      'RAG Avg': +(95.4 + i * 0.06).toFixed(1),
      Threshold: 88,
    })),
    lines: [
      { key: 'ML Avg', color: CHART_COLORS.chart1 }, { key: 'RAG Avg', color: CHART_COLORS.chart6 },
      { key: 'Threshold', color: CHART_COLORS.chart5 },
    ],
  },
  insights: [
    { type: 'positive', text: 'Care Gap Prioritizer highest AUC-ROC at 0.98 — driving 34% gap closure rate via targeted outreach.' },
    { type: 'warning', text: 'Member Churn PSI at 0.24 — feature store signals stale. Retraining pipeline active, ETA 36 hours.' },
    { type: 'warning', text: 'HCC Risk Stratifier PSI at 0.18 — claims coding shift detected. Monitoring retraining trigger.' },
  ],
};

const ad_latency: DrillDetail = {
  title: 'Processing Latency — Detail',
  subtitle: 'End-to-end data processing pipeline performance',
  color: CHART_COLORS.chart3,
  summaryCards: [
    { label: 'Avg Latency', value: '2.4h', subtext: '-1.4h vs prior' },
    { label: 'P95 Latency', value: '4.8h', subtext: 'Below 6h SLA' },
    { label: 'Pipeline Uptime', value: '99.7%', subtext: 'Last 30 days' },
    { label: 'Failed Jobs', value: '3', subtext: 'Last 30 days' },
  ],
  breakdownTable: {
    headers: ['Pipeline', 'Avg Latency', 'P95', 'Prior Avg', 'Improvement', 'SLA', 'Status'],
    rows: [
      { Pipeline: 'Claims Ingestion', 'Avg Latency': '1.2h', P95: '2.4h', 'Prior Avg': '2.1h', Improvement: '-0.9h', SLA: '3h', Status: 'met' },
      { Pipeline: 'Eligibility Sync', 'Avg Latency': '0.8h', P95: '1.6h', 'Prior Avg': '1.4h', Improvement: '-0.6h', SLA: '2h', Status: 'met' },
      { Pipeline: 'Clinical Processing', 'Avg Latency': '3.4h', P95: '5.8h', 'Prior Avg': '4.8h', Improvement: '-1.4h', SLA: '6h', Status: 'met' },
      { Pipeline: 'Quality Calculation', 'Avg Latency': '2.8h', P95: '4.2h', 'Prior Avg': '4.1h', Improvement: '-1.3h', SLA: '6h', Status: 'met' },
      { Pipeline: 'Risk Score Refresh', 'Avg Latency': '4.2h', P95: '7.1h', 'Prior Avg': '6.2h', Improvement: '-2.0h', SLA: '8h', Status: 'met' },
      { Pipeline: 'Analytics Refresh', 'Avg Latency': '1.8h', P95: '3.2h', 'Prior Avg': '3.0h', Improvement: '-1.2h', SLA: '4h', Status: 'met' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Average latency reduced 37% — Databricks optimization and cluster autoscaling delivered major gains.' },
    { type: 'positive', text: 'All pipelines meeting SLAs — first month with zero SLA breaches across all pipelines.' },
    { type: 'neutral', text: 'Risk Score Refresh has highest P95 at 7.1h — acceptable but monitoring for further optimization.' },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   CHART DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */

const chart_starTrend: DrillDetail = {
  title: 'Star Rating Trend — Detailed Analysis',
  subtitle: 'Year-over-year category movement and contributing factors',
  color: COLORS.blue,
  summaryCards: [
    { label: '5-Year Improvement', value: '+0.75★', subtext: '3.25 → 4.0' },
    { label: 'Part C Momentum', value: '+0.75★', subtext: 'Strongest growth' },
    { label: 'Part D Momentum', value: '+1.0★', subtext: 'From 3.0 to 4.0' },
    { label: 'Years to 4.5 Target', value: '~2', subtext: 'At current trajectory' },
  ],
  breakdownTable: {
    headers: ['Year', 'Part C', 'Part D', 'Overall', 'Key Driver', 'Major Change'],
    rows: [
      { Year: '2021', 'Part C': '3.50', 'Part D': '3.00', Overall: '3.25', 'Key Driver': 'Baseline year', 'Major Change': 'CMS methodology update' },
      { Year: '2022', 'Part C': '3.50', 'Part D': '3.50', Overall: '3.50', 'Key Driver': 'Part D improvement', 'Major Change': 'MTM program launch' },
      { Year: '2023', 'Part C': '3.75', 'Part D': '3.50', Overall: '3.50', 'Key Driver': 'HEDIS gains', 'Major Change': 'Quality team expansion' },
      { Year: '2024', 'Part C': '4.00', 'Part D': '3.75', Overall: '3.75', 'Key Driver': 'Broad improvement', 'Major Change': 'Analytics platform' },
      { Year: '2025', 'Part C': '4.25', 'Part D': '4.00', Overall: '4.00', 'Key Driver': 'Cross-domain', 'Major Change': 'CareInMotion launch' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Consistent upward trajectory — 0.15★ average annual improvement sustained over 5 years.' },
    { type: 'positive', text: 'Part D showed fastest recovery — MTM program and pharmacy interventions were decisive.' },
    { type: 'neutral', text: 'Path to 4.5 requires closing remaining CAHPS and medication adherence gaps.' },
  ],
};

const chart_hedisDomain: DrillDetail = {
  title: 'HEDIS by Domain — Detailed Breakdown',
  subtitle: 'Domain-level performance with measure-level drill-down',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Domains Above Target', value: '2 / 6', subtext: 'Access and Utilization' },
    { label: 'Biggest Gap Domain', value: 'Behavioral', subtext: '-4pp from target' },
    { label: 'Most Improved', value: 'Prevention', subtext: '+4.2pp YoY' },
    { label: 'Total Measures', value: '28', subtext: 'Across all domains' },
  ],
  breakdownTable: {
    headers: ['Domain', 'Measures', 'Avg Rate', 'Target', 'Gap', 'At/Above 4-Star', 'Key Measure'],
    rows: [
      { Domain: 'Prevention & Screening', Measures: '6', 'Avg Rate': '82.0%', Target: '85.0%', Gap: '-3.0pp', 'At/Above 4-Star': '4/6', 'Key Measure': 'BCS at 68.2%' },
      { Domain: 'Chronic Conditions', Measures: '5', 'Avg Rate': '76.0%', Target: '80.0%', Gap: '-4.0pp', 'At/Above 4-Star': '2/5', 'Key Measure': 'CBP at 61.4%' },
      { Domain: 'Behavioral Health', Measures: '4', 'Avg Rate': '71.0%', Target: '75.0%', Gap: '-4.0pp', 'At/Above 4-Star': '2/4', 'Key Measure': 'FUA at 52.8%' },
      { Domain: 'Access & Availability', Measures: '4', 'Avg Rate': '88.0%', Target: '85.0%', Gap: '+3.0pp', 'At/Above 4-Star': '4/4', 'Key Measure': 'AAP at 91.2%' },
      { Domain: 'Medication Management', Measures: '5', 'Avg Rate': '79.0%', Target: '82.0%', Gap: '-3.0pp', 'At/Above 4-Star': '3/5', 'Key Measure': 'MAD at 77.1%' },
      { Domain: 'Utilization', Measures: '4', 'Avg Rate': '84.0%', Target: '80.0%', Gap: '+4.0pp', 'At/Above 4-Star': '3/4', 'Key Measure': 'PCR at 86.8%' },
    ],
  },
  insights: [
    { type: 'positive', text: 'Access & Utilization domains exceeding targets — strong network adequacy contributing.' },
    { type: 'negative', text: 'Behavioral Health and Chronic Conditions tied at -4pp gap — need focused intervention.' },
    { type: 'neutral', text: '18 of 28 total measures at 4-star+ level — need 22+ for composite 4-star threshold.' },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   TABLE ROW DRILL-THROUGH (sample for Quality Director table)
   ═══════════════════════════════════════════════════════════════ */

const tableRow_bcs: DrillDetail = {
  title: 'Breast Cancer Screening (BCS) — Measure Detail',
  subtitle: 'Women aged 50-74 with mammogram in the past 2 years',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Current Rate', value: '68.2%', subtext: 'Target: 75.0%' },
    { label: 'Eligible Members', value: '14,120', subtext: 'Women 50-74' },
    { label: 'Compliant', value: '9,630', subtext: 'Screened in window' },
    { label: 'Gap Members', value: '4,490', subtext: 'Outreach eligible' },
  ],
  breakdownTable: {
    headers: ['Segment', 'Eligible', 'Compliant', 'Rate', 'Gap', 'Outreach Status'],
    rows: [
      { Segment: 'Age 50-59', Eligible: '5,240', Compliant: '3,772', Rate: '72.0%', Gap: '1,468', 'Outreach Status': 'In progress' },
      { Segment: 'Age 60-69', Eligible: '5,680', Compliant: '3,976', Rate: '70.0%', Gap: '1,704', 'Outreach Status': 'In progress' },
      { Segment: 'Age 70-74', Eligible: '3,200', Compliant: '1,882', Rate: '58.8%', Gap: '1,318', 'Outreach Status': 'Priority' },
      { Segment: 'Dual Eligible', Eligible: '2,890', Compliant: '1,618', Rate: '56.0%', Gap: '1,272', 'Outreach Status': 'Priority' },
      { Segment: 'Rural ZIP', Eligible: '1,840', Compliant: '1,066', Rate: '57.9%', Gap: '774', 'Outreach Status': 'Mobile unit' },
    ],
  },
  chart: {
    title: 'BCS Rate — Monthly Progression',
    type: 'line',
    data: MONTHS.map((m, i) => ({ month: m, Rate: +(62 + i * 0.55 + Math.random() * 0.5).toFixed(1), Target: 75 })),
    lines: [{ key: 'Rate', color: CHART_COLORS.chart2 }, { key: 'Target', color: CHART_COLORS.chart4 }],
  },
  insights: [
    { type: 'warning', text: 'Age 70-74 and Dual Eligible segments significantly below average — transportation barriers identified.' },
    { type: 'positive', text: 'Mobile mammography van deployed to rural ZIP codes — showing 12% uptake in first 3 months.' },
    { type: 'neutral', text: 'Need 960 additional completions to reach 75% target — achievable with current outreach velocity.' },
  ],
};

const tableRow_cbp: DrillDetail = {
  title: 'Controlling Blood Pressure (CBP) — Measure Detail',
  subtitle: 'Members 18-85 with hypertension and adequate BP control',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Current Rate', value: '61.4%', subtext: 'Target: 70.0%' },
    { label: 'Eligible', value: '22,480', subtext: 'With HTN diagnosis' },
    { label: 'Controlled', value: '13,803', subtext: 'BP < 140/90' },
    { label: 'Uncontrolled', value: '8,677', subtext: 'Intervention needed' },
  ],
  breakdownTable: {
    headers: ['Provider Group', 'Patients', 'Controlled', 'Rate', 'Gap', 'Action'],
    rows: [
      { 'Provider Group': 'Primary Care Network A', Patients: '8,420', Controlled: '5,558', Rate: '66.0%', Gap: '2,862', Action: 'Home BP program' },
      { 'Provider Group': 'Primary Care Network B', Patients: '6,210', Controlled: '3,788', Rate: '61.0%', Gap: '2,422', Action: 'Pharmacist consult' },
      { 'Provider Group': 'Cardiology Associates', Patients: '4,850', Controlled: '3,298', Rate: '68.0%', Gap: '1,552', Action: 'Titration protocol' },
      { 'Provider Group': 'Community Health Ctrs', Patients: '3,000', Controlled: '1,560', Rate: '52.0%', Gap: '1,440', Action: 'SDOH support' },
    ],
  },
  insights: [
    { type: 'negative', text: 'Community Health Centers at 52% — social determinants and medication access are primary barriers.' },
    { type: 'positive', text: 'Home BP monitoring pilot with Network A showing 8pp improvement in controlled patients.' },
    { type: 'warning', text: 'Need 1,420 additional members controlled to reach 70% — largest single-measure gap.' },
  ],
};

const tableRow_mad: DrillDetail = {
  title: 'Medication Adherence — Diabetes (MAD) — Measure Detail',
  subtitle: 'Members with diabetes and ≥80% PDC for oral diabetes medications',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Current Rate', value: '77.1%', subtext: 'Target: 82.0%' },
    { label: 'Eligible', value: '18,640', subtext: 'With DM + Rx' },
    { label: 'Adherent (≥80% PDC)', value: '14,371', subtext: 'Meeting threshold' },
    { label: 'Non-Adherent', value: '4,269', subtext: 'Below 80% PDC' },
  ],
  breakdownTable: {
    headers: ['Segment', 'Members', 'Adherent', 'Rate', 'Avg PDC', 'Intervention'],
    rows: [
      { Segment: '90-Day Fill', Members: '8,420', Adherent: '7,158', Rate: '85.0%', 'Avg PDC': '88%', Intervention: 'Maintain' },
      { Segment: '30-Day Fill', Members: '10,220', Adherent: '7,213', Rate: '70.6%', 'Avg PDC': '72%', Intervention: '90-day conversion' },
      { Segment: 'Mail Order', Members: '6,140', Adherent: '5,280', Rate: '86.0%', 'Avg PDC': '89%', Intervention: 'Maintain' },
      { Segment: 'Retail Only', Members: '12,500', Adherent: '9,091', Rate: '72.7%', 'Avg PDC': '74%', Intervention: 'Mail order push' },
    ],
  },
  insights: [
    { type: 'positive', text: '90-day fill and mail order members significantly more adherent — conversion campaign is key lever.' },
    { type: 'warning', text: '30-day retail fill segment at 70.6% — converting 680 members to 90-day would close the gap.' },
    { type: 'neutral', text: 'Pharmacy team launching auto-refill enrollment for non-adherent members this quarter.' },
  ],
};

const tableRow_fua: DrillDetail = {
  title: 'Follow-Up After ED Visit (FUA) — Measure Detail',
  subtitle: 'ED visits with follow-up within 7 days for mental health or substance use',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Current Rate', value: '52.8%', subtext: 'Target: 60.0%' },
    { label: 'ED Visits (qual)', value: '6,840', subtext: 'MH/SUD-related' },
    { label: 'Follow-Up Completed', value: '3,612', subtext: 'Within 7 days' },
    { label: 'Missed Follow-Ups', value: '3,228', subtext: 'No visit recorded' },
  ],
  breakdownTable: {
    headers: ['Facility', 'ED Visits', 'Follow-Up', 'Rate', 'Avg Days to FU', 'Barrier'],
    rows: [
      { Facility: 'Regional Medical Center', 'ED Visits': '2,410', 'Follow-Up': '1,398', Rate: '58.0%', 'Avg Days to FU': '4.2', Barrier: 'Scheduling lag' },
      { Facility: 'Community Hospital East', 'ED Visits': '1,890', 'Follow-Up': '983', Rate: '52.0%', 'Avg Days to FU': '5.1', Barrier: 'No BH on-site' },
      { Facility: 'St. Mary\'s Medical', 'ED Visits': '1,340', 'Follow-Up': '737', Rate: '55.0%', 'Avg Days to FU': '4.8', Barrier: 'Data lag' },
      { Facility: 'Urgent Care Network', 'ED Visits': '1,200', 'Follow-Up': '494', Rate: '41.2%', 'Avg Days to FU': '6.4', Barrier: 'No BH referral path' },
    ],
  },
  insights: [
    { type: 'negative', text: 'Declining measure — notification delay from ED facilities is primary root cause.' },
    { type: 'warning', text: 'Urgent Care Network at 41.2% — lacks behavioral health referral pathway entirely.' },
    { type: 'neutral', text: 'Auto-scheduling pilot at Regional Medical Center showing 12pp improvement — scale to other sites.' },
  ],
};

const tableRow_spc: DrillDetail = {
  title: 'Statin Therapy (SPC) — Measure Detail',
  subtitle: 'Members with cardiovascular disease receiving statin therapy',
  color: COLORS.blue,
  summaryCards: [
    { label: 'Current Rate', value: '70.3%', subtext: 'Target: 78.0%' },
    { label: 'Eligible', value: '16,200', subtext: 'With CVD diagnosis' },
    { label: 'On Statin', value: '11,389', subtext: 'Active prescription' },
    { label: 'No Statin', value: '4,811', subtext: 'Gap members' },
  ],
  breakdownTable: {
    headers: ['Segment', 'Eligible', 'On Statin', 'Rate', 'Primary Barrier', 'Action'],
    rows: [
      { Segment: 'ASCVD History', Eligible: '8,400', 'On Statin': '6,552', Rate: '78.0%', 'Primary Barrier': 'None', Action: 'Maintain' },
      { Segment: 'DM + CVD Risk', Eligible: '4,800', 'On Statin': '3,120', Rate: '65.0%', 'Primary Barrier': 'Provider awareness', Action: 'CDS alert' },
      { Segment: 'Age 75+', Eligible: '3,000', 'On Statin': '1,717', Rate: '57.2%', 'Primary Barrier': 'Deprescribing concern', Action: 'Guidelines education' },
    ],
  },
  insights: [
    { type: 'warning', text: 'Age 75+ segment at 57.2% — providers deprescribing without documenting clinical rationale for exclusion.' },
    { type: 'positive', text: 'ASCVD History segment already at target — focus resources on DM+CVD and 75+ segments.' },
    { type: 'neutral', text: 'CDS alert deployment for DM+CVD segment expected to add 680+ prescriptions this quarter.' },
  ],
};

/* ═══════════════════════════════════════════════════════════════
   MASTER LOOKUP — ALL DRILL-THROUGH DATA BY PERSONA + KEY
   ═══════════════════════════════════════════════════════════════ */
export const DRILL_DATA: Record<string, Record<string, DrillDetail>> = {
  'quality-director': {
    'kpi-0': qd_starRating,
    'kpi-1': qd_hedisComposite,
    'kpi-2': qd_cahps,
    'kpi-3': qd_measuresBelow,
    'chart-0': chart_starTrend,
    'chart-1': chart_hedisDomain,
    'table-0': tableRow_bcs,
    'table-1': tableRow_cbp,
    'table-2': tableRow_mad,
    'table-3': tableRow_fua,
    'table-4': tableRow_spc,
  },
  'risk-director': {
    'kpi-0': rd_raf,
    'kpi-1': rd_hccCapture,
    'kpi-2': rd_suspected,
    'kpi-3': rd_revenue,
    'chart-0': { ...rd_raf, title: 'RAF Score Distribution — Detailed View' },
    'chart-1': { ...rd_hccCapture, title: 'HCC Capture by Category — Detailed View' },
    'table-0': { ...rd_suspected, title: 'Diabetes w/ Complications (HCC 18) — Detail', summaryCards: [{ label: 'Members', value: '2,340' }, { label: 'Confidence', value: '87%' }, { label: 'RAF Impact', value: '+0.31' }, { label: 'Revenue', value: '$4.1M' }] },
    'table-1': { ...rd_suspected, title: 'Major Depression (HCC 59) — Detail', summaryCards: [{ label: 'Members', value: '1,890' }, { label: 'Confidence', value: '82%' }, { label: 'RAF Impact', value: '+0.26' }, { label: 'Revenue', value: '$2.8M' }] },
    'table-2': { ...rd_suspected, title: 'CHF (HCC 85) — Detail', summaryCards: [{ label: 'Members', value: '1,245' }, { label: 'Confidence', value: '91%' }, { label: 'RAF Impact', value: '+0.34' }, { label: 'Revenue', value: '$2.4M' }] },
    'table-3': { ...rd_suspected, title: 'CKD Stage 4 (HCC 137) — Detail', summaryCards: [{ label: 'Members', value: '987' }, { label: 'Confidence', value: '85%' }, { label: 'RAF Impact', value: '+0.29' }, { label: 'Revenue', value: '$1.6M' }] },
    'table-4': { ...rd_suspected, title: 'Vascular Disease (HCC 108) — Detail', summaryCards: [{ label: 'Members', value: '864' }, { label: 'Confidence', value: '79%' }, { label: 'RAF Impact', value: '+0.22' }, { label: 'Revenue', value: '$1.1M' }] },
  },
  'executive': {
    'kpi-0': exec_members,
    'kpi-1': exec_star,
    'kpi-2': exec_mlr,
    'kpi-3': exec_nps,
    'chart-0': { ...exec_members, title: 'Membership Growth — Detailed View' },
    'chart-1': { title: 'Performance Scorecard — Breakdown', subtitle: 'Detailed scores by operational category', color: COLORS.blue, summaryCards: [{ label: 'Avg Score', value: '81.5' }, { label: 'Above Target', value: '3 / 6' }, { label: 'Biggest Gap', value: 'Ops Efficiency' }, { label: 'Most Improved', value: 'Data Quality' }], breakdownTable: { headers: ['Metric', 'Score', 'Target', 'Gap', 'Weight', 'Weighted Score', 'Trend'], rows: [{ Metric: 'Star Rating', Score: '80', Target: '85', Gap: '-5', Weight: '25%', 'Weighted Score': '20.0', Trend: 'improving' }, { Metric: 'HEDIS', Score: '78', Target: '82', Gap: '-4', Weight: '20%', 'Weighted Score': '15.6', Trend: 'improving' }, { Metric: 'Member Satisfaction', Score: '82', Target: '80', Gap: '+2', Weight: '15%', 'Weighted Score': '12.3', Trend: 'stable' }, { Metric: 'Risk Accuracy', Score: '85', Target: '80', Gap: '+5', Weight: '15%', 'Weighted Score': '12.8', Trend: 'improving' }, { Metric: 'Data Quality', Score: '88', Target: '85', Gap: '+3', Weight: '15%', 'Weighted Score': '13.2', Trend: 'improving' }, { Metric: 'Ops Efficiency', Score: '76', Target: '80', Gap: '-4', Weight: '10%', 'Weighted Score': '7.6', Trend: 'flat' }] }, insights: [{ type: 'positive', text: 'Data Quality and Risk Accuracy exceeding targets — CareInMotion platform delivering measurable impact.' }, { type: 'warning', text: 'Ops Efficiency at 76 — claims processing backlog and prior auth turnaround dragging score.' }, { type: 'neutral', text: 'Composite weighted score: 81.5 — up from 77.2 prior year.' }] },
    'table-0': { title: 'Star Rating Improvement Initiative — Detail', subtitle: 'Comprehensive initiative tracking', color: COLORS.blue, summaryCards: [{ label: 'Target', value: '4.0→4.5' }, { label: 'Timeline', value: 'Dec 2026' }, { label: 'Budget', value: '$4.2M' }, { label: 'Status', value: 'On Track' }], breakdownTable: { headers: ['Workstream', 'Owner', 'Milestone', 'Due', 'Progress', 'Status'], rows: [{ Workstream: 'HEDIS Gap Closure', Owner: 'Quality', Milestone: 'Close 5 measures', Due: 'Jun 2026', Progress: '60%', Status: 'on-track' }, { Workstream: 'CAHPS Improvement', Owner: 'CX', Milestone: 'Launch new portal', Due: 'Mar 2026', Progress: '80%', Status: 'on-track' }, { Workstream: 'Med Adherence', Owner: 'Pharmacy', Milestone: '90-day conversion', Due: 'Sep 2026', Progress: '45%', Status: 'on-track' }, { Workstream: 'Provider Engagement', Owner: 'Network', Milestone: 'P4P redesign', Due: 'Dec 2026', Progress: '30%', Status: 'at-risk' }] }, insights: [{ type: 'positive', text: 'CAHPS improvement workstream ahead of schedule — new member portal launching Q1.' }, { type: 'warning', text: 'Provider Engagement P4P redesign at risk — contract negotiations delayed.' }] },
    'table-1': { title: 'Risk Adjustment Optimization — Detail', subtitle: 'RAF accuracy and revenue recovery initiative', color: COLORS.blue, summaryCards: [{ label: 'Timeline', value: 'Jun 2026' }, { label: 'Revenue Target', value: '$22M' }, { label: 'Current', value: '$18.4M' }, { label: 'Status', value: 'On Track' }], breakdownTable: { headers: ['Activity', 'Q1 Actual', 'Q2 Plan', 'Q3 Plan', 'Q4 Plan', 'Status'], rows: [{ Activity: 'Chart Reviews', 'Q1 Actual': '$2.1M', 'Q2 Plan': '$2.4M', 'Q3 Plan': '$2.6M', 'Q4 Plan': '$2.4M', Status: 'on-track' }, { Activity: 'Provider Education', 'Q1 Actual': '$0.8M', 'Q2 Plan': '$1.0M', 'Q3 Plan': '$1.2M', 'Q4 Plan': '$1.0M', Status: 'on-track' }, { Activity: 'In-Home Assessments', 'Q1 Actual': '$2.4M', 'Q2 Plan': '$2.6M', 'Q3 Plan': '$2.8M', 'Q4 Plan': '$2.4M', Status: 'above-target' }] }, insights: [{ type: 'positive', text: 'In-Home Assessment program exceeding targets — highest ROI activity.' }] },
    'table-2': { title: 'FHIR Interoperability Rollout — Detail', subtitle: 'Technical interoperability initiative status', color: COLORS.blue, summaryCards: [{ label: 'Timeline', value: 'Mar 2026' }, { label: 'APIs Live', value: '12 / 18' }, { label: 'Partners Connected', value: '34' }, { label: 'Status', value: 'At Risk' }], breakdownTable: { headers: ['Milestone', 'Target Date', 'Status', 'Blocker', 'Owner'], rows: [{ Milestone: 'Patient Access API', 'Target Date': 'Complete', Status: 'done', Blocker: '—', Owner: 'Engineering' }, { Milestone: 'Provider Directory API', 'Target Date': 'Jan 2026', Status: 'done', Blocker: '—', Owner: 'Engineering' }, { Milestone: 'Payer-to-Payer Exchange', 'Target Date': 'Mar 2026', Status: 'at-risk', Blocker: 'Partner readiness', Owner: 'Interop Team' }, { Milestone: 'Prior Auth API', 'Target Date': 'Mar 2026', Status: 'at-risk', Blocker: 'CMS rule clarification', Owner: 'Engineering' }] }, insights: [{ type: 'warning', text: 'Payer-to-Payer and Prior Auth APIs at risk — dependency on partner readiness and CMS final rule.' }] },
    'table-3': { title: 'SDOH Data Integration — Detail', subtitle: 'Social determinants data collection and utilization', color: COLORS.blue, summaryCards: [{ label: 'Timeline', value: 'Sep 2026' }, { label: 'Members Screened', value: '124K' }, { label: 'Z-Code Capture', value: '34%' }, { label: 'Status', value: 'On Track' }], breakdownTable: { headers: ['Domain', 'Screened', 'Positive', 'Referred', 'Resolved'], rows: [{ Domain: 'Food Insecurity', Screened: '42,000', Positive: '8,400', Referred: '7,200', Resolved: '4,800' }, { Domain: 'Housing Instability', Screened: '42,000', Positive: '6,300', Referred: '5,100', Resolved: '2,900' }, { Domain: 'Transportation', Screened: '40,000', Positive: '12,000', Referred: '10,800', Resolved: '8,400' }] }, insights: [{ type: 'positive', text: 'Transportation referral resolution rate highest at 78% — ride-share partnership effective.' }] },
    'table-4': { title: 'Member Experience Redesign — Detail', subtitle: 'Digital experience and satisfaction improvements', color: COLORS.blue, summaryCards: [{ label: 'Timeline', value: 'Dec 2025' }, { label: 'NPS Impact', value: '+5 pts' }, { label: 'Digital Adoption', value: '62%' }, { label: 'Status', value: 'Complete' }], breakdownTable: { headers: ['Deliverable', 'Launch Date', 'Adoption', 'NPS Impact', 'Status'], rows: [{ Deliverable: 'New Member Portal', 'Launch Date': 'Aug 2025', Adoption: '58%', 'NPS Impact': '+9', Status: 'complete' }, { Deliverable: 'Mobile App Redesign', 'Launch Date': 'Oct 2025', Adoption: '41%', 'NPS Impact': '+6', Status: 'complete' }, { Deliverable: 'Claims Transparency', 'Launch Date': 'Nov 2025', Adoption: '34%', 'NPS Impact': '+4', Status: 'complete' }] }, insights: [{ type: 'positive', text: 'All deliverables completed on time — NPS impact exceeded projections.' }] },
    'donut-0': { title: 'Membership by LOB — Breakdown', subtitle: 'Detailed enrollment, growth, and retention metrics across all lines of business', color: COLORS.blue,
      summaryCards: [{ label: 'Total Members', value: ENTERPRISE_MEMBERSHIP_DISPLAY.totalMembers }, { label: 'Net Growth (YoY)', value: '+4.8%' }, { label: 'Retention Rate', value: '94.2%' }, { label: 'D-SNP Growth', value: '+12.4%' }],
      breakdownTable: { headers: ['Line of Business', 'Members', '% of Total', 'YoY Growth', 'Retention', 'PMPM Revenue', 'Avg Risk Score', 'Star Rating', 'Status'],
        rows: [
          { 'Line of Business': 'Medicare Advantage', Members: ENTERPRISE_MEMBERSHIP.byLob.medicare.toLocaleString(), '% of Total': '65.1%', 'YoY Growth': '+3.2%', Retention: '95.1%', 'PMPM Revenue': '$1,245', 'Avg Risk Score': '1.08', 'Star Rating': '4.0', Status: 'growing' },
          { 'Line of Business': 'Medicaid', Members: ENTERPRISE_MEMBERSHIP.byLob.medicaid.toLocaleString(), '% of Total': '22.2%', 'YoY Growth': '+5.4%', Retention: '91.8%', 'PMPM Revenue': '$485', 'Avg Risk Score': '0.94', 'Star Rating': '—', Status: 'growing' },
          { 'Line of Business': 'Commercial', Members: ENTERPRISE_MEMBERSHIP.byLob.commercial.toLocaleString(), '% of Total': '5.4%', 'YoY Growth': '+2.1%', Retention: '93.4%', 'PMPM Revenue': '$620', 'Avg Risk Score': '0.72', 'Star Rating': '—', Status: 'stable' },
          { 'Line of Business': 'D-SNP (Dual Eligible)', Members: ENTERPRISE_MEMBERSHIP.byLob.dsnp.toLocaleString(), '% of Total': '7.3%', 'YoY Growth': '+12.4%', Retention: '96.8%', 'PMPM Revenue': '$1,860', 'Avg Risk Score': '1.42', 'Star Rating': '4.25', Status: 'accelerating' },
        ] },
      insights: [
        { type: 'positive', text: 'D-SNP fastest growing LOB at +12.4% YoY — highest retention (96.8%) and PMPM revenue ($1,860) across the portfolio.' },
        { type: 'positive', text: 'Overall retention at 94.2% — up from 92.8% prior year. Medicare Advantage retention improved 1.1pp.' },
        { type: 'neutral', text: 'Commercial growth modest at 2.1% — employer market competitive. Focus on ASO-to-risk conversion pipeline.' },
      ] },
    'donut-1': { title: 'Revenue Composition — Breakdown', subtitle: 'Revenue streams, trends, and risk-adjusted financial performance by category', color: COLORS.blue,
      summaryCards: [{ label: 'Total Revenue', value: '$381M' }, { label: 'Premium Revenue', value: '$312M' }, { label: 'QBP Earned', value: '$28.6M' }, { label: 'Risk Adj. Revenue', value: '$18.4M' }],
      breakdownTable: { headers: ['Revenue Category', 'Amount', '% of Total', 'YoY Change', 'Forecast vs Actual', 'Risk Level', 'Status'],
        rows: [
          { 'Revenue Category': 'Premium Revenue', Amount: '$312.0M', '% of Total': '81.9%', 'YoY Change': '+6.2%', 'Forecast vs Actual': '+1.4%', 'Risk Level': 'Low', Status: 'exceeding' },
          { 'Revenue Category': 'Quality Bonus Payment (QBP)', Amount: '$28.6M', '% of Total': '7.5%', 'YoY Change': '+14.8%', 'Forecast vs Actual': '+3.2%', 'Risk Level': 'Medium', Status: 'exceeding' },
          { 'Revenue Category': 'Risk Adjustment Revenue', Amount: '$18.4M', '% of Total': '4.8%', 'YoY Change': '+22.1%', 'Forecast vs Actual': '-2.4%', 'Risk Level': 'High', Status: 'on-track' },
          { 'Revenue Category': 'Other (Fees, Rebates, SPA)', Amount: '$22.3M', '% of Total': '5.9%', 'YoY Change': '+3.4%', 'Forecast vs Actual': '+0.8%', 'Risk Level': 'Low', Status: 'on-track' },
        ] },
      insights: [
        { type: 'positive', text: 'QBP revenue up 14.8% YoY — Star Rating improvement from 3.75 to 4.0 unlocking higher CMS bonus tiers.' },
        { type: 'positive', text: 'Risk Adjustment revenue growing fastest at +22.1% — HCC capture rate improvements from CareInMotion platform.' },
        { type: 'warning', text: 'Risk Adjustment 2.4% below forecast — V28 transition creating recoding gaps. Chart review backlog at 4,200 charts.' },
      ] },
    'donut-2': { title: 'Initiative Progress — Detail', subtitle: 'Status, milestones, budget utilization, and risk assessment across all strategic initiatives', color: COLORS.blue,
      summaryCards: [{ label: 'Total Initiatives', value: '5' }, { label: 'On Track', value: '3' }, { label: 'At Risk', value: '1' }, { label: 'Complete', value: '1' }],
      breakdownTable: { headers: ['Initiative', 'Status', 'Progress', 'Budget Utilized', 'Target Date', 'Owner', 'Key Risk'],
        rows: [
          { Initiative: 'Star Rating Improvement (4.0→4.5)', Status: 'on-track', Progress: '52%', 'Budget Utilized': '$2.1M / $4.2M', 'Target Date': 'Dec 2026', Owner: 'Quality', 'Key Risk': 'Provider P4P adoption' },
          { Initiative: 'Risk Adjustment Optimization', Status: 'on-track', Progress: '68%', 'Budget Utilized': '$1.8M / $2.4M', 'Target Date': 'Jun 2026', Owner: 'Finance', 'Key Risk': 'V28 recoding complexity' },
          { Initiative: 'SDOH Data Integration', Status: 'on-track', Progress: '45%', 'Budget Utilized': '$0.9M / $1.8M', 'Target Date': 'Sep 2026', Owner: 'Population Health', 'Key Risk': 'Community partner capacity' },
          { Initiative: 'FHIR Interoperability Rollout', Status: 'at-risk', Progress: '67%', 'Budget Utilized': '$2.4M / $3.1M', 'Target Date': 'Mar 2026', Owner: 'Engineering', 'Key Risk': 'Partner readiness delays' },
          { Initiative: 'Member Experience Redesign', Status: 'complete', Progress: '100%', 'Budget Utilized': '$1.6M / $1.6M', 'Target Date': 'Dec 2025', Owner: 'CX', 'Key Risk': '—' },
        ] },
      insights: [
        { type: 'positive', text: 'Member Experience Redesign delivered on time and on budget — NPS improved +5 points.' },
        { type: 'positive', text: 'Risk Adjustment Optimization at 68% progress — $18.4M recaptured YTD, targeting $22M by Jun 2026.' },
        { type: 'warning', text: 'FHIR Interoperability at risk — Payer-to-Payer and Prior Auth API milestones depend on external partner readiness and CMS final rule timing.' },
      ] },
  },
  'cfo': {
    'kpi-0': cfo_mlr,
    'kpi-1': cfo_pmpm,
    'kpi-2': cfo_revenueRisk,
    'kpi-3': cfo_qbp,
    'chart-0': { ...cfo_pmpm, title: 'PMPM Cost Trend — Detailed Analysis' },
    'chart-1': { ...cfo_qbp, title: 'Revenue by Category — Detailed Breakdown' },
    'table-0': { title: 'MA Region 1 — Contract Detail', subtitle: 'Medicare Advantage HMO — Region 1 performance', color: COLORS.blue, summaryCards: [{ label: 'Annual Value', value: '$124M' }, { label: 'Performance', value: '103.2%' }, { label: 'QBP Earned', value: '$8.4M' }, { label: 'Members', value: '156K' }], breakdownTable: { headers: ['Metric', 'Target', 'Actual', 'Variance', 'Status'], rows: [{ Metric: 'MLR', Target: '85.0%', Actual: '83.1%', Variance: '-1.9pp', Status: 'exceeding' }, { Metric: 'HEDIS Composite', Target: '78.0%', Actual: '80.2%', Variance: '+2.2pp', Status: 'exceeding' }, { Metric: 'Star Rating', Target: '4.0', Actual: '4.25', Variance: '+0.25', Status: 'exceeding' }, { Metric: 'Member Retention', Target: '93.0%', Actual: '95.1%', Variance: '+2.1pp', Status: 'exceeding' }] }, insights: [{ type: 'positive', text: 'Top performing contract — exceeding all key performance indicators.' }] },
    'table-1': { title: 'MA Region 2 — Contract Detail', subtitle: 'Medicare Advantage PPO — Region 2 performance', color: COLORS.blue, summaryCards: [{ label: 'Annual Value', value: '$98M' }, { label: 'Performance', value: '97.8%' }, { label: 'QBP Earned', value: '$5.2M' }, { label: 'Members', value: '118K' }], breakdownTable: { headers: ['Metric', 'Target', 'Actual', 'Variance', 'Status'], rows: [{ Metric: 'MLR', Target: '86.0%', Actual: '87.0%', Variance: '+1.0pp', Status: 'at-risk' }, { Metric: 'HEDIS Composite', Target: '76.0%', Actual: '75.4%', Variance: '-0.6pp', Status: 'at-risk' }, { Metric: 'Star Rating', Target: '3.75', Actual: '3.75', Variance: '0.0', Status: 'on-target' }, { Metric: 'Member Retention', Target: '92.0%', Actual: '93.8%', Variance: '+1.8pp', Status: 'exceeding' }] }, insights: [{ type: 'warning', text: 'MLR slightly above target — network optimization needed for PPO product.' }] },
    'table-2': { title: 'Medicaid Managed Care — Contract Detail', subtitle: 'Medicaid managed care performance', color: COLORS.blue, summaryCards: [{ label: 'Annual Value', value: '$87M' }, { label: 'Performance', value: '101.1%' }, { label: 'QBP Earned', value: '$6.8M' }, { label: 'Members', value: '203K' }], breakdownTable: { headers: ['Metric', 'Target', 'Actual', 'Variance', 'Status'], rows: [{ Metric: 'MLR', Target: '86.0%', Actual: '85.1%', Variance: '-0.9pp', Status: 'exceeding' }, { Metric: 'Quality Score', Target: '80.0%', Actual: '81.4%', Variance: '+1.4pp', Status: 'exceeding' }, { Metric: 'SDOH Screening', Target: '25.0%', Actual: '34.0%', Variance: '+9.0pp', Status: 'exceeding' }] }, insights: [{ type: 'positive', text: 'SDOH screening well above target — driving quality bonus eligibility.' }] },
    'table-3': { title: 'Commercial ASO — Contract Detail', subtitle: 'Self-funded employer group administration', color: COLORS.blue, summaryCards: [{ label: 'Annual Value', value: '$62M' }, { label: 'Performance', value: '94.2%' }, { label: 'QBP Earned', value: '$4.1M' }, { label: 'Groups', value: '14' }], breakdownTable: { headers: ['Metric', 'Target', 'Actual', 'Variance', 'Status'], rows: [{ Metric: 'Claims Accuracy', Target: '99.0%', Actual: '98.4%', Variance: '-0.6pp', Status: 'at-risk' }, { Metric: 'Turnaround Time', Target: '14 days', Actual: '16 days', Variance: '+2 days', Status: 'at-risk' }, { Metric: 'Client NPS', Target: '40', Actual: '34', Variance: '-6', Status: 'at-risk' }] }, insights: [{ type: 'negative', text: 'Claims accuracy and turnaround below targets — driving client dissatisfaction.' }] },
    'table-4': { title: 'D-SNP — Contract Detail', subtitle: 'Dual Eligible Special Needs Plan performance', color: COLORS.blue, summaryCards: [{ label: 'Annual Value', value: '$41M' }, { label: 'Performance', value: '108.4%' }, { label: 'QBP Earned', value: '$4.1M' }, { label: 'Members', value: '67K' }], breakdownTable: { headers: ['Metric', 'Target', 'Actual', 'Variance', 'Status'], rows: [{ Metric: 'MLR', Target: '86.0%', Actual: '85.4%', Variance: '-0.6pp', Status: 'exceeding' }, { Metric: 'Star Rating', Target: '4.0', Actual: '4.25', Variance: '+0.25', Status: 'exceeding' }, { Metric: 'Care Coordination', Target: '85.0%', Actual: '91.2%', Variance: '+6.2pp', Status: 'exceeding' }] }, insights: [{ type: 'positive', text: 'Highest performing contract overall — integrated care model delivering exceptional results.' }] },
  },
  'analytics-director': {
    'kpi-0': ad_completeness,
    'kpi-1': ad_feedScore,
    'kpi-2': ad_modelAccuracy,
    'kpi-3': ad_latency,
    'chart-0': { ...ad_completeness, title: 'Data Quality Scores — Detailed Domain View' },
    'chart-1': { ...ad_feedScore, title: 'Data Feed Health — Detailed Feed View' },
    'table-0': { ...ad_modelAccuracy, title: 'Readmission Predictor — Model Detail', summaryCards: [{ label: 'Accuracy', value: '91.3%' }, { label: 'F1 Score', value: '0.87' }, { label: 'Predictions/Day', value: '4,200' }, { label: 'Status', value: 'Active' }] },
    'table-1': { ...ad_modelAccuracy, title: 'HCC Suspecting Engine — Model Detail', summaryCards: [{ label: 'Accuracy', value: '88.7%' }, { label: 'F1 Score', value: '0.84' }, { label: 'Suspects Generated', value: '12,847' }, { label: 'Conversion Rate', value: '68.4%' }] },
    'table-2': { ...ad_modelAccuracy, title: 'Member Churn Model — Model Detail', summaryCards: [{ label: 'Accuracy', value: '85.2%', subtext: 'Drift detected' }, { label: 'F1 Score', value: '0.81' }, { label: 'Status', value: 'Retraining' }, { label: 'ETA', value: '5 days' }] },
    'table-3': { ...ad_modelAccuracy, title: 'Care Gap Prioritizer — Model Detail', summaryCards: [{ label: 'Accuracy', value: '92.1%' }, { label: 'F1 Score', value: '0.89' }, { label: 'Gaps Prioritized', value: '48,200' }, { label: 'Closure Rate', value: '34%' }] },
    'table-4': { ...ad_modelAccuracy, title: 'Cost Anomaly Detector — Model Detail', summaryCards: [{ label: 'Accuracy', value: '87.4%' }, { label: 'F1 Score', value: '0.83' }, { label: 'Anomalies/Month', value: '342' }, { label: 'Savings', value: '$2.1M' }] },
  },
};
