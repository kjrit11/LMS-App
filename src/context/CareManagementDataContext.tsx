import { createContext, useContext, useReducer, useMemo, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  ALL_CM_DATA, FULL_WORK_QUEUE, TEAM_WORKLOADS,
  type PatientCMData, type TeamMemberWorkload,
} from '@/config/careManagementData';
import type {
  CMCarePlan, CMGoal, CMTask, CMAssessment, CMOutreachRecord,
  CMReferral, CMTransition, CMDocumentationNote, WorkQueueItem,
  CMAlert, CMCampaign, AssessmentResponse, CarePlanVersion, CMAssessmentPlan,
} from '@/types';
import { useAuth } from '@/context/AuthContext';
import { getToken } from '@/lib/api';
import { carePlanService } from '@/services/carePlanService';
import { assessmentService } from '@/services/assessmentService';
import { assessmentPlanService } from '@/services/assessmentPlanService';
import { notesService } from '@/services/notesService';
import { outreachService } from '@/services/outreachService';
import { referralService } from '@/services/referralService';
import { mergeAssessmentPlanFromApi } from '@/config/careManagementWorkflowTemplates';

/* ═══════════════════════════════════════════════════════════════
   STATE SHAPE
   ═══════════════════════════════════════════════════════════════ */
export interface CMState {
  patients: PatientCMData[];
  alerts: CMAlert[];
  campaigns: CMCampaign[];
  assessmentResponses: Record<string, AssessmentResponse[]>; // memberId -> responses
  carePlanVersions: Record<string, CarePlanVersion[]>; // carePlanId -> versions
}

/* ═══════════════════════════════════════════════════════════════
   ACTIONS
   ═══════════════════════════════════════════════════════════════ */
type CMAction =
  | { type: 'CREATE_CARE_PLAN'; memberId: string; plan: CMCarePlan }
  | { type: 'UPDATE_CARE_PLAN'; memberId: string; planId: string; updates: Partial<CMCarePlan> }
  | { type: 'ADD_GOAL'; memberId: string; planId: string; goal: CMGoal }
  | { type: 'UPDATE_GOAL'; memberId: string; planId: string; goalId: string; updates: Partial<CMGoal> }
  | { type: 'ADD_TASK'; memberId: string; planId: string; task: CMTask }
  | { type: 'UPDATE_TASK'; memberId: string; planId: string; taskId: string; updates: Partial<CMTask> }
  | { type: 'ADD_ASSESSMENT'; memberId: string; assessment: CMAssessment }
  | { type: 'UPDATE_ASSESSMENT'; memberId: string; assessmentId: string; updates: Partial<CMAssessment> }
  | { type: 'ADD_ASSESSMENT_PLAN'; memberId: string; plan: CMAssessmentPlan }
  | { type: 'UPDATE_ASSESSMENT_PLAN'; memberId: string; planId: string; updates: Partial<CMAssessmentPlan> }
  | { type: 'ADD_ASSESSMENT_RESPONSE'; memberId: string; response: AssessmentResponse }
  | { type: 'ADD_OUTREACH_RECORD'; memberId: string; record: CMOutreachRecord }
  | { type: 'ADD_REFERRAL'; memberId: string; referral: CMReferral }
  | { type: 'UPDATE_REFERRAL'; memberId: string; referralId: string; updates: Partial<CMReferral> }
  | { type: 'UPDATE_TRANSITION'; memberId: string; transitionId: string; updates: Partial<CMTransition> }
  | { type: 'ADD_NOTE'; memberId: string; note: CMDocumentationNote }
  | { type: 'UPDATE_WORK_QUEUE_ITEM'; itemId: string; updates: Partial<WorkQueueItem> }
  | { type: 'DISMISS_ALERT'; alertId: string }
  | { type: 'ADD_CAMPAIGN'; campaign: CMCampaign }
  | { type: 'UPDATE_CAMPAIGN'; campaignId: string; updates: Partial<CMCampaign> }
  | { type: 'ADD_CARE_PLAN_VERSION'; planId: string; version: CarePlanVersion }
  | { type: 'LOAD_USER_DATA'; payload: UserPersistedData };

