import { createContext, useContext, useReducer, useMemo, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  ALL_CM_DATA, FULL_WORK_QUEUE, TEAM_WORKLOADS,
  type PatientCMData, type TeamMemberWorkload,
} from '@/config/careManagementData';
import type {
  CMCarePlan, CMGoal, CMTask, CMAssessment, CMOutreachRecord,
  CMReferral, CMTransition, CMDocumentationNote, WorkQueueItem,
  CMAlert, CMCampaign, AssessmentResponse, CarePlanVersion,
} from '@/types';
import { useAuth } from '@/context/AuthContext';
import { api, getToken } from '@/lib/api';

/* ═══════════════════════════════════════════════════════════════
   STATE SHAPE
   ═══════════════════════════════════════════════════════════════ */
export interface CMState {
  patients: PatientCMData[];
  alerts: CMAlert[];
  campaigns: CMCampaign[];
  assessmentResponses: Record<string, AssessmentResponse[]>; // patientId -> responses
  carePlanVersions: Record<string, CarePlanVersion[]>; // carePlanId -> versions
}

/* ═══════════════════════════════════════════════════════════════
   ACTIONS
   ═══════════════════════════════════════════════════════════════ */
type CMAction =
  | { type: 'UPDATE_CARE_PLAN'; patientId: string; planId: string; updates: Partial<CMCarePlan> }
  | { type: 'ADD_GOAL'; patientId: string; planId: string; goal: CMGoal }
  | { type: 'UPDATE_GOAL'; patientId: string; planId: string; goalId: string; updates: Partial<CMGoal> }
  | { type: 'ADD_TASK'; patientId: string; planId: string; task: CMTask }
  | { type: 'UPDATE_TASK'; patientId: string; planId: string; taskId: string; updates: Partial<CMTask> }
  | { type: 'ADD_ASSESSMENT'; patientId: string; assessment: CMAssessment }
  | { type: 'UPDATE_ASSESSMENT'; patientId: string; assessmentId: string; updates: Partial<CMAssessment> }
  | { type: 'ADD_ASSESSMENT_RESPONSE'; patientId: string; response: AssessmentResponse }
  | { type: 'ADD_OUTREACH_RECORD'; patientId: string; record: CMOutreachRecord }
  | { type: 'ADD_REFERRAL'; patientId: string; referral: CMReferral }
  | { type: 'UPDATE_REFERRAL'; patientId: string; referralId: string; updates: Partial<CMReferral> }
  | { type: 'UPDATE_TRANSITION'; patientId: string; transitionId: string; updates: Partial<CMTransition> }
  | { type: 'ADD_NOTE'; patientId: string; note: CMDocumentationNote }
  | { type: 'UPDATE_WORK_QUEUE_ITEM'; itemId: string; updates: Partial<WorkQueueItem> }
  | { type: 'DISMISS_ALERT'; alertId: string }
  | { type: 'ADD_CAMPAIGN'; campaign: CMCampaign }
  | { type: 'UPDATE_CAMPAIGN'; campaignId: string; updates: Partial<CMCampaign> }
  | { type: 'ADD_CARE_PLAN_VERSION'; planId: string; version: CarePlanVersion }
  | { type: 'LOAD_USER_DATA'; payload: UserPersistedData };

/** Data shape returned from the API on load */
interface UserPersistedData {
  goals: Array<{ carePlanId: string; patientId: string; data: CMGoal }>;
  tasks: Array<{ carePlanId: string; patientId: string; data: CMTask }>;
  assessmentResponses: Array<{ patientId: string; data: AssessmentResponse }>;
  carePlanVersions: Array<{ carePlanId: string; data: CarePlanVersion }>;
}

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */
function updatePatient(patients: PatientCMData[], patientId: string, updater: (p: PatientCMData) => PatientCMData): PatientCMData[] {
  return patients.map(p => p.patient.id === patientId ? updater(p) : p);
}

/* ═══════════════════════════════════════════════════════════════
   REDUCER
   ═══════════════════════════════════════════════════════════════ */
