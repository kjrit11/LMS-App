/* ═══════════════════════════════════════════════════════════════
   PATIENT COHORT DATA — 10 cohorts + ~40 alerts
   ═══════════════════════════════════════════════════════════════ */

import type { CohortDefinition, CohortAlert } from '@/types';
import { COLORS, CHART_COLORS } from '@/config/tokens';

/* ─── Seeded random (same pattern as patientData.ts) ─── */
function sr(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function ri(a: number, b: number, r: () => number) { return a + Math.floor(r() * (b - a + 1)); }

const MONTHS = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];

function generateTrend(base: number, r: () => number): { month: string; members: number }[] {
  let v = base;
  return MONTHS.map(m => {
    v = v + ri(-30, 45, r);
    return { month: m, members: Math.max(50, v) };
  });
}

/* ═══════════════════════════════════════════════════════════════
   10 COHORT DEFINITIONS
   ═══════════════════════════════════════════════════════════════ */

const PAYER_COLORS = {
  Medicare: CHART_COLORS.chart2,
  Medicaid: CHART_COLORS.chart1,
  Commercial: CHART_COLORS.chart5,
};

const r1 = sr(42);

export const COHORTS: CohortDefinition[] = [
  {
    id: 'diabetes-mgmt',
    name: 'Diabetes Management',
    description: 'Type 2 Diabetes with A1c monitoring and medication adherence focus',
    payer: 'Medicare',
    color: CHART_COLORS.chart2,
    memberCount: 1842,
    hedisRate: 78.2,
    hedisTarget: 85.0,
    gapClosure: 62,
    pmpm: 1245,
    trendData: generateTrend(1800, r1),
    riskDistribution: [
      { level: 'High', count: 368, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 737, color: CHART_COLORS.chart4},
      { level: 'Low', count: 737, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'CDC-A1c', openCount: 412, rate: 22.4 },
      { measure: 'CDC-Eye', openCount: 389, rate: 21.1 },
      { measure: 'MAD-DM', openCount: 276, rate: 15.0 },
      { measure: 'KED', openCount: 221, rate: 12.0 },
      { measure: 'CBP', openCount: 184, rate: 10.0 },
    ],
  },
  {
    id: 'chf-care',
    name: 'CHF Care Program',
    description: 'Congestive heart failure members with readmission prevention protocols',
    payer: 'Medicare',
    color: CHART_COLORS.chart6,
    memberCount: 924,
    hedisRate: 71.5,
    hedisTarget: 80.0,
    gapClosure: 54,
    pmpm: 2890,
    trendData: generateTrend(900, r1),
    riskDistribution: [
      { level: 'High', count: 370, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 333, color: CHART_COLORS.chart4},
      { level: 'Low', count: 221, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'FUA', openCount: 198, rate: 21.4 },
      { measure: 'CBP', openCount: 167, rate: 18.1 },
      { measure: 'MAD-RAS', openCount: 148, rate: 16.0 },
      { measure: 'SPC', openCount: 111, rate: 12.0 },
      { measure: 'AWV', openCount: 92, rate: 10.0 },
    ],
  },
  {
    id: 'copd-respiratory',
    name: 'COPD Respiratory',
    description: 'Chronic obstructive pulmonary disease with exacerbation tracking',
    payer: 'Medicaid',
    color: CHART_COLORS.chart3,
    memberCount: 1156,
    hedisRate: 68.9,
    hedisTarget: 78.0,
    gapClosure: 48,
    pmpm: 1678,
    trendData: generateTrend(1100, r1),
    riskDistribution: [
      { level: 'High', count: 347, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 462, color: CHART_COLORS.chart4},
      { level: 'Low', count: 347, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'FUA', openCount: 289, rate: 25.0 },
      { measure: 'AWV', openCount: 231, rate: 20.0 },
      { measure: 'MAD-Statin', openCount: 162, rate: 14.0 },
      { measure: 'SPC', openCount: 127, rate: 11.0 },
      { measure: 'COL', openCount: 104, rate: 9.0 },
    ],
  },
  {
    id: 'ckd-stages',
    name: 'CKD Stages 3-4',
    description: 'Chronic kidney disease progression monitoring with nephrology coordination',
    payer: 'Medicare',
    color: CHART_COLORS.chart4,
    memberCount: 687,
    hedisRate: 74.1,
    hedisTarget: 82.0,
    gapClosure: 57,
    pmpm: 2340,
    trendData: generateTrend(670, r1),
    riskDistribution: [
      { level: 'High', count: 275, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 247, color: CHART_COLORS.chart4},
      { level: 'Low', count: 165, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'KED', openCount: 158, rate: 23.0 },
      { measure: 'CBP', openCount: 130, rate: 18.9 },
      { measure: 'CDC-A1c', openCount: 96, rate: 14.0 },
      { measure: 'MAD-RAS', openCount: 82, rate: 11.9 },
      { measure: 'AWV', openCount: 62, rate: 9.0 },
    ],
  },
  {
    id: 'behavioral-health',
    name: 'Behavioral Health',
    description: 'Depression, anxiety, and substance use disorder integrated care',
    payer: 'Medicaid',
    color: CHART_COLORS.chart6,
    memberCount: 1378,
    hedisRate: 63.4,
    hedisTarget: 75.0,
    gapClosure: 41,
    pmpm: 1520,
    trendData: generateTrend(1350, r1),
    riskDistribution: [
      { level: 'High', count: 414, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 551, color: CHART_COLORS.chart4},
      { level: 'Low', count: 413, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'FMC', openCount: 427, rate: 31.0 },
      { measure: 'FUA', openCount: 303, rate: 22.0 },
      { measure: 'AWV', openCount: 234, rate: 17.0 },
      { measure: 'MAD-Statin', openCount: 138, rate: 10.0 },
      { measure: 'BCS', openCount: 96, rate: 7.0 },
    ],
  },
  {
    id: 'maternal-health',
    name: 'Maternal Health',
    description: 'Prenatal through postpartum care coordination and monitoring',
    payer: 'Medicaid',
    color: CHART_COLORS.chart5,
    memberCount: 543,
    hedisRate: 82.6,
    hedisTarget: 90.0,
    gapClosure: 71,
    pmpm: 1890,
    trendData: generateTrend(530, r1),
    riskDistribution: [
      { level: 'High', count: 81, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 217, color: CHART_COLORS.chart4},
      { level: 'Low', count: 245, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'AWV', openCount: 76, rate: 14.0 },
      { measure: 'BCS', openCount: 54, rate: 10.0 },
      { measure: 'COL', openCount: 38, rate: 7.0 },
      { measure: 'CDC-A1c', openCount: 27, rate: 5.0 },
      { measure: 'CBP', openCount: 22, rate: 4.0 },
    ],
  },
  {
    id: 'hypertension-ctrl',
    name: 'Hypertension Control',
    description: 'Blood pressure management with medication adherence and lifestyle coaching',
    payer: 'Commercial',
    color: CHART_COLORS.chart1,
    memberCount: 2105,
    hedisRate: 81.3,
    hedisTarget: 88.0,
    gapClosure: 67,
    pmpm: 890,
    trendData: generateTrend(2050, r1),
    riskDistribution: [
      { level: 'High', count: 316, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 842, color: CHART_COLORS.chart4},
      { level: 'Low', count: 947, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'CBP', openCount: 379, rate: 18.0 },
      { measure: 'MAD-RAS', openCount: 295, rate: 14.0 },
      { measure: 'AWV', openCount: 232, rate: 11.0 },
      { measure: 'SPC', openCount: 168, rate: 8.0 },
      { measure: 'COL', openCount: 126, rate: 6.0 },
    ],
  },
  {
    id: 'oncology-survivors',
    name: 'Oncology Survivors',
    description: 'Cancer survivorship care with screening adherence and follow-up coordination',
    payer: 'Medicare',
    color: CHART_COLORS.chart5,
    memberCount: 412,
    hedisRate: 76.8,
    hedisTarget: 85.0,
    gapClosure: 59,
    pmpm: 3210,
    trendData: generateTrend(400, r1),
    riskDistribution: [
      { level: 'High', count: 124, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 165, color: CHART_COLORS.chart4},
      { level: 'Low', count: 123, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'BCS', openCount: 82, rate: 19.9 },
      { measure: 'COL', openCount: 66, rate: 16.0 },
      { measure: 'AWV', openCount: 49, rate: 11.9 },
      { measure: 'CDC-A1c', openCount: 37, rate: 9.0 },
      { measure: 'CBP', openCount: 29, rate: 7.0 },
    ],
  },
  {
    id: 'chronic-pain',
    name: 'Chronic Pain Management',
    description: 'Multi-modal pain management with opioid stewardship and functional outcomes',
    payer: 'Commercial',
    color: CHART_COLORS.chart4,
    memberCount: 789,
    hedisRate: 69.7,
    hedisTarget: 78.0,
    gapClosure: 45,
    pmpm: 1450,
    trendData: generateTrend(770, r1),
    riskDistribution: [
      { level: 'High', count: 237, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 316, color: CHART_COLORS.chart4},
      { level: 'Low', count: 236, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'FMC', openCount: 189, rate: 24.0 },
      { measure: 'AWV', openCount: 142, rate: 18.0 },
      { measure: 'MAD-Statin', openCount: 95, rate: 12.0 },
      { measure: 'COL', openCount: 71, rate: 9.0 },
      { measure: 'BCS', openCount: 55, rate: 7.0 },
    ],
  },
  {
    id: 'metabolic-syndrome',
    name: 'Metabolic Syndrome',
    description: 'Combined metabolic risk factors with weight management and lipid control',
    payer: 'Commercial',
    color: CHART_COLORS.chart3,
    memberCount: 1534,
    hedisRate: 73.5,
    hedisTarget: 82.0,
    gapClosure: 52,
    pmpm: 1120,
    trendData: generateTrend(1500, r1),
    riskDistribution: [
      { level: 'High', count: 307, color: CHART_COLORS.chart5},
      { level: 'Medium', count: 614, color: CHART_COLORS.chart4},
      { level: 'Low', count: 613, color: CHART_COLORS.chart1},
    ],
    topCareGaps: [
      { measure: 'CDC-A1c', openCount: 337, rate: 22.0 },
      { measure: 'CBP', openCount: 276, rate: 18.0 },
      { measure: 'MAD-Statin', openCount: 184, rate: 12.0 },
      { measure: 'AWV', openCount: 138, rate: 9.0 },
      { measure: 'COL', openCount: 107, rate: 7.0 },
    ],
  },
];