/** Data shape returned from the API on load */
interface UserPersistedData {
  carePlans: Array<{ memberId: string; data: CMCarePlan }>;
  goals: Array<{ carePlanId: string; memberId: string; data: CMGoal }>;
  tasks: Array<{ carePlanId: string; memberId: string; data: CMTask }>;
  assessmentPlans: Array<{ memberId: string; data: CMAssessmentPlan }>;
  assessmentResponses: Array<{ memberId: string; data: AssessmentResponse }>;
  carePlanVersions: Array<{ carePlanId: string; data: CarePlanVersion }>;
  outreach: Array<{ memberId: string; data: CMOutreachRecord }>;
  referrals: Array<{ memberId: string; data: CMReferral }>;
  notes: Array<{ memberId: string; data: CMDocumentationNote }>;
  assessments: Array<{ memberId: string; data: CMAssessment }>;
}

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */
function updatePatient(patients: PatientCMData[], memberId: string, updater: (p: PatientCMData) => PatientCMData): PatientCMData[] {
  return patients.map(p => p.patient.id === memberId ? updater(p) : p);
}

/* ═══════════════════════════════════════════════════════════════
   REDUCER
   ═══════════════════════════════════════════════════════════════ */
function cmReducer(state: CMState, action: CMAction): CMState {
  switch (action.type) {
    case 'CREATE_CARE_PLAN':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          carePlans: [action.plan, ...p.carePlans],
        })),
      };

    case 'UPDATE_CARE_PLAN':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId ? { ...cp, ...action.updates } : cp),
        })),
      };

    case 'ADD_GOAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId ? { ...cp, goals: [...cp.goals, action.goal] } : cp),
        })),
      };

    case 'UPDATE_GOAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId
            ? { ...cp, goals: cp.goals.map(g => g.id === action.goalId ? { ...g, ...action.updates } : g) }
            : cp),
        })),
      };

    case 'ADD_TASK':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId ? { ...cp, tasks: [...cp.tasks, action.task] } : cp),
        })),
      };

    case 'UPDATE_TASK':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId
            ? { ...cp, tasks: cp.tasks.map(t => t.id === action.taskId ? { ...t, ...action.updates } : t) }
            : cp),
        })),
      };

    case 'ADD_ASSESSMENT':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          assessments: [...p.assessments, action.assessment],
        })),
      };

    case 'UPDATE_ASSESSMENT':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          assessments: p.assessments.map(a => a.id === action.assessmentId ? { ...a, ...action.updates } : a),
        })),
      };

    case 'ADD_ASSESSMENT_PLAN':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          assessmentPlans: [action.plan, ...(p.assessmentPlans || [])],
        })),
      };

    case 'UPDATE_ASSESSMENT_PLAN':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          assessmentPlans: (p.assessmentPlans || []).map(ap => ap.id === action.planId ? { ...ap, ...action.updates } : ap),
        })),
      };

    case 'ADD_ASSESSMENT_RESPONSE':
      return {
        ...state,
        assessmentResponses: {
          ...state.assessmentResponses,
          [action.memberId]: [...(state.assessmentResponses[action.memberId] || []), action.response],
        },
      };

    case 'ADD_OUTREACH_RECORD':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          outreach: [action.record, ...p.outreach],
        })),
      };

    case 'ADD_REFERRAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          referrals: [...p.referrals, action.referral],
        })),
      };

    case 'UPDATE_REFERRAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          referrals: p.referrals.map(r => r.id === action.referralId ? { ...r, ...action.updates } : r),
        })),
      };

    case 'UPDATE_TRANSITION':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          transitions: p.transitions.map(t => t.id === action.transitionId ? { ...t, ...action.updates } : t),
        })),
      };

    case 'ADD_NOTE':
      return {
        ...state,
        patients: updatePatient(state.patients, action.memberId, p => ({
          ...p,
          documentation: [action.note, ...p.documentation],
        })),
      };

    case 'UPDATE_WORK_QUEUE_ITEM':
      return {
        ...state,
        patients: state.patients.map(p => ({
          ...p,
          workQueueItems: p.workQueueItems.map(w => w.id === action.itemId ? { ...w, ...action.updates } : w),
        })),
      };

    case 'DISMISS_ALERT':
      return {
        ...state,
        alerts: state.alerts.map(a => a.id === action.alertId ? { ...a, dismissed: true } : a),
      };

    case 'ADD_CAMPAIGN':
      return { ...state, campaigns: [...state.campaigns, action.campaign] };

    case 'UPDATE_CAMPAIGN':
      return {
        ...state,
        campaigns: state.campaigns.map(c => c.id === action.campaignId ? { ...c, ...action.updates } : c),
      };

    case 'ADD_CARE_PLAN_VERSION':
      return {
        ...state,
        carePlanVersions: {
          ...state.carePlanVersions,
          [action.planId]: [...(state.carePlanVersions[action.planId] || []), action.version],
        },
      };

    case 'LOAD_USER_DATA': {
      const {
        carePlans: apiCarePlans, goals, tasks, assessmentPlans: apiAssessmentPlans,
        assessmentResponses: apiResponses, carePlanVersions: apiVersions, outreach: apiOutreach,
        referrals: apiReferrals, notes: apiNotes, assessments: apiAssessments,
      } = action.payload;

      let mergedPatients = state.patients;

      // Add/update persisted care plans
      for (const cp of apiCarePlans) {
        mergedPatients = updatePatient(mergedPatients, cp.memberId, p => {
          const existingIdx = p.carePlans.findIndex(existing => existing.id === cp.data.id);
          if (existingIdx === -1) {
            return { ...p, carePlans: [cp.data, ...p.carePlans] };
          }
          const updatedPlans = [...p.carePlans];
          updatedPlans[existingIdx] = { ...updatedPlans[existingIdx], ...cp.data };
          return { ...p, carePlans: updatedPlans };
        });
      }

      // Add persisted goals to their care plans
      for (const g of goals) {
        mergedPatients = updatePatient(mergedPatients, g.memberId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => {
            if (cp.id !== g.carePlanId) return cp;
            if (cp.goals.some(existing => existing.id === g.data.id)) return cp;
            return { ...cp, goals: [...cp.goals, g.data] };
          }),
        }));
      }

      // Add persisted tasks to their care plans
      for (const t of tasks) {
        mergedPatients = updatePatient(mergedPatients, t.memberId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => {
            if (cp.id !== t.carePlanId) return cp;
            if (cp.tasks.some(existing => existing.id === t.data.id)) return cp;
            return { ...cp, tasks: [...cp.tasks, t.data] };
          }),
        }));
      }

      // Add persisted outreach records
      for (const o of apiOutreach) {
        mergedPatients = updatePatient(mergedPatients, o.memberId, p => {
          if (p.outreach.some(existing => existing.id === o.data.id)) return p;
          return { ...p, outreach: [o.data, ...p.outreach] };
        });
      }

      // Add persisted referrals
      for (const r of apiReferrals) {
        mergedPatients = updatePatient(mergedPatients, r.memberId, p => {
          if (p.referrals.some(existing => existing.id === r.data.id)) return p;
          return { ...p, referrals: [...p.referrals, r.data] };
        });
      }

      // Add persisted notes
      for (const n of apiNotes) {
        mergedPatients = updatePatient(mergedPatients, n.memberId, p => {
          if (p.documentation.some(existing => existing.id === n.data.id)) return p;
          return { ...p, documentation: [n.data, ...p.documentation] };
        });
      }

      // Add persisted assessments
      for (const a of apiAssessments) {
        mergedPatients = updatePatient(mergedPatients, a.memberId, p => {
          if (p.assessments.some(existing => existing.id === a.data.id)) return p;
          return { ...p, assessments: [...p.assessments, a.data] };
        });
      }

      // Add/update persisted assessment plans
      for (const ap of apiAssessmentPlans) {
        mergedPatients = updatePatient(mergedPatients, ap.memberId, p => {
          const existingIdx = (p.assessmentPlans || []).findIndex(existing => existing.id === ap.data.id);
          if (existingIdx === -1) {
            return { ...p, assessmentPlans: [ap.data, ...(p.assessmentPlans || [])] };
          }
          const updated = [...(p.assessmentPlans || [])];
          updated[existingIdx] = { ...updated[existingIdx], ...ap.data };
          return { ...p, assessmentPlans: updated };
        });
      }

      // Merge assessment responses (keyed by memberId)
      const mergedResponses = { ...state.assessmentResponses };
      for (const r of apiResponses) {
        const existing = mergedResponses[r.memberId] || [];
        const isDupe = existing.some(
          e => e.instrumentId === r.data.instrumentId && e.completedDate === r.data.completedDate
        );
        if (!isDupe) {
          mergedResponses[r.memberId] = [...existing, r.data];
        }
      }

      // Merge care plan versions (keyed by carePlanId)
      const mergedVersions = { ...state.carePlanVersions };
      for (const v of apiVersions) {
        const existing = mergedVersions[v.carePlanId] || [];
        const isDupe = existing.some(e => e.versionId === v.data.versionId);
        if (!isDupe) {
          mergedVersions[v.carePlanId] = [...existing, v.data];
        }
      }

      return {
        ...state,
        patients: mergedPatients,
        assessmentResponses: mergedResponses,
        carePlanVersions: mergedVersions,
      };
    }

    default:
      return state;
  }
}

