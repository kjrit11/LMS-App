import { COLORS, CHART_COLORS } from './tokens';
import type { DrillDetail } from '@/types';

/* helper to build a quick drill detail — mirrors navDrillData.ts */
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
   HEDIS (Medicaid)
   ═══════════════════════════════════════════════════════════════ */
const mcaidHedisDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Medicaid HEDIS Composite Rate', 'MY2025 weighted composite across 24 measures — 187K members', CHART_COLORS.chart2,
    [{ label: 'Composite Rate', value: '64.8%' }, { label: 'NCQA 50th', value: '61.4%' }, { label: 'Above 50th By', value: '+3.4pp' }, { label: 'Measures Reported', value: '24' }],
    ['Measure', 'Current Rate', 'NCQA 50th', 'Gap', 'Trend', 'Status'],
    [
      { Measure: 'Well-Child 15-30mo (W30)', 'Current Rate': '58.4%', 'NCQA 50th': '65.0%', Gap: '-6.6pp', Trend: 'Improving', Status: 'at-risk' },
      { Measure: 'Prenatal Care (PPC-Pre)', 'Current Rate': '74.2%', 'NCQA 50th': '80.0%', Gap: '-5.8pp', Trend: 'Improving', Status: 'at-risk' },
      { Measure: 'FUH 30-Day', 'Current Rate': '42.1%', 'NCQA 50th': '50.0%', Gap: '-7.9pp', Trend: 'Flat', Status: 'at-risk' },
      { Measure: 'CIS Combo 10', 'Current Rate': '61.8%', 'NCQA 50th': '68.0%', Gap: '-6.2pp', Trend: 'Improving', Status: 'at-risk' },
      { Measure: 'CBP — Controlling BP', 'Current Rate': '55.3%', 'NCQA 50th': '58.0%', Gap: '-2.7pp', Trend: 'Improving', Status: 'watch' },
      { Measure: 'CDC A1c Control (<8%)', 'Current Rate': '49.6%', 'NCQA 50th': '52.0%', Gap: '-2.4pp', Trend: 'Stable', Status: 'watch' },
    ],
    [{ type: 'positive', text: 'Composite rate of 64.8% exceeds NCQA 50th percentile by 3.4pp — strongest Medicaid HEDIS performance in 3 years.' }, { type: 'warning', text: 'FUH 30-Day and W30 remain largest gaps; targeted outreach campaigns launched Q2.' }],
  ),
  'kpi-1': d(
    'Measures at Goal', 'Measures meeting or exceeding NCQA 50th percentile benchmarks', CHART_COLORS.chart1,
    [{ label: 'At Goal', value: '14/24' }, { label: 'Near Goal (within 2pp)', value: '4' }, { label: 'Below Goal', value: '6' }, { label: 'Improved YoY', value: '18' }],
    ['Measure', 'Rate', 'Goal', 'Surplus', 'Domain', 'Status'],
    [
      { Measure: 'AAP — Adult Access', Rate: '82.1%', Goal: '78.0%', Surplus: '+4.1pp', Domain: 'Access', Status: 'exceeding' },
      { Measure: 'AWC — Well-Child 3-21', Rate: '69.4%', Goal: '66.0%', Surplus: '+3.4pp', Domain: 'Prevention', Status: 'exceeding' },
      { Measure: 'PPC-Post — Postpartum', Rate: '76.8%', Goal: '74.0%', Surplus: '+2.8pp', Domain: 'Maternal', Status: 'exceeding' },
      { Measure: 'AMM Acute Phase', Rate: '62.7%', Goal: '60.0%', Surplus: '+2.7pp', Domain: 'BH', Status: 'exceeding' },
      { Measure: 'SPC — Spirometry', Rate: '58.2%', Goal: '56.0%', Surplus: '+2.2pp', Domain: 'Respiratory', Status: 'exceeding' },
      { Measure: 'BCS — Breast Cancer', Rate: '55.9%', Goal: '54.0%', Surplus: '+1.9pp', Domain: 'Prevention', Status: 'at-goal' },
    ],
    [{ type: 'positive', text: '14 of 24 measures now at or above NCQA 50th — up from 11 in prior year.' }, { type: 'neutral', text: '4 additional measures within 2pp of goal, indicating further momentum.' }],
  ),
  'kpi-2': d(
    'Open Care Gaps — Medicaid HEDIS', 'Total open gaps across all reported measures', CHART_COLORS.chart5,
    [{ label: 'Total Open Gaps', value: '68.4K' }, { label: 'Prior Year', value: '81.2K' }, { label: 'Reduction', value: '-15.8%' }, { label: 'Closure Rate', value: '28.6%' }],
    ['Domain', 'Open Gaps', 'Prior Yr', 'Change', 'Top Measure', 'Status'],
    [
      { Domain: 'Prevention', 'Open Gaps': '18,200', 'Prior Yr': '22,400', Change: '-18.8%', 'Top Measure': 'BCS', Status: 'improving' },
      { Domain: 'Behavioral Health', 'Open Gaps': '14,600', 'Prior Yr': '16,100', Change: '-9.3%', 'Top Measure': 'FUH', Status: 'watch' },
      { Domain: 'Maternal/Child', 'Open Gaps': '12,800', 'Prior Yr': '15,500', Change: '-17.4%', 'Top Measure': 'W30', Status: 'improving' },
      { Domain: 'Chronic', 'Open Gaps': '11,400', 'Prior Yr': '13,800', Change: '-17.4%', 'Top Measure': 'CBP', Status: 'improving' },
      { Domain: 'Access/Utilization', 'Open Gaps': '11,400', 'Prior Yr': '13,400', Change: '-14.9%', 'Top Measure': 'AAP', Status: 'improving' },
    ],
    [{ type: 'positive', text: 'Total open gaps down 15.8% YoY — strongest year-over-year reduction on record for Medicaid.' }, { type: 'warning', text: 'Behavioral Health domain shows slowest gap closure at 9.3% — FUH driving most of the gap.' }],
  ),
  'kpi-3': d(
    'Gap Closure Rate — Medicaid', 'Percentage of eligible gaps closed to date in MY2025', CHART_COLORS.chart1,
    [{ label: 'Closure Rate', value: '28.6%' }, { label: 'Prior Year', value: '22.4%' }, { label: 'YoY Gain', value: '+6.2pp' }, { label: 'Projected EOY', value: '48.2%' }],
    ['Domain', 'Closure Rate', 'Prior Yr', 'Improvement', 'Best Measure', 'Status'],
    [
      { Domain: 'Access/Utilization', 'Closure Rate': '38.4%', 'Prior Yr': '31.0%', Improvement: '+7.4pp', 'Best Measure': 'AAP', Status: 'exceeding' },
      { Domain: 'Prevention', 'Closure Rate': '30.2%', 'Prior Yr': '24.8%', Improvement: '+5.4pp', 'Best Measure': 'BCS', Status: 'on-track' },
      { Domain: 'Maternal/Child', 'Closure Rate': '28.9%', 'Prior Yr': '22.0%', Improvement: '+6.9pp', 'Best Measure': 'PPC', Status: 'on-track' },
      { Domain: 'Chronic', 'Closure Rate': '26.1%', 'Prior Yr': '20.6%', Improvement: '+5.5pp', 'Best Measure': 'CBP', Status: 'on-track' },
      { Domain: 'Behavioral Health', 'Closure Rate': '18.4%', 'Prior Yr': '14.2%', Improvement: '+4.2pp', 'Best Measure': 'AMM', Status: 'at-risk' },
    ],
    [{ type: 'positive', text: 'Overall closure rate up 6.2pp from prior year — driven by expanded CHW outreach and IVR campaigns.' }, { type: 'warning', text: 'BH domain closure rate lags at 18.4%; workflow automation and warm handoff protocols in deployment.' }],
  ),
  'chart-0': d(
    'HEDIS Rate by Domain — Medicaid', 'Current year domain-level rates vs NCQA benchmarks', CHART_COLORS.chart2,
    [{ label: 'Domains', value: '6' }, { label: 'Above Benchmark', value: '4' }, { label: 'Below Benchmark', value: '2' }, { label: 'Avg Surplus', value: '+2.1pp' }],
    ['Domain', 'Current Rate', 'NCQA 50th', 'Gap', 'Measures', 'Trajectory'],
    [
      { Domain: 'Access', 'Current Rate': '78.0%', 'NCQA 50th': '74.0%', Gap: '+4.0pp', Measures: 3, Trajectory: '+2.8pp/yr' },
      { Domain: 'Prevention', 'Current Rate': '62.0%', 'NCQA 50th': '60.0%', Gap: '+2.0pp', Measures: 5, Trajectory: '+3.1pp/yr' },
      { Domain: 'Maternal/Child', 'Current Rate': '71.0%', 'NCQA 50th': '70.0%', Gap: '+1.0pp', Measures: 4, Trajectory: '+2.4pp/yr' },
      { Domain: 'Chronic', 'Current Rate': '58.0%', 'NCQA 50th': '56.0%', Gap: '+2.0pp', Measures: 5, Trajectory: '+1.9pp/yr' },
      { Domain: 'Behavioral Health', 'Current Rate': '48.0%', 'NCQA 50th': '52.0%', Gap: '-4.0pp', Measures: 4, Trajectory: '+3.4pp/yr' },
      { Domain: 'Utilization', 'Current Rate': '72.0%', 'NCQA 50th': '70.0%', Gap: '+2.0pp', Measures: 3, Trajectory: '+1.2pp/yr' },
    ],
    [{ type: 'positive', text: 'Access domain strongest at 78% — 4pp above NCQA 50th percentile.' }, { type: 'warning', text: 'Behavioral Health domain 4pp below benchmark — largest domain-level gap.' }],
  ),
  'chart-1': d(
    'Monthly Gap Closure — Rolling 12mo', 'Gaps closed vs opened per month across all Medicaid HEDIS measures', CHART_COLORS.chart1,
    [{ label: 'Net Closed (12mo)', value: '12.8K' }, { label: 'Avg Monthly Close', value: '2,400' }, { label: 'Avg Monthly Open', value: '1,330' }, { label: 'Net Rate', value: '+1,070/mo' }],
    ['Month', 'Gaps Closed', 'Gaps Opened', 'Net', 'Cumulative Net', 'Status'],
    [
      { Month: 'Jul', 'Gaps Closed': '1,800', 'Gaps Opened': '1,400', Net: '+400', 'Cumulative Net': '+400', Status: 'positive' },
      { Month: 'Sep', 'Gaps Closed': '2,100', 'Gaps Opened': '1,350', Net: '+750', 'Cumulative Net': '+2,240', Status: 'positive' },
      { Month: 'Nov', 'Gaps Closed': '2,500', 'Gaps Opened': '1,280', Net: '+1,220', 'Cumulative Net': '+5,200', Status: 'positive' },
      { Month: 'Jan', 'Gaps Closed': '2,800', 'Gaps Opened': '1,200', Net: '+1,600', 'Cumulative Net': '+8,400', Status: 'positive' },
      { Month: 'Mar', 'Gaps Closed': '3,100', 'Gaps Opened': '1,150', Net: '+1,950', 'Cumulative Net': '+12,100', Status: 'positive' },
      { Month: 'May', 'Gaps Closed': '3,300', 'Gaps Opened': '1,100', Net: '+2,200', 'Cumulative Net': '+12,800', Status: 'exceeding' },
    ],
    [{ type: 'positive', text: 'Gap closure accelerating — May closures 83% higher than July baseline.' }, { type: 'neutral', text: 'New gap openings declining as preventive outreach reduces first-time gaps.' }],
  ),
  'table-0': d(
    'Measures Requiring Attention — Medicaid HEDIS', 'Measures more than 3pp below NCQA 50th percentile', CHART_COLORS.chart4,
    [{ label: 'Below 50th', value: '6' }, { label: 'Avg Gap', value: '-5.3pp' }, { label: 'Members Affected', value: '34.2K' }, { label: 'Interventions Active', value: '8' }],
    ['Measure', 'Rate', 'NCQA 50th', 'Gap', 'Root Cause', 'Intervention', 'Status'],
    [
      { Measure: 'FUH 30-Day', Rate: '42.1%', 'NCQA 50th': '50.0%', Gap: '-7.9pp', 'Root Cause': 'BH access barriers', Intervention: 'Telehealth + warm handoff', Status: 'at-risk' },
      { Measure: 'W30 Well-Child', Rate: '58.4%', 'NCQA 50th': '65.0%', Gap: '-6.6pp', 'Root Cause': 'Transportation, no-shows', Intervention: 'CHW outreach + rideshare', Status: 'improving' },
      { Measure: 'CIS Combo 10', Rate: '61.8%', 'NCQA 50th': '68.0%', Gap: '-6.2pp', 'Root Cause': 'Vaccine hesitancy', Intervention: 'Community clinics + education', Status: 'improving' },
      { Measure: 'PPC-Prenatal', Rate: '74.2%', 'NCQA 50th': '80.0%', Gap: '-5.8pp', 'Root Cause': 'Late enrollment', Intervention: 'Presumptive eligibility alerts', Status: 'improving' },
      { Measure: 'ADD — ADHD Follow-Up', Rate: '48.6%', 'NCQA 50th': '52.0%', Gap: '-3.4pp', 'Root Cause': 'Specialist capacity', Intervention: 'Collaborative care model', Status: 'watch' },
    ],
    [{ type: 'warning', text: 'FUH 30-Day is the largest gap at -7.9pp — behavioral health access is the primary root cause.' }, { type: 'positive', text: '4 of 6 at-risk measures showing improving trajectory in latest quarter.' }],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   CORE SET (Child, Adult, EPSDT)
   ═══════════════════════════════════════════════════════════════ */
const mcaidCoreDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Core Set Composite — Overview', 'Combined child + adult core set compliance rates for state reporting', CHART_COLORS.chart6,
    [{ label: 'Child Core %', value: '72.4%' }, { label: 'Adult Core %', value: '68.1%' }, { label: 'EPSDT Screen Rate', value: '81.6%' }, { label: 'Measures Reported', value: '36' }],
    ['Core Set', 'Measures', 'Compliant', 'Rate', 'State Target', 'Status'],
    [
      { 'Core Set': 'Child Core Set', Measures: 18, Compliant: 13, Rate: '72.2%', 'State Target': '70.0%', Status: 'meeting' },
      { 'Core Set': 'Adult Core Set', Measures: 18, Compliant: 12, Rate: '66.7%', 'State Target': '65.0%', Status: 'meeting' },
      { 'Core Set': 'EPSDT (Screen)', Measures: 5, Compliant: 4, Rate: '80.0%', 'State Target': '80.0%', Status: 'at-target' },
      { 'Core Set': 'Behavioral Health', Measures: 8, Compliant: 5, Rate: '62.5%', 'State Target': '65.0%', Status: 'below' },
      { 'Core Set': 'Dental/Oral', Measures: 3, Compliant: 2, Rate: '66.7%', 'State Target': '70.0%', Status: 'below' },
    ],
    [{ type: 'positive', text: 'Child and Adult Core Sets both exceeding state minimum targets — strong state reporting position.' }, { type: 'warning', text: 'BH subset at 62.5% falls short of 65% state target — corrective improvement plan filed.' }],
  ),
  'kpi-1': d(
    'Child Core Set — Detail', 'CMS-mandated child core measures for Medicaid reporting', CHART_COLORS.chart6,
    [{ label: 'Total Measures', value: '18' }, { label: 'At Target', value: '13' }, { label: 'Below Target', value: '5' }, { label: 'Avg Rate', value: '72.4%' }],
    ['Measure', 'Rate', 'State Target', 'Gap', 'Population', 'Status'],
    [
      { Measure: 'CIS-10 Immunizations', Rate: '61.8%', 'State Target': '68.0%', Gap: '-6.2pp', Population: '14,200', Status: 'below' },
      { Measure: 'W30 Well-Child', Rate: '58.4%', 'State Target': '65.0%', Gap: '-6.6pp', Population: '8,400', Status: 'below' },
      { Measure: 'AWC Adolescent Well-Care', Rate: '69.4%', 'State Target': '66.0%', Gap: '+3.4pp', Population: '22,600', Status: 'above' },
      { Measure: 'WCC — Weight Assessment', Rate: '64.2%', 'State Target': '60.0%', Gap: '+4.2pp', Population: '18,800', Status: 'above' },
      { Measure: 'LSC — Lead Screening', Rate: '70.1%', 'State Target': '72.0%', Gap: '-1.9pp', Population: '6,200', Status: 'near' },
      { Measure: 'Dental Sealants', Rate: '42.3%', 'State Target': '45.0%', Gap: '-2.7pp', Population: '11,400', Status: 'below' },
    ],
    [{ type: 'positive', text: '13 of 18 child core measures meeting state targets — best compliance in 4 years.' }, { type: 'warning', text: 'W30 and CIS-10 remain furthest below target; both included in state corrective plan.' }],
  ),
  'kpi-2': d(
    'Adult Core Set — Detail', 'CMS-mandated adult core measures for Medicaid reporting', CHART_COLORS.chart6,
    [{ label: 'Total Measures', value: '18' }, { label: 'At Target', value: '12' }, { label: 'Below Target', value: '6' }, { label: 'Avg Rate', value: '68.1%' }],
    ['Measure', 'Rate', 'State Target', 'Gap', 'Population', 'Status'],
    [
      { Measure: 'CBP — Blood Pressure', Rate: '55.3%', 'State Target': '58.0%', Gap: '-2.7pp', Population: '28,400', Status: 'below' },
      { Measure: 'HBD A1c Control', Rate: '49.6%', 'State Target': '52.0%', Gap: '-2.4pp', Population: '19,600', Status: 'below' },
      { Measure: 'FUH 30-Day', Rate: '42.1%', 'State Target': '50.0%', Gap: '-7.9pp', Population: '4,800', Status: 'below' },
      { Measure: 'PPC — Prenatal/Postpartum', Rate: '74.2%', 'State Target': '72.0%', Gap: '+2.2pp', Population: '6,200', Status: 'above' },
      { Measure: 'BCS — Breast Cancer Screen', Rate: '55.9%', 'State Target': '54.0%', Gap: '+1.9pp', Population: '32,100', Status: 'above' },
      { Measure: 'MSC — Statin Therapy', Rate: '71.4%', 'State Target': '68.0%', Gap: '+3.4pp', Population: '14,800', Status: 'above' },
    ],
    [{ type: 'positive', text: '12 of 18 adult measures at target — statin therapy and prenatal care strongest performers.' }, { type: 'warning', text: 'FUH 30-Day is the biggest adult core gap at -7.9pp; state has flagged for corrective action.' }],
  ),
  'kpi-3': d(
    'EPSDT Screening Rate', 'Early & Periodic Screening Diagnostic and Treatment participation', CHART_COLORS.chart6,
    [{ label: 'Screen Rate', value: '81.6%' }, { label: 'Eligible Children', value: '42,800' }, { label: 'Screened', value: '34,924' }, { label: 'Referral Follow-Up', value: '74.2%' }],
    ['Age Group', 'Eligible', 'Screened', 'Rate', 'Referrals', 'Follow-Up %'],
    [
      { 'Age Group': '0-1 yr', Eligible: '6,400', Screened: '5,760', Rate: '90.0%', Referrals: 480, 'Follow-Up %': '82.1%' },
      { 'Age Group': '1-5 yr', Eligible: '12,200', Screened: '10,614', Rate: '87.0%', Referrals: 920, 'Follow-Up %': '78.4%' },
      { 'Age Group': '6-11 yr', Eligible: '11,800', Screened: '9,322', Rate: '79.0%', Referrals: 710, 'Follow-Up %': '72.6%' },
      { 'Age Group': '12-17 yr', Eligible: '8,400', Screened: '6,384', Rate: '76.0%', Referrals: 540, 'Follow-Up %': '68.2%' },
      { 'Age Group': '18-20 yr', Eligible: '4,000', Screened: '2,844', Rate: '71.1%', Referrals: 280, 'Follow-Up %': '62.8%' },
    ],
    [{ type: 'positive', text: 'Overall EPSDT screen rate of 81.6% exceeds federal 80% benchmark.' }, { type: 'warning', text: 'Screening rates decline with age — 18-20 yr cohort at 71.1% needs targeted engagement.' }],
  ),
  'chart-0': d(
    'Core Set Trend — 5-Year', 'Historical compliance rates for child and adult core sets', CHART_COLORS.chart6,
    [{ label: '5yr Child Gain', value: '+8.4pp' }, { label: '5yr Adult Gain', value: '+10.1pp' }, { label: 'Best Year', value: 'MY2025' }, { label: 'Velocity', value: '+2.1pp/yr' }],
    ['Year', 'Child Core', 'Adult Core', 'Combined', 'State Avg', 'Rank'],
    [
      { Year: '2021', 'Child Core': '64.0%', 'Adult Core': '58.0%', Combined: '61.0%', 'State Avg': '60.0%', Rank: '4th/8' },
      { Year: '2022', 'Child Core': '66.8%', 'Adult Core': '61.4%', Combined: '64.1%', 'State Avg': '62.0%', Rank: '3rd/8' },
      { Year: '2023', 'Child Core': '68.4%', 'Adult Core': '63.2%', Combined: '65.8%', 'State Avg': '63.5%', Rank: '3rd/8' },
      { Year: '2024', 'Child Core': '70.6%', 'Adult Core': '65.8%', Combined: '68.2%', 'State Avg': '65.0%', Rank: '2nd/8' },
      { Year: '2025', 'Child Core': '72.4%', 'Adult Core': '68.1%', Combined: '70.3%', 'State Avg': '66.2%', Rank: '2nd/8' },
    ],
    [{ type: 'positive', text: 'Combined core set rate rose from 61.0% to 70.3% over 5 years — now 4.1pp above state average.' }, { type: 'neutral', text: 'Ranked 2nd of 8 MCOs in the state; gap to 1st place is 1.8pp.' }],
  ),
  'chart-1': d(
    'EPSDT Participation by County', 'Geographic variation in EPSDT screening participation', CHART_COLORS.chart6,
    [{ label: 'Counties', value: '12' }, { label: 'Above 80%', value: '7' }, { label: 'Below 80%', value: '5' }, { label: 'Range', value: '68-92%' }],
    ['County', 'Eligible', 'Screened', 'Rate', 'CHW Assigned', 'Status'],
    [
      { County: 'Metro Central', Eligible: '14,200', Screened: '12,638', Rate: '89.0%', 'CHW Assigned': 'Yes', Status: 'exceeding' },
      { County: 'Suburban East', Eligible: '8,400', Screened: '7,560', Rate: '90.0%', 'CHW Assigned': 'Yes', Status: 'exceeding' },
      { County: 'Rural South', Eligible: '6,200', Screened: '4,464', Rate: '72.0%', 'CHW Assigned': 'No', Status: 'below' },
      { County: 'Rural West', Eligible: '5,100', Screened: '3,468', Rate: '68.0%', 'CHW Assigned': 'No', Status: 'below' },
      { County: 'Suburban North', Eligible: '8,900', Screened: '7,654', Rate: '86.0%', 'CHW Assigned': 'Yes', Status: 'exceeding' },
    ],
    [{ type: 'positive', text: 'Metro and suburban counties with CHW support consistently above 86% screen rate.' }, { type: 'warning', text: 'Rural South and Rural West below 80% — CHW expansion planned for Q3 2025.' }],
  ),
  'table-0': d(
    'Core Set State Reporting Summary', 'Measures submitted for CMS mandatory reporting', CHART_COLORS.chart6,
    [{ label: 'Total Submitted', value: '36' }, { label: 'Passed Validation', value: '34' }, { label: 'Resubmission Req', value: '2' }, { label: 'Due Date', value: 'Dec 2025' }],
    ['Measure Set', 'Submitted', 'Validated', 'Issues', 'Resubmit By', 'Status'],
    [
      { 'Measure Set': 'Child Core (CMS-416)', Submitted: 18, Validated: 17, Issues: 1, 'Resubmit By': 'Nov 2025', Status: 'minor-issue' },
      { 'Measure Set': 'Adult Core', Submitted: 18, Validated: 17, Issues: 1, 'Resubmit By': 'Nov 2025', Status: 'minor-issue' },
      { 'Measure Set': 'EPSDT Dental', Submitted: 3, Validated: 3, Issues: 0, 'Resubmit By': 'N/A', Status: 'complete' },
      { 'Measure Set': 'EPSDT Screen', Submitted: 5, Validated: 5, Issues: 0, 'Resubmit By': 'N/A', Status: 'complete' },
      { 'Measure Set': 'Maternity', Submitted: 4, Validated: 4, Issues: 0, 'Resubmit By': 'N/A', Status: 'complete' },
    ],
    [{ type: 'positive', text: '34 of 36 measures passed CMS validation on first submission — 94.4% clean pass rate.' }, { type: 'neutral', text: '2 resubmissions due to denominator discrepancies — corrections underway for Nov 2025 deadline.' }],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   CAHPS & COMPLAINTS
   ═══════════════════════════════════════════════════════════════ */
const mcaidCahpsDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'CAHPS Survey Results — Medicaid', 'Member experience composite scores from annual CAHPS survey', CHART_COLORS.chart3,
    [{ label: 'Overall Rating', value: '72.8%' }, { label: 'State Avg', value: '70.2%' }, { label: 'Above Avg By', value: '+2.6pp' }, { label: 'Response Rate', value: '31.4%' }],
    ['Composite', 'Score', 'State Avg', 'Gap', 'Prior Yr', 'Change'],
    [
      { Composite: 'Getting Needed Care', Score: '76.4%', 'State Avg': '73.0%', Gap: '+3.4pp', 'Prior Yr': '73.8%', Change: '+2.6pp' },
      { Composite: 'Getting Care Quickly', Score: '71.2%', 'State Avg': '70.0%', Gap: '+1.2pp', 'Prior Yr': '69.4%', Change: '+1.8pp' },
      { Composite: 'How Well Doctors Communicate', Score: '78.6%', 'State Avg': '76.0%', Gap: '+2.6pp', 'Prior Yr': '76.1%', Change: '+2.5pp' },
      { Composite: 'Health Plan Customer Service', Score: '74.1%', 'State Avg': '72.0%', Gap: '+2.1pp', 'Prior Yr': '72.6%', Change: '+1.5pp' },
      { Composite: 'Shared Decision-Making', Score: '68.2%', 'State Avg': '67.0%', Gap: '+1.2pp', 'Prior Yr': '66.8%', Change: '+1.4pp' },
      { Composite: 'Overall Health Plan Rating', Score: '72.8%', 'State Avg': '70.2%', Gap: '+2.6pp', 'Prior Yr': '70.4%', Change: '+2.4pp' },
    ],
    [{ type: 'positive', text: 'All CAHPS composites above state average — doctor communication is strongest at +2.6pp.' }, { type: 'neutral', text: 'Response rate of 31.4% is above minimum threshold but below 35% target for statistical reliability.' }],
  ),
  'kpi-1': d(
    'CAHPS Trending — 4-Year', 'Year-over-year CAHPS composite trends for Medicaid line of business', CHART_COLORS.chart3,
    [{ label: '4yr Gain', value: '+5.8pp' }, { label: 'Avg Annual', value: '+1.5pp' }, { label: 'Best Composite', value: 'Doctor Comm' }, { label: 'Weakest', value: 'Shared Decision' }],
    ['Year', 'Overall Rating', 'Getting Care', 'Doctor Comm', 'Customer Svc', 'Shared Decision'],
    [
      { Year: '2022', 'Overall Rating': '67.0%', 'Getting Care': '70.2%', 'Doctor Comm': '73.4%', 'Customer Svc': '69.8%', 'Shared Decision': '63.1%' },
      { Year: '2023', 'Overall Rating': '68.8%', 'Getting Care': '72.1%', 'Doctor Comm': '75.2%', 'Customer Svc': '71.0%', 'Shared Decision': '64.6%' },
      { Year: '2024', 'Overall Rating': '70.4%', 'Getting Care': '73.8%', 'Doctor Comm': '76.1%', 'Customer Svc': '72.6%', 'Shared Decision': '66.8%' },
      { Year: '2025', 'Overall Rating': '72.8%', 'Getting Care': '76.4%', 'Doctor Comm': '78.6%', 'Customer Svc': '74.1%', 'Shared Decision': '68.2%' },
    ],
    [{ type: 'positive', text: 'Consistent improvement across all composites — overall rating up 5.8pp in 4 years.' }, { type: 'neutral', text: 'Shared Decision-Making improving but remains lowest composite at 68.2%.' }],
  ),
  'kpi-2': d(
    'Complaints & Grievances — Medicaid', 'Member complaint volume and resolution metrics', CHART_COLORS.chart4,
    [{ label: 'Rate per 1K', value: '2.8' }, { label: 'State Threshold', value: '<3.5' }, { label: 'Avg Resolution', value: '8.2 days' }, { label: 'Overdue', value: '12' }],
    ['Category', 'Volume', 'Rate/1K', 'Avg Days', 'Within SLA', 'Status'],
    [
      { Category: 'Access to Care', Volume: 142, 'Rate/1K': '0.76', 'Avg Days': '6.4', 'Within SLA': '94.2%', Status: 'meeting' },
      { Category: 'Claims/Billing', Volume: 118, 'Rate/1K': '0.63', 'Avg Days': '7.8', 'Within SLA': '91.8%', Status: 'meeting' },
      { Category: 'Quality of Care', Volume: 86, 'Rate/1K': '0.46', 'Avg Days': '12.1', 'Within SLA': '82.6%', Status: 'at-risk' },
      { Category: 'Customer Service', Volume: 72, 'Rate/1K': '0.39', 'Avg Days': '4.2', 'Within SLA': '97.1%', Status: 'exceeding' },
      { Category: 'Authorization Delays', Volume: 64, 'Rate/1K': '0.34', 'Avg Days': '9.6', 'Within SLA': '88.4%', Status: 'watch' },
      { Category: 'Pharmacy', Volume: 42, 'Rate/1K': '0.22', 'Avg Days': '5.8', 'Within SLA': '95.2%', Status: 'meeting' },
    ],
    [{ type: 'positive', text: 'Overall complaint rate of 2.8 per 1K is well below state threshold of 3.5.' }, { type: 'warning', text: 'Quality of Care complaints have longest resolution time at 12.1 days — only 82.6% within SLA.' }],
  ),
  'kpi-3': d(
    'Grievance Resolution Timeliness', 'Percentage of grievances resolved within state-mandated SLA', CHART_COLORS.chart4,
    [{ label: 'Within SLA', value: '91.2%' }, { label: 'State Requirement', value: '90.0%' }, { label: 'Buffer', value: '+1.2pp' }, { label: 'Total Grievances', value: '524' }],
    ['Priority', 'Volume', 'SLA Days', 'Met SLA', 'Rate', 'Status'],
    [
      { Priority: 'Urgent/Expedited', Volume: 48, 'SLA Days': 3, 'Met SLA': 44, Rate: '91.7%', Status: 'meeting' },
      { Priority: 'Standard', Volume: 312, 'SLA Days': 30, 'Met SLA': 290, Rate: '92.9%', Status: 'meeting' },
      { Priority: 'Quality of Care', Volume: 86, 'SLA Days': 30, 'Met SLA': 71, Rate: '82.6%', Status: 'at-risk' },
      { Priority: 'State Appeal', Volume: 38, 'SLA Days': 45, 'Met SLA': 36, Rate: '94.7%', Status: 'meeting' },
      { Priority: 'External Review', Volume: 40, 'SLA Days': 60, 'Met SLA': 37, Rate: '92.5%', Status: 'meeting' },
    ],
    [{ type: 'positive', text: 'Overall SLA compliance at 91.2% — above state requirement of 90.0%.' }, { type: 'warning', text: 'Quality of Care category at 82.6% SLA compliance is pulling down overall rate — dedicated reviewer assigned.' }],
  ),
  'chart-0': d(
    'CAHPS Composite vs State Average', 'Current year composite scores compared to state Medicaid average', CHART_COLORS.chart3,
    [{ label: 'Composites', value: '5' }, { label: 'All Above Avg', value: 'Yes' }, { label: 'Avg Surplus', value: '+2.2pp' }, { label: 'Best Gap', value: '+3.4pp' }],
    ['Composite', 'Plan Score', 'State Avg', 'Surplus', 'Rank (of 8 MCOs)', 'Percentile'],
    [
      { Composite: 'Getting Needed Care', 'Plan Score': '76.4%', 'State Avg': '73.0%', Surplus: '+3.4pp', 'Rank (of 8 MCOs)': '2nd', Percentile: '88th' },
      { Composite: 'Getting Care Quickly', 'Plan Score': '71.2%', 'State Avg': '70.0%', Surplus: '+1.2pp', 'Rank (of 8 MCOs)': '4th', Percentile: '62nd' },
      { Composite: 'Doctor Communication', 'Plan Score': '78.6%', 'State Avg': '76.0%', Surplus: '+2.6pp', 'Rank (of 8 MCOs)': '2nd', Percentile: '82nd' },
      { Composite: 'Customer Service', 'Plan Score': '74.1%', 'State Avg': '72.0%', Surplus: '+2.1pp', 'Rank (of 8 MCOs)': '3rd', Percentile: '74th' },
      { Composite: 'Shared Decision', 'Plan Score': '68.2%', 'State Avg': '67.0%', Surplus: '+1.2pp', 'Rank (of 8 MCOs)': '4th', Percentile: '58th' },
    ],
    [{ type: 'positive', text: 'Plan scores above state average on all 5 composites — ranked top 3 on 3 of 5.' }, { type: 'neutral', text: 'Shared Decision-Making is weakest relative ranking at 4th of 8 MCOs.' }],
  ),
  'chart-1': d(
    'Complaint Volume — Rolling 12mo', 'Monthly complaint volume trending with seasonality', CHART_COLORS.chart4,
    [{ label: '12mo Total', value: '524' }, { label: 'Avg/Mo', value: '43.7' }, { label: 'Peak Month', value: 'Jan (62)' }, { label: 'Trend', value: 'Declining' }],
    ['Month', 'Volume', 'Rate/1K', 'Top Category', 'Resolved in SLA', 'Status'],
    [
      { Month: 'Jul', Volume: 48, 'Rate/1K': '2.6', 'Top Category': 'Access', 'Resolved in SLA': '90.4%', Status: 'meeting' },
      { Month: 'Sep', Volume: 44, 'Rate/1K': '2.4', 'Top Category': 'Claims', 'Resolved in SLA': '91.2%', Status: 'meeting' },
      { Month: 'Nov', Volume: 52, 'Rate/1K': '2.8', 'Top Category': 'Access', 'Resolved in SLA': '89.4%', Status: 'near' },
      { Month: 'Jan', Volume: 62, 'Rate/1K': '3.3', 'Top Category': 'Authorization', 'Resolved in SLA': '87.1%', Status: 'at-risk' },
      { Month: 'Mar', Volume: 40, 'Rate/1K': '2.1', 'Top Category': 'Claims', 'Resolved in SLA': '93.2%', Status: 'meeting' },
      { Month: 'May', Volume: 36, 'Rate/1K': '1.9', 'Top Category': 'Customer Svc', 'Resolved in SLA': '94.8%', Status: 'exceeding' },
    ],
    [{ type: 'positive', text: 'Complaint volume trending downward — May at 36 is lowest in 12 months.' }, { type: 'neutral', text: 'January spike to 62 driven by authorization delays during redetermination cycle.' }],
  ),
  'table-0': d(
    'Top Complaint Root Causes', 'Pareto analysis of complaint root causes for improvement targeting', CHART_COLORS.chart4,
    [{ label: 'Root Causes', value: '14' }, { label: 'Top 5 = % of Total', value: '72%' }, { label: 'New This Qtr', value: '2' }, { label: 'Interventions', value: '6' }],
    ['Root Cause', 'Volume', '% of Total', 'Cumulative %', 'Intervention', 'Status'],
    [
      { 'Root Cause': 'Provider directory inaccuracy', Volume: 86, '% of Total': '16.4%', 'Cumulative %': '16.4%', Intervention: 'Directory audit Q2', Status: 'active' },
      { 'Root Cause': 'Prior auth turnaround', Volume: 74, '% of Total': '14.1%', 'Cumulative %': '30.5%', Intervention: 'Auto-adjudication rules', Status: 'active' },
      { 'Root Cause': 'Claims processing delay', Volume: 68, '% of Total': '13.0%', 'Cumulative %': '43.5%', Intervention: 'System upgrade', Status: 'in-progress' },
      { 'Root Cause': 'Transportation barriers', Volume: 52, '% of Total': '9.9%', 'Cumulative %': '53.4%', Intervention: 'Rideshare benefit expansion', Status: 'active' },
      { 'Root Cause': 'BH appointment availability', Volume: 48, '% of Total': '9.2%', 'Cumulative %': '62.6%', Intervention: 'Telehealth expansion', Status: 'active' },
    ],
    [{ type: 'warning', text: 'Provider directory inaccuracy is #1 root cause at 16.4% — quarterly directory audit launched.' }, { type: 'positive', text: 'Top 5 root causes have active interventions — projected 18% complaint reduction by Q4.' }],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   ACCREDITATION / EQRO / SCORECARD / CAP
   ═══════════════════════════════════════════════════════════════ */
const mcaidAccredDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'NCQA Accreditation — Medicaid', 'Current accreditation status and standards compliance', CHART_COLORS.chart1,
    [{ label: 'Status', value: 'Accredited' }, { label: 'Score', value: '88.4/100' }, { label: 'Standards Met', value: '56/60' }, { label: 'Renewal', value: 'Mar 2027' }],
    ['Domain', 'Standards', 'Met', 'Score', 'Prior Survey', 'Status'],
    [
      { Domain: 'Quality Management', Standards: 12, Met: 12, Score: '94.2%', 'Prior Survey': '90.1%', Status: 'exceeding' },
      { Domain: 'Utilization Management', Standards: 10, Met: 9, Score: '86.4%', 'Prior Survey': '82.8%', Status: 'meeting' },
      { Domain: 'Network Adequacy', Standards: 10, Met: 10, Score: '92.0%', 'Prior Survey': '88.6%', Status: 'exceeding' },
      { Domain: 'Member Rights & Responsibilities', Standards: 8, Met: 7, Score: '82.4%', 'Prior Survey': '80.0%', Status: 'meeting' },
      { Domain: 'Credentialing', Standards: 10, Met: 9, Score: '88.0%', 'Prior Survey': '86.2%', Status: 'meeting' },
      { Domain: 'Member Experience', Standards: 10, Met: 9, Score: '86.8%', 'Prior Survey': '84.4%', Status: 'meeting' },
    ],
    [{ type: 'positive', text: 'Full NCQA Accreditation maintained with 88.4 score — up from 85.2 at last survey.' }, { type: 'neutral', text: '4 standards not fully met are under remediation plans due by Dec 2025.' }],
  ),
  'kpi-1': d(
    'EQRO Review Results', 'External Quality Review Organization annual assessment findings', CHART_COLORS.chart1,
    [{ label: 'Overall Score', value: '84.6%' }, { label: 'Met Standards', value: '38/44' }, { label: 'Partially Met', value: '4' }, { label: 'Not Met', value: '2' }],
    ['Review Area', 'Standards', 'Met', 'Partially Met', 'Not Met', 'Status'],
    [
      { 'Review Area': 'Quality Assurance', Standards: 8, Met: 7, 'Partially Met': 1, 'Not Met': 0, Status: 'strong' },
      { 'Review Area': 'Access & Availability', Standards: 8, Met: 7, 'Partially Met': 0, 'Not Met': 1, Status: 'needs-work' },
      { 'Review Area': 'Grievance System', Standards: 6, Met: 6, 'Partially Met': 0, 'Not Met': 0, Status: 'exceeding' },
      { 'Review Area': 'Care Management', Standards: 8, Met: 7, 'Partially Met': 1, 'Not Met': 0, Status: 'strong' },
      { 'Review Area': 'Performance Improvement', Standards: 8, Met: 6, 'Partially Met': 1, 'Not Met': 1, Status: 'needs-work' },
      { 'Review Area': 'Data & Reporting', Standards: 6, Met: 5, 'Partially Met': 1, 'Not Met': 0, Status: 'adequate' },
    ],
    [{ type: 'positive', text: 'Grievance System received full marks — 6 of 6 standards met.' }, { type: 'warning', text: 'Access & Availability and Performance Improvement each have 1 Not Met finding — CAPs required.' }],
  ),
  'kpi-2': d(
    'State Scorecard — Medicaid', 'State-issued MCO performance scorecard results', CHART_COLORS.chart1,
    [{ label: 'Overall Rank', value: '2nd of 8' }, { label: 'Score', value: '82.1/100' }, { label: 'Bonus Eligible', value: 'Yes' }, { label: 'P4P Earned', value: '$2.4M' }],
    ['Category', 'Score', 'Weight', 'Weighted Score', 'State Avg', 'Rank'],
    [
      { Category: 'Clinical Quality', Score: '86.2', Weight: '30%', 'Weighted Score': '25.9', 'State Avg': '78.4', Rank: '1st' },
      { Category: 'Member Satisfaction', Score: '78.4', Weight: '20%', 'Weighted Score': '15.7', 'State Avg': '76.0', Rank: '3rd' },
      { Category: 'Access to Care', Score: '80.8', Weight: '20%', 'Weighted Score': '16.2', 'State Avg': '79.2', Rank: '4th' },
      { Category: 'Administrative', Score: '84.0', Weight: '15%', 'Weighted Score': '12.6', 'State Avg': '80.1', Rank: '2nd' },
      { Category: 'Financial Performance', Score: '79.4', Weight: '15%', 'Weighted Score': '11.9', 'State Avg': '77.8', Rank: '3rd' },
    ],
    [{ type: 'positive', text: 'Ranked 2nd of 8 MCOs — clinical quality ranked 1st statewide at 86.2.' }, { type: 'neutral', text: '$2.4M P4P bonus earned; additional $800K achievable by closing access gap.' }],
  ),
  'kpi-3': d(
    'Corrective Action Plans', 'Active CAPs from state and EQRO findings', CHART_COLORS.chart4,
    [{ label: 'Active CAPs', value: '4' }, { label: 'On Track', value: '3' }, { label: 'At Risk', value: '1' }, { label: 'Closed YTD', value: '6' }],
    ['CAP ID', 'Source', 'Finding', 'Due Date', 'Progress', 'Status'],
    [
      { 'CAP ID': 'CAP-2025-01', Source: 'EQRO', Finding: 'BH access wait times >14 days', 'Due Date': 'Sep 2025', Progress: '72%', Status: 'on-track' },
      { 'CAP ID': 'CAP-2025-02', Source: 'State', Finding: 'Provider directory accuracy <90%', 'Due Date': 'Aug 2025', Progress: '85%', Status: 'on-track' },
      { 'CAP ID': 'CAP-2025-03', Source: 'EQRO', Finding: 'PIP documentation gaps', 'Due Date': 'Oct 2025', Progress: '60%', Status: 'on-track' },
      { 'CAP ID': 'CAP-2025-04', Source: 'State', Finding: 'EPSDT dental referral follow-up', 'Due Date': 'Jul 2025', Progress: '45%', Status: 'at-risk' },
      { 'CAP ID': 'CAP-2024-08', Source: 'EQRO', Finding: 'Claims timeliness <95%', 'Due Date': 'Closed', Progress: '100%', Status: 'closed' },
    ],
    [{ type: 'warning', text: 'CAP-2025-04 (EPSDT dental referral) at 45% progress with Jul 2025 deadline — accelerated plan needed.' }, { type: 'positive', text: '6 CAPs closed YTD including claims timeliness — demonstrating strong remediation capacity.' }],
  ),
  'chart-0': d(
    'NCQA Score Trend — 3 Cycles', 'Accreditation scores across last 3 survey cycles', CHART_COLORS.chart1,
    [{ label: 'Current', value: '88.4' }, { label: '3-Cycle Gain', value: '+6.8pts' }, { label: 'Avg Annual', value: '+2.3pts' }, { label: 'Tier', value: 'Accredited' }],
    ['Cycle', 'Overall Score', 'QM', 'UM', 'Network', 'Credentialing', 'Member Exp'],
    [
      { Cycle: '2018', 'Overall Score': '81.6', QM: '86.0', UM: '78.4', Network: '82.2', Credentialing: '80.8', 'Member Exp': '80.6' },
      { Cycle: '2021', 'Overall Score': '85.2', QM: '90.1', UM: '82.8', Network: '88.6', Credentialing: '86.2', 'Member Exp': '84.4' },
      { Cycle: '2024', 'Overall Score': '88.4', QM: '94.2', UM: '86.4', Network: '92.0', Credentialing: '88.0', 'Member Exp': '86.8' },
    ],
    [{ type: 'positive', text: 'Consistent upward trajectory across all domains — Quality Management strongest at 94.2.' }, { type: 'neutral', text: 'Next survey cycle in 2027; preparation activities begin Q1 2026.' }],
  ),
  'chart-1': d(
    'State Scorecard — MCO Comparison', 'Comparative ranking across all state-contracted MCOs', CHART_COLORS.chart1,
    [{ label: 'Plan Rank', value: '2nd' }, { label: 'Gap to 1st', value: '-1.8pts' }, { label: 'Gap to 3rd', value: '+3.2pts' }, { label: 'MCOs in State', value: '8' }],
    ['MCO', 'Clinical', 'Satisfaction', 'Access', 'Admin', 'Total Score', 'Rank'],
    [
      { MCO: 'Plan A (Leader)', Clinical: '88.4', Satisfaction: '80.2', Access: '82.6', Admin: '85.0', 'Total Score': '83.9', Rank: '1st' },
      { MCO: 'Our Plan', Clinical: '86.2', Satisfaction: '78.4', Access: '80.8', Admin: '84.0', 'Total Score': '82.1', Rank: '2nd' },
      { MCO: 'Plan C', Clinical: '80.0', Satisfaction: '76.8', Access: '79.0', Admin: '80.2', 'Total Score': '78.9', Rank: '3rd' },
      { MCO: 'Plan D', Clinical: '78.6', Satisfaction: '74.2', Access: '78.4', Admin: '78.0', 'Total Score': '77.1', Rank: '4th' },
      { MCO: 'State Average', Clinical: '78.4', Satisfaction: '76.0', Access: '79.2', Admin: '80.1', 'Total Score': '78.2', Rank: 'N/A' },
    ],
    [{ type: 'positive', text: 'Clinical quality score is #1 in state at 86.2 — primary competitive advantage.' }, { type: 'neutral', text: 'Gap to 1st place (Plan A) is 1.8pts — driven by satisfaction and access differentials.' }],
  ),
  'table-0': d(
    'Active CAP Timeline & Milestones', 'Detailed milestone tracking for active corrective action plans', CHART_COLORS.chart4,
    [{ label: 'Active CAPs', value: '4' }, { label: 'Total Milestones', value: '28' }, { label: 'On Time', value: '22' }, { label: 'Overdue', value: '3' }],
    ['CAP', 'Milestone', 'Due Date', 'Owner', 'Progress', 'Status'],
    [
      { CAP: 'CAP-01 (BH Access)', Milestone: 'Recruit 8 BH telehealth providers', 'Due Date': 'Jul 2025', Owner: 'Network Ops', Progress: '75%', Status: 'on-track' },
      { CAP: 'CAP-01 (BH Access)', Milestone: 'Reduce avg wait to <10 days', 'Due Date': 'Sep 2025', Owner: 'BH Director', Progress: '40%', Status: 'in-progress' },
      { CAP: 'CAP-02 (Directory)', Milestone: 'Complete provider outreach audit', 'Due Date': 'Jun 2025', Owner: 'Data Quality', Progress: '90%', Status: 'on-track' },
      { CAP: 'CAP-03 (PIP Docs)', Milestone: 'Standardize PIP templates', 'Due Date': 'Aug 2025', Owner: 'Quality', Progress: '65%', Status: 'on-track' },
      { CAP: 'CAP-04 (EPSDT Dental)', Milestone: 'Establish dental referral tracking', 'Due Date': 'Jun 2025', Owner: 'Care Mgmt', Progress: '35%', Status: 'at-risk' },
      { CAP: 'CAP-04 (EPSDT Dental)', Milestone: 'Achieve 80% follow-up rate', 'Due Date': 'Jul 2025', Owner: 'Care Mgmt', Progress: '28%', Status: 'at-risk' },
    ],
    [{ type: 'warning', text: 'CAP-04 milestones both at-risk — dental referral tracking system deployment delayed by vendor.' }, { type: 'positive', text: '22 of 28 total milestones on time or ahead of schedule across all active CAPs.' }],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   MATERNAL & CHILD HEALTH
   ═══════════════════════════════════════════════════════════════ */
const mcaidMaternalDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Prenatal Care — Timeliness', 'First prenatal visit in first trimester or within 42 days of enrollment', CHART_COLORS.chart5,
    [{ label: 'Timely Prenatal', value: '74.2%' }, { label: 'State Target', value: '80.0%' }, { label: 'Gap', value: '-5.8pp' }, { label: 'Deliveries', value: '6,200' }],
    ['Population', 'Eligible', 'Timely', 'Rate', 'Barrier', 'Status'],
    [
      { Population: 'Age 18-24', Eligible: '2,100', Timely: '1,428', Rate: '68.0%', Barrier: 'Late enrollment', Status: 'at-risk' },
      { Population: 'Age 25-34', Eligible: '2,800', Timely: '2,212', Rate: '79.0%', Barrier: 'Scheduling delays', Status: 'near-target' },
      { Population: 'Age 35+', Eligible: '1,300', Timely: '1,092', Rate: '84.0%', Barrier: 'None significant', Status: 'meeting' },
      { Population: 'Rural Counties', Eligible: '1,400', Timely: '896', Rate: '64.0%', Barrier: 'OB access', Status: 'at-risk' },
      { Population: 'Urban Counties', Eligible: '4,800', Timely: '3,840', Rate: '80.0%', Barrier: 'Late enrollment', Status: 'at-target' },
    ],
    [{ type: 'warning', text: 'Overall prenatal rate of 74.2% is 5.8pp below state target — rural and younger populations driving gap.' }, { type: 'positive', text: 'Urban counties meeting target at 80.0%; best practices being extended to rural sites.' }],
  ),
  'kpi-1': d(
    'Postpartum Care', 'Postpartum visit within 7-84 days of delivery', CHART_COLORS.chart5,
    [{ label: 'Postpartum Rate', value: '76.8%' }, { label: 'State Target', value: '74.0%' }, { label: 'Surplus', value: '+2.8pp' }, { label: 'Deliveries', value: '6,200' }],
    ['Population', 'Eligible', 'Visited', 'Rate', 'Avg Days to Visit', 'Status'],
    [
      { Population: 'Vaginal Delivery', Eligible: '4,100', Visited: '3,198', Rate: '78.0%', 'Avg Days to Visit': '28', Status: 'meeting' },
      { Population: 'C-Section', Eligible: '2,100', Visited: '1,575', Rate: '75.0%', 'Avg Days to Visit': '18', Status: 'meeting' },
      { Population: 'Age <25', Eligible: '2,100', Visited: '1,512', Rate: '72.0%', 'Avg Days to Visit': '34', Status: 'near-target' },
      { Population: 'Age 25+', Eligible: '4,100', Visited: '3,239', Rate: '79.0%', 'Avg Days to Visit': '24', Status: 'meeting' },
      { Population: 'High-Risk', Eligible: '980', Visited: '804', Rate: '82.0%', 'Avg Days to Visit': '14', Status: 'exceeding' },
    ],
    [{ type: 'positive', text: 'Postpartum rate of 76.8% exceeds state target by 2.8pp — high-risk population has best rate at 82.0%.' }, { type: 'neutral', text: 'Members under 25 at 72.0% are slightly below target — text message reminder campaign launched.' }],
  ),
  'kpi-2': d(
    'Well-Child Visits (W30)', 'Children 15-30 months with 6+ well-child visits', CHART_COLORS.chart5,
    [{ label: 'W30 Rate', value: '58.4%' }, { label: 'NCQA 50th', value: '65.0%' }, { label: 'Gap', value: '-6.6pp' }, { label: 'Eligible', value: '8,400' }],
    ['Subgroup', 'Eligible', 'Compliant', 'Rate', 'Avg Visits', 'Status'],
    [
      { Subgroup: 'Metro Central', Eligible: '3,200', Compliant: '2,112', Rate: '66.0%', 'Avg Visits': '5.4', Status: 'near-target' },
      { Subgroup: 'Suburban', Eligible: '2,800', Compliant: '1,764', Rate: '63.0%', 'Avg Visits': '5.1', Status: 'improving' },
      { Subgroup: 'Rural', Eligible: '2,400', Compliant: '1,104', Rate: '46.0%', 'Avg Visits': '3.8', Status: 'at-risk' },
      { Subgroup: 'English-speaking', Eligible: '5,600', Compliant: '3,584', Rate: '64.0%', 'Avg Visits': '5.2', Status: 'near-target' },
      { Subgroup: 'Non-English-speaking', Eligible: '2,800', Compliant: '1,316', Rate: '47.0%', 'Avg Visits': '3.6', Status: 'at-risk' },
    ],
    [{ type: 'warning', text: 'W30 rate of 58.4% is 6.6pp below NCQA 50th — rural and non-English-speaking subgroups significantly below target.' }, { type: 'positive', text: 'Metro Central approaching target at 66.0% — CHW home visit program driving gains.' }],
  ),
  'kpi-3': d(
    'Childhood Immunizations (CIS Combo 10)', 'Children with all recommended immunizations by age 2', CHART_COLORS.chart5,
    [{ label: 'CIS Rate', value: '61.8%' }, { label: 'NCQA 50th', value: '68.0%' }, { label: 'Gap', value: '-6.2pp' }, { label: 'Eligible', value: '14,200' }],
    ['Antigen Group', 'Eligible', 'Compliant', 'Rate', 'Gap to 50th', 'Status'],
    [
      { 'Antigen Group': 'DTaP (4 doses)', Eligible: '14,200', Compliant: '11,502', Rate: '81.0%', 'Gap to 50th': '+1.0pp', Status: 'meeting' },
      { 'Antigen Group': 'IPV (3 doses)', Eligible: '14,200', Compliant: '12,212', Rate: '86.0%', 'Gap to 50th': '+4.0pp', Status: 'exceeding' },
      { 'Antigen Group': 'Hep B (3 doses)', Eligible: '14,200', Compliant: '11,928', Rate: '84.0%', 'Gap to 50th': '+2.0pp', Status: 'meeting' },
      { 'Antigen Group': 'VZV (1 dose)', Eligible: '14,200', Compliant: '10,934', Rate: '77.0%', 'Gap to 50th': '-1.0pp', Status: 'near' },
      { 'Antigen Group': 'Flu (2 doses)', Eligible: '14,200', Compliant: '8,804', Rate: '62.0%', 'Gap to 50th': '-8.0pp', Status: 'at-risk' },
      { 'Antigen Group': 'Combo 10 (all)', Eligible: '14,200', Compliant: '8,776', Rate: '61.8%', 'Gap to 50th': '-6.2pp', Status: 'at-risk' },
    ],
    [{ type: 'warning', text: 'Combo 10 rate of 61.8% dragged down primarily by flu vaccine at 62.0% — 8pp below NCQA 50th.' }, { type: 'positive', text: 'IPV and Hep B rates strong; targeted flu vaccine campaign with community partners launching fall 2025.' }],
  ),
  'chart-0': d(
    'Maternal Health Trends — 3-Year', 'Prenatal and postpartum rate trends with state benchmarks', CHART_COLORS.chart5,
    [{ label: 'Prenatal 3yr Gain', value: '+4.2pp' }, { label: 'Postpartum 3yr Gain', value: '+6.8pp' }, { label: 'Best Trajectory', value: 'Postpartum' }, { label: 'Projected 2026', value: '78/80%' }],
    ['Year', 'Prenatal Rate', 'Postpartum Rate', 'State Avg Pre', 'State Avg Post', 'Rank'],
    [
      { Year: '2023', 'Prenatal Rate': '70.0%', 'Postpartum Rate': '70.0%', 'State Avg Pre': '74.0%', 'State Avg Post': '68.0%', Rank: '4th/8' },
      { Year: '2024', 'Prenatal Rate': '72.4%', 'Postpartum Rate': '73.6%', 'State Avg Pre': '76.0%', 'State Avg Post': '70.0%', Rank: '3rd/8' },
      { Year: '2025', 'Prenatal Rate': '74.2%', 'Postpartum Rate': '76.8%', 'State Avg Pre': '78.0%', 'State Avg Post': '72.0%', Rank: '2nd/8' },
    ],
    [{ type: 'positive', text: 'Postpartum rate now 4.8pp above state average — strongest maternal metric.' }, { type: 'warning', text: 'Prenatal rate still 3.8pp below state average despite improvement — late enrollment remains primary barrier.' }],
  ),
  'chart-1': d(
    'Lead Screening Rate by Age', 'Blood lead screening rates for children under 6 by age cohort', CHART_COLORS.chart5,
    [{ label: 'Overall Rate', value: '70.1%' }, { label: 'State Target', value: '72.0%' }, { label: 'Gap', value: '-1.9pp' }, { label: 'Eligible', value: '6,200' }],
    ['Age Cohort', 'Eligible', 'Screened', 'Rate', 'High Result (>5 ug/dL)', 'Status'],
    [
      { 'Age Cohort': '12 months', Eligible: '2,400', Screened: '1,896', Rate: '79.0%', 'High Result (>5 ug/dL)': '2.8%', Status: 'meeting' },
      { 'Age Cohort': '24 months', Eligible: '2,200', Screened: '1,584', Rate: '72.0%', 'High Result (>5 ug/dL)': '3.1%', Status: 'at-target' },
      { 'Age Cohort': '36 months', Eligible: '1,600', Screened: '960', Rate: '60.0%', 'High Result (>5 ug/dL)': '1.4%', Status: 'below' },
      { 'Age Cohort': 'Urban', Eligible: '4,200', Screened: '3,234', Rate: '77.0%', 'High Result (>5 ug/dL)': '3.4%', Status: 'meeting' },
      { 'Age Cohort': 'Rural', Eligible: '2,000', Screened: '1,120', Rate: '56.0%', 'High Result (>5 ug/dL)': '1.8%', Status: 'below' },
    ],
    [{ type: 'positive', text: '12-month screening rate of 79.0% is above target — PCP reminder alerts contributing to compliance.' }, { type: 'warning', text: '36-month and rural cohorts significantly below target — reminder outreach expansion planned.' }],
  ),
  'table-0': d(
    'Maternal & Child Health — Intervention Summary', 'Active interventions targeting maternal and child quality gaps', CHART_COLORS.chart5,
    [{ label: 'Active Programs', value: '8' }, { label: 'Members Enrolled', value: '4,200' }, { label: 'Projected Lift', value: '+4.8pp' }, { label: 'Investment', value: '$1.6M' }],
    ['Intervention', 'Target Measure', 'Enrolled', 'Completion Rate', 'Impact', 'Status'],
    [
      { Intervention: 'CHW Home Visits', 'Target Measure': 'W30, CIS', Enrolled: '1,200', 'Completion Rate': '78%', Impact: '+8.2pp', Status: 'active' },
      { Intervention: 'Text Reminder Campaign', 'Target Measure': 'PPC, Postpartum', Enrolled: '3,400', 'Completion Rate': '92%', Impact: '+3.4pp', Status: 'active' },
      { Intervention: 'Presumptive Eligibility Alerts', 'Target Measure': 'PPC-Prenatal', Enrolled: '800', 'Completion Rate': '64%', Impact: '+5.1pp', Status: 'active' },
      { Intervention: 'Community Vax Clinics', 'Target Measure': 'CIS Combo 10', Enrolled: '2,400', 'Completion Rate': '71%', Impact: '+4.6pp', Status: 'active' },
      { Intervention: 'Rideshare Transportation', 'Target Measure': 'W30, Prenatal', Enrolled: '600', 'Completion Rate': '86%', Impact: '+6.2pp', Status: 'pilot' },
    ],
    [{ type: 'positive', text: 'CHW Home Visits showing highest impact at +8.2pp lift for enrolled members.' }, { type: 'neutral', text: 'Rideshare transportation pilot showing promising results — expansion decision pending Q3 review.' }],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   BEHAVIORAL HEALTH
   ═══════════════════════════════════════════════════════════════ */
const mcaidBhDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'BH Follow-Up (FUH/FUM)', 'Follow-up after hospitalization for mental illness and ED visits', CHART_COLORS.chart6,
    [{ label: 'FUH 7-Day', value: '34.8%' }, { label: 'FUH 30-Day', value: '42.1%' }, { label: 'FUM 7-Day', value: '38.2%' }, { label: 'FUM 30-Day', value: '52.6%' }],
    ['Measure', 'Rate', 'NCQA 50th', 'Gap', 'Eligible', 'Status'],
    [
      { Measure: 'FUH 7-Day', Rate: '34.8%', 'NCQA 50th': '42.0%', Gap: '-7.2pp', Eligible: '2,400', Status: 'at-risk' },
      { Measure: 'FUH 30-Day', Rate: '42.1%', 'NCQA 50th': '50.0%', Gap: '-7.9pp', Eligible: '2,400', Status: 'at-risk' },
      { Measure: 'FUM 7-Day (ED)', Rate: '38.2%', 'NCQA 50th': '44.0%', Gap: '-5.8pp', Eligible: '3,600', Status: 'at-risk' },
      { Measure: 'FUM 30-Day (ED)', Rate: '52.6%', 'NCQA 50th': '58.0%', Gap: '-5.4pp', Eligible: '3,600', Status: 'watch' },
      { Measure: 'IP Readmit Rate (30-Day)', Rate: '18.4%', 'NCQA 50th': '<15.0%', Gap: '+3.4pp', Eligible: '2,400', Status: 'at-risk' },
    ],
    [{ type: 'warning', text: 'All FUH/FUM measures below NCQA 50th — BH follow-up is the largest quality gap in the Medicaid book.' }, { type: 'positive', text: 'Warm handoff pilot at 3 hospitals showing +12pp lift in 7-day follow-up for participating members.' }],
  ),
  'kpi-1': d(
    'SUD Treatment — Initiation & Engagement', 'Substance use disorder treatment initiation within 14 days and engagement', CHART_COLORS.chart6,
    [{ label: 'Initiation Rate', value: '44.2%' }, { label: 'Engagement Rate', value: '18.6%' }, { label: 'NCQA 50th Init', value: '46.0%' }, { label: 'Eligible', value: '4,800' }],
    ['Substance', 'Initiation', 'Engagement', 'Eligible', 'Treatment Type', 'Status'],
    [
      { Substance: 'Alcohol', Initiation: '48.2%', Engagement: '22.4%', Eligible: '1,600', 'Treatment Type': 'OP/IOP', Status: 'near-target' },
      { Substance: 'Opioid', Initiation: '52.1%', Engagement: '24.8%', Eligible: '1,200', 'Treatment Type': 'MAT/OP', Status: 'near-target' },
      { Substance: 'Cannabis', Initiation: '36.4%', Engagement: '12.2%', Eligible: '1,000', 'Treatment Type': 'OP', Status: 'at-risk' },
      { Substance: 'Stimulant', Initiation: '38.8%', Engagement: '14.6%', Eligible: '600', 'Treatment Type': 'OP/Residential', Status: 'at-risk' },
      { Substance: 'Poly-substance', Initiation: '42.0%', Engagement: '16.4%', Eligible: '400', 'Treatment Type': 'Residential/MAT', Status: 'watch' },
    ],
    [{ type: 'positive', text: 'Opioid initiation at 52.1% is strongest — MAT program expansion contributing to engagement gains.' }, { type: 'warning', text: 'Cannabis and stimulant engagement rates below 15% — limited evidence-based treatment options.' }],
  ),
  'kpi-2': d(
    'Depression Screening (CDF/DSF)', 'Depression screening and follow-up plan documented', CHART_COLORS.chart6,
    [{ label: 'Screen Rate', value: '56.8%' }, { label: 'Follow-Up Plan', value: '72.4%' }, { label: 'State Target', value: '60.0%' }, { label: 'Eligible', value: '48,200' }],
    ['Population', 'Eligible', 'Screened', 'Screen Rate', 'Positive Screen', 'Follow-Up Rate'],
    [
      { Population: 'Adult (18-64)', Eligible: '38,400', Screened: '22,272', 'Screen Rate': '58.0%', 'Positive Screen': '18.2%', 'Follow-Up Rate': '74.6%' },
      { Population: 'Adolescent (12-17)', Eligible: '9,800', Screened: '5,194', 'Screen Rate': '53.0%', 'Positive Screen': '22.4%', 'Follow-Up Rate': '68.2%' },
      { Population: 'Perinatal', Eligible: '6,200', Screened: '4,216', 'Screen Rate': '68.0%', 'Positive Screen': '14.8%', 'Follow-Up Rate': '82.0%' },
      { Population: 'BH Comorbid', Eligible: '12,400', Screened: '8,928', 'Screen Rate': '72.0%', 'Positive Screen': '34.6%', 'Follow-Up Rate': '76.4%' },
      { Population: 'Chronic Disease', Eligible: '18,600', Screened: '11,532', 'Screen Rate': '62.0%', 'Positive Screen': '24.2%', 'Follow-Up Rate': '70.8%' },
    ],
    [{ type: 'positive', text: 'Perinatal depression screening at 68.0% is highest subgroup — driven by OB workflow integration.' }, { type: 'warning', text: 'Adolescent screening at 53.0% is lowest — pediatric PHQ-A workflow deployment underway.' }],
  ),
  'kpi-3': d(
    'ADHD Medication Management', 'Initiation and continuation phases of ADHD medication', CHART_COLORS.chart6,
    [{ label: 'Initiation Phase', value: '48.6%' }, { label: 'Continuation Phase', value: '56.2%' }, { label: 'NCQA 50th (Init)', value: '52.0%' }, { label: 'Eligible', value: '6,800' }],
    ['Age Group', 'Eligible', 'Init Phase', 'Cont Phase', 'Prescriber Type', 'Status'],
    [
      { 'Age Group': '6-8 yr', Eligible: '2,200', 'Init Phase': '52.4%', 'Cont Phase': '60.2%', 'Prescriber Type': 'Pediatrician', Status: 'near-target' },
      { 'Age Group': '9-12 yr', Eligible: '2,600', 'Init Phase': '50.0%', 'Cont Phase': '58.4%', 'Prescriber Type': 'Mixed', Status: 'near-target' },
      { 'Age Group': '13-17 yr', Eligible: '2,000', 'Init Phase': '42.0%', 'Cont Phase': '48.6%', 'Prescriber Type': 'Psychiatrist', Status: 'at-risk' },
      { 'Age Group': 'New Rx', Eligible: '3,400', 'Init Phase': '46.2%', 'Cont Phase': 'N/A', 'Prescriber Type': 'Mixed', Status: 'watch' },
      { 'Age Group': 'Existing Rx', Eligible: '3,400', 'Init Phase': 'N/A', 'Cont Phase': '56.2%', 'Prescriber Type': 'Mixed', Status: 'near-target' },
    ],
    [{ type: 'warning', text: 'Adolescent 13-17 cohort has lowest initiation rate at 42.0% — specialist access is primary barrier.' }, { type: 'positive', text: 'Continuation phase at 56.2% is trending up 3.8pp from prior year — medication therapy management contributing.' }],
  ),
  'chart-0': d(
    'BH Measures — Year-over-Year', 'Behavioral health quality measure trends over 3 years', CHART_COLORS.chart6,
    [{ label: '3yr Avg Gain', value: '+4.2pp' }, { label: 'Best Improver', value: 'FUM 30-Day' }, { label: 'Slowest', value: 'FUH 7-Day' }, { label: 'Projected 2026', value: '48-58%' }],
    ['Measure', '2023', '2024', '2025', '2yr Change', 'Velocity'],
    [
      { Measure: 'FUH 7-Day', 2023: '30.2%', 2024: '32.6%', 2025: '34.8%', '2yr Change': '+4.6pp', Velocity: '+2.3pp/yr' },
      { Measure: 'FUH 30-Day', 2023: '36.4%', 2024: '39.2%', 2025: '42.1%', '2yr Change': '+5.7pp', Velocity: '+2.9pp/yr' },
      { Measure: 'FUM 30-Day', 2023: '44.8%', 2024: '48.6%', 2025: '52.6%', '2yr Change': '+7.8pp', Velocity: '+3.9pp/yr' },
      { Measure: 'ADD Initiation', 2023: '42.4%', 2024: '45.8%', 2025: '48.6%', '2yr Change': '+6.2pp', Velocity: '+3.1pp/yr' },
      { Measure: 'Depression Screen', 2023: '48.2%', 2024: '52.4%', 2025: '56.8%', '2yr Change': '+8.6pp', Velocity: '+4.3pp/yr' },
      { Measure: 'IET Initiation', 2023: '38.6%', 2024: '41.2%', 2025: '44.2%', '2yr Change': '+5.6pp', Velocity: '+2.8pp/yr' },
    ],
    [{ type: 'positive', text: 'Depression Screening showing fastest improvement at +4.3pp/yr — PHQ-9 workflow integration driving gains.' }, { type: 'neutral', text: 'All BH measures improving but remain below NCQA 50th — continued investment needed.' }],
  ),
  'chart-1': d(
    'BH Access & Capacity', 'Network behavioral health provider capacity and appointment availability', CHART_COLORS.chart6,
    [{ label: 'BH Providers', value: '482' }, { label: 'Avg Wait (days)', value: '14.2' }, { label: 'State Std', value: '<10 days' }, { label: 'Telehealth %', value: '38%' }],
    ['Provider Type', 'Count', 'Accepting New', 'Avg Wait', 'Telehealth', 'Status'],
    [
      { 'Provider Type': 'Psychiatrist', Count: 86, 'Accepting New': '62%', 'Avg Wait': '22.4 days', Telehealth: '48%', Status: 'constrained' },
      { 'Provider Type': 'Psychologist', Count: 124, 'Accepting New': '71%', 'Avg Wait': '16.8 days', Telehealth: '42%', Status: 'constrained' },
      { 'Provider Type': 'LCSW/Therapist', Count: 186, 'Accepting New': '82%', 'Avg Wait': '8.4 days', Telehealth: '36%', Status: 'adequate' },
      { 'Provider Type': 'SUD Counselor', Count: 52, 'Accepting New': '68%', 'Avg Wait': '12.2 days', Telehealth: '24%', Status: 'constrained' },
      { 'Provider Type': 'Prescriber (NP/PA)', Count: 34, 'Accepting New': '76%', 'Avg Wait': '10.6 days', Telehealth: '52%', Status: 'adequate' },
    ],
    [{ type: 'warning', text: 'Psychiatrist avg wait at 22.4 days — more than double the state standard of 10 days.' }, { type: 'positive', text: 'LCSW/Therapist network adequate at 8.4-day avg wait — telehealth expansion helping capacity.' }],
  ),
  'table-0': d(
    'BH Quality Improvement Initiatives', 'Active programs targeting behavioral health measure improvement', CHART_COLORS.chart6,
    [{ label: 'Active Initiatives', value: '6' }, { label: 'Members Impacted', value: '8,400' }, { label: 'Projected Lift', value: '+6.2pp avg' }, { label: 'Investment', value: '$2.1M' }],
    ['Initiative', 'Target Measure', 'Enrolled', 'Status', 'Impact to Date', 'ROI'],
    [
      { Initiative: 'Warm Handoff Pilot', 'Target Measure': 'FUH 7-Day', Enrolled: '480', Status: 'Active', 'Impact to Date': '+12.0pp', ROI: '$3.40:$1' },
      { Initiative: 'Telehealth BH Expansion', 'Target Measure': 'FUH/FUM', Enrolled: '2,400', Status: 'Scaling', 'Impact to Date': '+6.8pp', ROI: '$2.80:$1' },
      { Initiative: 'MAT Hub & Spoke', 'Target Measure': 'IET', Enrolled: '1,200', Status: 'Active', 'Impact to Date': '+8.2pp', ROI: '$4.20:$1' },
      { Initiative: 'PHQ-9 Workflow Integration', 'Target Measure': 'Depression Screen', Enrolled: '12,000', Status: 'Active', 'Impact to Date': '+4.6pp', ROI: '$2.10:$1' },
      { Initiative: 'Collaborative Care Model', 'Target Measure': 'ADD', Enrolled: '800', Status: 'Pilot', 'Impact to Date': '+3.2pp', ROI: 'TBD' },
      { Initiative: 'Peer Support Specialists', 'Target Measure': 'FUH/IET', Enrolled: '600', Status: 'Pilot', 'Impact to Date': '+5.4pp', ROI: 'TBD' },
    ],
    [{ type: 'positive', text: 'MAT Hub & Spoke model showing highest ROI at $4.20:$1 — state recognized as best practice.' }, { type: 'neutral', text: 'Collaborative Care and Peer Support in pilot phase — full ROI assessment expected Q4 2025.' }],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   CARE GAPS
   ═══════════════════════════════════════════════════════════════ */
const mcaidGapsDrill: Record<string, DrillDetail> = {
  'kpi-0': d(
    'Gap Closure Dashboard — Medicaid', 'Real-time care gap closure metrics across all Medicaid measures', CHART_COLORS.chart2,
    [{ label: 'Total Open', value: '68.4K' }, { label: 'Closed YTD', value: '28.2K' }, { label: 'Closure Rate', value: '28.6%' }, { label: 'Projected EOY', value: '48.2%' }],
    ['Priority Tier', 'Open Gaps', 'Closed YTD', 'Rate', 'Revenue Impact', 'Status'],
    [
      { 'Priority Tier': 'Tier 1 — Critical', 'Open Gaps': '12,400', 'Closed YTD': '4,216', Rate: '34.0%', 'Revenue Impact': '$1.8M', Status: 'on-track' },
      { 'Priority Tier': 'Tier 2 — High', 'Open Gaps': '22,600', 'Closed YTD': '7,458', Rate: '33.0%', 'Revenue Impact': '$1.2M', Status: 'on-track' },
      { 'Priority Tier': 'Tier 3 — Standard', 'Open Gaps': '18,400', 'Closed YTD': '4,784', Rate: '26.0%', 'Revenue Impact': '$600K', Status: 'watch' },
      { 'Priority Tier': 'Tier 4 — Preventive', 'Open Gaps': '15,000', 'Closed YTD': '3,150', Rate: '21.0%', 'Revenue Impact': '$400K', Status: 'watch' },
      { 'Priority Tier': 'All Tiers', 'Open Gaps': '68,400', 'Closed YTD': '19,608', Rate: '28.6%', 'Revenue Impact': '$4.0M', Status: 'on-track' },
    ],
    [{ type: 'positive', text: 'Tier 1 and Tier 2 gaps closing at 33-34% — prioritized outreach showing results.' }, { type: 'neutral', text: 'Tier 3 and 4 closure rates lower but acceptable — focus remains on highest-impact gaps.' }],
  ),
  'kpi-1': d(
    'Gaps by Measure — Top Priorities', 'Open care gaps ranked by measure with closure progress', CHART_COLORS.chart2,
    [{ label: 'Measures Tracked', value: '24' }, { label: 'Largest Gap', value: 'BCS (8.2K)' }, { label: 'Best Closure', value: 'AAP (42%)' }, { label: 'Avg Closure', value: '28.6%' }],
    ['Measure', 'Open Gaps', 'Closed YTD', 'Closure %', 'Outreach Active', 'Status'],
    [
      { Measure: 'BCS — Breast Cancer Screen', 'Open Gaps': '8,200', 'Closed YTD': '2,132', 'Closure %': '26.0%', 'Outreach Active': 'Yes', Status: 'on-track' },
      { Measure: 'CBP — Blood Pressure', 'Open Gaps': '7,400', 'Closed YTD': '1,924', 'Closure %': '26.0%', 'Outreach Active': 'Yes', Status: 'on-track' },
      { Measure: 'CIS — Immunizations', 'Open Gaps': '6,800', 'Closed YTD': '2,176', 'Closure %': '32.0%', 'Outreach Active': 'Yes', Status: 'on-track' },
      { Measure: 'FUH — BH Follow-Up', 'Open Gaps': '5,600', 'Closed YTD': '1,008', 'Closure %': '18.0%', 'Outreach Active': 'Yes', Status: 'at-risk' },
      { Measure: 'W30 — Well-Child', 'Open Gaps': '4,800', 'Closed YTD': '1,440', 'Closure %': '30.0%', 'Outreach Active': 'Yes', Status: 'on-track' },
      { Measure: 'AAP — Adult Access', 'Open Gaps': '4,200', 'Closed YTD': '1,764', 'Closure %': '42.0%', 'Outreach Active': 'Yes', Status: 'exceeding' },
    ],
    [{ type: 'positive', text: 'AAP leading all measures in closure rate at 42% — appointment scheduling automation contributing.' }, { type: 'warning', text: 'FUH gap closure at 18% is lowest — BH access constraints limiting closure velocity.' }],
  ),
  'kpi-2': d(
    'Outreach & Campaigns — Medicaid', 'Active outreach campaigns targeting care gap closure', CHART_COLORS.chart2,
    [{ label: 'Active Campaigns', value: '12' }, { label: 'Members Reached', value: '42.6K' }, { label: 'Engagement Rate', value: '34.2%' }, { label: 'Gaps Closed via Outreach', value: '8.4K' }],
    ['Campaign', 'Channel', 'Members', 'Engaged', 'Gaps Closed', 'Status'],
    [
      { Campaign: 'Mammography Reminder', Channel: 'IVR + Text', Members: '8,200', Engaged: '3,116', 'Gaps Closed': '1,640', Status: 'active' },
      { Campaign: 'Well-Child Scheduling', Channel: 'CHW + Text', Members: '4,800', Engaged: '1,920', 'Gaps Closed': '960', Status: 'active' },
      { Campaign: 'A1c Lab Reminder', Channel: 'Text + Portal', Members: '6,400', Engaged: '2,112', 'Gaps Closed': '1,024', Status: 'active' },
      { Campaign: 'BP Check Campaign', Channel: 'IVR + Mail', Members: '7,400', Engaged: '2,368', 'Gaps Closed': '1,184', Status: 'active' },
      { Campaign: 'BH Follow-Up Outreach', Channel: 'Phone + CHW', Members: '5,600', Engaged: '1,568', 'Gaps Closed': '672', Status: 'active' },
      { Campaign: 'Immunization Clinics', Channel: 'Community Events', Members: '6,800', Engaged: '2,720', 'Gaps Closed': '1,360', Status: 'active' },
    ],
    [{ type: 'positive', text: 'Mammography campaign has highest conversion at 52.6% of engaged members closing the gap.' }, { type: 'neutral', text: 'BH Follow-Up outreach has lowest engagement at 28% — testing warm handoff vs cold outreach.' }],
  ),
  'kpi-3': d(
    'CHW Outreach — Medicaid', 'Community health worker program metrics and member engagement', CHART_COLORS.chart1,
    [{ label: 'Active CHWs', value: '24' }, { label: 'Members Assigned', value: '4,800' }, { label: 'Contact Rate', value: '82.4%' }, { label: 'Gap Closure Lift', value: '+12.6pp' }],
    ['CHW Region', 'CHWs', 'Assigned', 'Contacted', 'Gaps Closed', 'Status'],
    [
      { 'CHW Region': 'Metro Central', CHWs: 8, Assigned: '1,600', Contacted: '1,376', 'Gaps Closed': '624', Status: 'high-performing' },
      { 'CHW Region': 'Metro East', CHWs: 6, Assigned: '1,200', Contacted: '984', 'Gaps Closed': '432', Status: 'on-track' },
      { 'CHW Region': 'Suburban North', CHWs: 4, Assigned: '800', Contacted: '640', 'Gaps Closed': '272', Status: 'on-track' },
      { 'CHW Region': 'Rural South', CHWs: 4, Assigned: '800', Contacted: '624', 'Gaps Closed': '248', Status: 'on-track' },
      { 'CHW Region': 'Rural West', CHWs: 2, Assigned: '400', Contacted: '304', 'Gaps Closed': '112', Status: 'scaling' },
    ],
    [{ type: 'positive', text: 'Members with CHW assignment show 12.6pp higher gap closure rate than matched controls.' }, { type: 'neutral', text: 'Rural West region has only 2 CHWs — recruitment pipeline active for 4 additional hires.' }],
  ),
  'chart-0': d(
    'Gap Closure Trend — Rolling 12mo', 'Monthly gap closure trajectory with projected end-of-year estimate', CHART_COLORS.chart2,
    [{ label: 'Jul Start', value: '81.2K open' }, { label: 'Current', value: '68.4K open' }, { label: 'Reduction', value: '-15.8%' }, { label: 'EOY Projected', value: '52.0K' }],
    ['Month', 'Open Gaps', 'Closed', 'Net Change', 'Closure Rate', 'Status'],
    [
      { Month: 'Jul', 'Open Gaps': '81,200', Closed: '1,800', 'Net Change': '-400', 'Closure Rate': '2.2%', Status: 'baseline' },
      { Month: 'Sep', 'Open Gaps': '78,400', Closed: '2,100', 'Net Change': '-1,400', 'Closure Rate': '5.8%', Status: 'on-track' },
      { Month: 'Nov', 'Open Gaps': '74,800', Closed: '2,500', 'Net Change': '-1,800', 'Closure Rate': '12.4%', Status: 'on-track' },
      { Month: 'Jan', 'Open Gaps': '72,000', Closed: '2,800', 'Net Change': '-1,400', 'Closure Rate': '18.2%', Status: 'on-track' },
      { Month: 'Mar', 'Open Gaps': '70,200', Closed: '3,100', 'Net Change': '-900', 'Closure Rate': '24.6%', Status: 'on-track' },
      { Month: 'May', 'Open Gaps': '68,400', Closed: '3,300', 'Net Change': '-900', 'Closure Rate': '28.6%', Status: 'on-track' },
    ],
    [{ type: 'positive', text: 'Consistent month-over-month improvement — closure velocity increasing as outreach campaigns mature.' }, { type: 'neutral', text: 'Projected EOY rate of 48.2% would be a plan record for Medicaid line of business.' }],
  ),
  'chart-1': d(
    'Gap Closure by Outreach Channel', 'Effectiveness comparison of outreach channels for gap closure', CHART_COLORS.chart2,
    [{ label: 'Channels Active', value: '6' }, { label: 'Best Channel', value: 'CHW (38%)' }, { label: 'Most Volume', value: 'IVR (18K)' }, { label: 'Best ROI', value: 'Text ($0.42/gap)' }],
    ['Channel', 'Members Reached', 'Engaged', 'Gaps Closed', 'Conversion', 'Cost/Gap Closed'],
    [
      { Channel: 'CHW Home Visit', 'Members Reached': '4,800', Engaged: '3,936', 'Gaps Closed': '1,824', Conversion: '38.0%', 'Cost/Gap Closed': '$86' },
      { Channel: 'IVR Automated Call', 'Members Reached': '18,200', Engaged: '5,460', 'Gaps Closed': '2,184', Conversion: '12.0%', 'Cost/Gap Closed': '$4.20' },
      { Channel: 'Text/SMS', 'Members Reached': '22,400', Engaged: '8,064', 'Gaps Closed': '3,360', Conversion: '15.0%', 'Cost/Gap Closed': '$0.42' },
      { Channel: 'Mailed Letter', 'Members Reached': '14,600', Engaged: '2,920', 'Gaps Closed': '1,168', Conversion: '8.0%', 'Cost/Gap Closed': '$2.80' },
      { Channel: 'Provider Alert', 'Members Reached': '12,800', Engaged: '6,400', 'Gaps Closed': '3,200', Conversion: '25.0%', 'Cost/Gap Closed': '$1.60' },
    ],
    [{ type: 'positive', text: 'CHW home visits show highest conversion at 38% but highest cost; text/SMS is most cost-effective at $0.42/gap.' }, { type: 'neutral', text: 'Provider alerts are strong middle ground — 25% conversion at $1.60/gap; scaling to all network providers.' }],
  ),
  'table-0': d(
    'Members with Multiple Open Gaps', 'High-priority members with 3+ open care gaps for coordinated outreach', CHART_COLORS.chart4,
    [{ label: 'Members w/ 3+ Gaps', value: '8,200' }, { label: 'Avg Gaps/Member', value: '4.2' }, { label: 'High Risk %', value: '42%' }, { label: 'CHW Assigned', value: '2,400' }],
    ['Gap Count', 'Members', '% of Total', 'Avg Risk Score', 'CHW Coverage', 'Status'],
    [
      { 'Gap Count': '3 gaps', Members: '3,800', '% of Total': '46.3%', 'Avg Risk Score': '2.4', 'CHW Coverage': '24%', Status: 'standard' },
      { 'Gap Count': '4 gaps', Members: '2,400', '% of Total': '29.3%', 'Avg Risk Score': '3.1', 'CHW Coverage': '32%', Status: 'priority' },
      { 'Gap Count': '5 gaps', Members: '1,200', '% of Total': '14.6%', 'Avg Risk Score': '3.8', 'CHW Coverage': '48%', Status: 'high-priority' },
      { 'Gap Count': '6+ gaps', Members: '800', '% of Total': '9.8%', 'Avg Risk Score': '4.4', 'CHW Coverage': '62%', Status: 'critical' },
      { 'Gap Count': 'All 3+', Members: '8,200', '% of Total': '100%', 'Avg Risk Score': '3.1', 'CHW Coverage': '29%', Status: 'active-outreach' },
    ],
    [{ type: 'warning', text: '800 members with 6+ open gaps and avg risk score of 4.4 — prioritized for intensive CHW coordination.' }, { type: 'positive', text: 'CHW coverage increases with gap count — highest-need members getting most intensive support.' }],
  ),
};

/* ═══════════════════════════════════════════════════════════════
   MASTER LOOKUP — MEDICAID DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */
export const MEDICAID_DRILL_DATA: Record<string, Record<string, DrillDetail>> = {
  // HEDIS
  'mcaid-hedis-current':     mcaidHedisDrill,
  'mcaid-hedis-trending':    mcaidHedisDrill,
  // Core Set
  'mcaid-core-set-child':    mcaidCoreDrill,
  'mcaid-core-set-adult':    mcaidCoreDrill,
  'mcaid-epsdt':             mcaidCoreDrill,
  // CAHPS & Complaints
  'mcaid-cahps-survey':      mcaidCahpsDrill,
  'mcaid-cahps-trending':    mcaidCahpsDrill,
  'mcaid-member-complaints': mcaidCahpsDrill,
  // Accreditation / EQRO / Scorecard / CAP
  'mcaid-ncqa-accreditation': mcaidAccredDrill,
  'mcaid-eqro':              mcaidAccredDrill,
  'mcaid-state-scorecard':   mcaidAccredDrill,
  'mcaid-corrective-action': mcaidAccredDrill,
  // Maternal & Child Health
  'mcaid-prenatal':          mcaidMaternalDrill,
  'mcaid-postpartum':        mcaidMaternalDrill,
  'mcaid-well-child':        mcaidMaternalDrill,
  'mcaid-immunizations':     mcaidMaternalDrill,
  'mcaid-lead-screening':    mcaidMaternalDrill,
  // Behavioral Health
  'mcaid-bh-followup':       mcaidBhDrill,
  'mcaid-sud-treatment':     mcaidBhDrill,
  'mcaid-depression-screen': mcaidBhDrill,
  'mcaid-adhd':              mcaidBhDrill,
  // Care Gaps
  'mcaid-gaps-dashboard':    mcaidGapsDrill,
  'mcaid-gaps-by-measure':   mcaidGapsDrill,
  'mcaid-gaps-outreach':     mcaidGapsDrill,
  'mcaid-chw-outreach':      mcaidGapsDrill,
};
