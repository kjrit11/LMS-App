import type { Patient } from '@/config/patientData';
import type { DynamicCohortCriteria } from '@/types';

export function filterPatients(
  patients: Patient[],
  criteria: DynamicCohortCriteria
): Patient[] {
  let result = patients;

  if (criteria.ageMin !== undefined)
    result = result.filter(p => p.age >= criteria.ageMin!);
  if (criteria.ageMax !== undefined)
    result = result.filter(p => p.age <= criteria.ageMax!);
  if (criteria.genders?.length)
    result = result.filter(p => criteria.genders!.includes(p.gender));
  if (criteria.riskLevels?.length)
    result = result.filter(p => criteria.riskLevels!.includes(p.riskLevel));
  if (criteria.conditions?.length)
    result = result.filter(p =>
      p.conditions.some(c =>
        criteria.conditions!.some(
          fc => c.name.toLowerCase().includes(fc.toLowerCase()) && c.status === 'Active'
        )
      )
    );
  if (criteria.rafMin !== undefined)
    result = result.filter(p => p.raf >= criteria.rafMin!);
  if (criteria.rafMax !== undefined)
    result = result.filter(p => p.raf <= criteria.rafMax!);
  if (criteria.payers?.length)
    result = result.filter(p => criteria.payers!.includes(p.payer));
  if (criteria.programs?.length)
    result = result.filter(p =>
      p.programs.some(prog => criteria.programs!.includes(prog))
    );
  if (criteria.careGapMeasures?.length)
    result = result.filter(p =>
      p.careGaps.some(g => criteria.careGapMeasures!.includes(g.measure))
    );
  if (criteria.careGapStatuses?.length)
    result = result.filter(p =>
      p.careGaps.some(
        g =>
          criteria.careGapStatuses!.includes(g.status) &&
          (!criteria.careGapMeasures?.length || criteria.careGapMeasures.includes(g.measure))
      )
    );

  return result;
}

/** Compute summary stats from a filtered patient set */
export function computeCohortStats(patients: Patient[]) {
  const n = patients.length;
  if (n === 0)
    return { avgAge: 0, avgRaf: 0, highPct: 0, medPct: 0, lowPct: 0 };

  const avgAge = Math.round(patients.reduce((s, p) => s + p.age, 0) / n);
  const avgRaf = +(patients.reduce((s, p) => s + p.raf, 0) / n).toFixed(3);
  const high = patients.filter(p => p.riskLevel === 'HIGH').length;
  const med = patients.filter(p => p.riskLevel === 'MEDIUM').length;
  const low = patients.filter(p => p.riskLevel === 'LOW').length;

  return {
    avgAge,
    avgRaf,
    highPct: Math.round((high / n) * 100),
    medPct: Math.round((med / n) * 100),
    lowPct: Math.round((low / n) * 100),
  };
}