/* ═══════════════════════════════════════════════════════════════
   INITIAL STATE
   ═══════════════════════════════════════════════════════════════ */
function buildInitialAlerts(): CMAlert[] {
  const alerts: CMAlert[] = [];
  const types: CMAlert['type'][] = ['adt', 'risk-change', 'care-gap', 'documentation-due'];
  const adt = [
    { title: 'ED Visit', detail: 'presented to ED with chest pain' },
    { title: 'Hospital Admission', detail: 'admitted for CHF exacerbation' },
    { title: 'SNF Discharge', detail: 'discharged from SNF to home' },
  ];
  const riskChange = [
    { title: 'Risk Score Increase', detail: 'risk score increased from MEDIUM to HIGH' },
    { title: 'New High-Risk Flag', detail: 'flagged as high-risk based on claims analysis' },
  ];
  const careGap = [
    { title: 'HbA1c Overdue', detail: 'HbA1c not completed in 6+ months' },
    { title: 'Annual Wellness Visit', detail: 'AWV not completed this plan year' },
    { title: 'Breast Cancer Screening', detail: 'mammogram overdue per HEDIS schedule' },
  ];
  const docDue = [
    { title: 'Care Plan Review Due', detail: 'care plan review overdue by 7 days' },
    { title: 'Assessment Due', detail: 'PHQ-9 reassessment due' },
  ];
  const pools = { adt, 'risk-change': riskChange, 'care-gap': careGap, 'documentation-due': docDue };

  let id = 0;
  for (const pData of ALL_CM_DATA.slice(0, 25)) {
    const p = pData.patient;
    const t = types[id % types.length];
    const pool = pools[t];
    const item = pool[id % pool.length];
    const severity: CMAlert['severity'] = t === 'adt' ? 'critical' : t === 'risk-change' ? 'warning' : 'info';
    const hoursAgo = 1 + (id * 3) % 72;
    const ts = new Date(Date.now() - hoursAgo * 3600000).toISOString();
    alerts.push({
      id: `alert-${id}`,
      type: t, severity,
      title: `${item.title}: ${p.firstName} ${p.lastName}`,
      detail: `${p.firstName} ${p.lastName} ${item.detail}`,
      timestamp: ts,
      memberId: p.id,
      patientName: `${p.firstName} ${p.lastName}`,
      dismissed: false,
    });
    id++;
  }
  return alerts;
}

