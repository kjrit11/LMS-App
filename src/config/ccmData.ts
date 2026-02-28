import { PATIENTS } from '@/config/patientData';
import { STAFF } from '@/config/careManagementData';
import type { CCMTimeEntry, CCMMonthlyRollup, CCMActivityType, CCMModality, CCMBillableStatus } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   SEEDED RANDOM
   ═══════════════════════════════════════════════════════════════ */
function seededRandom(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function pick<T>(a: T[], r: () => number): T { return a[Math.floor(r() * a.length)]; }

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
const ACTIVITIES: CCMActivityType[] = ['Outreach', 'Care Coordination', 'Medication Review', 'Care Plan Update', 'Documentation'];
const MODALITIES: CCMModality[] = ['Phone', 'SMS', 'Portal', 'Chart Review', 'Provider Coordination'];

const NOTES = [
  'Discussed medication adherence and refill schedule with patient.',
  'Coordinated with PCP office regarding upcoming lab orders.',
  'Reviewed care plan goals and updated target dates based on progress.',
  'Called patient for wellness check; no concerns reported at this time.',
  'Reviewed recent lab results and discussed findings with patient.',
  'Coordinated specialist referral for cardiology follow-up visit.',
  'Completed medication reconciliation after recent discharge from hospital.',
  'Patient reported improved symptoms; updated care plan accordingly.',
  'Left voicemail for patient regarding overdue assessment completion.',
  'Discussed dietary recommendations and provided educational materials.',
  'Reviewed home blood pressure readings and adjusted monitoring plan.',
  'Coordinated with pharmacy regarding prior authorization for medication.',
  'Completed fall risk assessment and updated safety plan for patient.',
  'Discussed smoking cessation resources and scheduled follow-up call.',
  'Reviewed recent ED visit and coordinated post-visit care plan update.',
  'Patient expressed concerns about side effects; escalated to provider.',
  'Updated transition of care checklist following SNF discharge.',
  'Completed PHQ-9 screening; score stable from last assessment period.',
  'Coordinated DME delivery and confirmed patient received equipment.',
  'Reviewed SDOH screening results and connected patient to community resources.',
];

const CM_PATIENTS = PATIENTS.slice(0, 250);
const CURRENT_MONTH = '2026-02';

/* ═══════════════════════════════════════════════════════════════
   GENERATE HISTORICAL TIME ENTRIES
   ═══════════════════════════════════════════════════════════════ */
function generateTimeEntries(): CCMTimeEntry[] {
  const rand = seededRandom(77777);
  const entries: CCMTimeEntry[] = [];
  let entryId = 1;

  for (const patient of CM_PATIENTS) {
    // Decide how many entries this patient gets (0-6 for current month)
    const entryCount = Math.floor(rand() * 7);
    if (entryCount === 0) continue;

    const careManager = pick(STAFF, rand);

    for (let e = 0; e < entryCount; e++) {
      // Spread entries across the month (Feb 1-26, 2026)
      const day = Math.min(26, Math.floor(rand() * 26) + 1);
      const hour = 8 + Math.floor(rand() * 9); // 8am - 5pm
      const minute = Math.floor(rand() * 60);
      const durationMin = 2 + Math.floor(rand() * 15); // 2-16 minutes

      const start = new Date(2026, 1, day, hour, minute, 0);
      const end = new Date(start.getTime() + durationMin * 60 * 1000);

      entries.push({
        id: `ccm-entry-${entryId++}`,
        memberId: patient.id,
        memberName: `${patient.lastName}, ${patient.firstName}`,
        userId: careManager.name,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        durationMinutes: durationMin,
        activityType: pick(ACTIVITIES, rand),
        modality: pick(MODALITIES, rand),
        note: pick(NOTES, rand),
        month: CURRENT_MONTH,
        program: 'CCM',
      });
    }
  }

  return entries;
}

/* ═══════════════════════════════════════════════════════════════
   COMPUTE MONTHLY ROLLUPS
   ═══════════════════════════════════════════════════════════════ */
function computeBillableStatus(minutes: number): CCMBillableStatus {
  if (minutes >= 60) return 'Eligible 60+';
  if (minutes >= 20) return 'Eligible';
  if (minutes >= 10) return 'In Progress';
  return 'Not Started';
}

function computeRollups(entries: CCMTimeEntry[]): CCMMonthlyRollup[] {
  const rand = seededRandom(88888);
  const byMember = new Map<string, CCMTimeEntry[]>();

  for (const entry of entries) {
    const list = byMember.get(entry.memberId) ?? [];
    list.push(entry);
    byMember.set(entry.memberId, list);
  }

  const rollups: CCMMonthlyRollup[] = [];

  // Generate rollups for ALL CM patients (even those with 0 entries)
  for (const patient of CM_PATIENTS) {
    const memberEntries = byMember.get(patient.id) ?? [];
    const totalMinutes = memberEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
    const lastEntry = memberEntries.sort((a, b) => b.endTime.localeCompare(a.endTime))[0];

    rollups.push({
      memberId: patient.id,
      memberName: `${patient.lastName}, ${patient.firstName}`,
      month: CURRENT_MONTH,
      totalMinutes,
      billableStatus: computeBillableStatus(totalMinutes),
      entryCount: memberEntries.length,
      lastActivityDate: lastEntry?.endTime
        ? new Date(lastEntry.endTime).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
        : '',
      careManager: lastEntry?.userId ?? pick(STAFF, rand).name,
      documentationComplete: totalMinutes >= 20 ? rand() > 0.3 : false,
    });
  }

  return rollups;
}

/* ═══════════════════════════════════════════════════════════════
   EXPORTS
   ═══════════════════════════════════════════════════════════════ */
export const CCM_TIME_ENTRIES = generateTimeEntries();
export const CCM_MONTHLY_ROLLUPS = computeRollups(CCM_TIME_ENTRIES);

/** Recompute a single member's rollup from a full entries list */
export function recomputeRollup(memberId: string, entries: CCMTimeEntry[]): CCMMonthlyRollup {
  const memberEntries = entries.filter(e => e.memberId === memberId && e.month === CURRENT_MONTH);
  const totalMinutes = memberEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
  const lastEntry = memberEntries.sort((a, b) => b.endTime.localeCompare(a.endTime))[0];
  const patient = CM_PATIENTS.find(p => p.id === memberId);

  return {
    memberId,
    memberName: patient ? `${patient.lastName}, ${patient.firstName}` : lastEntry?.memberName ?? '',
    month: CURRENT_MONTH,
    totalMinutes,
    billableStatus: computeBillableStatus(totalMinutes),
    entryCount: memberEntries.length,
    lastActivityDate: lastEntry?.endTime
      ? new Date(lastEntry.endTime).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
      : '',
    careManager: lastEntry?.userId ?? 'D. Reyes',
    documentationComplete: totalMinutes >= 20 ? Math.random() > 0.3 : false,
  };
}

/* ═══════════════════════════════════════════════════════════════
   CPT CODE DEFINITIONS
   ═══════════════════════════════════════════════════════════════ */
export interface CPTCodeDef {
  code: string;
  description: string;
  minuteThreshold: number;
  reimbursementRate: number; // in dollars
  color: string;
}

export const CPT_CODES: CPTCodeDef[] = [
  { code: '99490', description: 'CCM (first 20 min)', minuteThreshold: 20, reimbursementRate: 62.69, color: '#0066FF' },
  { code: '99439', description: 'CCM (each add\'l 20 min)', minuteThreshold: 40, reimbursementRate: 47.48, color: '#7c3aed' },
  { code: '99487', description: 'Complex CCM (first 60 min)', minuteThreshold: 60, reimbursementRate: 131.83, color: '#10B981' },
  { code: '99489', description: 'Complex CCM (each add\'l 30 min)', minuteThreshold: 90, reimbursementRate: 72.47, color: '#F59E0B' },
];

export function computeCPTEligibility(rollups: CCMMonthlyRollup[]): { code: string; eligible: number; projectedRevenue: number }[] {
  return CPT_CODES.map(cpt => {
    const eligible = rollups.filter(r => r.totalMinutes >= cpt.minuteThreshold).length;
    return {
      code: cpt.code,
      eligible,
      projectedRevenue: Math.round(eligible * cpt.reimbursementRate * 100) / 100,
    };
  });
}

export function generateRevenueProjection(): { month: string; projected: number; actual: number }[] {
  return [
    { month: 'Sep', projected: 4200, actual: 3850 },
    { month: 'Oct', projected: 4500, actual: 4100 },
    { month: 'Nov', projected: 4800, actual: 4650 },
    { month: 'Dec', projected: 5100, actual: 4900 },
    { month: 'Jan', projected: 5400, actual: 5200 },
    { month: 'Feb', projected: 5800, actual: 0 },
  ];
}