/* ═══════════════════════════════════════════════════════════════
   ALERT DATA — ~40 alerts across cohorts
   ═══════════════════════════════════════════════════════════════ */

const FIRST_NAMES = ['Maria', 'James', 'Patricia', 'Robert', 'Linda', 'Michael', 'Barbara', 'William', 'Elizabeth', 'David', 'Jennifer', 'Richard', 'Susan', 'Charles', 'Karen', 'Thomas', 'Dorothy', 'Daniel', 'Lisa', 'Matthew'];
const LAST_NAMES = ['Garcia', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'White', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker'];

const r2 = sr(7919);

function generateAlerts(): CohortAlert[] {
  const alerts: CohortAlert[] = [];
  let id = 1;

  for (const cohort of COHORTS) {
    // ADT events (2-3 per cohort)
    const adtCount = ri(2, 3, r2);
    for (let i = 0; i < adtCount; i++) {
      const fn = FIRST_NAMES[ri(0, FIRST_NAMES.length - 1, r2)];
      const ln = LAST_NAMES[ri(0, LAST_NAMES.length - 1, r2)];
      const hour = ri(0, 23, r2);
      const min = ri(0, 59, r2);
      const day = ri(20, 26, r2);
      alerts.push({
        id: `alert-${id++}`,
        cohortId: cohort.id,
        cohortName: cohort.name,
        type: 'adt',
        severity: r2() > 0.6 ? 'critical' : 'warning',
        title: `${r2() > 0.5 ? 'ED Visit' : 'Inpatient Admission'} — ${fn} ${ln}`,
        detail: `${r2() > 0.5 ? 'Emergency department visit' : 'Hospital admission'} at ${r2() > 0.5 ? 'Northwestern Memorial' : 'Rush University Medical Center'}. ${cohort.name} cohort member.`,
        timestamp: `Feb ${day}, 2026 ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
        patientName: `${fn} ${ln}`,
        mrn: `MRN${String(ri(100000, 999999, r2))}`,
      });
    }

    // Gap deadline (1-2 per cohort)
    const gapCount = ri(1, 2, r2);
    for (let i = 0; i < gapCount; i++) {
      const gap = cohort.topCareGaps[ri(0, Math.min(2, cohort.topCareGaps.length - 1), r2)];
      const daysLeft = ri(3, 21, r2);
      alerts.push({
        id: `alert-${id++}`,
        cohortId: cohort.id,
        cohortName: cohort.name,
        type: 'gap-deadline',
        severity: daysLeft <= 7 ? 'critical' : 'warning',
        title: `${gap.measure} gap closure deadline in ${daysLeft} days`,
        detail: `${gap.openCount} open gaps for ${gap.measure} in ${cohort.name}. Current closure rate: ${(100 - gap.rate).toFixed(0)}%.`,
        timestamp: `Feb ${ri(20, 26, r2)}, 2026 ${String(ri(8, 17, r2)).padStart(2, '0')}:00`,
      });
    }
  }

  // Risk escalation flags (8 total spread across cohorts)
  for (let i = 0; i < 8; i++) {
    const cohort = COHORTS[ri(0, COHORTS.length - 1, r2)];
    const fn = FIRST_NAMES[ri(0, FIRST_NAMES.length - 1, r2)];
    const ln = LAST_NAMES[ri(0, LAST_NAMES.length - 1, r2)];
    alerts.push({
      id: `alert-${id++}`,
      cohortId: cohort.id,
      cohortName: cohort.name,
      type: 'risk-escalation',
      severity: 'critical',
      title: `Risk score escalation — ${fn} ${ln}`,
      detail: `Risk level changed from Medium to High. RAF score increased by ${(r2() * 0.8 + 0.2).toFixed(2)}. Recommend immediate care coordination review.`,
      timestamp: `Feb ${ri(20, 26, r2)}, 2026 ${String(ri(6, 20, r2)).padStart(2, '0')}:${String(ri(0, 59, r2)).padStart(2, '0')}`,
      patientName: `${fn} ${ln}`,
      mrn: `MRN${String(ri(100000, 999999, r2))}`,
    });
  }

  // PDC alerts (6 total)
  for (let i = 0; i < 6; i++) {
    const cohort = COHORTS[ri(0, COHORTS.length - 1, r2)];
    const medClass = ['Diabetes', 'RAS Antagonists', 'Statins'][ri(0, 2, r2)];
    const pdc = ri(55, 78, r2);
    alerts.push({
      id: `alert-${id++}`,
      cohortId: cohort.id,
      cohortName: cohort.name,
      type: 'pdc',
      severity: pdc < 65 ? 'critical' : 'warning',
      title: `PDC below threshold — ${medClass} (${pdc}%)`,
      detail: `${ri(12, 45, r2)} members in ${cohort.name} have PDC < 80% for ${medClass} medications. Outreach recommended.`,
      timestamp: `Feb ${ri(20, 26, r2)}, 2026 ${String(ri(8, 17, r2)).padStart(2, '0')}:00`,
    });
  }

  // Sort by timestamp descending
  alerts.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return alerts;
}

export const COHORT_ALERTS: CohortAlert[] = generateAlerts();

export { PAYER_COLORS };