function buildInitialCampaigns(): CMCampaign[] {
  return [
    { id: 'camp-1', name: 'Q1 Diabetes Outreach', targetCriteria: 'HbA1c > 8.0%, Risk: HIGH/MEDIUM', channels: ['Phone', 'SMS'], schedule: 'Weekly', status: 'Active', memberCount: 24, responseRate: 62, startDate: '01/06/2026', endDate: '03/31/2026' },
    { id: 'camp-2', name: 'HEDIS Gap Closure Sprint', targetCriteria: 'Open care gaps, Medicare members', channels: ['Phone', 'Email', 'Mail'], schedule: 'Bi-weekly', status: 'Active', memberCount: 38, responseRate: 45, startDate: '02/01/2026', endDate: '06/30/2026' },
    { id: 'camp-3', name: 'Post-Discharge Follow-Up', targetCriteria: 'Discharge in last 30 days', channels: ['Phone'], schedule: 'Within 48hrs', status: 'Active', memberCount: 12, responseRate: 78, startDate: '01/01/2026', endDate: '12/31/2026' },
    { id: 'camp-4', name: 'Annual Wellness Visit Reminder', targetCriteria: 'No AWV this plan year', channels: ['Email', 'SMS'], schedule: 'Monthly', status: 'Paused', memberCount: 51, responseRate: 31, startDate: '01/15/2026', endDate: '09/30/2026' },
  ];
}

