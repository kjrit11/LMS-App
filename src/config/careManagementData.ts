import { PATIENTS, type Patient } from '@/config/patientData';
import type {
  WorkQueueItem, WorkQueueItemSource, SLAStatus, CMPriority,
  CMCarePlan, CMGoal, CMTask, AIIntervention,
  CMAssessment, CMOutreachRecord, CMEngagementScore,
  CMReferral, CMTransition, CMDocumentationNote,
  CMAssessmentPlan,
} from '@/types';

/* ═══════════════════════════════════════════════════════════════
   SEEDED RANDOM UTILITIES
   ═══════════════════════════════════════════════════════════════ */
function seededRandom(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function pick<T>(a: T[], r: () => number): T { return a[Math.floor(r() * a.length)]; }

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
export const STAFF = [
  { name: 'J. Rivera', role: 'RN' }, { name: 'D. Reyes', role: 'RN' },
  { name: 'M. Santos', role: 'CHW' }, { name: 'T. Nguyen', role: 'RN' },
  { name: 'K. Johnson', role: 'LCSW' }, { name: 'L. Patel', role: 'RN' },
  { name: 'S. Williams', role: 'PharmD' }, { name: 'A. Garcia', role: 'CHW' },
];

const ASSIGNED_PATIENTS = PATIENTS.slice(0, 250);

function dateStr(d: Date): string {
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
}

/* ═══════════════════════════════════════════════════════════════
   CARE PLANS GENERATOR
   ═══════════════════════════════════════════════════════════════ */
const CARE_PLAN_TEMPLATES: Record<string, { goals: Omit<CMGoal, 'id' | 'progressPct'>[]; tasks: string[]; interventions: string[] }> = {
  'Type 2 Diabetes': {
    goals: [
      { title: 'Reduce HbA1c to < 7.0%', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '06/01/2026', baseline: '8.2%', current: '7.4%' },
      { title: 'DSME enrollment', category: 'Education', status: 'Not Started', priority: 'Medium', targetDate: '04/15/2026', baseline: '', current: '' },
    ],
    tasks: ['Schedule endocrinology follow-up', 'Order HbA1c labs', 'Coordinate DSME referral', 'Review medication adherence'],
    interventions: ['Consider GLP-1 agonist based on BMI > 30 and suboptimal A1c control', 'Continuous glucose monitoring may improve self-management outcomes'],
  },
  'Essential Hypertension': {
    goals: [
      { title: 'BP consistently < 130/80', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '05/01/2026', baseline: '148/92', current: '136/84' },
    ],
    tasks: ['Review home BP log', 'Titrate antihypertensive', 'Dietary counseling referral'],
    interventions: ['Home BP telemonitoring shows improved outcomes for resistant hypertension'],
  },
  'Congestive Heart Failure': {
    goals: [
      { title: 'Reduce CHF readmissions', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '08/01/2026', baseline: '2 admits/yr', current: '0 admits YTD' },
      { title: 'Daily weight self-monitoring', category: 'Self-Management', status: 'In Progress', priority: 'Medium', targetDate: '03/15/2026', baseline: '', current: '' },
    ],
    tasks: ['Set up daily weight monitoring', 'Sodium restriction education', 'Cardiology follow-up scheduling', 'Diuretic management review'],
    interventions: ['Remote patient monitoring with weight and symptom tracking reduces 30-day readmission by 25%'],
  },
  'COPD': {
    goals: [
      { title: 'Reduce exacerbation frequency', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '07/01/2026', baseline: '3/yr', current: '1 YTD' },
    ],
    tasks: ['Pulmonary rehab referral', 'Inhaler technique assessment', 'Smoking cessation resources'],
    interventions: ['Pulmonary rehabilitation enrollment within 30 days of exacerbation improves outcomes'],
  },
  'Major Depressive Disorder': {
    goals: [
      { title: 'PHQ-9 score < 5 (remission)', category: 'Behavioral Health', status: 'In Progress', priority: 'Medium', targetDate: '06/01/2026', baseline: 'Score: 14', current: 'Score: 9' },
    ],
    tasks: ['BHI follow-up call', 'Therapy referral coordination', 'Medication adherence check'],
    interventions: ['Collaborative care model with integrated BH shows higher remission rates'],
  },
  'CKD Stage 3': {
    goals: [
      { title: 'Maintain eGFR > 45 mL/min', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: 'Ongoing', baseline: 'eGFR 48', current: 'eGFR 46' },
    ],
    tasks: ['Nephrology referral', 'Renal diet counseling', 'Review nephrotoxic medications'],
    interventions: ['SGLT2 inhibitor consideration for renal protective benefits'],
  },
};

function generateCarePlans(p: Patient, idx: number): CMCarePlan[] {
  const r = seededRandom(idx * 6173 + 17);
  const activeConds = p.conditions.filter(c => c.status === 'Active').map(c => c.name);
  const plans: CMCarePlan[] = [];

  for (const cond of activeConds) {
    const templateKey = Object.keys(CARE_PLAN_TEMPLATES).find(k => cond.includes(k));
    if (templateKey && r() > 0.3) {
      const tpl = CARE_PLAN_TEMPLATES[templateKey];
      const planId = `cp-${p.id}-${plans.length}`;
      const statusRoll = r();
      const status: CMCarePlan['status'] = statusRoll < 0.6 ? 'Active' : statusRoll < 0.8 ? 'Draft' : 'Completed';

      const goals: CMGoal[] = tpl.goals.map((g, gi) => {
        const pct = g.status === 'Met' ? 100 : g.status === 'Not Started' ? 0 : 20 + Math.floor(r() * 60);
        const statuses: CMGoal['status'][] = ['In Progress', 'At Risk', 'Met', 'Not Started'];
        return { ...g, id: `goal-${planId}-${gi}`, progressPct: pct, status: r() < 0.4 ? g.status : pick(statuses, r) };
      });

      const tasks: CMTask[] = tpl.tasks.map((t, ti) => {
        const dayOff = -5 + Math.floor(r() * 25);
        const d = new Date(2026, 1, 15 + dayOff);
        const statuses: CMTask['status'][] = ['Due Today', 'Pending', 'In Progress', 'Completed', 'Overdue'];
        const priorities: CMPriority[] = ['High', 'Medium', 'Low'];
        return {
          id: `task-${planId}-${ti}`, title: t, status: pick(statuses, r), priority: pick(priorities, r),
          dueDate: dateStr(d), assignee: pick(STAFF, r).name, linkedGoalId: goals[0]?.id || '', autoGenerated: r() > 0.5,
        };
      });

      const aiInterventions: AIIntervention[] = tpl.interventions.map((s, si) => ({
        id: `ai-${planId}-${si}`, suggestion: s, rationale: `Based on patient clinical profile and evidence-based guidelines`,
        confidence: 70 + Math.floor(r() * 25), source: 'CareIntelligence AI',
      }));

      const dOff = Math.floor(r() * 90);
      plans.push({
        id: planId, memberId: p.id, templateName: `${templateKey} Management Plan`,
        condition: templateKey, status, createdDate: dateStr(new Date(2026, 1, 14 - dOff)),
        lastUpdated: dateStr(new Date(2026, 1, 14 - Math.floor(r() * 14))), goals, tasks, aiInterventions,
      });
    }
  }
  if (plans.length === 0) {
    plans.push({
      id: `cp-${p.id}-0`, memberId: p.id, templateName: 'General Wellness Plan',
      condition: 'General', status: 'Active', createdDate: dateStr(new Date(2025, 10, 1)),
      lastUpdated: dateStr(new Date(2026, 1, 10)),
      goals: [{ id: `goal-${p.id}-gen-0`, title: 'Medication adherence > 90%', category: 'Self-Management', status: 'In Progress', priority: 'High', targetDate: 'Ongoing', baseline: '72%', current: '85%', progressPct: 65 }],
      tasks: [{ id: `task-${p.id}-gen-0`, title: 'Monthly check-in call', status: 'Pending', priority: 'Medium', dueDate: dateStr(new Date(2026, 1, 20)), assignee: pick(STAFF, r).name, linkedGoalId: '', autoGenerated: true }],
      aiInterventions: [],
    });
  }
  return plans;
}

/* ═══════════════════════════════════════════════════════════════
   ASSESSMENTS GENERATOR
   ═══════════════════════════════════════════════════════════════ */
const ASSESSMENT_POOL: { name: string; type: string; scoreGen: (r: () => number) => string; trigger: string }[] = [
  { name: 'PHQ-9 Depression Screening', type: 'Behavioral Health', scoreGen: r => `${Math.floor(r() * 20)}/27`, trigger: 'Score > 15 → Auto-refer to Behavioral Health' },
  { name: 'SDOH Screening (AHC-HRSN)', type: 'SDOH', scoreGen: r => `${1 + Math.floor(r() * 4)} needs identified`, trigger: 'Any positive → Create community resource referral' },
  { name: 'Fall Risk Assessment (Morse)', type: 'Functional', scoreGen: r => `${20 + Math.floor(r() * 60)}/125`, trigger: 'Score > 45 → Trigger home safety assessment' },
  { name: 'HRA - Health Risk Assessment', type: 'Clinical', scoreGen: () => '', trigger: 'Risk tier change → Update care plan' },
  { name: 'GAD-7 Anxiety Screening', type: 'Behavioral Health', scoreGen: r => `${Math.floor(r() * 15)}/21`, trigger: 'Score > 10 → Auto-refer to Behavioral Health' },
  { name: 'Medication Adherence (PDC)', type: 'Clinical', scoreGen: r => `PDC: ${60 + Math.floor(r() * 35)}%`, trigger: 'PDC < 80% → Trigger MTM consult' },
  { name: 'Diabetes Self-Management', type: 'Clinical', scoreGen: r => `${50 + Math.floor(r() * 50)}/100`, trigger: '' },
  { name: 'Annual Wellness Visit Checklist', type: 'Preventive', scoreGen: () => '', trigger: '' },
];

function generateAssessments(p: Patient, idx: number): CMAssessment[] {
  const r = seededRandom(idx * 3571 + 23);
  const count = p.riskLevel === 'HIGH' ? 3 + Math.floor(r() * 3) : p.riskLevel === 'MEDIUM' ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2);
  const selected = new Set<number>();
  while (selected.size < Math.min(count, ASSESSMENT_POOL.length)) selected.add(Math.floor(r() * ASSESSMENT_POOL.length));

  return Array.from(selected).map((pi, i) => {
    const a = ASSESSMENT_POOL[pi];
    const completed = r() > 0.4;
    const dayOff = Math.floor(r() * 90);
    const d = new Date(2026, 1, 14 - dayOff);
    const statuses: CMAssessment['status'][] = completed ? ['Completed'] : ['Due', 'Overdue', 'In Progress'];
    return {
      id: `as-${p.id}-${i}`, memberId: p.id, name: a.name, type: a.type,
      status: pick(statuses, r),
      dueDate: dateStr(d), completedDate: completed ? dateStr(d) : '',
      score: completed ? a.scoreGen(r) : '', riskResult: completed && a.type === 'Clinical' ? p.riskLevel : '',
      administeredBy: completed ? pick(STAFF, r).name : '',
      workflowTrigger: a.trigger,
    };
  });
}

