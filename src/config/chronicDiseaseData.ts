/* ═══════════════════════════════════════════════════════════════
   CHRONIC DISEASE DATA — 10 disease programs + ~60 alerts
   ═══════════════════════════════════════════════════════════════ */

import type { ChronicDiseaseProgram, ChronicDiseaseAlert, DiseaseCategory } from '@/types';
import { COLORS, CHART_COLORS } from '@/config/tokens';
import { PATIENTS } from './patientData';

/* ─── Seeded random (same pattern as patientData.ts) ─── */
function sr(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function ri(a: number, b: number, r: () => number) { return a + Math.floor(r() * (b - a + 1)); }

const MONTHS = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];

function generateControlTrend(base: number, r: () => number): { month: string; rate: number }[] {
  let v = base;
  return MONTHS.map(m => {
    v = v + (r() * 2.4 - 0.8);
    return { month: m, rate: +Math.max(40, Math.min(95, v)).toFixed(1) };
  });
}

/* ═══════════════════════════════════════════════════════════════
   CATEGORY COLORS
   ═══════════════════════════════════════════════════════════════ */

export const CATEGORY_COLORS: Record<DiseaseCategory, string> = {
  Cardiovascular: CHART_COLORS.chart5,
  Respiratory: CHART_COLORS.chart3,
  Renal: CHART_COLORS.chart2,
  Metabolic: CHART_COLORS.chart4,
  Behavioral: CHART_COLORS.chart1,
};

/* ═══════════════════════════════════════════════════════════════
   10 DISEASE PROGRAM DEFINITIONS
   ═══════════════════════════════════════════════════════════════ */

const r1 = sr(3571);

