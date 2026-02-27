import { COLORS, CHART_COLORS } from './tokens';
import type { DrillDetail } from '@/types';

/* helper to build a quick drill detail */
function d(
  title: string,
  subtitle: string,
  color: string,
  cards: { label: string; value: string; subtext?: string }[],
  headers: string[],
  rows: Record<string, string | number>[],
  insights: { type: 'positive' | 'negative' | 'warning' | 'neutral'; text: string }[],
): DrillDetail {
  return {
    title,
    subtitle,
    color,
    summaryCards: cards,
    breakdownTable: { headers, rows },
    insights,
  };
}

/* ═══════════════════════════════════════════════════════════════
   MANAGED CARE ACCOUNTABILITY SET (MCAS / MPL / Auto-Assignment / DHCS / Plan Comparison)
   ═══════════════════════════════════════════════════════════════ */
const caManagedCareDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'MCAS Scorecard — Summary',
    'Managed Care Accountability Set composite performance for CA Medi-Cal',
    CHART_COLORS.chart2,
    [
      { label: 'MCAS Measures', value: '28' },
      { label: 'Meeting MPL', value: '22/28' },
      { label: 'Avg Rate', value: '72.6%' },
      { label: 'State Avg', value: '68.3%' },
    ],
    ['Measure', 'Domain', 'Plan Rate', 'MPL', 'Gap', 'State Avg', 'Status'],
    [
      { Measure: 'Prenatal Care', Domain: 'Maternal Health', 'Plan Rate': '84.2%', MPL: '73.1%', Gap: '+11.1pp', 'State Avg': '76.5%', Status: 'above' },
      { Measure: 'Well-Child 15m', Domain: 'Pediatric', 'Plan Rate': '68.9%', MPL: '60.0%', Gap: '+8.9pp', 'State Avg': '63.2%', Status: 'above' },
      { Measure: 'Controlling BP', Domain: 'Chronic', 'Plan Rate': '58.4%', MPL: '55.0%', Gap: '+3.4pp', 'State Avg': '56.1%', Status: 'above' },
      { Measure: 'HbA1c Control', Domain: 'Chronic', 'Plan Rate': '52.1%', MPL: '53.5%', Gap: '-1.4pp', 'State Avg': '50.8%', Status: 'below' },
      { Measure: 'FUH 7-Day', Domain: 'Behavioral', 'Plan Rate': '41.6%', MPL: '44.0%', Gap: '-2.4pp', 'State Avg': '40.2%', Status: 'below' },
      { Measure: 'BCS', Domain: 'Preventive', 'Plan Rate': '62.3%', MPL: '55.0%', Gap: '+7.3pp', 'State Avg': '58.0%', Status: 'above' },
    ],
    [
      { type: 'positive', text: '22 of 28 MCAS measures meeting or exceeding Minimum Performance Levels (MPLs) set by DHCS.' },
      { type: 'warning', text: 'HbA1c Control and FUH 7-Day remain below MPL — corrective action plans submitted to DHCS.' },
    ],
  ),
  'kpi-1': d(
    'Measures Above MPL — Detail',
    '22 MCAS measures exceeding DHCS Minimum Performance Levels',
    CHART_COLORS.chart2,
    [
      { label: 'Above MPL', value: '22/28' },
      { label: 'Avg Surplus', value: '+6.8pp' },
      { label: 'Top Measure', value: 'Prenatal +11pp' },
      { label: 'Auto-Assign Elig', value: 'Yes' },
    ],
    ['Measure', 'Rate', 'MPL', 'Surplus', 'Trend', 'Percentile'],
    [
      { Measure: 'Prenatal Care', Rate: '84.2%', MPL: '73.1%', Surplus: '+11.1pp', Trend: '+2.3pp YoY', Percentile: '88th' },
      { Measure: 'BCS', Rate: '62.3%', MPL: '55.0%', Surplus: '+7.3pp', Trend: '+1.8pp YoY', Percentile: '75th' },
      { Measure: 'Well-Child 15m', Rate: '68.9%', MPL: '60.0%', Surplus: '+8.9pp', Trend: '+3.1pp YoY', Percentile: '82nd' },
      { Measure: 'Chlamydia Screen', Rate: '64.1%', MPL: '58.0%', Surplus: '+6.1pp', Trend: '+0.8pp YoY', Percentile: '68th' },
      { Measure: 'AMM Continuation', Rate: '55.8%', MPL: '50.0%', Surplus: '+5.8pp', Trend: '+1.2pp YoY', Percentile: '71st' },
    ],
    [
      { type: 'positive', text: 'Prenatal Care leads with 88th percentile performance, +11pp above MPL.' },
      { type: 'neutral', text: 'Auto-assignment eligibility maintained — 22 of 28 measures above threshold.' },
    ],
  ),
  'kpi-2': d(
    'Measures Below MPL — Corrective Action',
    '6 MCAS measures requiring focused improvement plans',
    CHART_COLORS.chart2,
    [
      { label: 'Below MPL', value: '6/28' },
      { label: 'Biggest Gap', value: 'FUH -2.4pp' },
      { label: 'CAP Filed', value: '6 active' },
      { label: 'Revenue Risk', value: '$4.2M' },
    ],
    ['Measure', 'Rate', 'MPL', 'Gap', 'Root Cause', 'CAP Status', 'Target Date'],
    [
      { Measure: 'FUH 7-Day', Rate: '41.6%', MPL: '44.0%', Gap: '-2.4pp', 'Root Cause': 'Discharge follow-up delays', 'CAP Status': 'In progress', 'Target Date': 'Sep 2025' },
      { Measure: 'HbA1c Control', Rate: '52.1%', MPL: '53.5%', Gap: '-1.4pp', 'Root Cause': 'Endocrinology access gaps', 'CAP Status': 'In progress', 'Target Date': 'Dec 2025' },
      { Measure: 'Dental Sealants', Rate: '22.8%', MPL: '25.0%', Gap: '-2.2pp', 'Root Cause': 'Dental network capacity', 'CAP Status': 'Filed', 'Target Date': 'Mar 2026' },
      { Measure: 'Lead Screening', Rate: '66.4%', MPL: '68.0%', Gap: '-1.6pp', 'Root Cause': 'Lab result capture', 'CAP Status': 'In progress', 'Target Date': 'Jun 2025' },
      { Measure: 'Postpartum Visit', Rate: '70.8%', MPL: '72.0%', Gap: '-1.2pp', 'Root Cause': 'Scheduling barriers', 'CAP Status': 'In progress', 'Target Date': 'Jun 2025' },
    ],
    [
      { type: 'warning', text: 'FUH 7-Day is largest gap at -2.4pp — telehealth follow-up pilot launching Q3.' },
      { type: 'positive', text: 'Lead Screening and Postpartum Visit gaps narrowing — expected to clear MPL by mid-2025.' },
    ],
  ),
  'kpi-3': d(
    'DHCS Composite Performance — Overview',
    'Weighted composite score across all MCAS domains',
    CHART_COLORS.chart2,
    [
      { label: 'Composite', value: '72.6%' },
      { label: 'State Avg', value: '68.3%' },
      { label: 'Rank', value: '8th of 24' },
      { label: 'YoY Change', value: '+3.2pp' },
    ],
    ['Domain', 'Plan Rate', 'State Avg', 'Delta', 'Weight', 'Weighted Score'],
    [
      { Domain: 'Preventive', 'Plan Rate': '68.4%', 'State Avg': '64.1%', Delta: '+4.3pp', Weight: '25%', 'Weighted Score': '17.1' },
      { Domain: 'Chronic', 'Plan Rate': '59.2%', 'State Avg': '55.8%', Delta: '+3.4pp', Weight: '25%', 'Weighted Score': '14.8' },
      { Domain: 'Maternal/Child', 'Plan Rate': '79.6%', 'State Avg': '73.4%', Delta: '+6.2pp', Weight: '20%', 'Weighted Score': '15.9' },
      { Domain: 'Behavioral', 'Plan Rate': '48.3%', 'State Avg': '45.9%', Delta: '+2.4pp', Weight: '15%', 'Weighted Score': '7.2' },
      { Domain: 'Access/Utilization', 'Plan Rate': '82.1%', 'State Avg': '80.0%', Delta: '+2.1pp', Weight: '15%', 'Weighted Score': '12.3' },
    ],
    [
      { type: 'positive', text: 'Plan ranks 8th of 24 Medi-Cal managed care plans statewide — up from 12th prior year.' },
      { type: 'neutral', text: 'Maternal/Child domain strongest at 79.6%, outperforming state average by 6.2pp.' },
    ],
  ),
  'chart-0': d(
    'Auto-Assignment Score Trends',
    'DHCS auto-assignment eligibility and scoring by quarter',
    CHART_COLORS.chart2,
    [
      { label: 'Current Score', value: '87.4' },
      { label: 'Threshold', value: '75.0' },
      { label: 'Surplus', value: '+12.4' },
      { label: 'Eligible', value: 'Yes' },
    ],
    ['Quarter', 'Score', 'Threshold', 'Surplus', 'Measures Met', 'Lives Assigned'],
    [
      { Quarter: 'Q1 2024', Score: '82.1', Threshold: '75.0', Surplus: '+7.1', 'Measures Met': '20/28', 'Lives Assigned': '12,400' },
      { Quarter: 'Q2 2024', Score: '83.6', Threshold: '75.0', Surplus: '+8.6', 'Measures Met': '21/28', 'Lives Assigned': '13,200' },
      { Quarter: 'Q3 2024', Score: '85.2', Threshold: '75.0', Surplus: '+10.2', 'Measures Met': '21/28', 'Lives Assigned': '14,800' },
      { Quarter: 'Q4 2024', Score: '86.0', Threshold: '75.0', Surplus: '+11.0', 'Measures Met': '22/28', 'Lives Assigned': '15,100' },
      { Quarter: 'Q1 2025', Score: '87.4', Threshold: '75.0', Surplus: '+12.4', 'Measures Met': '22/28', 'Lives Assigned': '16,300' },
    ],
    [
      { type: 'positive', text: 'Auto-assignment score improving steadily — 5.3-point gain over 5 quarters.' },
      { type: 'neutral', text: 'Lives assigned growing as DHCS directs more default enrollees to higher-scoring plans.' },
    ],
  ),
  'chart-1': d(
    'Plan-to-Plan Comparison — Key Measures',
    'Performance comparison across top CA Medi-Cal managed care plans',
    CHART_COLORS.chart2,
    [
      { label: 'Plans Compared', value: '6' },
      { label: 'Measures Compared', value: '12' },
      { label: 'Our Rank', value: '3rd' },
      { label: 'Top Measure', value: 'Prenatal' },
    ],
    ['Measure', 'Our Plan', 'Plan B', 'Plan C', 'Plan D', 'State Avg', 'Our Rank'],
    [
      { Measure: 'Prenatal Care', 'Our Plan': '84.2%', 'Plan B': '86.1%', 'Plan C': '80.4%', 'Plan D': '78.9%', 'State Avg': '76.5%', 'Our Rank': '2nd' },
      { Measure: 'Well-Child', 'Our Plan': '68.9%', 'Plan B': '65.2%', 'Plan C': '70.1%', 'Plan D': '62.8%', 'State Avg': '63.2%', 'Our Rank': '2nd' },
      { Measure: 'Controlling BP', 'Our Plan': '58.4%', 'Plan B': '60.2%', 'Plan C': '57.8%', 'Plan D': '55.1%', 'State Avg': '56.1%', 'Our Rank': '2nd' },
      { Measure: 'BCS', 'Our Plan': '62.3%', 'Plan B': '64.0%', 'Plan C': '58.9%', 'Plan D': '57.2%', 'State Avg': '58.0%', 'Our Rank': '2nd' },
      { Measure: 'FUH 7-Day', 'Our Plan': '41.6%', 'Plan B': '46.2%', 'Plan C': '43.8%', 'Plan D': '39.4%', 'State Avg': '40.2%', 'Our Rank': '3rd' },
    ],
    [
      { type: 'positive', text: 'Ranked 2nd or better on 4 of 5 key comparison measures.' },
      { type: 'warning', text: 'FUH 7-Day lags top performer by 4.6pp — behavioral health improvement critical.' },
    ],
  ),
  'table-0': d(
    'DHCS Quality Dashboard — Full Detail',
    'Official DHCS quality dashboard metrics for current reporting year',
    CHART_COLORS.chart2,
    [
      { label: 'Total Metrics', value: '34' },
      { label: 'Green Status', value: '26' },
      { label: 'Yellow', value: '5' },
      { label: 'Red', value: '3' },
    ],
    ['Metric', 'Category', 'Rate', 'Target', 'Status', 'DHCS Flag'],
    [
      { Metric: 'Timeliness of Prenatal Care', Category: 'Maternal', Rate: '84.2%', Target: '73.1%', Status: 'Green', 'DHCS Flag': 'None' },
      { Metric: 'Childhood Immunization', Category: 'Pediatric', Rate: '71.8%', Target: '65.0%', Status: 'Green', 'DHCS Flag': 'None' },
      { Metric: 'Cervical Cancer Screening', Category: 'Preventive', Rate: '62.3%', Target: '55.0%', Status: 'Green', 'DHCS Flag': 'None' },
      { Metric: 'Follow-Up After Hospitalization', Category: 'Behavioral', Rate: '41.6%', Target: '44.0%', Status: 'Red', 'DHCS Flag': 'CAP Required' },
      { Metric: 'HbA1c Poor Control', Category: 'Chronic', Rate: '38.6%', Target: '<40.0%', Status: 'Yellow', 'DHCS Flag': 'Watch' },
      { Metric: 'Plan All-Cause Readmission', Category: 'Utilization', Rate: '11.2%', Target: '<12.0%', Status: 'Green', 'DHCS Flag': 'None' },
    ],
    [
      { type: 'positive', text: '26 of 34 DHCS dashboard metrics in green status — strong overall compliance.' },
      { type: 'warning', text: '3 metrics in red requiring corrective action plans filed with DHCS.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   CalAIM (ECM / Community Supports / Pop Health / BHQIP / QIP)
   ═══════════════════════════════════════════════════════════════ */
const caCalaimDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Enhanced Care Management — Enrollment',
    'ECM program enrollment and engagement for CalAIM populations of focus',
    CHART_COLORS.chart1,
    [
      { label: 'ECM Enrolled', value: '8,420' },
      { label: 'Engagement Rate', value: '74.6%' },
      { label: 'Populations', value: '7 active' },
      { label: 'Avg Touches/Mo', value: '3.8' },
    ],
    ['Population of Focus', 'Enrolled', 'Engaged', 'Engagement %', 'Avg Cost Pre', 'Avg Cost Post'],
    [
      { 'Population of Focus': 'High Utilizers', Enrolled: '2,140', Engaged: '1,690', 'Engagement %': '79.0%', 'Avg Cost Pre': '$4,820/mo', 'Avg Cost Post': '$3,210/mo' },
      { 'Population of Focus': 'SMI/SED', Enrolled: '1,860', Engaged: '1,340', 'Engagement %': '72.0%', 'Avg Cost Pre': '$3,940/mo', 'Avg Cost Post': '$2,780/mo' },
      { 'Population of Focus': 'Homelessness', Enrolled: '1,420', Engaged: '980', 'Engagement %': '69.0%', 'Avg Cost Pre': '$5,120/mo', 'Avg Cost Post': '$3,640/mo' },
      { 'Population of Focus': 'Nursing Facility Transition', Enrolled: '890', Engaged: '710', 'Engagement %': '79.8%', 'Avg Cost Pre': '$8,400/mo', 'Avg Cost Post': '$5,200/mo' },
      { 'Population of Focus': 'Children w/ Complex Needs', Enrolled: '1,210', Engaged: '920', 'Engagement %': '76.0%', 'Avg Cost Pre': '$2,840/mo', 'Avg Cost Post': '$1,960/mo' },
      { 'Population of Focus': 'Birth Equity', Enrolled: '540', Engaged: '430', 'Engagement %': '79.6%', 'Avg Cost Pre': '$2,200/mo', 'Avg Cost Post': '$1,580/mo' },
    ],
    [
      { type: 'positive', text: 'ECM engagement rate at 74.6% — exceeding DHCS 65% benchmark across all populations.' },
      { type: 'neutral', text: 'Homelessness population shows lowest engagement at 69% — street medicine team expansion planned.' },
    ],
  ),
  'kpi-1': d(
    'Community Supports Utilization',
    'CalAIM Community Supports service utilization and referral pipeline',
    CHART_COLORS.chart1,
    [
      { label: 'Services Active', value: '14' },
      { label: 'Members Served', value: '6,240' },
      { label: 'Referrals/Mo', value: '1,120' },
      { label: 'Completion Rate', value: '68.4%' },
    ],
    ['Community Support', 'Referrals', 'Completed', 'Completion %', 'Avg Days to Start', 'Satisfaction'],
    [
      { 'Community Support': 'Housing Navigation', Referrals: '840', Completed: '520', 'Completion %': '61.9%', 'Avg Days to Start': '14', Satisfaction: '4.2/5' },
      { 'Community Support': 'Medically Tailored Meals', Referrals: '1,240', Completed: '980', 'Completion %': '79.0%', 'Avg Days to Start': '5', Satisfaction: '4.6/5' },
      { 'Community Support': 'Sobering Centers', Referrals: '620', Completed: '410', 'Completion %': '66.1%', 'Avg Days to Start': '1', Satisfaction: '3.8/5' },
      { 'Community Support': 'Respite Services', Referrals: '380', Completed: '290', 'Completion %': '76.3%', 'Avg Days to Start': '7', Satisfaction: '4.4/5' },
      { 'Community Support': 'Asthma Remediation', Referrals: '260', Completed: '210', 'Completion %': '80.8%', 'Avg Days to Start': '21', Satisfaction: '4.5/5' },
    ],
    [
      { type: 'positive', text: 'Medically Tailored Meals highest completion rate at 79% with 5-day average start time.' },
      { type: 'warning', text: 'Housing Navigation completion at 61.9% — limited housing stock remains primary barrier.' },
    ],
  ),
  'kpi-2': d(
    'Population Health Management — Stratification',
    'Risk stratification and care management tier distribution',
    CHART_COLORS.chart1,
    [
      { label: 'Total Members', value: '412K' },
      { label: 'Stratified', value: '98.2%' },
      { label: 'High Risk', value: '8.4%' },
      { label: 'Care Managed', value: '34,600' },
    ],
    ['Risk Tier', 'Members', '% of Pop', 'Avg PMPM', 'ED Visits/1K', 'Admits/1K'],
    [
      { 'Risk Tier': 'Rising Risk', Members: '41,200', '% of Pop': '10.0%', 'Avg PMPM': '$680', 'ED Visits/1K': '320', 'Admits/1K': '85' },
      { 'Risk Tier': 'High Risk', Members: '34,600', '% of Pop': '8.4%', 'Avg PMPM': '$1,840', 'ED Visits/1K': '580', 'Admits/1K': '210' },
      { 'Risk Tier': 'Complex', Members: '12,400', '% of Pop': '3.0%', 'Avg PMPM': '$3,620', 'ED Visits/1K': '920', 'Admits/1K': '440' },
      { 'Risk Tier': 'Low/Moderate', Members: '282,600', '% of Pop': '68.6%', 'Avg PMPM': '$240', 'ED Visits/1K': '140', 'Admits/1K': '32' },
      { 'Risk Tier': 'Healthy', Members: '41,200', '% of Pop': '10.0%', 'Avg PMPM': '$120', 'ED Visits/1K': '60', 'Admits/1K': '8' },
    ],
    [
      { type: 'neutral', text: '98.2% of members risk-stratified — remaining 1.8% are new enrollees pending data.' },
      { type: 'warning', text: 'Complex tier (3% of pop) drives 28% of total cost — ECM engagement critical.' },
    ],
  ),
  'kpi-3': d(
    'BHQIP — Behavioral Health Incentive',
    'Behavioral Health Quality Incentive Program performance summary',
    CHART_COLORS.chart1,
    [
      { label: 'BHQIP Measures', value: '8' },
      { label: 'Meeting Target', value: '5/8' },
      { label: 'Incentive Earned', value: '$2.1M' },
      { label: 'Max Available', value: '$3.4M' },
    ],
    ['Measure', 'Rate', 'Target', 'Gap', 'Incentive Status', 'Earned'],
    [
      { Measure: 'FUH 30-Day', Rate: '62.4%', Target: '58.0%', Gap: '+4.4pp', 'Incentive Status': 'Earned', Earned: '$420K' },
      { Measure: 'Antidepressant Mgmt', Rate: '55.8%', Target: '50.0%', Gap: '+5.8pp', 'Incentive Status': 'Earned', Earned: '$380K' },
      { Measure: 'SUD Initiation', Rate: '44.2%', Target: '40.0%', Gap: '+4.2pp', 'Incentive Status': 'Earned', Earned: '$340K' },
      { Measure: 'FUH 7-Day', Rate: '41.6%', Target: '44.0%', Gap: '-2.4pp', 'Incentive Status': 'Missed', Earned: '$0' },
      { Measure: 'Metabolic Monitoring', Rate: '36.8%', Target: '38.0%', Gap: '-1.2pp', 'Incentive Status': 'Missed', Earned: '$0' },
      { Measure: 'Depression Screening', Rate: '68.4%', Target: '62.0%', Gap: '+6.4pp', 'Incentive Status': 'Earned', Earned: '$480K' },
    ],
    [
      { type: 'positive', text: '$2.1M earned of $3.4M available — 5 of 8 BHQIP measures meeting targets.' },
      { type: 'warning', text: 'FUH 7-Day and Metabolic Monitoring gaps prevent full incentive capture.' },
    ],
  ),
  'chart-0': d(
    'QIP Measure Performance — Trends',
    'Quality Improvement Project measure trending over time',
    CHART_COLORS.chart1,
    [
      { label: 'QIP Measures', value: '6' },
      { label: 'Improving', value: '5/6' },
      { label: 'Avg Improvement', value: '+4.1pp' },
      { label: 'DHCS Review', value: 'Passed' },
    ],
    ['Measure', 'Baseline', 'MY2023', 'MY2024', 'MY2025 Proj', 'Goal', 'On Track'],
    [
      { Measure: 'Well-Child 15m', Baseline: '58.2%', MY2023: '62.4%', MY2024: '65.8%', 'MY2025 Proj': '68.9%', Goal: '70.0%', 'On Track': 'Yes' },
      { Measure: 'Controlling BP', Baseline: '50.1%', MY2023: '53.8%', MY2024: '56.2%', 'MY2025 Proj': '58.4%', Goal: '60.0%', 'On Track': 'Yes' },
      { Measure: 'Cervical Screen', Baseline: '54.6%', MY2023: '57.2%', MY2024: '60.1%', 'MY2025 Proj': '62.3%', Goal: '64.0%', 'On Track': 'Yes' },
      { Measure: 'Timeliness PPC', Baseline: '76.4%', MY2023: '79.1%', MY2024: '82.0%', 'MY2025 Proj': '84.2%', Goal: '85.0%', 'On Track': 'Yes' },
      { Measure: 'Depression Screen', Baseline: '56.0%', MY2023: '60.8%', MY2024: '64.6%', 'MY2025 Proj': '68.4%', Goal: '70.0%', 'On Track': 'Yes' },
    ],
    [
      { type: 'positive', text: '5 of 6 QIP measures on track to meet end-of-cycle goals — avg improvement +4.1pp annually.' },
      { type: 'neutral', text: 'DHCS mid-cycle review passed — no corrective actions required.' },
    ],
  ),
  'chart-1': d(
    'CalAIM Program ROI — Cost Avoidance',
    'Return on investment analysis for CalAIM ECM and Community Supports',
    CHART_COLORS.chart1,
    [
      { label: 'Total Investment', value: '$18.6M' },
      { label: 'Cost Avoided', value: '$32.4M' },
      { label: 'Net Savings', value: '$13.8M' },
      { label: 'ROI', value: '1.74x' },
    ],
    ['Program', 'Investment', 'Cost Avoided', 'Net Savings', 'ED Reduction', 'Admit Reduction'],
    [
      { Program: 'ECM — High Utilizers', Investment: '$6.2M', 'Cost Avoided': '$12.8M', 'Net Savings': '$6.6M', 'ED Reduction': '-32%', 'Admit Reduction': '-28%' },
      { Program: 'ECM — SMI/SED', Investment: '$4.8M', 'Cost Avoided': '$8.4M', 'Net Savings': '$3.6M', 'ED Reduction': '-24%', 'Admit Reduction': '-18%' },
      { Program: 'ECM — Homelessness', Investment: '$3.4M', 'Cost Avoided': '$5.6M', 'Net Savings': '$2.2M', 'ED Reduction': '-28%', 'Admit Reduction': '-22%' },
      { Program: 'Community Supports', Investment: '$2.8M', 'Cost Avoided': '$3.8M', 'Net Savings': '$1.0M', 'ED Reduction': '-14%', 'Admit Reduction': '-8%' },
      { Program: 'BHQIP Incentives', Investment: '$1.4M', 'Cost Avoided': '$1.8M', 'Net Savings': '$0.4M', 'ED Reduction': '-10%', 'Admit Reduction': '-6%' },
    ],
    [
      { type: 'positive', text: 'CalAIM programs generating 1.74x ROI — $13.8M net savings in first full year.' },
      { type: 'neutral', text: 'ECM High Utilizer cohort driving largest returns with 32% ED reduction.' },
    ],
  ),
  'table-0': d(
    'CalAIM Program Status — Full Overview',
    'Comprehensive CalAIM program inventory and performance status',
    CHART_COLORS.chart1,
    [
      { label: 'Programs', value: '14' },
      { label: 'Fully Operational', value: '11' },
      { label: 'Ramping', value: '3' },
      { label: 'DHCS Compliance', value: '100%' },
    ],
    ['Program', 'Type', 'Launch Date', 'Members', 'Status', 'DHCS Compliance'],
    [
      { Program: 'ECM — All Populations', Type: 'Care Management', 'Launch Date': 'Jan 2023', Members: '8,420', Status: 'Operational', 'DHCS Compliance': 'Met' },
      { Program: 'Housing Navigation', Type: 'Community Support', 'Launch Date': 'Jul 2023', Members: '840', Status: 'Operational', 'DHCS Compliance': 'Met' },
      { Program: 'Medically Tailored Meals', Type: 'Community Support', 'Launch Date': 'Jan 2023', Members: '1,240', Status: 'Operational', 'DHCS Compliance': 'Met' },
      { Program: 'Sobering Centers', Type: 'Community Support', 'Launch Date': 'Apr 2024', Members: '620', Status: 'Ramping', 'DHCS Compliance': 'Met' },
      { Program: 'Population Health Mgmt', Type: 'Analytics', 'Launch Date': 'Jan 2023', Members: '412,000', Status: 'Operational', 'DHCS Compliance': 'Met' },
      { Program: 'BHQIP', Type: 'Incentive', 'Launch Date': 'Jul 2023', Members: '18,400', Status: 'Operational', 'DHCS Compliance': 'Met' },
    ],
    [
      { type: 'positive', text: 'All 14 CalAIM programs DHCS-compliant — 11 fully operational, 3 in ramp phase.' },
      { type: 'neutral', text: 'Sobering Centers newest service, launched Q2 2024 — tracking to full operations by Q4 2025.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   HEDIS (Current / Trending / Hybrid / P4P)
   ═══════════════════════════════════════════════════════════════ */
const caHedisDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'HEDIS MY2025 — Composite Performance',
    'HEDIS Measurement Year 2025 results for CA Medi-Cal line of business',
    CHART_COLORS.chart6,
    [
      { label: 'Measures Reported', value: '42' },
      { label: 'Above 50th %ile', value: '31/42' },
      { label: 'Above 75th %ile', value: '14/42' },
      { label: 'Composite Rate', value: '68.4%' },
    ],
    ['Measure', 'Domain', 'Rate', 'NCQA 50th', 'NCQA 75th', 'Percentile'],
    [
      { Measure: 'Breast Cancer Screening', Domain: 'Preventive', Rate: '62.3%', 'NCQA 50th': '58.0%', 'NCQA 75th': '65.0%', Percentile: '68th' },
      { Measure: 'Cervical Cancer Screen', Domain: 'Preventive', Rate: '62.3%', 'NCQA 50th': '59.2%', 'NCQA 75th': '66.8%', Percentile: '64th' },
      { Measure: 'Controlling High BP', Domain: 'Chronic', Rate: '58.4%', 'NCQA 50th': '55.0%', 'NCQA 75th': '62.0%', Percentile: '62nd' },
      { Measure: 'HbA1c Control <8%', Domain: 'Chronic', Rate: '52.1%', 'NCQA 50th': '53.5%', 'NCQA 75th': '60.0%', Percentile: '46th' },
      { Measure: 'Well-Child 15 Months', Domain: 'Pediatric', Rate: '68.9%', 'NCQA 50th': '63.0%', 'NCQA 75th': '72.0%', Percentile: '72nd' },
      { Measure: 'Prenatal Care', Domain: 'Maternal', Rate: '84.2%', 'NCQA 50th': '76.5%', 'NCQA 75th': '86.0%', Percentile: '70th' },
    ],
    [
      { type: 'positive', text: '31 of 42 HEDIS measures above NCQA 50th percentile — 14 above 75th percentile.' },
      { type: 'warning', text: 'HbA1c Control <8% at 46th percentile — below median and below MPL threshold.' },
    ],
  ),
  'kpi-1': d(
    'HEDIS Trending — Year-over-Year',
    'Multi-year HEDIS performance trends for key measures',
    CHART_COLORS.chart6,
    [
      { label: 'Measures Improving', value: '36/42' },
      { label: 'Avg YoY Gain', value: '+2.4pp' },
      { label: 'Best Improver', value: 'Well-Child +5.2pp' },
      { label: '3yr Avg Gain', value: '+6.8pp' },
    ],
    ['Measure', 'MY2022', 'MY2023', 'MY2024', 'MY2025', '3yr Change', 'Velocity'],
    [
      { Measure: 'BCS', MY2022: '54.1%', MY2023: '57.2%', MY2024: '59.8%', MY2025: '62.3%', '3yr Change': '+8.2pp', Velocity: '+2.7pp/yr' },
      { Measure: 'CBP', MY2022: '50.6%', MY2023: '53.4%', MY2024: '55.8%', MY2025: '58.4%', '3yr Change': '+7.8pp', Velocity: '+2.6pp/yr' },
      { Measure: 'WCV 15m', MY2022: '56.4%', MY2023: '60.2%', MY2024: '64.8%', MY2025: '68.9%', '3yr Change': '+12.5pp', Velocity: '+4.2pp/yr' },
      { Measure: 'PPC Timeliness', MY2022: '78.2%', MY2023: '80.6%', MY2024: '82.4%', MY2025: '84.2%', '3yr Change': '+6.0pp', Velocity: '+2.0pp/yr' },
      { Measure: 'FUH 7-Day', MY2022: '36.4%', MY2023: '38.2%', MY2024: '39.8%', MY2025: '41.6%', '3yr Change': '+5.2pp', Velocity: '+1.7pp/yr' },
    ],
    [
      { type: 'positive', text: '36 of 42 measures showing year-over-year improvement — strongest trajectory in plan history.' },
      { type: 'neutral', text: 'Well-Child Visits showing fastest improvement at +4.2pp/yr driven by outreach campaigns.' },
    ],
  ),
  'kpi-2': d(
    'Hybrid Chart Review — Status',
    'HEDIS hybrid measure chart chase and medical record review progress',
    CHART_COLORS.chart6,
    [
      { label: 'Charts Needed', value: '4,800' },
      { label: 'Retrieved', value: '4,120' },
      { label: 'Retrieval Rate', value: '85.8%' },
      { label: 'Overread Complete', value: '72.4%' },
    ],
    ['Measure', 'Charts Needed', 'Retrieved', 'Retrieval %', 'Overread Done', 'Preliminary Rate'],
    [
      { Measure: 'Controlling BP', 'Charts Needed': '1,200', Retrieved: '1,080', 'Retrieval %': '90.0%', 'Overread Done': '920', 'Preliminary Rate': '58.4%' },
      { Measure: 'HbA1c Control', 'Charts Needed': '1,000', Retrieved: '860', 'Retrieval %': '86.0%', 'Overread Done': '720', 'Preliminary Rate': '52.1%' },
      { Measure: 'Well-Child 15m', 'Charts Needed': '800', Retrieved: '680', 'Retrieval %': '85.0%', 'Overread Done': '540', 'Preliminary Rate': '68.9%' },
      { Measure: 'Lead Screening', 'Charts Needed': '600', Retrieved: '480', 'Retrieval %': '80.0%', 'Overread Done': '380', 'Preliminary Rate': '66.4%' },
      { Measure: 'Prenatal Care', 'Charts Needed': '1,200', Retrieved: '1,020', 'Retrieval %': '85.0%', 'Overread Done': '880', 'Preliminary Rate': '84.2%' },
    ],
    [
      { type: 'positive', text: 'Chart retrieval at 85.8% overall — on pace for June submission deadline.' },
      { type: 'warning', text: 'Lead Screening retrieval lagging at 80% — additional outreach to pediatric practices needed.' },
    ],
  ),
  'kpi-3': d(
    'P4P HEDIS Measures — Incentive Tracking',
    'Pay-for-Performance HEDIS measure targets and incentive attainment',
    CHART_COLORS.chart6,
    [
      { label: 'P4P Measures', value: '12' },
      { label: 'Meeting Target', value: '9/12' },
      { label: 'Incentive Earned', value: '$4.8M' },
      { label: 'Max Available', value: '$6.2M' },
    ],
    ['Measure', 'Rate', 'P4P Target', 'Gap', 'Weight', 'Incentive Status'],
    [
      { Measure: 'BCS', Rate: '62.3%', 'P4P Target': '58.0%', Gap: '+4.3pp', Weight: '10%', 'Incentive Status': 'Earned' },
      { Measure: 'CBP', Rate: '58.4%', 'P4P Target': '55.0%', Gap: '+3.4pp', Weight: '10%', 'Incentive Status': 'Earned' },
      { Measure: 'Well-Child', Rate: '68.9%', 'P4P Target': '63.0%', Gap: '+5.9pp', Weight: '10%', 'Incentive Status': 'Earned' },
      { Measure: 'HbA1c Control', Rate: '52.1%', 'P4P Target': '53.5%', Gap: '-1.4pp', Weight: '10%', 'Incentive Status': 'Missed' },
      { Measure: 'Prenatal Care', Rate: '84.2%', 'P4P Target': '78.0%', Gap: '+6.2pp', Weight: '10%', 'Incentive Status': 'Earned' },
      { Measure: 'FUH 7-Day', Rate: '41.6%', 'P4P Target': '44.0%', Gap: '-2.4pp', Weight: '8%', 'Incentive Status': 'Missed' },
    ],
    [
      { type: 'positive', text: '$4.8M of $6.2M P4P incentives earned — 9 of 12 measures meeting targets.' },
      { type: 'warning', text: 'HbA1c and FUH 7-Day preventing full incentive capture — $1.4M at risk.' },
    ],
  ),
  'chart-0': d(
    'HEDIS Percentile Distribution',
    'Distribution of HEDIS measures by NCQA national percentile',
    CHART_COLORS.chart6,
    [
      { label: 'Above 90th', value: '4' },
      { label: '75th-90th', value: '10' },
      { label: '50th-75th', value: '17' },
      { label: 'Below 50th', value: '11' },
    ],
    ['Percentile Band', 'Count', '% of Measures', 'Key Measures', 'Avg Rate', 'Trend'],
    [
      { 'Percentile Band': '90th+', Count: '4', '% of Measures': '9.5%', 'Key Measures': 'Prenatal, Chlamydia', 'Avg Rate': '82.4%', Trend: '+2.1pp YoY' },
      { 'Percentile Band': '75th-90th', Count: '10', '% of Measures': '23.8%', 'Key Measures': 'Well-Child, BCS', 'Avg Rate': '71.2%', Trend: '+3.4pp YoY' },
      { 'Percentile Band': '50th-75th', Count: '17', '% of Measures': '40.5%', 'Key Measures': 'CBP, CCS', 'Avg Rate': '62.8%', Trend: '+2.8pp YoY' },
      { 'Percentile Band': '25th-50th', Count: '8', '% of Measures': '19.0%', 'Key Measures': 'HbA1c, FUH', 'Avg Rate': '48.6%', Trend: '+1.6pp YoY' },
      { 'Percentile Band': 'Below 25th', Count: '3', '% of Measures': '7.1%', 'Key Measures': 'Dental, Metabolic', 'Avg Rate': '32.4%', Trend: '+0.8pp YoY' },
    ],
    [
      { type: 'positive', text: '73.8% of measures above 50th national percentile — up from 64% prior year.' },
      { type: 'warning', text: '3 measures below 25th percentile — targeted quality improvement initiatives needed.' },
    ],
  ),
  'chart-1': d(
    'HEDIS Rate vs State Average — Comparison',
    'Plan HEDIS rates compared to California Medi-Cal statewide averages',
    CHART_COLORS.chart6,
    [
      { label: 'Above State Avg', value: '34/42' },
      { label: 'Avg Surplus', value: '+4.2pp' },
      { label: 'Below State', value: '8/42' },
      { label: 'Biggest Gap', value: 'Dental -3.1pp' },
    ],
    ['Measure', 'Plan Rate', 'State Avg', 'Delta', 'Direction', 'Rank Among Plans'],
    [
      { Measure: 'Prenatal Care', 'Plan Rate': '84.2%', 'State Avg': '76.5%', Delta: '+7.7pp', Direction: 'Above', 'Rank Among Plans': '3rd' },
      { Measure: 'Well-Child', 'Plan Rate': '68.9%', 'State Avg': '63.2%', Delta: '+5.7pp', Direction: 'Above', 'Rank Among Plans': '4th' },
      { Measure: 'BCS', 'Plan Rate': '62.3%', 'State Avg': '58.0%', Delta: '+4.3pp', Direction: 'Above', 'Rank Among Plans': '5th' },
      { Measure: 'CBP', 'Plan Rate': '58.4%', 'State Avg': '56.1%', Delta: '+2.3pp', Direction: 'Above', 'Rank Among Plans': '8th' },
      { Measure: 'HbA1c', 'Plan Rate': '52.1%', 'State Avg': '50.8%', Delta: '+1.3pp', Direction: 'Above', 'Rank Among Plans': '10th' },
      { Measure: 'Dental Sealants', 'Plan Rate': '22.8%', 'State Avg': '25.9%', Delta: '-3.1pp', Direction: 'Below', 'Rank Among Plans': '18th' },
    ],
    [
      { type: 'positive', text: '34 of 42 measures above state average — strong positioning across most domains.' },
      { type: 'warning', text: 'Dental Sealants largest gap below state average at -3.1pp — dental network expansion underway.' },
    ],
  ),
  'table-0': d(
    'HEDIS Full Measure Inventory',
    'Complete HEDIS measure set with rates, targets, and status for MY2025',
    CHART_COLORS.chart6,
    [
      { label: 'Total Measures', value: '42' },
      { label: 'Admin Only', value: '28' },
      { label: 'Hybrid', value: '14' },
      { label: 'Submission', value: 'Jun 2026' },
    ],
    ['Measure', 'Method', 'Rate', 'Target', 'Percentile', 'Status'],
    [
      { Measure: 'Adult BMI Assessment', Method: 'Admin', Rate: '74.2%', Target: '70.0%', Percentile: '72nd', Status: 'On Track' },
      { Measure: 'Breast Cancer Screening', Method: 'Admin', Rate: '62.3%', Target: '58.0%', Percentile: '68th', Status: 'On Track' },
      { Measure: 'Cervical Cancer Screening', Method: 'Admin', Rate: '62.3%', Target: '59.2%', Percentile: '64th', Status: 'On Track' },
      { Measure: 'Controlling High BP', Method: 'Hybrid', Rate: '58.4%', Target: '55.0%', Percentile: '62nd', Status: 'On Track' },
      { Measure: 'HbA1c Poor Control', Method: 'Hybrid', Rate: '38.6%', Target: '<40.0%', Percentile: '54th', Status: 'Watch' },
      { Measure: 'Follow-Up Hospitalization 7d', Method: 'Admin', Rate: '41.6%', Target: '44.0%', Percentile: '42nd', Status: 'Below' },
      { Measure: 'Prenatal/Postpartum Care', Method: 'Hybrid', Rate: '84.2%', Target: '78.0%', Percentile: '70th', Status: 'On Track' },
    ],
    [
      { type: 'positive', text: '35 of 42 measures on track or exceeding targets for MY2025 submission.' },
      { type: 'neutral', text: 'Hybrid chart review for 14 measures in progress — 85.8% retrieval rate.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   MATERNAL & CHILD HEALTH (Prenatal/Postpartum, CCS, Well-Child, Adolescent, Dev Screen, BFI)
   ═══════════════════════════════════════════════════════════════ */
const caMaternalDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Prenatal & Postpartum Care — Overview',
    'Comprehensive prenatal/postpartum (PPC) measure performance for Medi-Cal',
    CHART_COLORS.chart5,
    [
      { label: 'Timeliness Rate', value: '84.2%' },
      { label: 'Postpartum Rate', value: '74.8%' },
      { label: 'State Avg PP', value: '68.6%' },
      { label: 'Deliveries/Yr', value: '18,400' },
    ],
    ['Metric', 'Rate', 'MPL', 'Gap', 'State Avg', 'Trend'],
    [
      { Metric: 'Timeliness of Prenatal Care', Rate: '84.2%', MPL: '73.1%', Gap: '+11.1pp', 'State Avg': '76.5%', Trend: '+2.3pp YoY' },
      { Metric: 'Postpartum Visit', Rate: '74.8%', MPL: '72.0%', Gap: '+2.8pp', 'State Avg': '68.6%', Trend: '+3.1pp YoY' },
      { Metric: 'Prenatal Depression Screen', Rate: '82.4%', MPL: '75.0%', Gap: '+7.4pp', 'State Avg': '74.8%', Trend: '+4.2pp YoY' },
      { Metric: 'Contraceptive Counseling', Rate: '66.2%', MPL: '60.0%', Gap: '+6.2pp', 'State Avg': '62.4%', Trend: '+1.8pp YoY' },
      { Metric: 'Low Birth Weight Rate', Rate: '6.8%', MPL: '<8.0%', Gap: 'Met', 'State Avg': '7.4%', Trend: '-0.4pp YoY' },
      { Metric: 'NTSV C-Section Rate', Rate: '24.2%', MPL: '<26.0%', Gap: 'Met', 'State Avg': '26.8%', Trend: '-1.2pp YoY' },
    ],
    [
      { type: 'positive', text: 'All 6 maternal health metrics meeting or exceeding MPLs — postpartum visit rate up 3.1pp YoY.' },
      { type: 'neutral', text: 'NTSV C-section rate trending favorably at 24.2%, below state average of 26.8%.' },
    ],
  ),
  'kpi-1': d(
    'CA Children\'s Services (CCS) — Performance',
    'CCS program quality and coordination metrics for children with special health care needs',
    CHART_COLORS.chart5,
    [
      { label: 'CCS Enrolled', value: '6,840' },
      { label: 'Care Plan Rate', value: '92.4%' },
      { label: 'Specialist Access', value: '88.6%' },
      { label: 'Family Satisfaction', value: '4.3/5' },
    ],
    ['Metric', 'Rate', 'Target', 'Gap', 'Trend', 'Status'],
    [
      { Metric: 'Active Care Plans', Rate: '92.4%', Target: '90.0%', Gap: '+2.4pp', Trend: '+1.2pp YoY', Status: 'Above' },
      { Metric: 'Specialist Referral <14d', Rate: '88.6%', Target: '85.0%', Gap: '+3.6pp', Trend: '+2.8pp YoY', Status: 'Above' },
      { Metric: 'Annual Health Assessment', Rate: '78.4%', Target: '75.0%', Gap: '+3.4pp', Trend: '+3.6pp YoY', Status: 'Above' },
      { Metric: 'Transition Planning (14+)', Rate: '64.2%', Target: '60.0%', Gap: '+4.2pp', Trend: '+5.4pp YoY', Status: 'Above' },
      { Metric: 'Family Centered Care Score', Rate: '86.0%', Target: '80.0%', Gap: '+6.0pp', Trend: '+2.0pp YoY', Status: 'Above' },
    ],
    [
      { type: 'positive', text: 'All CCS metrics above targets — 92.4% of enrolled children have active individualized care plans.' },
      { type: 'neutral', text: 'Transition planning for youth 14+ improved 5.4pp YoY as CCS Whole-Child Model matures.' },
    ],
  ),
  'kpi-2': d(
    'Well-Child Visits 0-30 Months',
    'Well-child visit rates for children from birth through 30 months of age',
    CHART_COLORS.chart5,
    [
      { label: 'W30 Rate', value: '68.9%' },
      { label: 'State Avg', value: '63.2%' },
      { label: 'NCQA 75th', value: '72.0%' },
      { label: 'Eligible Members', value: '24,600' },
    ],
    ['Age Cohort', 'Rate', 'Target', 'Gap', 'State Avg', 'Visits Needed'],
    [
      { 'Age Cohort': '0-15 months (6+ visits)', Rate: '68.9%', Target: '63.0%', Gap: '+5.9pp', 'State Avg': '63.2%', 'Visits Needed': '2,840' },
      { 'Age Cohort': '15-30 months (2+ visits)', Rate: '72.4%', Target: '68.0%', Gap: '+4.4pp', 'State Avg': '67.8%', 'Visits Needed': '1,680' },
      { 'Age Cohort': 'Newborn Visit <14d', Rate: '88.6%', Target: '85.0%', Gap: '+3.6pp', 'State Avg': '84.2%', 'Visits Needed': '480' },
      { 'Age Cohort': '2-Month Visit', Rate: '82.4%', Target: '78.0%', Gap: '+4.4pp', 'State Avg': '76.8%', 'Visits Needed': '920' },
      { 'Age Cohort': '6-Month Visit', Rate: '76.2%', Target: '72.0%', Gap: '+4.2pp', 'State Avg': '70.4%', 'Visits Needed': '1,240' },
    ],
    [
      { type: 'positive', text: 'Well-Child 0-30m rate at 68.9%, exceeding state average by 5.7pp and MCAS MPL by 5.9pp.' },
      { type: 'neutral', text: 'Newborn visit rate strongest at 88.6% — drop-off occurs at 6-month visit point.' },
    ],
  ),
  'kpi-3': d(
    'Adolescent Well-Care Visits',
    'Annual well-care visit rates for adolescents ages 12-21',
    CHART_COLORS.chart5,
    [
      { label: 'AWC Rate', value: '54.8%' },
      { label: 'State Avg', value: '50.2%' },
      { label: 'Eligible Members', value: '48,200' },
      { label: 'Gaps Open', value: '21,780' },
    ],
    ['Age Group', 'Rate', 'Target', 'Gap', 'Eligible', 'Outreach Sent'],
    [
      { 'Age Group': '12-14', Rate: '62.4%', Target: '58.0%', Gap: '+4.4pp', Eligible: '14,200', 'Outreach Sent': '4,800' },
      { 'Age Group': '15-17', Rate: '56.2%', Target: '52.0%', Gap: '+4.2pp', Eligible: '16,400', 'Outreach Sent': '6,200' },
      { 'Age Group': '18-21', Rate: '44.8%', Target: '42.0%', Gap: '+2.8pp', Eligible: '17,600', 'Outreach Sent': '8,400' },
      { 'Age Group': 'Male', Rate: '48.2%', Target: '46.0%', Gap: '+2.2pp', Eligible: '24,800', 'Outreach Sent': '10,200' },
      { 'Age Group': 'Female', Rate: '61.4%', Target: '56.0%', Gap: '+5.4pp', Eligible: '23,400', 'Outreach Sent': '9,200' },
    ],
    [
      { type: 'positive', text: 'All age groups above targets — 12-14 cohort strongest at 62.4%.' },
      { type: 'warning', text: '18-21 age group lowest at 44.8% — transition-age youth outreach campaign launched.' },
    ],
  ),
  'chart-0': d(
    'Developmental Screening — Performance',
    'Developmental screening rates for children using validated tools',
    CHART_COLORS.chart5,
    [
      { label: 'Screening Rate', value: '58.4%' },
      { label: 'State Avg', value: '52.8%' },
      { label: 'Positive Screen', value: '18.2%' },
      { label: 'Referral Rate', value: '92.4%' },
    ],
    ['Metric', 'Rate', 'Target', 'Gap', 'Trend', 'Status'],
    [
      { Metric: 'ASQ-3 Screening Rate', Rate: '58.4%', Target: '55.0%', Gap: '+3.4pp', Trend: '+4.8pp YoY', Status: 'Above' },
      { Metric: 'ASQ:SE-2 Screening', Rate: '52.6%', Target: '48.0%', Gap: '+4.6pp', Trend: '+5.2pp YoY', Status: 'Above' },
      { Metric: 'Positive Screen Referral', Rate: '92.4%', Target: '90.0%', Gap: '+2.4pp', Trend: '+1.2pp YoY', Status: 'Above' },
      { Metric: 'Referral to Regional Center', Rate: '86.8%', Target: '85.0%', Gap: '+1.8pp', Trend: '+2.4pp YoY', Status: 'Above' },
      { Metric: 'Follow-Up within 30 Days', Rate: '74.2%', Target: '70.0%', Gap: '+4.2pp', Trend: '+3.6pp YoY', Status: 'Above' },
    ],
    [
      { type: 'positive', text: 'Developmental screening rate improved 4.8pp YoY — ASQ-3 integration in well-child visits driving gains.' },
      { type: 'neutral', text: '92.4% of positive screens result in referral — strong connection to Regional Centers.' },
    ],
  ),
  'chart-1': d(
    'Birth Equity / Black Infant Health (BFI)',
    'Birth equity initiative performance metrics and disparity reduction',
    CHART_COLORS.chart5,
    [
      { label: 'BFI Enrolled', value: '1,240' },
      { label: 'LBW Disparity Gap', value: '-2.1pp' },
      { label: 'Doula Utilization', value: '34.6%' },
      { label: 'Centering Pregnancy', value: '28.4%' },
    ],
    ['Metric', 'Black/AA', 'Overall', 'Disparity Gap', 'Prior Year Gap', 'Improvement'],
    [
      { Metric: 'Prenatal Care Timeliness', 'Black/AA': '78.4%', Overall: '84.2%', 'Disparity Gap': '-5.8pp', 'Prior Year Gap': '-8.2pp', Improvement: '+2.4pp' },
      { Metric: 'Low Birth Weight', 'Black/AA': '9.2%', Overall: '6.8%', 'Disparity Gap': '+2.4pp', 'Prior Year Gap': '+3.6pp', Improvement: '-1.2pp' },
      { Metric: 'Postpartum Visit', 'Black/AA': '68.2%', Overall: '74.8%', 'Disparity Gap': '-6.6pp', 'Prior Year Gap': '-9.4pp', Improvement: '+2.8pp' },
      { Metric: 'Preterm Birth Rate', 'Black/AA': '12.4%', Overall: '8.6%', 'Disparity Gap': '+3.8pp', 'Prior Year Gap': '+5.0pp', Improvement: '-1.2pp' },
      { Metric: 'Severe Maternal Morbidity', 'Black/AA': '2.8%', Overall: '1.6%', 'Disparity Gap': '+1.2pp', 'Prior Year Gap': '+1.8pp', Improvement: '-0.6pp' },
    ],
    [
      { type: 'positive', text: 'Disparity gaps narrowing across all 5 metrics — prenatal timeliness gap reduced from 8.2pp to 5.8pp.' },
      { type: 'neutral', text: 'BFI enrolling 1,240 members with doula and Centering Pregnancy group care programs.' },
    ],
  ),
  'table-0': d(
    'Maternal & Child Health — Full Dashboard',
    'Complete maternal/child health quality metrics for CA Medi-Cal',
    CHART_COLORS.chart5,
    [
      { label: 'Total Metrics', value: '18' },
      { label: 'Above Target', value: '15' },
      { label: 'Watch', value: '2' },
      { label: 'Below', value: '1' },
    ],
    ['Metric', 'Domain', 'Rate', 'Target', 'Status', 'Priority'],
    [
      { Metric: 'Timeliness Prenatal Care', Domain: 'Maternal', Rate: '84.2%', Target: '73.1%', Status: 'Above', Priority: 'Standard' },
      { Metric: 'Postpartum Visit', Domain: 'Maternal', Rate: '74.8%', Target: '72.0%', Status: 'Above', Priority: 'Standard' },
      { Metric: 'Well-Child 0-30m', Domain: 'Pediatric', Rate: '68.9%', Target: '63.0%', Status: 'Above', Priority: 'Standard' },
      { Metric: 'Adolescent Well-Care', Domain: 'Pediatric', Rate: '54.8%', Target: '50.0%', Status: 'Above', Priority: 'Standard' },
      { Metric: 'Developmental Screening', Domain: 'Pediatric', Rate: '58.4%', Target: '55.0%', Status: 'Above', Priority: 'Standard' },
      { Metric: 'Childhood Immunization', Domain: 'Pediatric', Rate: '71.8%', Target: '65.0%', Status: 'Above', Priority: 'Standard' },
      { Metric: 'Lead Screening', Domain: 'Pediatric', Rate: '66.4%', Target: '68.0%', Status: 'Below', Priority: 'High' },
    ],
    [
      { type: 'positive', text: '15 of 18 maternal/child health metrics above target — comprehensive strength in this domain.' },
      { type: 'warning', text: 'Lead Screening slightly below target at 66.4% vs 68.0% — lab data capture improvement in progress.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   BEHAVIORAL HEALTH (SMHS / DMC-ODS / BH Incentive / MHP Performance / Screening & Referral)
   ═══════════════════════════════════════════════════════════════ */
const caBhDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Specialty Mental Health Services (SMHS)',
    'SMHS referral, access, and coordination with county MHPs',
    CHART_COLORS.chart4,
    [
      { label: 'SMHS Referrals', value: '4,820' },
      { label: 'Connected to MHP', value: '3,640' },
      { label: 'Connection Rate', value: '75.5%' },
      { label: 'Avg Days to Appt', value: '12.4' },
    ],
    ['Metric', 'Rate', 'Target', 'Gap', 'Trend', 'County Avg'],
    [
      { Metric: 'Referral to MHP', Rate: '4,820', Target: 'N/A', Gap: 'N/A', Trend: '+8% vol YoY', 'County Avg': 'N/A' },
      { Metric: 'MHP Connection <30d', Rate: '75.5%', Target: '70.0%', Gap: '+5.5pp', Trend: '+4.2pp YoY', 'County Avg': '68.4%' },
      { Metric: 'Return of Info to Plan', Rate: '62.8%', Target: '65.0%', Gap: '-2.2pp', Trend: '+6.4pp YoY', 'County Avg': '58.2%' },
      { Metric: 'Crisis Stabilization', Rate: '88.4%', Target: '85.0%', Gap: '+3.4pp', Trend: '+1.8pp YoY', 'County Avg': '82.6%' },
      { Metric: 'Shared Care Plan Rate', Rate: '54.6%', Target: '50.0%', Gap: '+4.6pp', Trend: '+8.2pp YoY', 'County Avg': '42.8%' },
    ],
    [
      { type: 'positive', text: 'MHP connection rate at 75.5%, exceeding 70% target and outperforming county average by 7.1pp.' },
      { type: 'warning', text: 'Return of clinical information from MHPs to plan at 62.8% — below 65% target, data sharing barriers remain.' },
    ],
  ),
  'kpi-1': d(
    'DMC-ODS (SUD Waiver) — Performance',
    'Drug Medi-Cal Organized Delivery System substance use disorder treatment metrics',
    CHART_COLORS.chart4,
    [
      { label: 'SUD Members', value: '12,400' },
      { label: 'Initiation Rate', value: '44.2%' },
      { label: 'Engagement Rate', value: '28.6%' },
      { label: 'MAT Utilization', value: '36.4%' },
    ],
    ['Metric', 'Rate', 'Target', 'Gap', 'State Avg', 'Trend'],
    [
      { Metric: 'SUD Initiation (IET)', Rate: '44.2%', Target: '40.0%', Gap: '+4.2pp', 'State Avg': '38.6%', Trend: '+3.8pp YoY' },
      { Metric: 'SUD Engagement (IET)', Rate: '28.6%', Target: '25.0%', Gap: '+3.6pp', 'State Avg': '24.2%', Trend: '+2.4pp YoY' },
      { Metric: 'MAT Prescribing', Rate: '36.4%', Target: '30.0%', Gap: '+6.4pp', 'State Avg': '28.8%', Trend: '+5.2pp YoY' },
      { Metric: 'Residential Treatment Access', Rate: '82.4%', Target: '80.0%', Gap: '+2.4pp', 'State Avg': '76.2%', Trend: '+1.6pp YoY' },
      { Metric: 'Withdrawal Mgmt Continuity', Rate: '68.2%', Target: '65.0%', Gap: '+3.2pp', 'State Avg': '62.4%', Trend: '+4.0pp YoY' },
    ],
    [
      { type: 'positive', text: 'All 5 DMC-ODS metrics above targets — MAT prescribing rate 36.4%, exceeding state avg by 7.6pp.' },
      { type: 'neutral', text: 'SUD engagement rate of 28.6% above target but reflects ongoing retention challenges nationally.' },
    ],
  ),
  'kpi-2': d(
    'BH Incentive Program — Composite',
    'Behavioral health incentive program composite performance and payout',
    CHART_COLORS.chart4,
    [
      { label: 'BH Incentive Total', value: '$3.8M' },
      { label: 'Earned', value: '$2.6M' },
      { label: 'Measures Met', value: '7/10' },
      { label: 'Payout %', value: '68.4%' },
    ],
    ['Measure', 'Rate', 'Target', 'Gap', 'Incentive Value', 'Status'],
    [
      { Measure: 'Depression Screening', Rate: '68.4%', Target: '62.0%', Gap: '+6.4pp', 'Incentive Value': '$480K', Status: 'Earned' },
      { Measure: 'FUH 30-Day', Rate: '62.4%', Target: '58.0%', Gap: '+4.4pp', 'Incentive Value': '$420K', Status: 'Earned' },
      { Measure: 'Antidepressant Cont.', Rate: '55.8%', Target: '50.0%', Gap: '+5.8pp', 'Incentive Value': '$380K', Status: 'Earned' },
      { Measure: 'SUD Initiation', Rate: '44.2%', Target: '40.0%', Gap: '+4.2pp', 'Incentive Value': '$340K', Status: 'Earned' },
      { Measure: 'FUH 7-Day', Rate: '41.6%', Target: '44.0%', Gap: '-2.4pp', 'Incentive Value': '$420K', Status: 'Missed' },
      { Measure: 'Metabolic Monitoring', Rate: '36.8%', Target: '38.0%', Gap: '-1.2pp', 'Incentive Value': '$380K', Status: 'Missed' },
    ],
    [
      { type: 'positive', text: '$2.6M of $3.8M BH incentive earned — 7 of 10 metrics meeting performance thresholds.' },
      { type: 'warning', text: 'FUH 7-Day and Metabolic Monitoring gaps preventing $800K in additional incentive capture.' },
    ],
  ),
  'kpi-3': d(
    'MHP Performance — County Coordination',
    'Mental Health Plan performance and plan-county coordination metrics',
    CHART_COLORS.chart4,
    [
      { label: 'MHP Partners', value: '8 counties' },
      { label: 'Shared Members', value: '6,240' },
      { label: 'Data Exchange', value: '72.4%' },
      { label: 'Joint Reviews', value: 'Quarterly' },
    ],
    ['County MHP', 'Shared Members', 'Data Exchange %', 'Joint Care Plans', 'Timeliness', 'Rating'],
    [
      { 'County MHP': 'LA County DMH', 'Shared Members': '2,840', 'Data Exchange %': '78.2%', 'Joint Care Plans': '62.4%', Timeliness: '14 days', Rating: 'Good' },
      { 'County MHP': 'San Diego BHS', 'Shared Members': '1,280', 'Data Exchange %': '74.6%', 'Joint Care Plans': '58.2%', Timeliness: '12 days', Rating: 'Good' },
      { 'County MHP': 'Sacramento DBHS', 'Shared Members': '860', 'Data Exchange %': '68.4%', 'Joint Care Plans': '52.8%', Timeliness: '16 days', Rating: 'Fair' },
      { 'County MHP': 'Alameda BHC', 'Shared Members': '640', 'Data Exchange %': '72.0%', 'Joint Care Plans': '56.4%', Timeliness: '14 days', Rating: 'Good' },
      { 'County MHP': 'Riverside RUHS-BH', 'Shared Members': '620', 'Data Exchange %': '66.2%', 'Joint Care Plans': '48.6%', Timeliness: '18 days', Rating: 'Fair' },
    ],
    [
      { type: 'positive', text: 'LA County DMH partnership strongest with 78.2% data exchange and 62.4% joint care plans.' },
      { type: 'warning', text: 'Riverside and Sacramento data exchange below 70% — working on HIE connectivity improvements.' },
    ],
  ),
  'chart-0': d(
    'Screening & Referral Rates — BH',
    'Behavioral health screening completion and referral follow-through',
    CHART_COLORS.chart4,
    [
      { label: 'PHQ-9 Rate', value: '68.4%' },
      { label: 'SBIRT Rate', value: '42.6%' },
      { label: 'Positive Screen', value: '22.4%' },
      { label: 'Referral Follow-Up', value: '64.2%' },
    ],
    ['Screening Tool', 'Completion Rate', 'Positive Rate', 'Referred', 'Connected', 'Follow-Up %'],
    [
      { 'Screening Tool': 'PHQ-9 (Depression)', 'Completion Rate': '68.4%', 'Positive Rate': '18.6%', Referred: '4,820', Connected: '3,240', 'Follow-Up %': '67.2%' },
      { 'Screening Tool': 'GAD-7 (Anxiety)', 'Completion Rate': '62.8%', 'Positive Rate': '24.2%', Referred: '3,640', Connected: '2,280', 'Follow-Up %': '62.6%' },
      { 'Screening Tool': 'SBIRT (SUD)', 'Completion Rate': '42.6%', 'Positive Rate': '12.8%', Referred: '2,180', Connected: '1,240', 'Follow-Up %': '56.9%' },
      { 'Screening Tool': 'ACE Screen (Pediatric)', 'Completion Rate': '38.2%', 'Positive Rate': '28.4%', Referred: '1,860', Connected: '1,120', 'Follow-Up %': '60.2%' },
      { 'Screening Tool': 'Edinburgh (Perinatal)', 'Completion Rate': '82.4%', 'Positive Rate': '14.2%', Referred: '1,420', Connected: '1,080', 'Follow-Up %': '76.1%' },
    ],
    [
      { type: 'positive', text: 'Edinburgh perinatal depression screen highest completion at 82.4% with 76.1% follow-up.' },
      { type: 'warning', text: 'SBIRT completion only 42.6% — SUD screening integration into primary care workflows needed.' },
    ],
  ),
  'chart-1': d(
    'BH Measure Trends — Multi-Year',
    'Behavioral health quality measure improvement trajectories',
    CHART_COLORS.chart4,
    [
      { label: 'Measures Tracked', value: '10' },
      { label: 'Improving', value: '8/10' },
      { label: 'Avg Gain', value: '+3.4pp/yr' },
      { label: 'Best Improver', value: 'Depression Scr' },
    ],
    ['Measure', 'MY2022', 'MY2023', 'MY2024', 'MY2025', '3yr Change'],
    [
      { Measure: 'Depression Screen', MY2022: '52.0%', MY2023: '58.4%', MY2024: '64.2%', MY2025: '68.4%', '3yr Change': '+16.4pp' },
      { Measure: 'FUH 30-Day', MY2022: '54.2%', MY2023: '57.6%', MY2024: '60.0%', MY2025: '62.4%', '3yr Change': '+8.2pp' },
      { Measure: 'AMM Continuation', MY2022: '46.8%', MY2023: '50.2%', MY2024: '53.0%', MY2025: '55.8%', '3yr Change': '+9.0pp' },
      { Measure: 'SUD Initiation', MY2022: '34.6%', MY2023: '38.2%', MY2024: '41.4%', MY2025: '44.2%', '3yr Change': '+9.6pp' },
      { Measure: 'FUH 7-Day', MY2022: '36.4%', MY2023: '38.2%', MY2024: '39.8%', MY2025: '41.6%', '3yr Change': '+5.2pp' },
    ],
    [
      { type: 'positive', text: 'Depression Screening rate nearly doubled in 3 years — from 52.0% to 68.4%.' },
      { type: 'neutral', text: 'FUH 7-Day slowest improver at +1.7pp/yr — inpatient discharge workflow barriers persist.' },
    ],
  ),
  'table-0': d(
    'Behavioral Health — Full Program Dashboard',
    'Comprehensive behavioral health quality metrics for CA Medi-Cal',
    CHART_COLORS.chart4,
    [
      { label: 'BH Measures', value: '16' },
      { label: 'Above Target', value: '12' },
      { label: 'Watch', value: '2' },
      { label: 'Below Target', value: '2' },
    ],
    ['Measure', 'Category', 'Rate', 'Target', 'Status', 'Incentive Linked'],
    [
      { Measure: 'Depression Screening', Category: 'Screening', Rate: '68.4%', Target: '62.0%', Status: 'Above', 'Incentive Linked': 'Yes' },
      { Measure: 'FUH 30-Day', Category: 'Follow-Up', Rate: '62.4%', Target: '58.0%', Status: 'Above', 'Incentive Linked': 'Yes' },
      { Measure: 'AMM Acute Phase', Category: 'Treatment', Rate: '62.0%', Target: '58.0%', Status: 'Above', 'Incentive Linked': 'Yes' },
      { Measure: 'AMM Continuation', Category: 'Treatment', Rate: '55.8%', Target: '50.0%', Status: 'Above', 'Incentive Linked': 'Yes' },
      { Measure: 'FUH 7-Day', Category: 'Follow-Up', Rate: '41.6%', Target: '44.0%', Status: 'Below', 'Incentive Linked': 'Yes' },
      { Measure: 'Metabolic Monitoring', Category: 'Safety', Rate: '36.8%', Target: '38.0%', Status: 'Below', 'Incentive Linked': 'Yes' },
      { Measure: 'SUD Initiation', Category: 'SUD', Rate: '44.2%', Target: '40.0%', Status: 'Above', 'Incentive Linked': 'Yes' },
    ],
    [
      { type: 'positive', text: '12 of 16 behavioral health measures above target — strongest performance in screening domain.' },
      { type: 'warning', text: 'FUH 7-Day and Metabolic Monitoring remain below target — targeted interventions active.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   LTSS & DUALS (D-SNP / Cal MediConnect / IHSS / LTSS / NF Diversion)
   ═══════════════════════════════════════════════════════════════ */
const caLtssDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'D-SNP Alignment — Enrollment & Integration',
    'Dual-eligible Special Needs Plan alignment and integration metrics',
    CHART_COLORS.chart3,
    [
      { label: 'D-SNP Enrolled', value: '42,600' },
      { label: 'Aligned', value: '38,400' },
      { label: 'Alignment Rate', value: '90.1%' },
      { label: 'MLTSS Enrolled', value: '8,200' },
    ],
    ['Metric', 'Value', 'Target', 'Gap', 'Trend', 'Status'],
    [
      { Metric: 'Medicare-Medicaid Alignment', Value: '90.1%', Target: '85.0%', Gap: '+5.1pp', Trend: '+3.2pp YoY', Status: 'Above' },
      { Metric: 'Integrated Care Plan', Value: '82.4%', Target: '80.0%', Gap: '+2.4pp', Trend: '+4.6pp YoY', Status: 'Above' },
      { Metric: 'SNP Model of Care Score', Value: '88.6%', Target: '85.0%', Gap: '+3.6pp', Trend: '+2.0pp YoY', Status: 'Above' },
      { Metric: 'MLTSS Enrollment Rate', Value: '19.2%', Target: '18.0%', Gap: '+1.2pp', Trend: '+2.8pp YoY', Status: 'Above' },
      { Metric: 'Member Satisfaction', Value: '4.1/5', Target: '3.8/5', Gap: '+0.3', Trend: '+0.2 YoY', Status: 'Above' },
      { Metric: 'Grievance Rate', Value: '2.4/1K', Target: '<3.0/1K', Gap: 'Met', Trend: '-0.4 YoY', Status: 'Above' },
    ],
    [
      { type: 'positive', text: '90.1% Medicare-Medicaid alignment rate — exceeds DHCS 85% benchmark by 5.1pp.' },
      { type: 'neutral', text: 'D-SNP membership growing 8% annually as dual-eligible integration strategy matures.' },
    ],
  ),
  'kpi-1': d(
    'Cal MediConnect — Transition & Performance',
    'Cal MediConnect demonstration metrics and transition to D-SNP',
    CHART_COLORS.chart3,
    [
      { label: 'Transitioned', value: '28,400' },
      { label: 'Retained', value: '24,600' },
      { label: 'Retention Rate', value: '86.6%' },
      { label: 'Quality Score', value: '82.4%' },
    ],
    ['Metric', 'Value', 'Target', 'Gap', 'Trend', 'Status'],
    [
      { Metric: 'Transition Retention', Value: '86.6%', Target: '80.0%', Gap: '+6.6pp', Trend: '+2.4pp YoY', Status: 'Above' },
      { Metric: 'Care Continuity', Value: '92.8%', Target: '90.0%', Gap: '+2.8pp', Trend: '+1.6pp YoY', Status: 'Above' },
      { Metric: 'PCP Assignment', Value: '96.4%', Target: '95.0%', Gap: '+1.4pp', Trend: '+0.8pp YoY', Status: 'Above' },
      { Metric: 'Provider Disruption', Value: '4.2%', Target: '<8.0%', Gap: 'Met', Trend: '-1.8pp YoY', Status: 'Above' },
      { Metric: 'Quality Composite', Value: '82.4%', Target: '78.0%', Gap: '+4.4pp', Trend: '+3.0pp YoY', Status: 'Above' },
    ],
    [
      { type: 'positive', text: '86.6% retention through Cal MediConnect-to-D-SNP transition — minimal member disruption.' },
      { type: 'neutral', text: 'Provider disruption at only 4.2% — network continuity contracts successfully maintained.' },
    ],
  ),
  'kpi-2': d(
    'IHSS Coordination — Performance',
    'In-Home Supportive Services coordination and quality indicators',
    CHART_COLORS.chart3,
    [
      { label: 'IHSS Members', value: '18,600' },
      { label: 'Care Plan Integration', value: '68.4%' },
      { label: 'IHSS Data Exchange', value: '54.2%' },
      { label: 'Provider Communication', value: '62.8%' },
    ],
    ['Metric', 'Rate', 'Target', 'Gap', 'Trend', 'Status'],
    [
      { Metric: 'IHSS-MCP Care Plan Integration', Rate: '68.4%', Target: '65.0%', Gap: '+3.4pp', Trend: '+6.2pp YoY', Status: 'Above' },
      { Metric: 'IHSS Data Exchange', Rate: '54.2%', Target: '50.0%', Gap: '+4.2pp', Trend: '+8.4pp YoY', Status: 'Above' },
      { Metric: 'Provider-IHSS Communication', Rate: '62.8%', Target: '60.0%', Gap: '+2.8pp', Trend: '+4.6pp YoY', Status: 'Above' },
      { Metric: 'Service Hour Adequacy', Rate: '76.2%', Target: '75.0%', Gap: '+1.2pp', Trend: '+2.0pp YoY', Status: 'Above' },
      { Metric: 'Member Satisfaction', Rate: '4.0/5', Target: '3.8/5', Gap: '+0.2', Trend: '+0.3 YoY', Status: 'Above' },
    ],
    [
      { type: 'positive', text: 'IHSS data exchange improved 8.4pp YoY — county interface connectivity expanding.' },
      { type: 'neutral', text: '68.4% of IHSS members have integrated care plans between plan and county IHSS program.' },
    ],
  ),
  'kpi-3': d(
    'LTSS Needs Assessment — Completion',
    'Long-term services and supports needs assessment completion and outcomes',
    CHART_COLORS.chart3,
    [
      { label: 'Assessments Due', value: '14,200' },
      { label: 'Completed', value: '11,800' },
      { label: 'Completion Rate', value: '83.1%' },
      { label: 'Avg Days to Complete', value: '18.4' },
    ],
    ['Assessment Type', 'Due', 'Completed', 'Rate', 'Avg Days', 'Satisfaction'],
    [
      { 'Assessment Type': 'Initial LTSS Assessment', Due: '4,200', Completed: '3,640', Rate: '86.7%', 'Avg Days': '14.2', Satisfaction: '4.2/5' },
      { 'Assessment Type': 'Annual Reassessment', Due: '8,400', Completed: '6,920', Rate: '82.4%', 'Avg Days': '20.6', Satisfaction: '4.0/5' },
      { 'Assessment Type': 'Change in Condition', Due: '1,600', Completed: '1,240', Rate: '77.5%', 'Avg Days': '8.4', Satisfaction: '4.1/5' },
      { 'Assessment Type': 'NF Transition', Due: '480', Completed: '420', Rate: '87.5%', 'Avg Days': '12.8', Satisfaction: '4.4/5' },
      { 'Assessment Type': 'Community Reintegration', Due: '320', Completed: '280', Rate: '87.5%', 'Avg Days': '10.2', Satisfaction: '4.3/5' },
    ],
    [
      { type: 'positive', text: 'LTSS assessment completion at 83.1% — NF transition assessments highest at 87.5%.' },
      { type: 'neutral', text: 'Change-in-condition assessments have fastest turnaround at 8.4 days average.' },
    ],
  ),
  'chart-0': d(
    'Nursing Facility Diversion — Outcomes',
    'Nursing facility diversion program enrollment and community-based outcomes',
    CHART_COLORS.chart3,
    [
      { label: 'NF Diverted', value: '2,840' },
      { label: 'Diversion Rate', value: '72.4%' },
      { label: 'Community Days', value: '94.2%' },
      { label: 'Cost Savings', value: '$14.2M' },
    ],
    ['Metric', 'Value', 'Target', 'Gap', 'Trend', 'Status'],
    [
      { Metric: 'NF Diversion Rate', Value: '72.4%', Target: '65.0%', Gap: '+7.4pp', Trend: '+4.2pp YoY', Status: 'Above' },
      { Metric: 'Community Days %', Value: '94.2%', Target: '90.0%', Gap: '+4.2pp', Trend: '+1.8pp YoY', Status: 'Above' },
      { Metric: 'NF Readmission <30d', Value: '8.4%', Target: '<12.0%', Gap: 'Met', Trend: '-2.6pp YoY', Status: 'Above' },
      { Metric: 'HCBS Satisfaction', Value: '4.3/5', Target: '4.0/5', Gap: '+0.3', Trend: '+0.2 YoY', Status: 'Above' },
      { Metric: 'Cost per Diverted Member', Value: '$2,840/mo', Target: '<$3,500/mo', Gap: 'Met', Trend: '-$240 YoY', Status: 'Above' },
      { Metric: 'Annual NF Cost Avoided', Value: '$14.2M', Target: '$10.0M', Gap: '+$4.2M', Trend: '+$2.8M YoY', Status: 'Above' },
    ],
    [
      { type: 'positive', text: 'NF diversion rate at 72.4% — $14.2M in annual nursing facility cost avoidance.' },
      { type: 'neutral', text: '94.2% community days for diverted members indicates strong HCBS support systems.' },
    ],
  ),
  'chart-1': d(
    'Dual-Eligible Integration — Trends',
    'Multi-year integration progress for dually eligible members',
    CHART_COLORS.chart3,
    [
      { label: 'Total Duals', value: '52,400' },
      { label: 'Integrated', value: '42,600' },
      { label: 'Integration %', value: '81.3%' },
      { label: '3yr Gain', value: '+18.4pp' },
    ],
    ['Year', 'Total Duals', 'Integrated', 'Rate', 'MLTSS', 'Quality Score'],
    [
      { Year: '2022', 'Total Duals': '44,200', Integrated: '27,800', Rate: '62.9%', MLTSS: '4,200', 'Quality Score': '74.2%' },
      { Year: '2023', 'Total Duals': '46,800', Integrated: '33,400', Rate: '71.4%', MLTSS: '5,600', 'Quality Score': '76.8%' },
      { Year: '2024', 'Total Duals': '49,600', Integrated: '38,200', Rate: '77.0%', MLTSS: '7,200', 'Quality Score': '80.0%' },
      { Year: '2025', 'Total Duals': '52,400', Integrated: '42,600', Rate: '81.3%', MLTSS: '8,200', 'Quality Score': '82.4%' },
      { Year: '2026 Proj', 'Total Duals': '54,800', Integrated: '47,200', Rate: '86.1%', MLTSS: '9,400', 'Quality Score': '84.0%' },
    ],
    [
      { type: 'positive', text: 'Dual-eligible integration rate grown from 62.9% to 81.3% over 3 years — strong trajectory.' },
      { type: 'neutral', text: 'MLTSS enrollment nearly doubled from 4,200 to 8,200 as LTSS benefit integration expands.' },
    ],
  ),
  'table-0': d(
    'LTSS & Duals — Complete Dashboard',
    'Full LTSS and dual-eligible program performance dashboard',
    CHART_COLORS.chart3,
    [
      { label: 'Total Metrics', value: '22' },
      { label: 'Above Target', value: '19' },
      { label: 'Watch', value: '2' },
      { label: 'Below', value: '1' },
    ],
    ['Program', 'Key Metric', 'Value', 'Target', 'Status', 'Domain'],
    [
      { Program: 'D-SNP', 'Key Metric': 'Alignment Rate', Value: '90.1%', Target: '85.0%', Status: 'Above', Domain: 'Integration' },
      { Program: 'Cal MediConnect', 'Key Metric': 'Retention Rate', Value: '86.6%', Target: '80.0%', Status: 'Above', Domain: 'Transition' },
      { Program: 'IHSS Coordination', 'Key Metric': 'Care Plan Integration', Value: '68.4%', Target: '65.0%', Status: 'Above', Domain: 'Coordination' },
      { Program: 'LTSS Assessment', 'Key Metric': 'Completion Rate', Value: '83.1%', Target: '80.0%', Status: 'Above', Domain: 'Assessment' },
      { Program: 'NF Diversion', 'Key Metric': 'Diversion Rate', Value: '72.4%', Target: '65.0%', Status: 'Above', Domain: 'Community' },
      { Program: 'HCBS Services', 'Key Metric': 'Adequacy Score', Value: '84.2%', Target: '80.0%', Status: 'Above', Domain: 'Service' },
    ],
    [
      { type: 'positive', text: '19 of 22 LTSS/Duals metrics above target — integration strategy driving consistent gains.' },
      { type: 'neutral', text: 'IHSS data exchange (54.2%) is lowest-performing metric — county interface improvements underway.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   SDOH & HEALTH EQUITY (SDOH Screening / Equity Measures / Language Access)
   ═══════════════════════════════════════════════════════════════ */
const caSdohDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'SDOH Screening Rates — Overview',
    'Social determinants of health screening completion across Medi-Cal population',
    CHART_COLORS.chart1,
    [
      { label: 'SDOH Screen Rate', value: '48.6%' },
      { label: 'Positive Screen', value: '34.2%' },
      { label: 'Referral Rate', value: '82.4%' },
      { label: 'Connection Rate', value: '58.6%' },
    ],
    ['SDOH Domain', 'Screen Rate', 'Positive %', 'Referred', 'Connected', 'Avg Days'],
    [
      { 'SDOH Domain': 'Food Insecurity', 'Screen Rate': '52.4%', 'Positive %': '28.6%', Referred: '6,240', Connected: '4,120', 'Avg Days': '8' },
      { 'SDOH Domain': 'Housing Instability', 'Screen Rate': '48.2%', 'Positive %': '22.4%', Referred: '4,680', Connected: '2,480', 'Avg Days': '18' },
      { 'SDOH Domain': 'Transportation', 'Screen Rate': '46.8%', 'Positive %': '18.2%', Referred: '3,840', Connected: '2,640', 'Avg Days': '4' },
      { 'SDOH Domain': 'Interpersonal Safety', 'Screen Rate': '44.2%', 'Positive %': '8.4%', Referred: '1,620', Connected: '1,080', 'Avg Days': '3' },
      { 'SDOH Domain': 'Financial Strain', 'Screen Rate': '42.6%', 'Positive %': '42.0%', Referred: '7,420', Connected: '3,860', 'Avg Days': '12' },
      { 'SDOH Domain': 'Utility Needs', 'Screen Rate': '38.4%', 'Positive %': '14.6%', Referred: '2,280', Connected: '1,540', 'Avg Days': '14' },
    ],
    [
      { type: 'positive', text: 'SDOH screening rate at 48.6% — up from 28.4% prior year as DHCS mandate takes effect.' },
      { type: 'warning', text: 'Housing instability connection rate only 37.1% — limited housing resources remain top barrier.' },
    ],
  ),
  'kpi-1': d(
    'Health Equity Measures — Disparity Analysis',
    'Health equity performance metrics and disparity reduction tracking',
    CHART_COLORS.chart1,
    [
      { label: 'Equity Measures', value: '12' },
      { label: 'Gaps Narrowing', value: '9/12' },
      { label: 'Avg Gap Reduction', value: '-1.8pp' },
      { label: 'DHCS Rating', value: 'Progressing' },
    ],
    ['Measure', 'Overall Rate', 'Lowest Group', 'Gap', 'Prior Gap', 'Improvement'],
    [
      { Measure: 'Prenatal Care', 'Overall Rate': '84.2%', 'Lowest Group': 'Black/AA 78.4%', Gap: '-5.8pp', 'Prior Gap': '-8.2pp', Improvement: '+2.4pp' },
      { Measure: 'Well-Child', 'Overall Rate': '68.9%', 'Lowest Group': 'AI/AN 58.2%', Gap: '-10.7pp', 'Prior Gap': '-12.4pp', Improvement: '+1.7pp' },
      { Measure: 'Controlling BP', 'Overall Rate': '58.4%', 'Lowest Group': 'Hispanic 52.6%', Gap: '-5.8pp', 'Prior Gap': '-6.4pp', Improvement: '+0.6pp' },
      { Measure: 'HbA1c Control', 'Overall Rate': '52.1%', 'Lowest Group': 'Pacific Isl. 44.8%', Gap: '-7.3pp', 'Prior Gap': '-8.0pp', Improvement: '+0.7pp' },
      { Measure: 'Depression Screen', 'Overall Rate': '68.4%', 'Lowest Group': 'Asian 60.2%', Gap: '-8.2pp', 'Prior Gap': '-10.6pp', Improvement: '+2.4pp' },
      { Measure: 'BCS', 'Overall Rate': '62.3%', 'Lowest Group': 'AI/AN 48.4%', Gap: '-13.9pp', 'Prior Gap': '-15.2pp', Improvement: '+1.3pp' },
    ],
    [
      { type: 'positive', text: '9 of 12 equity measures showing narrowing disparities — prenatal care gap reduced 2.4pp.' },
      { type: 'warning', text: 'BCS disparity for AI/AN population remains largest at -13.9pp — targeted outreach needed.' },
    ],
  ),
  'kpi-2': d(
    'Language Access — Performance',
    'Language access compliance and linguistic services utilization',
    CHART_COLORS.chart1,
    [
      { label: 'Languages Served', value: '18' },
      { label: 'Interpreter Avail', value: '98.4%' },
      { label: 'Translated Materials', value: '14 languages' },
      { label: 'LEP Members', value: '124,600' },
    ],
    ['Language', 'LEP Members', 'Interpreter Avail', 'Materials Translated', 'Satisfaction', 'Compliance'],
    [
      { Language: 'Spanish', 'LEP Members': '68,400', 'Interpreter Avail': '99.2%', 'Materials Translated': 'Full Set', Satisfaction: '4.4/5', Compliance: 'Met' },
      { Language: 'Mandarin', 'LEP Members': '14,200', 'Interpreter Avail': '98.6%', 'Materials Translated': 'Full Set', Satisfaction: '4.2/5', Compliance: 'Met' },
      { Language: 'Cantonese', 'LEP Members': '8,600', 'Interpreter Avail': '97.8%', 'Materials Translated': 'Full Set', Satisfaction: '4.1/5', Compliance: 'Met' },
      { Language: 'Vietnamese', 'LEP Members': '6,840', 'Interpreter Avail': '97.2%', 'Materials Translated': 'Full Set', Satisfaction: '4.0/5', Compliance: 'Met' },
      { Language: 'Korean', 'LEP Members': '4,200', 'Interpreter Avail': '96.8%', 'Materials Translated': 'Full Set', Satisfaction: '4.1/5', Compliance: 'Met' },
      { Language: 'Tagalog', 'LEP Members': '3,840', 'Interpreter Avail': '96.4%', 'Materials Translated': 'Full Set', Satisfaction: '4.0/5', Compliance: 'Met' },
    ],
    [
      { type: 'positive', text: '98.4% interpreter availability across 18 languages — exceeds DHCS 95% standard.' },
      { type: 'neutral', text: 'Full material translation maintained for top 14 threshold languages per DHCS requirements.' },
    ],
  ),
  'kpi-3': d(
    'SDOH Resource Inventory — Capacity',
    'Community-based organization capacity and referral network for SDOH needs',
    CHART_COLORS.chart1,
    [
      { label: 'CBO Partners', value: '142' },
      { label: 'Active Referrals', value: '18,400' },
      { label: 'Closed Loop %', value: '62.8%' },
      { label: 'Avg Response', value: '6.2 days' },
    ],
    ['Service Category', 'CBO Partners', 'Referrals', 'Closed Loop %', 'Capacity', 'Wait Time'],
    [
      { 'Service Category': 'Food/Nutrition', 'CBO Partners': '38', Referrals: '6,240', 'Closed Loop %': '72.4%', Capacity: 'Adequate', 'Wait Time': '3 days' },
      { 'Service Category': 'Housing', 'CBO Partners': '24', Referrals: '4,680', 'Closed Loop %': '42.6%', Capacity: 'Limited', 'Wait Time': '28 days' },
      { 'Service Category': 'Transportation', 'CBO Partners': '18', Referrals: '3,840', 'Closed Loop %': '78.2%', Capacity: 'Adequate', 'Wait Time': '1 day' },
      { 'Service Category': 'Financial Assistance', 'CBO Partners': '28', Referrals: '7,420', 'Closed Loop %': '56.4%', Capacity: 'Moderate', 'Wait Time': '14 days' },
      { 'Service Category': 'Legal Services', 'CBO Partners': '12', Referrals: '1,820', 'Closed Loop %': '64.0%', Capacity: 'Limited', 'Wait Time': '21 days' },
    ],
    [
      { type: 'positive', text: '142 CBO partners with 62.8% closed-loop referral rate — up from 44.2% prior year.' },
      { type: 'warning', text: 'Housing and Legal Services capacity limited — long wait times impacting member outcomes.' },
    ],
  ),
  'chart-0': d(
    'Equity Stratified Outcomes — Key Measures',
    'Performance stratified by race/ethnicity for DHCS equity reporting',
    CHART_COLORS.chart1,
    [
      { label: 'R/E Groups Tracked', value: '7' },
      { label: 'Measures Stratified', value: '12' },
      { label: 'Largest Gap', value: 'AI/AN BCS -13.9pp' },
      { label: 'Most Improved', value: 'Black/AA Prenatal' },
    ],
    ['Race/Ethnicity', 'Prenatal', 'Well-Child', 'CBP', 'Depression Scr', 'Overall Composite'],
    [
      { 'Race/Ethnicity': 'White', Prenatal: '86.4%', 'Well-Child': '70.2%', CBP: '60.4%', 'Depression Scr': '72.6%', 'Overall Composite': '72.4%' },
      { 'Race/Ethnicity': 'Hispanic/Latino', Prenatal: '84.8%', 'Well-Child': '68.4%', CBP: '52.6%', 'Depression Scr': '64.8%', 'Overall Composite': '67.7%' },
      { 'Race/Ethnicity': 'Black/AA', Prenatal: '78.4%', 'Well-Child': '64.2%', CBP: '54.2%', 'Depression Scr': '66.4%', 'Overall Composite': '65.8%' },
      { 'Race/Ethnicity': 'Asian', Prenatal: '88.2%', 'Well-Child': '72.8%', CBP: '62.8%', 'Depression Scr': '60.2%', 'Overall Composite': '71.0%' },
      { 'Race/Ethnicity': 'AI/AN', Prenatal: '74.6%', 'Well-Child': '58.2%', CBP: '50.8%', 'Depression Scr': '58.4%', 'Overall Composite': '60.5%' },
      { 'Race/Ethnicity': 'Pacific Islander', Prenatal: '80.2%', 'Well-Child': '62.4%', CBP: '48.6%', 'Depression Scr': '62.0%', 'Overall Composite': '63.3%' },
    ],
    [
      { type: 'positive', text: 'Asian population highest composite at 71.0% — but depression screening below average at 60.2%.' },
      { type: 'warning', text: 'AI/AN population lowest composite at 60.5% — DHCS requires targeted improvement plan.' },
    ],
  ),
  'chart-1': d(
    'SDOH Screening Trend — Quarterly',
    'Quarterly SDOH screening completion rates as DHCS mandate ramps',
    CHART_COLORS.chart1,
    [
      { label: 'Current Rate', value: '48.6%' },
      { label: 'DHCS Target', value: '60.0%' },
      { label: 'Gap', value: '-11.4pp' },
      { label: 'Target Date', value: 'Dec 2025' },
    ],
    ['Quarter', 'Screen Rate', 'Target', 'Gap', 'Screens Completed', 'CBO Referrals'],
    [
      { Quarter: 'Q1 2024', 'Screen Rate': '28.4%', Target: '60.0%', Gap: '-31.6pp', 'Screens Completed': '24,800', 'CBO Referrals': '6,200' },
      { Quarter: 'Q2 2024', 'Screen Rate': '34.2%', Target: '60.0%', Gap: '-25.8pp', 'Screens Completed': '32,400', 'CBO Referrals': '8,400' },
      { Quarter: 'Q3 2024', 'Screen Rate': '40.8%', Target: '60.0%', Gap: '-19.2pp', 'Screens Completed': '42,600', 'CBO Referrals': '11,200' },
      { Quarter: 'Q4 2024', 'Screen Rate': '44.6%', Target: '60.0%', Gap: '-15.4pp', 'Screens Completed': '48,200', 'CBO Referrals': '14,800' },
      { Quarter: 'Q1 2025', 'Screen Rate': '48.6%', Target: '60.0%', Gap: '-11.4pp', 'Screens Completed': '54,600', 'CBO Referrals': '18,400' },
    ],
    [
      { type: 'positive', text: 'SDOH screening rate up 20.2pp in 5 quarters — strong improvement trajectory toward 60% target.' },
      { type: 'warning', text: 'Still 11.4pp below DHCS 60% target for Dec 2025 — accelerated provider training planned.' },
    ],
  ),
  'table-0': d(
    'SDOH & Equity — Complete Dashboard',
    'Full SDOH screening and health equity performance dashboard',
    CHART_COLORS.chart1,
    [
      { label: 'Total Metrics', value: '24' },
      { label: 'On Track', value: '16' },
      { label: 'Watch', value: '5' },
      { label: 'Action Needed', value: '3' },
    ],
    ['Metric', 'Domain', 'Value', 'Target', 'Status', 'Priority'],
    [
      { Metric: 'SDOH Screening Rate', Domain: 'SDOH', Value: '48.6%', Target: '60.0%', Status: 'Watch', Priority: 'High' },
      { Metric: 'Closed-Loop Referral', Domain: 'SDOH', Value: '62.8%', Target: '70.0%', Status: 'Watch', Priority: 'High' },
      { Metric: 'Equity Gap Reduction', Domain: 'Equity', Value: '9/12 narrowing', Target: '12/12', Status: 'On Track', Priority: 'Standard' },
      { Metric: 'Interpreter Availability', Domain: 'Language', Value: '98.4%', Target: '95.0%', Status: 'Above', Priority: 'Standard' },
      { Metric: 'LEP Member Satisfaction', Domain: 'Language', Value: '4.2/5', Target: '3.8/5', Status: 'Above', Priority: 'Standard' },
      { Metric: 'CBO Network Capacity', Domain: 'SDOH', Value: '142 partners', Target: '120', Status: 'Above', Priority: 'Standard' },
    ],
    [
      { type: 'positive', text: '16 of 24 SDOH/equity metrics on track — language access metrics strongest performers.' },
      { type: 'warning', text: 'SDOH screening and closed-loop referral rates still ramping toward DHCS targets.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   REGULATORY & COMPLIANCE (Network Adequacy / Geo Access / DHCS Audit / DMHC / TAT / Grievance / PNA / Encounter Data)
   ═══════════════════════════════════════════════════════════════ */
const caRegDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Network Adequacy (CA) — Compliance',
    'DHCS/DMHC network adequacy standards compliance status',
    CHART_COLORS.muted,
    [
      { label: 'Provider Types', value: '18' },
      { label: 'Meeting Standard', value: '16/18' },
      { label: 'Compliance %', value: '88.9%' },
      { label: 'Exception Filed', value: '2' },
    ],
    ['Provider Type', 'Standard', 'Actual', 'Status', 'Counties Met', 'Exception'],
    [
      { 'Provider Type': 'PCP — Adult', Standard: '10 mi / 30 min', Actual: '8.2 mi / 22 min', Status: 'Met', 'Counties Met': '24/24', Exception: 'None' },
      { 'Provider Type': 'PCP — Pediatric', Standard: '10 mi / 30 min', Actual: '7.8 mi / 20 min', Status: 'Met', 'Counties Met': '24/24', Exception: 'None' },
      { 'Provider Type': 'OB/GYN', Standard: '15 mi / 30 min', Actual: '12.4 mi / 26 min', Status: 'Met', 'Counties Met': '22/24', Exception: '2 rural' },
      { 'Provider Type': 'Behavioral Health', Standard: '15 mi / 30 min', Actual: '14.2 mi / 28 min', Status: 'Met', 'Counties Met': '21/24', Exception: '3 rural' },
      { 'Provider Type': 'Cardiology', Standard: '15 mi / 30 min', Actual: '18.6 mi / 34 min', Status: 'Exception', 'Counties Met': '20/24', Exception: '4 rural' },
      { 'Provider Type': 'Dermatology', Standard: '15 mi / 30 min', Actual: '20.2 mi / 38 min', Status: 'Exception', 'Counties Met': '18/24', Exception: '6 rural' },
    ],
    [
      { type: 'positive', text: '16 of 18 provider types meeting CA network adequacy standards across all service areas.' },
      { type: 'warning', text: 'Cardiology and Dermatology have rural county exceptions — telehealth access plans in place.' },
    ],
  ),
  'kpi-1': d(
    'Geographic Access — Analysis',
    'Member geographic access to providers across CA service areas',
    CHART_COLORS.muted,
    [
      { label: 'Service Areas', value: '24 counties' },
      { label: 'Urban Compliance', value: '100%' },
      { label: 'Rural Compliance', value: '82.4%' },
      { label: 'Telehealth Coverage', value: '96.8%' },
    ],
    ['County Type', 'Members', 'PCP Access', 'Specialist Access', 'BH Access', 'Overall Score'],
    [
      { 'County Type': 'Urban Core', Members: '284,000', 'PCP Access': '98.4%', 'Specialist Access': '96.2%', 'BH Access': '94.8%', 'Overall Score': '96.5%' },
      { 'County Type': 'Urban Suburban', Members: '86,000', 'PCP Access': '96.8%', 'Specialist Access': '92.4%', 'BH Access': '90.2%', 'Overall Score': '93.1%' },
      { 'County Type': 'Rural Adjacent', Members: '28,000', 'PCP Access': '92.4%', 'Specialist Access': '82.6%', 'BH Access': '78.4%', 'Overall Score': '84.5%' },
      { 'County Type': 'Rural Remote', Members: '8,400', 'PCP Access': '84.2%', 'Specialist Access': '68.4%', 'BH Access': '62.8%', 'Overall Score': '71.8%' },
      { 'County Type': 'Frontier', Members: '5,600', 'PCP Access': '78.6%', 'Specialist Access': '56.2%', 'BH Access': '52.4%', 'Overall Score': '62.4%' },
    ],
    [
      { type: 'positive', text: 'Urban areas at 96.5% overall access — exceeding all DHCS standards.' },
      { type: 'warning', text: 'Rural/frontier areas face specialist and BH access gaps — telehealth and mobile clinics deployed.' },
    ],
  ),
  'kpi-2': d(
    'DHCS Medical Audit — Results',
    'DHCS medical audit findings and corrective action plan status',
    CHART_COLORS.muted,
    [
      { label: 'Audit Period', value: 'FY2024-25' },
      { label: 'Findings', value: '8' },
      { label: 'Critical', value: '0' },
      { label: 'CAP Status', value: '6/8 closed' },
    ],
    ['Finding', 'Category', 'Severity', 'CAP Filed', 'Due Date', 'Status'],
    [
      { Finding: 'UM Auth Timeliness', Category: 'Utilization Mgmt', Severity: 'Minor', 'CAP Filed': 'Sep 2024', 'Due Date': 'Dec 2024', Status: 'Closed' },
      { Finding: 'Grievance Response Time', Category: 'Member Rights', Severity: 'Minor', 'CAP Filed': 'Sep 2024', 'Due Date': 'Dec 2024', Status: 'Closed' },
      { Finding: 'Provider Directory Accuracy', Category: 'Access', Severity: 'Moderate', 'CAP Filed': 'Oct 2024', 'Due Date': 'Mar 2025', Status: 'Open' },
      { Finding: 'Delegation Oversight', Category: 'Quality', Severity: 'Minor', 'CAP Filed': 'Sep 2024', 'Due Date': 'Dec 2024', Status: 'Closed' },
      { Finding: 'SDOH Data Capture', Category: 'Population Health', Severity: 'Minor', 'CAP Filed': 'Oct 2024', 'Due Date': 'Jun 2025', Status: 'Open' },
      { Finding: 'Credentialing Timeliness', Category: 'Provider', Severity: 'Minor', 'CAP Filed': 'Sep 2024', 'Due Date': 'Dec 2024', Status: 'Closed' },
    ],
    [
      { type: 'positive', text: 'Zero critical findings in DHCS FY2024-25 medical audit — 6 of 8 findings already closed.' },
      { type: 'neutral', text: '2 remaining open findings (Provider Directory, SDOH Data) on track for closure by due dates.' },
    ],
  ),
  'kpi-3': d(
    'DMHC Routine Survey — Status',
    'Department of Managed Health Care routine survey compliance and results',
    CHART_COLORS.muted,
    [
      { label: 'Last Survey', value: 'Jun 2024' },
      { label: 'Deficiencies', value: '4' },
      { label: 'Corrected', value: '3/4' },
      { label: 'Next Survey', value: 'Jun 2027' },
    ],
    ['Deficiency', 'Category', 'Severity', 'Corrected', 'Date Closed', 'Status'],
    [
      { Deficiency: 'UM Decision Notification', Category: 'UM', Severity: 'Minor', Corrected: 'Yes', 'Date Closed': 'Sep 2024', Status: 'Closed' },
      { Deficiency: 'Language Access Documentation', Category: 'Cultural/Ling', Severity: 'Minor', Corrected: 'Yes', 'Date Closed': 'Oct 2024', Status: 'Closed' },
      { Deficiency: 'Continuity of Care Process', Category: 'Access', Severity: 'Moderate', Corrected: 'Yes', 'Date Closed': 'Dec 2024', Status: 'Closed' },
      { Deficiency: 'QI Committee Documentation', Category: 'Quality', Severity: 'Minor', Corrected: 'In Progress', 'Date Closed': 'Est. Mar 2025', Status: 'Open' },
    ],
    [
      { type: 'positive', text: '3 of 4 DMHC deficiencies corrected — no major or critical findings.' },
      { type: 'neutral', text: 'QI Committee documentation improvement in progress — expected closure Mar 2025.' },
    ],
  ),
  'chart-0': d(
    'TAT Compliance — Turnaround Times',
    'Turnaround time compliance for key operational processes',
    CHART_COLORS.muted,
    [
      { label: 'Overall TAT', value: '94.2%' },
      { label: 'UM Decisions', value: '96.8%' },
      { label: 'Claims', value: '98.4%' },
      { label: 'Grievances', value: '92.6%' },
    ],
    ['Process', 'TAT Standard', 'Compliance %', 'Avg TAT', 'Target', 'Trend'],
    [
      { Process: 'UM — Urgent Auth', 'TAT Standard': '72 hours', 'Compliance %': '98.2%', 'Avg TAT': '18 hrs', Target: '95%', Trend: '+1.2pp YoY' },
      { Process: 'UM — Routine Auth', 'TAT Standard': '5 bus days', 'Compliance %': '96.8%', 'Avg TAT': '3.2 days', Target: '95%', Trend: '+0.8pp YoY' },
      { Process: 'Claims — Clean', 'TAT Standard': '30 cal days', 'Compliance %': '98.4%', 'Avg TAT': '12 days', Target: '95%', Trend: '+0.4pp YoY' },
      { Process: 'Claims — Contested', 'TAT Standard': '60 cal days', 'Compliance %': '96.2%', 'Avg TAT': '38 days', Target: '95%', Trend: '+1.0pp YoY' },
      { Process: 'Grievance Resolution', 'TAT Standard': '30 cal days', 'Compliance %': '92.6%', 'Avg TAT': '22 days', Target: '95%', Trend: '+2.4pp YoY' },
      { Process: 'Appeal Resolution', 'TAT Standard': '30 cal days', 'Compliance %': '94.8%', 'Avg TAT': '18 days', Target: '95%', Trend: '+1.6pp YoY' },
    ],
    [
      { type: 'positive', text: 'UM and Claims TAT compliance exceeding 95% target across all categories.' },
      { type: 'warning', text: 'Grievance resolution TAT at 92.6% — below 95% standard, staffing augmentation in Q2.' },
    ],
  ),
  'chart-1': d(
    'Grievance & Appeal Rates — Trends',
    'Member grievance and appeal rate trending and root cause analysis',
    CHART_COLORS.muted,
    [
      { label: 'Grievance Rate', value: '4.2/1K' },
      { label: 'Appeal Rate', value: '1.8/1K' },
      { label: 'Overturn Rate', value: '28.4%' },
      { label: 'State Avg Griev', value: '5.1/1K' },
    ],
    ['Category', 'Volume', 'Rate/1K', 'Prior Year', 'Change', 'Top Root Cause'],
    [
      { Category: 'Quality of Care', Volume: '420', 'Rate/1K': '1.02', 'Prior Year': '1.18', Change: '-13.6%', 'Top Root Cause': 'Wait times' },
      { Category: 'Access/Availability', Volume: '380', 'Rate/1K': '0.92', 'Prior Year': '1.04', Change: '-11.5%', 'Top Root Cause': 'Specialist access' },
      { Category: 'Billing/Financial', Volume: '340', 'Rate/1K': '0.82', 'Prior Year': '0.78', Change: '+5.1%', 'Top Root Cause': 'Balance billing' },
      { Category: 'Customer Service', Volume: '280', 'Rate/1K': '0.68', 'Prior Year': '0.82', Change: '-17.1%', 'Top Root Cause': 'Hold times' },
      { Category: 'UM Decisions', Volume: '310', 'Rate/1K': '0.75', 'Prior Year': '0.86', Change: '-12.8%', 'Top Root Cause': 'Prior auth denials' },
    ],
    [
      { type: 'positive', text: 'Overall grievance rate at 4.2/1K — below state average of 5.1/1K and trending down.' },
      { type: 'warning', text: 'Billing/Financial grievances increased 5.1% — balance billing education outreach planned.' },
    ],
  ),
  'table-0': d(
    'Regulatory & Compliance — Full Dashboard',
    'Complete regulatory compliance status across DHCS, DMHC, and CMS requirements',
    CHART_COLORS.muted,
    [
      { label: 'Total Requirements', value: '48' },
      { label: 'Compliant', value: '44' },
      { label: 'CAP Active', value: '3' },
      { label: 'Watch', value: '1' },
    ],
    ['Requirement', 'Regulator', 'Standard', 'Status', 'Last Review', 'Next Review'],
    [
      { Requirement: 'Network Adequacy', Regulator: 'DHCS', Standard: 'CA Title 22', Status: 'Compliant', 'Last Review': 'Mar 2025', 'Next Review': 'Mar 2026' },
      { Requirement: 'Claims TAT', Regulator: 'DMHC', Standard: 'H&S Code 1371', Status: 'Compliant', 'Last Review': 'Jun 2024', 'Next Review': 'Jun 2027' },
      { Requirement: 'UM Standards', Regulator: 'DHCS/DMHC', Standard: 'URAC/NCQA', Status: 'Compliant', 'Last Review': 'Sep 2024', 'Next Review': 'Sep 2025' },
      { Requirement: 'Provider Directory', Regulator: 'DMHC/DHCS', Standard: 'SB 137', Status: 'CAP Active', 'Last Review': 'Oct 2024', 'Next Review': 'Mar 2025' },
      { Requirement: 'Grievance Standards', Regulator: 'DMHC', Standard: '28 CCR 1300.68', Status: 'Watch', 'Last Review': 'Jun 2024', 'Next Review': 'Jun 2027' },
      { Requirement: 'Encounter Data', Regulator: 'DHCS', Standard: 'APL 22-014', Status: 'Compliant', 'Last Review': 'Jan 2025', 'Next Review': 'Jan 2026' },
    ],
    [
      { type: 'positive', text: '44 of 48 regulatory requirements fully compliant — strong compliance posture.' },
      { type: 'neutral', text: 'Provider directory accuracy is sole active CAP — remediation plan submitted to DHCS.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   CARE GAPS (Dashboard / By Measure / Outreach / IRA / CHW)
   ═══════════════════════════════════════════════════════════════ */
const caGapsDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Gap Closure Dashboard — Summary',
    'Medi-Cal quality care gap closure overview and tracking',
    CHART_COLORS.chart2,
    [
      { label: 'Total Open Gaps', value: '184,200' },
      { label: 'Closed YTD', value: '92,400' },
      { label: 'Closure Rate', value: '33.4%' },
      { label: 'Projected EOY', value: '52.8%' },
    ],
    ['Domain', 'Open Gaps', 'Closed YTD', 'Closure %', 'Target', 'Projected EOY'],
    [
      { Domain: 'Preventive', 'Open Gaps': '48,200', 'Closed YTD': '26,400', 'Closure %': '35.4%', Target: '55.0%', 'Projected EOY': '54.8%' },
      { Domain: 'Chronic Disease', 'Open Gaps': '42,600', 'Closed YTD': '18,200', 'Closure %': '29.9%', Target: '50.0%', 'Projected EOY': '48.2%' },
      { Domain: 'Maternal/Child', 'Open Gaps': '28,400', 'Closed YTD': '16,800', 'Closure %': '37.1%', Target: '58.0%', 'Projected EOY': '56.4%' },
      { Domain: 'Behavioral Health', 'Open Gaps': '36,200', 'Closed YTD': '14,600', 'Closure %': '28.7%', Target: '48.0%', 'Projected EOY': '46.2%' },
      { Domain: 'Pediatric', 'Open Gaps': '28,800', 'Closed YTD': '16,400', 'Closure %': '36.3%', Target: '56.0%', 'Projected EOY': '55.0%' },
    ],
    [
      { type: 'positive', text: 'YTD closure rate at 33.4% — on pace for 52.8% projected end-of-year closure.' },
      { type: 'warning', text: 'Behavioral health gaps showing slowest closure at 28.7% — provider capacity constraints.' },
    ],
  ),
  'kpi-1': d(
    'Gaps by Measure — Prioritized List',
    'Individual measure gap counts and closure tracking',
    CHART_COLORS.chart2,
    [
      { label: 'Measures Tracked', value: '28' },
      { label: 'Avg Closure', value: '33.4%' },
      { label: 'Best Closure', value: 'PPC 42.6%' },
      { label: 'Worst Closure', value: 'Dental 18.2%' },
    ],
    ['Measure', 'Eligible', 'Open Gaps', 'Closed', 'Closure %', 'Priority'],
    [
      { Measure: 'BCS', Eligible: '62,400', 'Open Gaps': '23,600', Closed: '8,400', 'Closure %': '26.2%', Priority: 'High' },
      { Measure: 'Controlling BP', Eligible: '48,200', 'Open Gaps': '20,100', Closed: '6,800', 'Closure %': '25.3%', Priority: 'High' },
      { Measure: 'Well-Child 15m', Eligible: '24,600', 'Open Gaps': '7,650', Closed: '4,200', 'Closure %': '35.4%', Priority: 'Medium' },
      { Measure: 'Prenatal Care', Eligible: '18,400', 'Open Gaps': '2,920', Closed: '2,180', 'Closure %': '42.7%', Priority: 'Standard' },
      { Measure: 'FUH 7-Day', Eligible: '8,400', 'Open Gaps': '4,900', Closed: '1,240', 'Closure %': '20.2%', Priority: 'High' },
      { Measure: 'HbA1c Control', Eligible: '36,800', 'Open Gaps': '17,600', Closed: '4,800', 'Closure %': '21.4%', Priority: 'High' },
    ],
    [
      { type: 'positive', text: 'Prenatal care showing highest closure rate at 42.7% — strong outreach effectiveness.' },
      { type: 'warning', text: 'FUH 7-Day and HbA1c Control below 22% closure — structural access barriers identified.' },
    ],
  ),
  'kpi-2': d(
    'Outreach & Campaigns — Effectiveness',
    'Gap closure outreach campaign performance and member engagement',
    CHART_COLORS.chart2,
    [
      { label: 'Campaigns Active', value: '14' },
      { label: 'Members Reached', value: '124,600' },
      { label: 'Response Rate', value: '28.4%' },
      { label: 'Conversion Rate', value: '42.6%' },
    ],
    ['Campaign', 'Target Pop', 'Outreaches', 'Responses', 'Response %', 'Gaps Closed'],
    [
      { Campaign: 'BCS Mammography', 'Target Pop': '23,600', Outreaches: '18,400', Responses: '5,800', 'Response %': '31.5%', 'Gaps Closed': '2,640' },
      { Campaign: 'HbA1c Lab Reminder', 'Target Pop': '17,600', Outreaches: '14,200', Responses: '3,600', 'Response %': '25.4%', 'Gaps Closed': '1,480' },
      { Campaign: 'Well-Child Visit', 'Target Pop': '7,650', Outreaches: '6,800', Responses: '2,400', 'Response %': '35.3%', 'Gaps Closed': '1,200' },
      { Campaign: 'Prenatal Engagement', 'Target Pop': '2,920', Outreaches: '2,840', Responses: '1,120', 'Response %': '39.4%', 'Gaps Closed': '680' },
      { Campaign: 'Depression Screening', 'Target Pop': '12,400', Outreaches: '10,200', Responses: '2,800', 'Response %': '27.5%', 'Gaps Closed': '1,420' },
    ],
    [
      { type: 'positive', text: 'Prenatal engagement campaign has highest response rate at 39.4% — personalized outreach effective.' },
      { type: 'neutral', text: '14 active campaigns reaching 124,600 members — multi-channel (text, call, mail) approach.' },
    ],
  ),
  'kpi-3': d(
    'IRA / Annual Visit Outreach — Performance',
    'Initiation and engagement of alcohol/drug dependence treatment and annual visit outreach',
    CHART_COLORS.chart2,
    [
      { label: 'IRA Eligible', value: '82,400' },
      { label: 'Visits Completed', value: '48,600' },
      { label: 'Completion Rate', value: '59.0%' },
      { label: 'Outreach ROI', value: '3.2x' },
    ],
    ['Outreach Channel', 'Sent', 'Responded', 'Scheduled', 'Completed', 'Conversion %'],
    [
      { 'Outreach Channel': 'Text/SMS', Sent: '62,400', Responded: '18,200', Scheduled: '12,400', Completed: '9,800', 'Conversion %': '15.7%' },
      { 'Outreach Channel': 'Phone Call', Sent: '28,400', Responded: '8,600', Scheduled: '6,200', Completed: '5,400', 'Conversion %': '19.0%' },
      { 'Outreach Channel': 'Mail', Sent: '82,400', Responded: '6,400', Scheduled: '4,200', Completed: '3,200', 'Conversion %': '3.9%' },
      { 'Outreach Channel': 'Patient Portal', Sent: '34,200', Responded: '10,800', Scheduled: '8,400', Completed: '7,200', 'Conversion %': '21.1%' },
      { 'Outreach Channel': 'CHW In-Person', Sent: '4,800', Responded: '2,400', Scheduled: '2,100', Completed: '1,860', 'Conversion %': '38.8%' },
    ],
    [
      { type: 'positive', text: 'CHW in-person outreach shows highest conversion at 38.8% — highest ROI per contact.' },
      { type: 'neutral', text: 'Patient portal second highest at 21.1% conversion — digital engagement growing.' },
    ],
  ),
  'chart-0': d(
    'CHW & Promotora Outreach — Impact',
    'Community health worker and promotora program outreach effectiveness',
    CHART_COLORS.chart2,
    [
      { label: 'CHW Staff', value: '86' },
      { label: 'Members Engaged', value: '12,400' },
      { label: 'Gaps Closed', value: '4,820' },
      { label: 'Cost per Close', value: '$42' },
    ],
    ['CHW Program', 'Staff', 'Members', 'Contacts', 'Gaps Closed', 'Cost/Gap Closed'],
    [
      { 'CHW Program': 'Maternal Health Promotoras', Staff: '18', Members: '2,840', Contacts: '8,400', 'Gaps Closed': '1,420', 'Cost/Gap Closed': '$38' },
      { 'CHW Program': 'Chronic Disease CHWs', Staff: '24', Members: '3,600', Contacts: '10,200', 'Gaps Closed': '1,240', 'Cost/Gap Closed': '$48' },
      { 'CHW Program': 'Pediatric Outreach', Staff: '16', Members: '2,400', Contacts: '6,800', 'Gaps Closed': '960', 'Cost/Gap Closed': '$36' },
      { 'CHW Program': 'BH Navigation', Staff: '14', Members: '1,860', Contacts: '5,400', 'Gaps Closed': '620', 'Cost/Gap Closed': '$54' },
      { 'CHW Program': 'SDOH Navigation', Staff: '14', Members: '1,700', Contacts: '4,800', 'Gaps Closed': '580', 'Cost/Gap Closed': '$46' },
    ],
    [
      { type: 'positive', text: 'CHW program closing gaps at $42 avg cost — significantly lower than traditional outreach at $86.' },
      { type: 'neutral', text: 'Maternal Health Promotoras most productive with 1,420 gaps closed at $38 each.' },
    ],
  ),
  'chart-1': d(
    'Gap Closure Velocity — Monthly Trend',
    'Monthly gap closure rate trending and seasonal patterns',
    CHART_COLORS.chart2,
    [
      { label: 'Monthly Avg', value: '12,600' },
      { label: 'Best Month', value: 'Oct — 16,400' },
      { label: 'Worst Month', value: 'Jan — 8,200' },
      { label: 'Acceleration', value: '+18% YoY' },
    ],
    ['Month', 'Gaps Closed', 'Cumulative', 'Cum %', 'Run Rate', 'Projection'],
    [
      { Month: 'Jul 2024', 'Gaps Closed': '8,200', Cumulative: '8,200', 'Cum %': '4.5%', 'Run Rate': '98,400/yr', Projection: '53.4%' },
      { Month: 'Oct 2024', 'Gaps Closed': '16,400', Cumulative: '42,800', 'Cum %': '23.2%', 'Run Rate': '128,400/yr', Projection: '56.2%' },
      { Month: 'Jan 2025', 'Gaps Closed': '10,600', Cumulative: '68,200', 'Cum %': '37.0%', 'Run Rate': '112,200/yr', Projection: '52.4%' },
      { Month: 'Mar 2025', 'Gaps Closed': '12,200', Cumulative: '92,400', 'Cum %': '50.2%', 'Run Rate': '108,000/yr', Projection: '52.8%' },
      { Month: 'Jun 2025 Proj', 'Gaps Closed': '14,800', Cumulative: '136,400', 'Cum %': '74.1%', 'Run Rate': '118,200/yr', Projection: '54.2%' },
    ],
    [
      { type: 'positive', text: 'Gap closure accelerating — October peak at 16,400 driven by HEDIS season outreach surge.' },
      { type: 'neutral', text: 'Seasonal pattern: closure dips in winter, peaks Sep-Nov ahead of HEDIS measurement year end.' },
    ],
  ),
  'table-0': d(
    'Care Gaps — Full Inventory',
    'Complete care gap inventory with closure status by measure and priority',
    CHART_COLORS.chart2,
    [
      { label: 'Total Measures', value: '28' },
      { label: 'Total Open Gaps', value: '184,200' },
      { label: 'High Priority', value: '8 measures' },
      { label: 'Projected Closure', value: '52.8%' },
    ],
    ['Measure', 'Domain', 'Open Gaps', 'Closure %', 'Priority', 'Campaign Active'],
    [
      { Measure: 'BCS', Domain: 'Preventive', 'Open Gaps': '23,600', 'Closure %': '26.2%', Priority: 'High', 'Campaign Active': 'Yes' },
      { Measure: 'CBP', Domain: 'Chronic', 'Open Gaps': '20,100', 'Closure %': '25.3%', Priority: 'High', 'Campaign Active': 'Yes' },
      { Measure: 'HbA1c Control', Domain: 'Chronic', 'Open Gaps': '17,600', 'Closure %': '21.4%', Priority: 'High', 'Campaign Active': 'Yes' },
      { Measure: 'Well-Child 15m', Domain: 'Pediatric', 'Open Gaps': '7,650', 'Closure %': '35.4%', Priority: 'Medium', 'Campaign Active': 'Yes' },
      { Measure: 'Adolescent Well-Care', Domain: 'Pediatric', 'Open Gaps': '21,780', 'Closure %': '30.8%', Priority: 'Medium', 'Campaign Active': 'Yes' },
      { Measure: 'FUH 7-Day', Domain: 'Behavioral', 'Open Gaps': '4,900', 'Closure %': '20.2%', Priority: 'High', 'Campaign Active': 'Yes' },
      { Measure: 'Prenatal Care', Domain: 'Maternal', 'Open Gaps': '2,920', 'Closure %': '42.7%', Priority: 'Standard', 'Campaign Active': 'Yes' },
    ],
    [
      { type: 'positive', text: 'All high-priority measures have active gap closure campaigns with multi-channel outreach.' },
      { type: 'warning', text: 'FUH 7-Day lowest closure rate at 20.2% — discharge planning workflow redesign in progress.' },
    ],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   EXPORT — Map every CA program ID to its shared drill data
   ═══════════════════════════════════════════════════════════════ */
export const CALIFORNIA_DRILL_DATA: Record<string, Record<string, DrillDetail>> = {
  /* Managed Care Accountability */
  'ca-mcas':            caManagedCareDrill,
  'ca-mpla':            caManagedCareDrill,
  'ca-auto-assignment': caManagedCareDrill,
  'ca-dhcs-dashboard':  caManagedCareDrill,
  'ca-plan-comparison': caManagedCareDrill,

  /* CalAIM */
  'ca-ecm':              caCalaimDrill,
  'ca-community-supports': caCalaimDrill,
  'ca-pop-health-mgmt':  caCalaimDrill,
  'ca-bhqip':            caCalaimDrill,
  'ca-qip-measures':     caCalaimDrill,

  /* HEDIS */
  'ca-hedis-current':    caHedisDrill,
  'ca-hedis-trending':   caHedisDrill,
  'ca-hedis-hybrid':     caHedisDrill,
  'ca-p4p-hedis':        caHedisDrill,

  /* Maternal & Child Health */
  'ca-prenatal-postpartum': caMaternalDrill,
  'ca-ccs':                 caMaternalDrill,
  'ca-well-child':          caMaternalDrill,
  'ca-adolescent-well':     caMaternalDrill,
  'ca-developmental-screen': caMaternalDrill,
  'ca-bfi':                 caMaternalDrill,

  /* Behavioral Health */
  'ca-smhs':              caBhDrill,
  'ca-dmc-ods':           caBhDrill,
  'ca-bh-incentive':      caBhDrill,
  'ca-mhp-performance':   caBhDrill,
  'ca-screening-referral': caBhDrill,

  /* LTSS & Duals */
  'ca-dsnp':             caLtssDrill,
  'ca-calmediconnect':   caLtssDrill,
  'ca-ihss':             caLtssDrill,
  'ca-ltss-assessment':  caLtssDrill,
  'ca-nf-diversion':     caLtssDrill,

  /* SDOH & Health Equity */
  'ca-sdoh-screening':   caSdohDrill,
  'ca-equity-measures':  caSdohDrill,
  'ca-language-access':  caSdohDrill,

  /* Regulatory & Compliance */
  'ca-network-adequacy': caRegDrill,
  'ca-geo-access':       caRegDrill,
  'ca-dhcs-audit':       caRegDrill,
  'ca-dmhc-survey':      caRegDrill,
  'ca-tat-compliance':   caRegDrill,
  'ca-grievance-appeal': caRegDrill,
  'ca-pna':              caRegDrill,
  'ca-encounter-data':   caRegDrill,

  /* Care Gaps */
  'ca-gaps-dashboard':   caGapsDrill,
  'ca-gaps-by-measure':  caGapsDrill,
  'ca-gaps-outreach':    caGapsDrill,
  'ca-ira-outreach':     caGapsDrill,
  'ca-chw-outreach':     caGapsDrill,
};