function generateAssessmentPlans(
  p: Patient,
  assessments: CMAssessment[],
  outreach: CMOutreachRecord[],
  idx: number,
): CMAssessmentPlan[] {
  const r = seededRandom(idx * 9973 + 83);
  const base: CMAssessmentPlan[] = assessments.slice(0, Math.min(2, assessments.length)).map((assessment, i) => {
    const created = new Date(2026, 1, 10 - i * 4);
    const due = new Date(created.getTime() + (14 + Math.floor(r() * 28)) * 86400000);
    const statusRoll = r();
    const status: CMAssessmentPlan['status'] =
      statusRoll < 0.15 ? 'Completed'
      : statusRoll < 0.55 ? 'Pending'
      : statusRoll < 0.82 ? 'In Progress'
      : 'Overdue';
    const completed = status === 'Completed' ? dateStr(new Date(due.getTime() - 2 * 86400000)) : '';
    const assigned = pick(STAFF, r);

    return {
      id: `ap-${p.id}-${i}`,
      memberId: p.id,
      assessmentType: assessment.name,
      relatedCampaignId: '',
      relatedOutreachId: outreach[0]?.id || '',
      dueDate: dateStr(due),
      assignedUser: assigned.name,
      status,
      frequency: i === 0 ? 'Quarterly' : 'Monthly',
      triggerReason: assessment.workflowTrigger || 'Risk stratification follow-up',
      notes: 'Schedule member touchpoint and complete structured assessment before due date.',
      completionDate: completed || undefined,
      followUpRequired: status !== 'Completed',
      followUpOwner: status !== 'Completed' ? assigned.name : '',
      followUpInstructions: status !== 'Completed' ? 'Complete follow-up outreach within 7 days of due date.' : '',
      relatedAssessmentId: assessment.id,
      createdBy: 'D. Reyes',
      createdDate: dateStr(created),
      updatedBy: assigned.name,
      updatedDate: dateStr(new Date(2026, 1, 20 - i)),
    };
  });

  if (base.length === 0) {
    const created = new Date(2026, 1, 8);
    const due = new Date(2026, 2, 5);
    base.push({
      id: `ap-${p.id}-0`,
      memberId: p.id,
      assessmentType: 'Comprehensive CM Assessment',
      relatedCampaignId: '',
      relatedOutreachId: outreach[0]?.id || '',
      dueDate: dateStr(due),
      assignedUser: pick(STAFF, r).name,
      status: 'Pending',
      frequency: 'Quarterly',
      triggerReason: 'Initial care management enrollment',
      notes: 'Perform baseline assessment and determine reassessment cadence.',
      followUpRequired: true,
      followUpOwner: 'D. Reyes',
      followUpInstructions: 'Coordinate post-assessment outreach and scheduling.',
      createdBy: 'D. Reyes',
      createdDate: dateStr(created),
      updatedBy: 'D. Reyes',
      updatedDate: dateStr(created),
    });
  }

  return base;
}