export const CHRONIC_DISEASES: ChronicDiseaseProgram[] = [
  {
    id: 'diabetes-t2',
    name: 'Diabetes Type 2',
    description: 'A1c monitoring, medication adherence, retinal screening, and kidney function tracking',
    category: 'Metabolic',
    color: CHART_COLORS.chart4,
    memberCount: 118200,
    controlRate: 72.8,
    controlTarget: 80.0,
    readmitRate: 8.4,
    pmpm: 1245,
    enrolledPct: 75.6,
    trendData: generateControlTrend(70, r1),
    severityDistribution: [
      { level: 'Severe', count: 17730, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 47280, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 53190, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'A1c Testing', enrolled: 89400, adherenceRate: 82.1 },
      { name: 'Retinal Exam', enrolled: 71200, adherenceRate: 68.4 },
      { name: 'Nephropathy Screening', enrolled: 64800, adherenceRate: 72.6 },
      { name: 'Statin Therapy', enrolled: 58400, adherenceRate: 76.2 },
      { name: 'Self-Mgmt Education', enrolled: 42100, adherenceRate: 61.8 },
    ],
  },
  {
    id: 'hypertension',
    name: 'Hypertension',
    description: 'Blood pressure management with medication adherence, lifestyle coaching, and CVD risk reduction',
    category: 'Cardiovascular',
    color: CHART_COLORS.chart5,
    memberCount: 160400,
    controlRate: 61.4,
    controlTarget: 72.0,
    readmitRate: 5.2,
    pmpm: 890,
    enrolledPct: 70.3,
    trendData: generateControlTrend(58, r1),
    severityDistribution: [
      { level: 'Severe', count: 19248, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 64160, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 76992, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'BP Monitoring', enrolled: 112800, adherenceRate: 78.4 },
      { name: 'RAS Antagonist Therapy', enrolled: 96200, adherenceRate: 71.2 },
      { name: 'Lifestyle Counseling', enrolled: 54100, adherenceRate: 58.6 },
      { name: 'Home BP Device', enrolled: 48200, adherenceRate: 82.1 },
      { name: 'Cardiac Rehab Referral', enrolled: 22400, adherenceRate: 64.8 },
    ],
  },
  {
    id: 'heart-failure',
    name: 'Heart Failure',
    description: 'CHF management with readmission prevention, daily weight monitoring, and fluid management',
    category: 'Cardiovascular',
    color: CHART_COLORS.chart6,
    memberCount: 59100,
    controlRate: 64.2,
    controlTarget: 75.0,
    readmitRate: 18.1,
    pmpm: 2890,
    enrolledPct: 81.6,
    trendData: generateControlTrend(62, r1),
    severityDistribution: [
      { level: 'Severe', count: 14775, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 23640, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 20685, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'Daily Weight Monitor', enrolled: 48200, adherenceRate: 74.2 },
      { name: 'Medication Titration', enrolled: 44100, adherenceRate: 69.8 },
      { name: 'Telehealth Check-ins', enrolled: 38600, adherenceRate: 81.4 },
      { name: 'Dietary Counseling', enrolled: 31200, adherenceRate: 56.2 },
      { name: 'Post-DC Follow-up', enrolled: 28400, adherenceRate: 72.6 },
    ],
  },
  {
    id: 'copd',
    name: 'COPD',
    description: 'Exacerbation tracking, inhaler technique coaching, pulmonary rehab, and smoking cessation',
    category: 'Respiratory',
    color: CHART_COLORS.chart3,
    memberCount: 50600,
    controlRate: 58.4,
    controlTarget: 70.0,
    readmitRate: 14.8,
    pmpm: 1678,
    enrolledPct: 75.9,
    trendData: generateControlTrend(55, r1),
    severityDistribution: [
      { level: 'Severe', count: 12650, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 22770, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 15180, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'Spirometry Testing', enrolled: 38400, adherenceRate: 72.4 },
      { name: 'Inhaler Technique', enrolled: 34200, adherenceRate: 64.8 },
      { name: 'Pulmonary Rehab', enrolled: 18400, adherenceRate: 52.1 },
      { name: 'Smoking Cessation', enrolled: 14200, adherenceRate: 38.6 },
      { name: 'Flu/Pneumonia Vaccine', enrolled: 42100, adherenceRate: 78.2 },
    ],
  },
  {
    id: 'ckd-stage3',
    name: 'CKD (Stage 3+)',
    description: 'Chronic kidney disease progression monitoring with nephrology coordination and dialysis prep',
    category: 'Renal',
    color: CHART_COLORS.chart2,
    memberCount: 46400,
    controlRate: 66.1,
    controlTarget: 78.0,
    readmitRate: 12.2,
    pmpm: 2340,
    enrolledPct: 75.0,
    trendData: generateControlTrend(64, r1),
    severityDistribution: [
      { level: 'Severe', count: 9280, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 20880, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 16240, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'eGFR Monitoring', enrolled: 34800, adherenceRate: 79.6 },
      { name: 'Nephrology Referral', enrolled: 24200, adherenceRate: 68.4 },
      { name: 'RAS Antagonist Therapy', enrolled: 28400, adherenceRate: 74.2 },
      { name: 'Dietary Counseling', enrolled: 18600, adherenceRate: 54.8 },
      { name: 'Dialysis Prep Education', enrolled: 6200, adherenceRate: 71.2 },
    ],
  },
  {
    id: 'depression',
    name: 'Major Depression',
    description: 'Integrated behavioral health with medication management, therapy access, and PHQ-9 monitoring',
    category: 'Behavioral',
    color: CHART_COLORS.chart1,
    memberCount: 92800,
    controlRate: 54.8,
    controlTarget: 68.0,
    readmitRate: 6.8,
    pmpm: 1520,
    enrolledPct: 62.7,
    trendData: generateControlTrend(52, r1),
    severityDistribution: [
      { level: 'Severe', count: 18560, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 41760, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 32480, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'PHQ-9 Screening', enrolled: 58200, adherenceRate: 71.4 },
      { name: 'Antidepressant Mgmt', enrolled: 52400, adherenceRate: 66.8 },
      { name: 'Therapy Access', enrolled: 34800, adherenceRate: 48.2 },
      { name: 'Care Coordination', enrolled: 28600, adherenceRate: 72.4 },
      { name: 'Crisis Intervention', enrolled: 8400, adherenceRate: 84.6 },
    ],
  },
  {
    id: 'asthma',
    name: 'Asthma',
    description: 'Asthma action plans, controller medication adherence, trigger avoidance, and exacerbation prevention',
    category: 'Respiratory',
    color: CHART_COLORS.chart3,
    memberCount: 84600,
    controlRate: 68.2,
    controlTarget: 78.0,
    readmitRate: 7.6,
    pmpm: 920,
    enrolledPct: 69.4,
    trendData: generateControlTrend(66, r1),
    severityDistribution: [
      { level: 'Severe', count: 10152, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 33840, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 40608, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'Controller Med Review', enrolled: 62400, adherenceRate: 74.8 },
      { name: 'Asthma Action Plan', enrolled: 54200, adherenceRate: 66.2 },
      { name: 'Peak Flow Monitoring', enrolled: 38400, adherenceRate: 58.4 },
      { name: 'Trigger Assessment', enrolled: 31800, adherenceRate: 62.6 },
      { name: 'Flu Vaccination', enrolled: 68200, adherenceRate: 81.2 },
    ],
  },
  {
    id: 'cad',
    name: 'Coronary Artery Disease',
    description: 'Secondary prevention with statin therapy, antiplatelet management, cardiac rehab, and lifestyle modification',
    category: 'Cardiovascular',
    color: CHART_COLORS.chart5,
    memberCount: 72400,
    controlRate: 65.8,
    controlTarget: 76.0,
    readmitRate: 11.4,
    pmpm: 2180,
    enrolledPct: 78.2,
    trendData: generateControlTrend(63, r1),
    severityDistribution: [
      { level: 'Severe', count: 15804, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 31646, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 24950, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'Statin Therapy', enrolled: 61200, adherenceRate: 78.6 },
      { name: 'Antiplatelet Mgmt', enrolled: 58400, adherenceRate: 82.4 },
      { name: 'Cardiac Rehab', enrolled: 28600, adherenceRate: 54.2 },
      { name: 'Stress Testing', enrolled: 34200, adherenceRate: 72.8 },
      { name: 'Lifestyle Coaching', enrolled: 22400, adherenceRate: 48.6 },
    ],
  },
  {
    id: 'obesity',
    name: 'Obesity (BMI 30+)',
    description: 'Weight management with nutritional counseling, physical activity programs, and bariatric surgery evaluation',
    category: 'Metabolic',
    color: CHART_COLORS.chart4,
    memberCount: 142800,
    controlRate: 42.6,
    controlTarget: 55.0,
    readmitRate: 4.2,
    pmpm: 680,
    enrolledPct: 48.2,
    trendData: generateControlTrend(40, r1),
    severityDistribution: [
      { level: 'Severe', count: 28560, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 57120, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 57120, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'Nutritional Counseling', enrolled: 68800, adherenceRate: 52.4 },
      { name: 'Activity Program', enrolled: 54200, adherenceRate: 44.8 },
      { name: 'BMI Monitoring', enrolled: 98400, adherenceRate: 72.6 },
      { name: 'Bariatric Evaluation', enrolled: 12400, adherenceRate: 68.2 },
      { name: 'Behavioral Coaching', enrolled: 38600, adherenceRate: 56.8 },
    ],
  },
  {
    id: 'anxiety',
    name: 'Anxiety Disorders',
    description: 'GAD-7 screening, medication management, CBT access, and integrated behavioral health coordination',
    category: 'Behavioral',
    color: CHART_COLORS.chart1,
    memberCount: 78400,
    controlRate: 51.2,
    controlTarget: 65.0,
    readmitRate: 5.4,
    pmpm: 1180,
    enrolledPct: 58.4,
    trendData: generateControlTrend(49, r1),
    severityDistribution: [
      { level: 'Severe', count: 13328, color: CHART_COLORS.chart5},
      { level: 'Moderate', count: 33712, color: CHART_COLORS.chart4},
      { level: 'Mild', count: 31360, color: CHART_COLORS.chart1},
    ],
    topInterventions: [
      { name: 'GAD-7 Screening', enrolled: 48200, adherenceRate: 68.4 },
      { name: 'Anxiolytic Mgmt', enrolled: 42600, adherenceRate: 62.8 },
      { name: 'CBT Access', enrolled: 28400, adherenceRate: 46.2 },
      { name: 'Care Coordination', enrolled: 24800, adherenceRate: 70.4 },
      { name: 'Mindfulness Program', enrolled: 18200, adherenceRate: 42.6 },
    ],
  },
];

