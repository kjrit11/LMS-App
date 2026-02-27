import { createContext, useContext, useReducer, useMemo } from 'react';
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
  | { type: 'ADD_CARE_PLAN_VERSION'; planId: string; version: CarePlanVersion };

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
   PROVIDER
   ═══════════════════════════════════════════════════════════════ */
export function CareManagementDataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cmReducer, initialState);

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