/* ═══════════════════════════════════════════════════════════════
   OUTREACH & ENGAGEMENT GENERATOR
   ═══════════════════════════════════════════════════════════════ */
function generateOutreach(p: Patient, idx: number): CMOutreachRecord[] {
  const r = seededRandom(idx * 5881 + 43);
  const channels: CMOutreachRecord['channel'][] = ['Phone', 'SMS', 'Email', 'Mail', 'Phone', 'Phone'];
  const outcomes = ['Reached - Completed', 'Voicemail Left', 'No Answer', 'Reached - Callback Needed', 'Message Delivered', 'Letter Sent'];
  const count = p.riskLevel === 'HIGH' ? 4 + Math.floor(r() * 4) : p.riskLevel === 'MEDIUM' ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2);

  return Array.from({ length: count }, (_, i) => {
    const dayOff = Math.floor(r() * 60);
    const d = new Date(2026, 1, 14 - dayOff);
    const ch = pick(channels, r);
    const outcome = ch === 'Mail' ? 'Letter Sent' : pick(outcomes, r);
    const staff = pick(STAFF, r);
    const reached = outcome.includes('Reached') || outcome.includes('Delivered');
    return {
      id: `or-${p.id}-${i}`, memberId: p.id, date: dateStr(d), channel: ch,
      direction: r() > 0.15 ? 'Outbound' as const : 'Inbound' as const,
      performedBy: ch === 'Mail' ? 'System' : `${staff.name}, ${staff.role}`,
      outcome, summary: reached ? 'Discussed care plan progress and upcoming tasks.' : outcome.includes('Voicemail') ? 'Left voicemail with callback number.' : 'Attempted contact.',
      followUpDate: r() > 0.5 ? dateStr(new Date(d.getTime() + (7 + Math.floor(r() * 14)) * 86400000)) : '',
      closedLoop: reached && r() > 0.4,
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function generateEngagementScore(p: Patient, outreach: CMOutreachRecord[]): CMEngagementScore {
  const total = outreach.length;
  const reached = outreach.filter(o => o.outcome.includes('Reached') || o.outcome.includes('Delivered')).length;
  const rate = total > 0 ? Math.round((reached / total) * 100) : 0;
  const adherence = p.riskLevel === 'LOW' ? 70 + Math.floor(Math.random() * 25) : p.riskLevel === 'MEDIUM' ? 50 + Math.floor(Math.random() * 30) : 30 + Math.floor(Math.random() * 40);
  const score = Math.round((rate * 0.4 + adherence * 0.6));
  return {
    memberId: p.id, score, responseRate: rate, appointmentAdherence: adherence,
    lastContactDate: outreach[0]?.date || '', totalAttempts: total, successfulContacts: reached,
  };
}

/* ═══════════════════════════════════════════════════════════════
   REFERRALS GENERATOR
   ═══════════════════════════════════════════════════════════════ */
const REFERRAL_TYPES: CMReferral['referralType'][] = ['Specialist', 'Behavioral Health', 'Community Resource', 'DME'];
const REFERRAL_PROVIDERS: Record<string, string[]> = {
  'Specialist': ['Dr. L. Patel, Endocrinology', 'Dr. R. Kim, Cardiology', 'Dr. M. Santos, Nephrology', 'Dr. A. Davis, Pulmonology'],
  'Behavioral Health': ['Dr. K. Johnson, Psychiatry', 'Metro BH Clinic', 'Community MH Center'],
  'Community Resource': ['Midwest Food Bank', 'LIHEAP Assistance', 'Area Agency on Aging', 'Meals on Wheels'],
  'DME': ['Home Health Supply Co.', 'MedEquip Direct', 'National DME Services'],
};

function generateReferrals(p: Patient, idx: number): CMReferral[] {
  const r = seededRandom(idx * 7213 + 51);
  const count = p.riskLevel === 'HIGH' ? 2 + Math.floor(r() * 3) : p.riskLevel === 'MEDIUM' ? 1 + Math.floor(r() * 2) : Math.floor(r() * 2);
  const statuses: CMReferral['status'][] = ['Pending', 'Sent', 'Accepted', 'Completed', 'Rejected'];
  const reasons = [
    'Uncontrolled diabetes management', 'Cardiac evaluation needed', 'Depression screening positive',
    'SDOH food insecurity identified', 'Post-discharge DME setup', 'Renal function decline',
    'Pulmonary rehab following exacerbation', 'Fall prevention assessment', 'Medication therapy management',
  ];

  return Array.from({ length: count }, (_, i) => {
    const type = pick(REFERRAL_TYPES, r);
    const dayOff = Math.floor(r() * 45);
    const d = new Date(2026, 1, 14 - dayOff);
    const priorities: CMPriority[] = ['Critical', 'High', 'Medium', 'Low'];
    return {
      id: `ref-${p.id}-${i}`, memberId: p.id, referralType: type,
      referringProvider: 'Diana Reyes, RN (Care Coordinator)',
      receivingProvider: pick(REFERRAL_PROVIDERS[type] || ['TBD'], r),
      reason: pick(reasons, r), urgency: pick(priorities, r), status: pick(statuses, r),
      createdDate: dateStr(d), lastUpdated: dateStr(new Date(d.getTime() + Math.floor(r() * 14) * 86400000)),
      linkedCarePlanId: '', linkedAssessmentTrigger: r() > 0.6 ? 'PHQ-9 > 15' : '',
    };
  });
}

/* ═══════════════════════════════════════════════════════════════
   TRANSITIONS OF CARE GENERATOR
   ═══════════════════════════════════════════════════════════════ */
const TRANSITION_TYPES: CMTransition['transitionType'][] = ['Inpatient → Home', 'SNF → Home', 'ED → Outpatient', 'Inpatient → SNF', 'Home → Inpatient'];
const FACILITIES = ['Northwestern Memorial', 'Rush University Medical Center', 'Advocate Christ Medical', 'Loyola University Medical', 'UChicago Medicine'];
const CHECKLIST_ITEMS = ['Medication reconciliation', 'PCP follow-up within 7 days', 'Specialist follow-up scheduled', 'DME arranged', 'Home health referral', 'Patient education completed', 'Discharge summary reviewed', 'Pharmacy notified of med changes'];

function generateTransitions(p: Patient, idx: number): CMTransition[] {
  const r = seededRandom(idx * 8391 + 61);
  const hasEdIp = p.edIpVisits && p.edIpVisits.length > 0;
  const count = hasEdIp ? 1 + Math.floor(r() * 2) : (p.riskLevel === 'HIGH' && r() > 0.5 ? 1 : 0);
  if (count === 0) return [];

  return Array.from({ length: count }, (_, i) => {
    const type = pick(TRANSITION_TYPES, r);
    const admitOff = 5 + Math.floor(r() * 30);
    const los = 1 + Math.floor(r() * 8);
    const admitDate = new Date(2026, 1, 14 - admitOff);
    const dischargeDate = new Date(admitDate.getTime() + los * 86400000);
    const daysSince = Math.max(0, Math.floor((new Date(2026, 1, 26).getTime() - dischargeDate.getTime()) / 86400000));
    const riskRoll = r();
    const checklist = CHECKLIST_ITEMS.slice(0, 4 + Math.floor(r() * 4)).map(item => ({
      item, completed: r() > 0.35,
    }));
    const allComplete = checklist.every(c => c.completed);
    const hasOverdue = daysSince > 7 && !allComplete;

    return {
      id: `toc-${p.id}-${i}`, memberId: p.id, transitionType: type,
      facility: pick(FACILITIES, r), admitDate: dateStr(admitDate), dischargeDate: dateStr(dischargeDate),
      daysSinceDischarge: daysSince,
      readmissionRisk: riskRoll < 0.3 ? 'High' : riskRoll < 0.6 ? 'Medium' : 'Low',
      followUpChecklist: checklist,
      status: allComplete ? 'Completed' : hasOverdue ? 'Overdue' : 'Active',
    };
  });
}

/* ═══════════════════════════════════════════════════════════════
   DOCUMENTATION GENERATOR
   ═══════════════════════════════════════════════════════════════ */
const NOTE_TYPES: CMDocumentationNote['noteType'][] = ['Progress Note', 'Phone Note', 'Care Coordination Note', 'Assessment Summary'];
const NOTE_CONTENT_POOL: Record<string, string[]> = {
  'Progress Note': [
    'Patient reports improved symptom management. Reviewed care plan goals and updated targets.',
    'Conducted monthly follow-up. Patient adherent to medication regimen. No new concerns.',
    'Care plan review completed. Adjusted goals based on recent lab results. Patient engaged and cooperative.',
  ],
  'Phone Note': [
    'Outreach call completed. Patient reports no new symptoms. Reminded of upcoming appointment.',
    'Called patient regarding missed appointment. Rescheduled for next week. Transportation arranged.',
    'Follow-up call post-discharge. Patient stable at home. Reviewed medication changes.',
  ],
  'Care Coordination Note': [
    'Coordinated with PCP regarding medication adjustment. New orders placed.',
    'Referral to specialist confirmed. Appointment scheduled for next week. Patient notified.',
    'Discussed case in interdisciplinary team meeting. Updated care plan per team recommendations.',
  ],
  'Assessment Summary': [
    'PHQ-9 completed. Score indicates mild depression. Continue current treatment plan. Rescreen in 4 weeks.',
    'SDOH screening completed. Transportation need identified. Referral to community resource initiated.',
    'Fall risk assessment completed. Moderate risk identified. Home safety modifications recommended.',
  ],
};

function generateDocumentation(p: Patient, idx: number): CMDocumentationNote[] {
  const r = seededRandom(idx * 9457 + 73);
  const count = p.riskLevel === 'HIGH' ? 5 + Math.floor(r() * 5) : p.riskLevel === 'MEDIUM' ? 3 + Math.floor(r() * 4) : 2 + Math.floor(r() * 3);

  return Array.from({ length: count }, (_, i) => {
    const noteType = pick(NOTE_TYPES, r);
    const dayOff = Math.floor(r() * 60);
    const d = new Date(2026, 1, 14 - dayOff);
    const staff = pick(STAFF, r);
    return {
      id: `doc-${p.id}-${i}`, memberId: p.id, noteType, date: dateStr(d),
      author: staff.name, authorRole: staff.role,
      content: pick(NOTE_CONTENT_POOL[noteType] || ['Activity documented.'], r),
      linkedEntityType: r() > 0.6 ? pick(['Care Plan', 'Assessment', 'Referral'], r) : '',
      linkedEntityId: '',
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/* ═══════════════════════════════════════════════════════════════
   WORK QUEUE ITEM AGGREGATOR
   ═══════════════════════════════════════════════════════════════ */
function generateWorkQueue(
  p: Patient, carePlans: CMCarePlan[], assessments: CMAssessment[],
  outreach: CMOutreachRecord[], referrals: CMReferral[], transitions: CMTransition[],
  idx: number,
): WorkQueueItem[] {
  const r = seededRandom(idx * 4219 + 31);
  const items: WorkQueueItem[] = [];
  const staff = pick(STAFF, r);

  // Aggregate overdue/due tasks from care plans
  for (const cp of carePlans) {
    for (const task of cp.tasks) {
      if (task.status === 'Overdue' || task.status === 'Due Today' || task.status === 'Pending') {
        const slaHrs = task.status === 'Overdue' ? -(1 + Math.floor(r() * 48)) : task.status === 'Due Today' ? Math.floor(r() * 8) : 24 + Math.floor(r() * 72);
        items.push({
          id: `wq-cp-${task.id}`, memberId: p.id,
          patientName: `${p.firstName} ${p.lastName}`, mrn: p.mrn, riskLevel: p.riskLevel,
          source: 'care-plan', title: task.title, description: `Care Plan: ${cp.templateName}`,
          priority: task.priority as CMPriority,
          priorityScore: computePriorityScore(p.riskLevel, task.priority as CMPriority, slaHrs),
          dueDate: task.dueDate, slaHoursRemaining: slaHrs,
          slaStatus: slaHrs < 0 ? 'breached' : slaHrs < 8 ? 'at-risk' : 'on-track',
          escalated: slaHrs < -24 || task.priority === 'High' && slaHrs < 0,
          assignee: task.assignee, assigneeRole: staff.role,
        });
      }
    }
  }

  // Aggregate due/overdue assessments
  for (const a of assessments) {
    if (a.status === 'Due' || a.status === 'Overdue') {
      const slaHrs = a.status === 'Overdue' ? -(1 + Math.floor(r() * 72)) : 8 + Math.floor(r() * 48);
      items.push({
        id: `wq-as-${a.id}`, memberId: p.id,
        patientName: `${p.firstName} ${p.lastName}`, mrn: p.mrn, riskLevel: p.riskLevel,
        source: 'assessment', title: `Complete ${a.name}`, description: `${a.type} assessment`,
        priority: a.status === 'Overdue' ? 'High' : 'Medium',
        priorityScore: computePriorityScore(p.riskLevel, a.status === 'Overdue' ? 'High' : 'Medium', slaHrs),
        dueDate: a.dueDate, slaHoursRemaining: slaHrs,
        slaStatus: slaHrs < 0 ? 'breached' : slaHrs < 8 ? 'at-risk' : 'on-track',
        escalated: slaHrs < -48, assignee: staff.name, assigneeRole: staff.role,
      });
    }
  }

  // Aggregate follow-up outreach
  for (const o of outreach) {
    if (o.followUpDate && !o.closedLoop) {
      const dueDate = new Date(o.followUpDate);
      const diff = dueDate.getTime() - new Date(2026, 1, 26).getTime();
      const slaHrs = Math.floor(diff / 3600000);
      items.push({
        id: `wq-or-${o.id}`, memberId: p.id,
        patientName: `${p.firstName} ${p.lastName}`, mrn: p.mrn, riskLevel: p.riskLevel,
        source: 'outreach', title: `Follow-up: ${o.channel} outreach`, description: `Last outcome: ${o.outcome}`,
        priority: slaHrs < 0 ? 'High' : 'Medium',
        priorityScore: computePriorityScore(p.riskLevel, slaHrs < 0 ? 'High' : 'Medium', slaHrs),
        dueDate: o.followUpDate, slaHoursRemaining: slaHrs,
        slaStatus: slaHrs < 0 ? 'breached' : slaHrs < 24 ? 'at-risk' : 'on-track',
        escalated: false, assignee: staff.name, assigneeRole: staff.role,
      });
    }
  }

  // Aggregate pending referrals
  for (const ref of referrals) {
    if (ref.status === 'Pending' || ref.status === 'Sent') {
      const slaHrs = ref.status === 'Pending' ? 12 + Math.floor(r() * 48) : 24 + Math.floor(r() * 72);
      items.push({
        id: `wq-ref-${ref.id}`, memberId: p.id,
        patientName: `${p.firstName} ${p.lastName}`, mrn: p.mrn, riskLevel: p.riskLevel,
        source: 'referral', title: `${ref.referralType} referral: ${ref.reason.slice(0, 40)}`,
        description: `To: ${ref.receivingProvider}`, priority: ref.urgency,
        priorityScore: computePriorityScore(p.riskLevel, ref.urgency, slaHrs),
        dueDate: ref.createdDate, slaHoursRemaining: slaHrs,
        slaStatus: slaHrs < 8 ? 'at-risk' : 'on-track',
        escalated: ref.urgency === 'Critical', assignee: staff.name, assigneeRole: staff.role,
      });
    }
  }

  // Aggregate active transitions
  for (const t of transitions) {
    if (t.status === 'Active' || t.status === 'Overdue') {
      const incomplete = t.followUpChecklist.filter(c => !c.completed);
      if (incomplete.length > 0) {
        const slaHrs = t.status === 'Overdue' ? -(t.daysSinceDischarge * 24) : Math.max(0, (7 - t.daysSinceDischarge) * 24);
        items.push({
          id: `wq-toc-${t.id}`, memberId: p.id,
          patientName: `${p.firstName} ${p.lastName}`, mrn: p.mrn, riskLevel: p.riskLevel,
          source: 'transition', title: `Transition follow-up: ${incomplete[0].item}`,
          description: `${t.transitionType} - ${t.facility} - Day ${t.daysSinceDischarge}`,
          priority: t.readmissionRisk === 'High' ? 'Critical' : t.readmissionRisk === 'Medium' ? 'High' : 'Medium',
          priorityScore: computePriorityScore(p.riskLevel, t.readmissionRisk === 'High' ? 'Critical' : 'High', slaHrs),
          dueDate: t.dischargeDate, slaHoursRemaining: slaHrs,
          slaStatus: slaHrs < 0 ? 'breached' : slaHrs < 24 ? 'at-risk' : 'on-track',
          escalated: t.readmissionRisk === 'High' && t.daysSinceDischarge > 3,
          assignee: staff.name, assigneeRole: staff.role,
        });
      }
    }
  }

  items.sort((a, b) => b.priorityScore - a.priorityScore);
  return items;
}

function computePriorityScore(riskLevel: string, priority: CMPriority, slaHrs: number): number {
  const riskScore = riskLevel === 'HIGH' ? 40 : riskLevel === 'MEDIUM' ? 20 : 0;
  const priorityScore = priority === 'Critical' ? 50 : priority === 'High' ? 35 : priority === 'Medium' ? 15 : 0;
  const slaScore = slaHrs < 0 ? 30 : slaHrs < 8 ? 20 : slaHrs < 24 ? 10 : 0;
  return riskScore + priorityScore + slaScore + Math.random() * 5;
}

/* ═══════════════════════════════════════════════════════════════
   PRECOMPUTED PER-PATIENT CM DATA
   ═══════════════════════════════════════════════════════════════ */
export interface PatientCMData {
  patient: Patient;
  carePlans: CMCarePlan[];
  assessments: CMAssessment[];
  assessmentPlans: CMAssessmentPlan[];
  outreach: CMOutreachRecord[];
  engagementScore: CMEngagementScore;
  referrals: CMReferral[];
  transitions: CMTransition[];
  documentation: CMDocumentationNote[];
  workQueueItems: WorkQueueItem[];
}

export const ALL_CM_DATA: PatientCMData[] = ASSIGNED_PATIENTS.map((p, i) => {
  const carePlans = generateCarePlans(p, i);
  const assessments = generateAssessments(p, i);
  const outreach = generateOutreach(p, i);
  const assessmentPlans = generateAssessmentPlans(p, assessments, outreach, i);
  const engagementScore = generateEngagementScore(p, outreach);
  const referrals = generateReferrals(p, i);
  const transitions = generateTransitions(p, i);
  const documentation = generateDocumentation(p, i);
  const workQueueItems = generateWorkQueue(p, carePlans, assessments, outreach, referrals, transitions, i);
  return { patient: p, carePlans, assessments, assessmentPlans, outreach, engagementScore, referrals, transitions, documentation, workQueueItems };
});

/* Aggregated work queue across all patients, sorted by priority */
export const FULL_WORK_QUEUE: WorkQueueItem[] = ALL_CM_DATA
  .flatMap(d => d.workQueueItems)
  .sort((a, b) => b.priorityScore - a.priorityScore);

/* Team member workload aggregation */
export interface TeamMemberWorkload {
  name: string;
  role: string;
  openItems: number;
  overdueItems: number;
  slaCompliance: number;
  capacityStatus: 'green' | 'amber' | 'red';
}

export const TEAM_WORKLOADS: TeamMemberWorkload[] = STAFF.map(s => {
  const items = FULL_WORK_QUEUE.filter(i => i.assignee === s.name);
  const open = items.length;
  const overdue = items.filter(i => i.slaStatus === 'breached').length;
  const onTrack = items.filter(i => i.slaStatus !== 'breached').length;
  const compliance = open > 0 ? Math.round((onTrack / open) * 100) : 100;
  return {
    name: s.name, role: s.role, openItems: open, overdueItems: overdue,
    slaCompliance: compliance,
    capacityStatus: open > 15 ? 'red' : open > 8 ? 'amber' : 'green',
  };
});