/* ═══════════════════════════════════════════════════════════════
   ALERT DATA — ~40 alerts across diseases
   ═══════════════════════════════════════════════════════════════ */

const FIRST_NAMES = ['Maria', 'James', 'Patricia', 'Robert', 'Linda', 'Michael', 'Barbara', 'William', 'Elizabeth', 'David', 'Jennifer', 'Richard', 'Susan', 'Charles', 'Karen', 'Thomas', 'Dorothy', 'Daniel', 'Lisa', 'Matthew'];
const LAST_NAMES = ['Garcia', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'White', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker'];

const r2 = sr(8831);

const DISEASE_PATIENT_MATCH: Record<string, string[]> = {
  'diabetes-t2': ['Diabetes'],
  hypertension: ['Hypertension'],
  'heart-failure': ['Heart Failure'],
  copd: ['COPD'],
  'ckd-stage3': ['CKD'],
  depression: ['Depressive Disorder'],
  asthma: ['Asthma'],
  cad: ['Atrial Fibrillation', 'Peripheral Vascular'],
  obesity: ['Obesity'],
  anxiety: ['Anxiety'],
};

function pickPatientForDisease(diseaseId: string, offset: number) {
  const conditions = DISEASE_PATIENT_MATCH[diseaseId] || [];
  const matches = PATIENTS.filter((patient) =>
    patient.conditions.some((condition) =>
      conditions.some((needle) => condition.name.includes(needle)),
    ),
  );
  if (matches.length === 0) return null;
  return matches[offset % matches.length];
}

function generateAlerts(): ChronicDiseaseAlert[] {
  const alerts: ChronicDiseaseAlert[] = [];
  let id = 1;

  for (const disease of CHRONIC_DISEASES) {
    // Readmission alerts (2-3 per disease)
    const readmitCount = ri(2, 3, r2);
    for (let i = 0; i < readmitCount; i++) {
      const patient = pickPatientForDisease(disease.id, i + id);
      const fn = patient?.firstName || FIRST_NAMES[ri(0, FIRST_NAMES.length - 1, r2)];
      const ln = patient?.lastName || LAST_NAMES[ri(0, LAST_NAMES.length - 1, r2)];
      const hour = ri(0, 23, r2);
      const min = ri(0, 59, r2);
      const day = ri(20, 26, r2);
      alerts.push({
        id: `cd-alert-${id++}`,
        diseaseId: disease.id,
        diseaseName: disease.name,
        type: 'readmission',
        severity: r2() > 0.5 ? 'critical' : 'warning',
        title: `${r2() > 0.5 ? '30-day readmission' : 'ED visit'} — ${fn} ${ln}`,
        detail: `${r2() > 0.5 ? 'Hospital readmission within 30 days' : 'Emergency department visit'} for ${disease.name}-related complication. ${r2() > 0.5 ? 'Northwestern Memorial' : 'Rush University Medical Center'}.`,
        timestamp: `Feb ${day}, 2026 ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
        patientName: `${fn} ${ln}`,
        mrn: patient?.mrn || `MRN${String(ri(100000, 999999, r2))}`,
      });
    }

    // Control drop alerts (1-2 per disease)
    const ctrlCount = ri(1, 2, r2);
    for (let i = 0; i < ctrlCount; i++) {
      const metric = disease.topInterventions[ri(0, Math.min(2, disease.topInterventions.length - 1), r2)];
      const dropPct = +(r2() * 8 + 3).toFixed(1);
      alerts.push({
        id: `cd-alert-${id++}`,
        diseaseId: disease.id,
        diseaseName: disease.name,
        type: 'control-drop',
        severity: dropPct > 8 ? 'critical' : 'warning',
        title: `Control rate decline — ${metric.name} (↓${dropPct}%)`,
        detail: `${disease.name} ${metric.name} adherence dropped ${dropPct}% over the past 30 days. ${ri(20, 80, r2)} members affected. Review intervention protocols.`,
        timestamp: `Feb ${ri(20, 26, r2)}, 2026 ${String(ri(8, 17, r2)).padStart(2, '0')}:00`,
      });
    }
  }

  // Intervention gap alerts (12 total spread across diseases)
  for (let i = 0; i < 12; i++) {
    const disease = CHRONIC_DISEASES[ri(0, CHRONIC_DISEASES.length - 1, r2)];
    const intervention = disease.topInterventions[ri(0, disease.topInterventions.length - 1, r2)];
    const overdue = ri(14, 90, r2);
    alerts.push({
      id: `cd-alert-${id++}`,
      diseaseId: disease.id,
      diseaseName: disease.name,
      type: 'intervention-gap',
      severity: overdue > 45 ? 'critical' : 'warning',
      title: `Overdue: ${intervention.name} (${overdue} days)`,
      detail: `${ri(15, 60, r2)} members in ${disease.name} program have ${intervention.name} overdue by ${overdue}+ days. Outreach recommended.`,
      timestamp: `Feb ${ri(20, 26, r2)}, 2026 ${String(ri(8, 17, r2)).padStart(2, '0')}:${String(ri(0, 59, r2)).padStart(2, '0')}`,
    });
  }

  // Medication adherence alerts (10 total)
  for (let i = 0; i < 10; i++) {
    const disease = CHRONIC_DISEASES[ri(0, CHRONIC_DISEASES.length - 1, r2)];
    const medClasses: Record<string, string[]> = {
      'diabetes-t2': ['Metformin', 'Insulin', 'SGLT2 Inhibitors'],
      'hypertension': ['ACE Inhibitors', 'ARBs', 'Calcium Channel Blockers'],
      'heart-failure': ['Beta Blockers', 'ACE/ARBs', 'Diuretics'],
      'copd': ['Inhaled Corticosteroids', 'LABAs', 'LAMAs'],
      'ckd-stage3': ['RAS Antagonists', 'Phosphate Binders', 'ESAs'],
      'depression': ['SSRIs', 'SNRIs', 'Atypical Antidepressants'],
      'asthma': ['Inhaled Corticosteroids', 'LABAs', 'Leukotriene Modifiers'],
      'cad': ['Statins', 'Antiplatelets', 'Beta Blockers'],
      'obesity': ['GLP-1 Agonists', 'Orlistat', 'Phentermine-Topiramate'],
      'anxiety': ['SSRIs', 'Buspirone', 'Benzodiazepines'],
    };
    const meds = medClasses[disease.id] || ['Medications'];
    const med = meds[ri(0, meds.length - 1, r2)];
    const pdc = ri(52, 78, r2);
    alerts.push({
      id: `cd-alert-${id++}`,
      diseaseId: disease.id,
      diseaseName: disease.name,
      type: 'med-adherence',
      severity: pdc < 65 ? 'critical' : 'warning',
      title: `PDC below threshold — ${med} (${pdc}%)`,
      detail: `${ri(18, 65, r2)} members in ${disease.name} program have PDC < 80% for ${med}. Pharmacy outreach and refill coordination recommended.`,
      timestamp: `Feb ${ri(20, 26, r2)}, 2026 ${String(ri(8, 17, r2)).padStart(2, '0')}:00`,
    });
  }

  // Sort by timestamp descending
  alerts.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return alerts;
}

export const CHRONIC_DISEASE_ALERTS: ChronicDiseaseAlert[] = generateAlerts();