function cmReducer(state: CMState, action: CMAction): CMState {
  switch (action.type) {
    case 'UPDATE_CARE_PLAN':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId ? { ...cp, ...action.updates } : cp),
        })),
      };

    case 'ADD_GOAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId ? { ...cp, goals: [...cp.goals, action.goal] } : cp),
        })),
      };

    case 'UPDATE_GOAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId
            ? { ...cp, goals: cp.goals.map(g => g.id === action.goalId ? { ...g, ...action.updates } : g) }
            : cp),
        })),
      };

    case 'ADD_TASK':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId ? { ...cp, tasks: [...cp.tasks, action.task] } : cp),
        })),
      };

    case 'UPDATE_TASK':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => cp.id === action.planId
            ? { ...cp, tasks: cp.tasks.map(t => t.id === action.taskId ? { ...t, ...action.updates } : t) }
            : cp),
        })),
      };

    case 'ADD_ASSESSMENT':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          assessments: [...p.assessments, action.assessment],
        })),
      };

    case 'UPDATE_ASSESSMENT':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          assessments: p.assessments.map(a => a.id === action.assessmentId ? { ...a, ...action.updates } : a),
        })),
      };

    case 'ADD_ASSESSMENT_RESPONSE':
      return {
        ...state,
        assessmentResponses: {
          ...state.assessmentResponses,
          [action.patientId]: [...(state.assessmentResponses[action.patientId] || []), action.response],
        },
      };

    case 'ADD_OUTREACH_RECORD':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          outreach: [action.record, ...p.outreach],
        })),
      };

    case 'ADD_REFERRAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          referrals: [...p.referrals, action.referral],
        })),
      };

    case 'UPDATE_REFERRAL':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          referrals: p.referrals.map(r => r.id === action.referralId ? { ...r, ...action.updates } : r),
        })),
      };

    case 'UPDATE_TRANSITION':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
          ...p,
          transitions: p.transitions.map(t => t.id === action.transitionId ? { ...t, ...action.updates } : t),
        })),
      };

    case 'ADD_NOTE':
      return {
        ...state,
        patients: updatePatient(state.patients, action.patientId, p => ({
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
      const { goals, tasks, assessmentResponses: apiResponses, carePlanVersions: apiVersions } = action.payload;

      // Merge goals and tasks into existing patient care plans
      let mergedPatients = state.patients;

      // Add persisted goals to their care plans
      for (const g of goals) {
        mergedPatients = updatePatient(mergedPatients, g.patientId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => {
            if (cp.id !== g.carePlanId) return cp;
            // Avoid duplicates by checking id
            if (cp.goals.some(existing => existing.id === g.data.id)) return cp;
            return { ...cp, goals: [...cp.goals, g.data] };
          }),
        }));
      }

      // Add persisted tasks to their care plans
      for (const t of tasks) {
        mergedPatients = updatePatient(mergedPatients, t.patientId, p => ({
          ...p,
          carePlans: p.carePlans.map(cp => {
            if (cp.id !== t.carePlanId) return cp;
            if (cp.tasks.some(existing => existing.id === t.data.id)) return cp;
            return { ...cp, tasks: [...cp.tasks, t.data] };
          }),
        }));
      }

      // Merge assessment responses (keyed by patientId)
      const mergedResponses = { ...state.assessmentResponses };
      for (const r of apiResponses) {
        const existing = mergedResponses[r.patientId] || [];
        // Simple dedup by checking instrumentId + completedDate
        const isDupe = existing.some(
          e => e.instrumentId === r.data.instrumentId && e.completedDate === r.data.completedDate
        );
        if (!isDupe) {
          mergedResponses[r.patientId] = [...existing, r.data];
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
      patientId: p.id,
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
  // Only sync if user is authenticated
  if (!getToken()) return;

  try {
    switch (action.type) {
      case 'ADD_GOAL':
        api.post('/api/care-plans/goals', {
          id: action.goal.id,
          carePlanId: action.planId,
          patientId: action.patientId,
          data: action.goal,
        }).catch(console.error);
        break;

      case 'UPDATE_GOAL':
        api.put('/api/care-plans/goals', {
          id: action.goalId,
          carePlanId: action.planId,
          patientId: action.patientId,
          data: action.updates,
        }).catch(console.error);
        break;

      case 'ADD_TASK':
        api.post('/api/care-plans/tasks', {
          id: action.task.id,
          carePlanId: action.planId,
          patientId: action.patientId,
          data: action.task,
        }).catch(console.error);
        break;

      case 'UPDATE_TASK':
        api.put('/api/care-plans/tasks', {
          id: action.taskId,
          carePlanId: action.planId,
          patientId: action.patientId,
          data: action.updates,
        }).catch(console.error);
        break;

      case 'ADD_ASSESSMENT_RESPONSE':
        api.post('/api/assessments/responses', {
          patientId: action.patientId,
          instrumentId: action.response.instrumentId,
          data: action.response,
        }).catch(console.error);
        break;

      case 'ADD_CARE_PLAN_VERSION':
        api.post('/api/versions', {
          planId: action.planId,
          data: action.version,
        }).catch(console.error);
        break;

      // Other actions are local-only (alerts, campaigns, work queue, etc.)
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

    async function loadUserData() {
      try {
        const [goalsRes, tasksRes, responsesRes, versionsRes] = await Promise.all([
          api.get<Array<{ id: string; care_plan_id: string; data: CMGoal }>>('/api/care-plans/goals'),
          api.get<Array<{ id: string; care_plan_id: string; data: CMTask }>>('/api/care-plans/tasks'),
          api.get<Array<{ id: number; patient_id: string; data: AssessmentResponse }>>('/api/assessments/responses'),
          api.get<Array<{ id: number; care_plan_id: string; data: CarePlanVersion }>>('/api/versions'),
        ]);

        // Map API responses to the UserPersistedData shape.
        // Goals and tasks need patientId — we stored it in the JSONB data or can derive it
        // from the API row. For goals/tasks, the API stores patientId as part of the data
        // we send, but the DB doesn't have a patientId column on goals/tasks.
        // We'll need to look up patientId from the care plan.
        // Simpler approach: include patientId in the JSONB data when we persist.

        // For now, we need to match care_plan_id to a patient.
        // Build a quick lookup from carePlanId -> patientId
        const planToPatient: Record<string, string> = {};
        for (const p of ALL_CM_DATA) {
          for (const cp of p.carePlans) {
            planToPatient[cp.id] = p.patient.id;
          }
        }

        const goals = goalsRes.map(g => ({
          carePlanId: g.care_plan_id,
          patientId: planToPatient[g.care_plan_id] || '',
          data: g.data,
        }));

        const tasks = tasksRes.map(t => ({
          carePlanId: t.care_plan_id,
          patientId: planToPatient[t.care_plan_id] || '',
          data: t.data,
        }));

        const assessmentResponses = responsesRes.map(r => ({
          patientId: r.patient_id,
          data: r.data,
        }));

        const carePlanVersions = versionsRes.map(v => ({
          carePlanId: v.care_plan_id,
          data: v.data,
        }));

        rawDispatch({
          type: 'LOAD_USER_DATA',
          payload: { goals, tasks, assessmentResponses, carePlanVersions },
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