const initialState: CMState = {
  patients: ALL_CM_DATA.map(p => ({ ...p })),
  alerts: buildInitialAlerts(),
  campaigns: buildInitialCampaigns(),
  assessmentResponses: {},
  carePlanVersions: {},
};

/* ═══════════════════════════════════════════════════════════════
   CONTEXT VALUE
   ═══════════════════════════════════════════════════════════════ */
interface CMContextValue {
  state: CMState;
  dispatch: React.Dispatch<CMAction>;
  // Computed helpers
  fullWorkQueue: WorkQueueItem[];
  teamWorkloads: TeamMemberWorkload[];
}

const CMContext = createContext<CMContextValue | null>(null);

/* ═══════════════════════════════════════════════════════════════
   API SYNC — fire-and-forget background persistence
   ═══════════════════════════════════════════════════════════════ */
function syncToApi(action: CMAction): void {
  if (!getToken()) return;

  try {
    switch (action.type) {
      // Care Plan updates
      case 'CREATE_CARE_PLAN':
        carePlanService.create({ ...action.plan }).catch(console.error);
        break;
      case 'UPDATE_CARE_PLAN':
        carePlanService.update(action.planId, { memberId: action.memberId, ...action.updates }).catch(console.error);
        break;

      // Goals
      case 'ADD_GOAL':
        carePlanService.createGoal({
          id: action.goal.id, carePlanId: action.planId, memberId: action.memberId, data: action.goal,
        }).catch(console.error);
        break;
      case 'UPDATE_GOAL':
        carePlanService.updateGoal(action.goalId, {
          carePlanId: action.planId, memberId: action.memberId, data: action.updates,
        }).catch(console.error);
        break;

      // Tasks
      case 'ADD_TASK':
        carePlanService.createTask({
          id: action.task.id, carePlanId: action.planId, memberId: action.memberId, data: action.task,
        }).catch(console.error);
        break;
      case 'UPDATE_TASK':
        carePlanService.updateTask(action.taskId, {
          carePlanId: action.planId, memberId: action.memberId, data: action.updates,
        }).catch(console.error);
        break;

      // Assessments
      case 'ADD_ASSESSMENT':
        assessmentService.create({
          id: action.assessment.id, memberId: action.memberId, data: action.assessment,
        }).catch(console.error);
        break;
      case 'UPDATE_ASSESSMENT':
        assessmentService.update(action.assessmentId, {
          memberId: action.memberId, data: action.updates,
        }).catch(console.error);
        break;
      case 'ADD_ASSESSMENT_PLAN':
        assessmentPlanService.create({
          id: action.plan.id,
          memberId: action.memberId,
          data: action.plan,
        }).catch(console.error);
        break;
      case 'UPDATE_ASSESSMENT_PLAN':
        assessmentPlanService.update(action.planId, {
          memberId: action.memberId,
          data: action.updates,
        }).catch(console.error);
        break;
      case 'ADD_ASSESSMENT_RESPONSE':
        assessmentService.create({
          memberId: action.memberId, instrumentId: action.response.instrumentId,
          docType: 'response', data: action.response,
        }).catch(console.error);
        break;

      // Outreach
      case 'ADD_OUTREACH_RECORD':
        outreachService.create({
          id: action.record.id, memberId: action.memberId, data: action.record,
        }).catch(console.error);
        break;

      // Referrals
      case 'ADD_REFERRAL':
        referralService.create({
          id: action.referral.id, memberId: action.memberId, data: action.referral,
        }).catch(console.error);
        break;
      case 'UPDATE_REFERRAL':
        referralService.update(action.referralId, {
          memberId: action.memberId, data: action.updates,
        }).catch(console.error);
        break;

      // Notes
      case 'ADD_NOTE':
        notesService.create({
          id: action.note.id, memberId: action.memberId, data: action.note,
        }).catch(console.error);
        break;

      // Versions
      case 'ADD_CARE_PLAN_VERSION':
        carePlanService.createVersion({
          planId: action.planId, data: action.version,
        }).catch(console.error);
        break;

      // Local-only: alerts, campaigns, work queue items
      default:
        break;
    }
  } catch {
    // Silently fail — optimistic updates stay in place
  }
}

/* ═══════════════════════════════════════════════════════════════
   PROVIDER
   ═══════════════════════════════════════════════════════════════ */
export function CareManagementDataProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(cmReducer, initialState);
  const { isAuthenticated } = useAuth();
  const dataLoadedRef = useRef(false);

  // Wrapped dispatch: applies locally + syncs to API in background
  const dispatch: React.Dispatch<CMAction> = useCallback((action: CMAction) => {
    rawDispatch(action);
    // Don't sync LOAD_USER_DATA — that's the load, not a user action
    if (action.type !== 'LOAD_USER_DATA') {
      syncToApi(action);
    }
  }, []);

  // On mount (when authenticated), load user-persisted data from API
  useEffect(() => {
    if (!isAuthenticated || dataLoadedRef.current) return;
    dataLoadedRef.current = true;

    // Cosmos DB returns camelCase fields (carePlanId, memberId, etc.)
    type ApiDoc = Record<string, unknown>;

    async function loadUserData() {
      try {
        const [carePlansRes, goalsRes, tasksRes, versionsRes, outreachRes, referralsRes, notesRes, assessmentsRes, assessmentPlansRes] = await Promise.all([
          carePlanService.list().catch(() => [] as ApiDoc[]),
          carePlanService.listGoals().catch(() => [] as ApiDoc[]),
          carePlanService.listTasks().catch(() => [] as ApiDoc[]),
          carePlanService.listVersions().catch(() => [] as ApiDoc[]),
          outreachService.list().catch(() => [] as ApiDoc[]),
          referralService.list().catch(() => [] as ApiDoc[]),
          notesService.list().catch(() => [] as ApiDoc[]),
          assessmentService.list().catch(() => [] as ApiDoc[]),
          assessmentPlanService.list().catch(() => [] as ApiDoc[]),
        ]);

        // Build carePlanId -> memberId lookup from mock data
        const planToPatient: Record<string, string> = {};
        for (const p of ALL_CM_DATA) {
          for (const cp of p.carePlans) {
            planToPatient[cp.id] = p.patient.id;
          }
        }

        const carePlans = (carePlansRes as ApiDoc[]).map(cp => ({
          memberId: (cp.memberId as string) || '',
          data: (cp as unknown as CMCarePlan),
        }));

        const goals = (goalsRes as ApiDoc[]).map(g => ({
          carePlanId: (g.carePlanId as string) || '',
          memberId: (g.memberId as string) || planToPatient[(g.carePlanId as string)] || '',
          data: (g.data as CMGoal) || g,
        }));

        const tasks = (tasksRes as ApiDoc[]).map(t => ({
          carePlanId: (t.carePlanId as string) || '',
          memberId: (t.memberId as string) || planToPatient[(t.carePlanId as string)] || '',
          data: (t.data as CMTask) || t,
        }));

        const carePlanVersions = (versionsRes as ApiDoc[]).map(v => ({
          carePlanId: (v.carePlanId as string) || (v.planId as string) || '',
          data: (v.data as CarePlanVersion) || v,
        }));

        const outreach = (outreachRes as ApiDoc[]).map(o => ({
          memberId: (o.memberId as string) || '',
          data: (o.data as CMOutreachRecord) || o,
        }));

        const referrals = (referralsRes as ApiDoc[]).map(r => ({
          memberId: (r.memberId as string) || '',
          data: (r.data as CMReferral) || r,
        }));

        const notes = (notesRes as ApiDoc[]).map(n => ({
          memberId: (n.memberId as string) || '',
          data: (n.data as CMDocumentationNote) || n,
        }));

        const assessments = (assessmentsRes as ApiDoc[]).filter(a => (a.docType as string) !== 'response').map(a => ({
          memberId: (a.memberId as string) || '',
          data: (a.data as CMAssessment) || a,
        }));

        const assessmentPlans = (assessmentPlansRes as ApiDoc[]).map(ap => {
          const merged = mergeAssessmentPlanFromApi(ap);
          return {
            memberId: merged.memberId || (ap.memberId as string) || '',
            data: merged,
          };
        });

        const assessmentResponses = (assessmentsRes as ApiDoc[]).filter(a => (a.docType as string) === 'response').map(r => ({
          memberId: (r.memberId as string) || '',
          data: (r.data as AssessmentResponse) || r,
        }));

        rawDispatch({
          type: 'LOAD_USER_DATA',
          payload: { carePlans, goals, tasks, assessmentPlans, assessmentResponses, carePlanVersions, outreach, referrals, notes, assessments },
        });
      } catch (err) {
        // If API is unavailable (e.g. local dev without backend), silently continue
        console.warn('Could not load persisted data:', err);
      }
    }

    loadUserData();
  }, [isAuthenticated]);

  // Reset dataLoadedRef when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      dataLoadedRef.current = false;
    }
  }, [isAuthenticated]);

  const fullWorkQueue = useMemo(() =>
    state.patients.flatMap(d => d.workQueueItems).sort((a, b) => b.priorityScore - a.priorityScore),
    [state.patients]
  );

  const value: CMContextValue = useMemo(() => ({
    state, dispatch, fullWorkQueue, teamWorkloads: TEAM_WORKLOADS,
  }), [state, dispatch, fullWorkQueue]);

  return <CMContext.Provider value={value}>{children}</CMContext.Provider>;
}

/* ═══════════════════════════════════════════════════════════════
   HOOK
   ═══════════════════════════════════════════════════════════════ */
export function useCMData(): CMContextValue {
  const ctx = useContext(CMContext);
  if (!ctx) throw new Error('useCMData must be used within CareManagementDataProvider');
  return ctx;
}

/* Re-export static data for components that still need it */
export { FULL_WORK_QUEUE, TEAM_WORKLOADS, STAFF } from '@/config/careManagementData';
