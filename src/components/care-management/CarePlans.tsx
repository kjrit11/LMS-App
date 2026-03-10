import { useState, useMemo, useEffect } from 'react';
import {
  ClipboardList, FileText, Sparkles, AlertTriangle, Target,
  Plus, Calendar, CheckCircle2, ArrowLeft, Pencil,
  Check, XCircle, History, ShieldCheck,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { STAFF } from '@/config/careManagementData';
import {
  ALL_CARE_PLAN_TEMPLATES,
  buildCarePlanInstanceEntityDocs,
  buildCareTemplateEntityDocs,
  buildStatusHistory,
  defaultCarePlanWorkflowPayload,
  getCarePlanTemplate,
  recommendCarePlanTemplates,
  getSuggestedNextReviewDate,
  mapWorkflowStatusToCardStatus,
  type CarePlanTemplateResult,
} from '@/config/careManagementWorkflowTemplates';
import { workflowEntityService } from '@/services/workflowEntityService';
import { StatusBadge, PriorityBadge } from './shared/CMStatusBadge';
import { CMPatientList, CMPatientHeader } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getCarePlansCharts } from '@/config/cmChartData';
import GoalEditor from './care-plans/GoalEditor';
import TaskEditor from './care-plans/TaskEditor';
import CarePlanTimeline from './care-plans/CarePlanTimeline';
import AppSelect from '@/components/shared/AppSelect';
import type { CMGoal, CMTask, CMCarePlan, Persona } from '@/types';
import { CMEditorContainer, CMFormActions, CMInlineNotice } from './shared/CMWorkflowUI';

/* ═══════════════════════════════════════════════════════════════
   CARE PLANS — dashboard / drill / detail
   ═══════════════════════════════════════════════════════════════ */
export default function CarePlans({
  onSelectPatient,
  activePersona,
}: {
  onSelectPatient?: (memberId: string) => void;
  activePersona: Persona;
}) {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();
  const { user } = useAuth();

  const [viewMode, setViewMode] = useState<'dashboard' | 'drill' | 'detail'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  /* --- detail-view inline editor state --- */
  const [editingGoal, setEditingGoal] = useState<{ planId: string; goal?: CMGoal } | null>(null);
  const [editingTask, setEditingTask] = useState<{ planId: string; task?: CMTask } | null>(null);
  const [detailTab, setDetailTab] = useState<'plans' | 'history'>('plans');
  const [reviewedPlanId, setReviewedPlanId] = useState<string | null>(null);
  const [dismissedAI, setDismissedAI] = useState<Set<string>>(() => new Set());
  const [editingCarePlan, setEditingCarePlan] = useState<{ memberId: string; plan?: CMCarePlan } | null>(null);
  const dynamicWorkflowEnabled = (activePersona.navSubItems || []).includes('cm-care-plan-dynamic-workflows');
  const templateLibraryEnabled = dynamicWorkflowEnabled || (activePersona.navSubItems || []).includes('cm-care-plan-templates');
  const templateSectionsEnabled = dynamicWorkflowEnabled || (activePersona.navSubItems || []).includes('cm-template-sections');

  useEffect(() => {
    if (!templateLibraryEnabled) return;
    workflowEntityService.upsertMany(buildCareTemplateEntityDocs()).catch(() => undefined);
  }, [templateLibraryEnabled]);

  /* ---------- KPI counts ---------- */
  const kpiCounts = useMemo(() => {
    const allPlans = state.patients.flatMap(d => d.carePlans);
    const totalActive = allPlans.filter(cp => cp.status === 'Active').length;
    const needsReview = allPlans.filter(cp => {
      const d = new Date(cp.lastUpdated);
      return cp.status === 'Active' && (new Date(2026, 1, 26).getTime() - d.getTime()) > 14 * 86400000;
    }).length;
    const aiSuggestions = allPlans.flatMap(cp => cp.aiInterventions).length;
    const goalsAtRisk = allPlans.flatMap(cp => cp.goals).filter(g => g.status === 'At Risk').length;
    return { totalActive, needsReview, aiSuggestions, goalsAtRisk };
  }, [state.patients]);

  /* ---------- charts ---------- */
  const { chart1, chart2 } = useMemo(() => getCarePlansCharts(), []);

  /* ---------- drill-view rows ---------- */
  const allRows: PatientRow[] = useMemo(() =>
    state.patients.map(d => {
      const active = d.carePlans.filter(cp => cp.status === 'Active').length;
      const draft = d.carePlans.filter(cp => cp.status === 'Draft').length;
      const totalGoals = d.carePlans.flatMap(cp => cp.goals).length;
      const atRiskGoals = d.carePlans.flatMap(cp => cp.goals).filter(g => g.status === 'At Risk').length;
      return {
        patient: d.patient,
        stats: { active, draft, totalGoals, atRiskGoals },
      };
    }),
  [state.patients]);

  const filteredRows = useMemo(() => {
    if (!drillFilter) return allRows;
    const now = new Date(2026, 1, 26);
    return allRows.filter(row => {
      const patientData = state.patients.find(d => d.patient.id === row.patient.id);
      if (!patientData) return false;
      switch (drillFilter) {
        case 'active':
          return patientData.carePlans.some(cp => cp.status === 'Active');
        case 'needs-review':
          return patientData.carePlans.some(cp => {
            const d = new Date(cp.lastUpdated);
            return cp.status === 'Active' && (now.getTime() - d.getTime()) > 14 * 86400000;
          });
        case 'ai-suggestions':
          return patientData.carePlans.some(cp => cp.aiInterventions.length > 0);
        case 'goals-at-risk':
          return patientData.carePlans.some(cp => cp.goals.some(g => g.status === 'At Risk'));
        default:
          return true;
      }
    });
  }, [drillFilter, allRows, state.patients]);

  const drillColumns: PatientListColumn[] = [
    { label: 'Active Plans', key: 'active' },
    { label: 'Draft Plans', key: 'draft' },
    { label: 'Total Goals', key: 'totalGoals' },
    {
      label: 'At Risk Goals', key: 'atRiskGoals',
      render: (v) => (
        <span style={{ color: Number(v) > 0 ? '#c43a2e' : COLORS.navy, fontWeight: 700 }}>{v}</span>
      ),
    },
  ];

  const drillLabels: Record<string, string> = {
    active: 'Active Plans',
    'needs-review': 'Plans Needing Review',
    'ai-suggestions': 'AI Suggestions Available',
    'goals-at-risk': 'Goals At Risk',
  };

  const memberCounts = useMemo(() => ({
    active: allRows.filter(r => Number(r.stats.active) > 0).length,
    needsReview: allRows.filter(row => {
      const patientData = state.patients.find(d => d.patient.id === row.patient.id);
      if (!patientData) return false;
      const now = new Date(2026, 1, 26);
      return patientData.carePlans.some(cp => {
        const d = new Date(cp.lastUpdated);
        return cp.status === 'Active' && (now.getTime() - d.getTime()) > 14 * 86400000;
      });
    }).length,
    aiSuggestions: allRows.filter(row => {
      const patientData = state.patients.find(d => d.patient.id === row.patient.id);
      return Boolean(patientData?.carePlans.some(cp => cp.aiInterventions.length > 0));
    }).length,
    goalsAtRisk: allRows.filter(row => Number(row.stats.atRiskGoals) > 0).length,
  }), [allRows, state.patients]);

  /* ---------- detail-view data ---------- */
  const detail = useMemo(() => {
    if (!selectedPatientId) return null;
    return state.patients.find(d => d.patient.id === selectedPatientId) ?? null;
  }, [selectedPatientId, state.patients]);

  const memberOptions = useMemo(() =>
    state.patients.map((p) => ({ id: p.patient.id, name: `${p.patient.firstName} ${p.patient.lastName}` })),
  [state.patients]);

  const memberContexts = useMemo(() =>
    Object.fromEntries(state.patients.map((p) => ([
      p.patient.id,
      {
        assessments: (p.assessments || []).map((a) => ({ id: a.id, label: a.name })),
        outreach: (p.outreach || []).slice(0, 12).map((o) => ({ id: o.id, label: `${o.date} · ${o.channel} · ${o.outcome}` })),
        programs: p.patient.programs || [],
        conditions: (p.patient.conditions || []).map((condition) => condition.name),
        riskLevel: p.patient.riskLevel,
        recentlyDischarged: (p.patient.edIpVisits || []).some((visit) => visit.type === 'Inpatient'),
        overdueHra: (p.assessments || []).some((a) => /hra|health risk/i.test(a.name) && (a.status === 'Due' || a.status === 'Overdue')),
        medicationAdherenceConcern: (p.patient.careGaps || []).some((gap) =>
          /medication|adherence|mad-/i.test(gap.measure) && gap.status !== 'Closed'),
        positiveBhScreening: (p.assessments || []).some((a) => /phq|gad|behavior|substance/i.test(a.name) && (a.riskResult === 'HIGH' || a.status === 'Overdue')),
      },
    ]))),
  [state.patients]);

  const handleSelect = (id: string) => {
    setSelectedPatientId(id);
    setViewMode('detail');
    setDetailTab('plans');
    setEditingGoal(null);
    setEditingTask(null);
    setReviewedPlanId(null);
    setDismissedAI(new Set());
    onSelectPatient?.(id);
  };

  /* ---------- Collect patient conditions for goal library ---------- */
  const patientConditions = useMemo(() => {
    if (!detail) return [];
    return detail.patient.conditions
      .filter(c => c.status === 'Active')
      .map(c => c.name);
  }, [detail]);

  /* ---------- Version history for all plans of selected patient ---------- */
  const allVersions = useMemo(() => {
    if (!detail) return [];
    return detail.carePlans.flatMap(cp =>
      (state.carePlanVersions[cp.id] || []),
    );
  }, [detail, state.carePlanVersions]);

  /* ---------- Goal save handler ---------- */
  const handleGoalSave = (planId: string, goal: CMGoal, isNew: boolean) => {
    if (!detail) return;
    if (isNew) {
      dispatch({ type: 'ADD_GOAL', memberId: detail.patient.id, planId, goal });
      dispatch({
        type: 'ADD_CARE_PLAN_VERSION', planId,
        version: {
          versionId: `v-${Date.now()}`, timestamp: new Date().toISOString(),
          changedBy: 'D. Reyes', changeType: 'Goal Added',
          summary: `Added goal: ${goal.title}`,
        },
      });
    } else {
      dispatch({ type: 'UPDATE_GOAL', memberId: detail.patient.id, planId, goalId: goal.id, updates: goal });
      dispatch({
        type: 'ADD_CARE_PLAN_VERSION', planId,
        version: {
          versionId: `v-${Date.now()}`, timestamp: new Date().toISOString(),
          changedBy: 'D. Reyes', changeType: 'Goal Updated',
          summary: `Updated goal: ${goal.title}`,
        },
      });
    }
    addToast(isNew ? 'Goal added to care plan' : 'Goal updated');
    setEditingGoal(null);
  };

  /* ---------- Task save handler ---------- */
  const handleTaskSave = (planId: string, task: CMTask, isNew: boolean) => {
    if (!detail) return;
    if (isNew) {
      dispatch({ type: 'ADD_TASK', memberId: detail.patient.id, planId, task });
      dispatch({
        type: 'ADD_CARE_PLAN_VERSION', planId,
        version: {
          versionId: `v-${Date.now()}`, timestamp: new Date().toISOString(),
          changedBy: 'D. Reyes', changeType: 'Task Added',
          summary: `Added task: ${task.title}`,
        },
      });
    } else {
      dispatch({ type: 'UPDATE_TASK', memberId: detail.patient.id, planId, taskId: task.id, updates: task });
    }
    addToast(isNew ? 'Task added to care plan' : 'Task updated');
    setEditingTask(null);
  };

  /* ---------- Accept AI suggestion (creates task) ---------- */
  const handleAcceptAI = (cp: CMCarePlan, aiId: string, suggestion: string) => {
    if (!detail) return;
    const task: CMTask = {
      id: `task-ai-${Date.now()}`,
      title: suggestion,
      status: 'Pending',
      priority: 'High',
      dueDate: formatDate(new Date(Date.now() + 7 * 86400000)),
      assignee: STAFF[0].name,
      linkedGoalId: cp.goals[0]?.id ?? '',
      autoGenerated: true,
    };
    dispatch({ type: 'ADD_TASK', memberId: detail.patient.id, planId: cp.id, task });
    setDismissedAI(prev => new Set(prev).add(aiId));
  };

  /* ---------- Mark as Reviewed ---------- */
  const handleMarkReviewed = (planId: string) => {
    if (!detail) return;
    dispatch({
      type: 'ADD_CARE_PLAN_VERSION', planId,
      version: {
        versionId: `v-${Date.now()}`, timestamp: new Date().toISOString(),
        changedBy: 'D. Reyes', changeType: 'Plan Reviewed',
        summary: 'Care plan reviewed and approved.',
      },
    });
    setReviewedPlanId(planId);
  };

  const handleSaveCarePlan = (input: {
    memberId: string;
    relatedAssessmentId: string;
    relatedOutreachId: string;
    carePlanTitle: string;
    carePlanType: string;
    programFocusArea: string;
    priorityLevel: 'Critical' | 'High' | 'Medium' | 'Low';
    workflowStatus: 'draft' | 'active' | 'on hold' | 'completed' | 'closed';
    effectiveDate: string;
    targetCompletionDate: string;
    responsibleOwner: string;
    problemNeed: string;
    goalStatement: string;
    interventionsSummary: string;
    barriers: string;
    memberPreferences: string;
    nextReviewDate: string;
    outcomeProgressNotes: string;
  }) => {
    const memberId = input.memberId;
    const nowIso = new Date().toISOString();
    const nowDisplay = formatDate(new Date());
    const actor = user?.displayName || user?.email || 'System';
    const cardStatus = mapWorkflowStatusToCardStatus(input.workflowStatus);
    const templateResult = getCarePlanTemplate({
      carePlanType: input.carePlanType,
      priorityLevel: input.priorityLevel,
      programFocusArea: input.programFocusArea,
      hasRelatedAssessment: Boolean(input.relatedAssessmentId),
      hasRelatedOutreach: Boolean(input.relatedOutreachId),
    });
    const statusHistory = buildStatusHistory(
      editingCarePlan?.plan?.statusHistory,
      input.workflowStatus,
      actor,
      nowIso,
    );
    const workflowFieldValues = {
      ...defaultCarePlanWorkflowPayload(templateResult.template),
      ...(editingCarePlan?.plan?.workflowFieldValues || {}),
      programFocusArea: input.programFocusArea || '',
      priorityLevel: input.priorityLevel,
      workflowStatus: input.workflowStatus,
    };

    if (editingCarePlan?.plan) {
      const updatedPlan: CMCarePlan = {
        ...editingCarePlan.plan,
        memberId,
        relatedAssessmentId: input.relatedAssessmentId || undefined,
        carePlanTitle: input.carePlanTitle,
        carePlanType: input.carePlanType,
        programFocusArea: input.programFocusArea,
        priorityLevel: input.priorityLevel,
        workflowStatus: input.workflowStatus,
        effectiveDate: input.effectiveDate,
        targetCompletionDate: input.targetCompletionDate,
        responsibleOwner: input.responsibleOwner,
        problemNeed: input.problemNeed,
        goalStatement: input.goalStatement,
        interventionsSummary: input.interventionsSummary,
        barriers: input.barriers,
        memberPreferences: input.memberPreferences,
        nextReviewDate: input.nextReviewDate,
        outcomeProgressNotes: input.outcomeProgressNotes,
        relatedOutreachId: input.relatedOutreachId || undefined,
        templateName: input.carePlanTitle,
        condition: input.carePlanType,
        templateId: templateResult.template.id,
        templateSections: templateSectionsEnabled ? [...templateResult.visibleSections] : undefined,
        recommendedGoals: templateLibraryEnabled ? [...templateResult.template.goalLibrary] : undefined,
        recommendedInterventions: templateLibraryEnabled ? [...templateResult.template.interventionLibrary] : undefined,
        workflowFieldValues,
        statusHistory,
        status: cardStatus,
        lastUpdated: nowDisplay,
        lastUpdatedBy: actor,
      };
      dispatch({
        type: 'UPDATE_CARE_PLAN',
        memberId,
        planId: editingCarePlan.plan.id,
        updates: updatedPlan,
      });
      workflowEntityService.upsertMany(buildCarePlanInstanceEntityDocs(updatedPlan)).catch(() => undefined);
      addToast('Care plan updated');
      setEditingCarePlan(null);
      return;
    }

    const newPlan: CMCarePlan = {
      id: `cp-new-${Date.now()}`,
      memberId,
      templateName: input.carePlanTitle,
      condition: input.carePlanType,
      status: input.workflowStatus === 'draft' ? 'Draft' : input.workflowStatus === 'completed' || input.workflowStatus === 'closed' ? 'Completed' : 'Active',
      createdDate: nowDisplay,
      lastUpdated: nowDisplay,
      goals: [],
      tasks: [],
      aiInterventions: [],
      relatedAssessmentId: input.relatedAssessmentId || undefined,
      carePlanTitle: input.carePlanTitle,
      carePlanType: input.carePlanType,
      programFocusArea: input.programFocusArea,
      priorityLevel: input.priorityLevel,
      workflowStatus: input.workflowStatus,
      effectiveDate: input.effectiveDate,
      targetCompletionDate: input.targetCompletionDate,
      responsibleOwner: input.responsibleOwner,
      problemNeed: input.problemNeed,
      goalStatement: input.goalStatement,
      interventionsSummary: input.interventionsSummary,
      barriers: input.barriers,
      memberPreferences: input.memberPreferences,
      nextReviewDate: input.nextReviewDate,
      outcomeProgressNotes: input.outcomeProgressNotes,
      relatedOutreachId: input.relatedOutreachId || undefined,
      templateId: templateResult.template.id,
      templateSections: templateSectionsEnabled ? [...templateResult.visibleSections] : undefined,
      recommendedGoals: templateLibraryEnabled ? [...templateResult.template.goalLibrary] : undefined,
      recommendedInterventions: templateLibraryEnabled ? [...templateResult.template.interventionLibrary] : undefined,
      workflowFieldValues,
      statusHistory,
      createdBy: actor,
      lastUpdatedBy: actor,
    };
    dispatch({ type: 'CREATE_CARE_PLAN', memberId, plan: newPlan });
    workflowEntityService.upsertMany(buildCarePlanInstanceEntityDocs(newPlan)).catch(() => undefined);
    addToast('Care plan created');
    setEditingCarePlan(null);
    setSelectedPatientId(memberId);
    setViewMode('detail');
  };

  /* ═══════════════════════════════════════════════════════════════
     DETAIL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'detail' && detail) {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMPatientHeader patient={detail.patient} onBack={() => { setSelectedPatientId(null); setViewMode('drill'); setEditingGoal(null); setEditingTask(null); }} />

        {editingCarePlan && (
          <div style={{ marginBottom: 14 }}>
            <CarePlanEditor
              members={memberOptions}
              memberContexts={memberContexts}
              dynamicWorkflowEnabled={dynamicWorkflowEnabled}
              templateLibraryEnabled={templateLibraryEnabled}
              templateSectionsEnabled={templateSectionsEnabled}
              initialMemberId={editingCarePlan.memberId}
              plan={editingCarePlan.plan || null}
              onCancel={() => setEditingCarePlan(null)}
              onSave={handleSaveCarePlan}
            />
          </div>
        )}

        {!editingCarePlan && (
          <div style={{ marginBottom: 14 }}>
            <button
              data-testid="care-plan-create-button"
              onClick={() => setEditingCarePlan({ memberId: detail.patient.id })}
              style={{ ...addBtnStyle, fontSize: 12, padding: '6px 12px' }}
            >
              <Plus style={{ width: 12, height: 12 }} /> New Care Plan
            </button>
          </div>
        )}

        {/* Tabs: Plans / History */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 16, borderBottom: `2px solid ${COLORS.border}` }}>
          {(['plans', 'history'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setDetailTab(tab)}
              style={{
                padding: '8px 18px', border: 'none', background: 'transparent', cursor: 'pointer',
                fontSize: 12, fontWeight: 700, fontFamily: FONTS.body, textTransform: 'uppercase',
                letterSpacing: '0.4px',
                color: detailTab === tab ? COLORS.blue : COLORS.slateLight,
                borderBottom: detailTab === tab ? `2px solid ${COLORS.blue}` : '2px solid transparent',
                marginBottom: -2, display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {tab === 'plans' ? <ClipboardList style={{ width: 13, height: 13 }} /> : <History style={{ width: 13, height: 13 }} />}
              {tab === 'plans' ? 'Care Plans' : 'Version History'}
            </button>
          ))}
        </div>

        {/* --- VERSION HISTORY TAB --- */}
        {detailTab === 'history' && (
          <CarePlanTimeline versions={allVersions} />
        )}

        {/* --- CARE PLANS TAB --- */}
        {detailTab === 'plans' && (
          <>
            {/* Template selector (demo) */}
            <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Template</span>
              <div style={{ position: 'relative' }}>
                <AppSelect
                  disabled
                  value={detail.carePlans[0]?.templateName ?? ''}
                  onChange={() => {}}
                  options={detail.carePlans.map((cp) => ({ value: cp.templateName, label: cp.templateName }))}
                  selectStyle={{
                    padding: '5px 28px 5px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
                    fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate, background: COLORS.white,
                    cursor: 'default', opacity: 0.8, height: 30,
                  }}
                />
              </div>
            </div>

            {/* Care plan cards */}
            {detail.carePlans.map(cp => (
              <div key={cp.id} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, marginBottom: 14, overflow: 'hidden' }}>
                {/* --- Card header --- */}
                <div style={{ padding: '12px 16px', borderBottom: `1px solid ${COLORS.borderLight}`, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <ClipboardList style={{ width: 15, height: 15, color: COLORS.blue, flexShrink: 0 }} />
                  <span style={{ fontWeight: 700, fontSize: 13, color: COLORS.navy, fontFamily: FONTS.head }}>{cp.templateName}</span>
                  <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 500 }}>{cp.condition}</span>
                  <StatusBadge status={cp.status} />
                  <div style={{ flex: 1 }} />
                  <button
                    data-testid={`care-plan-edit-button-${cp.id}`}
                    onClick={() => setEditingCarePlan({ memberId: detail.patient.id, plan: cp })}
                    style={{ ...addBtnStyle, fontSize: 11, padding: '4px 10px' }}
                  >
                    <Pencil style={{ width: 11, height: 11 }} /> Edit Plan
                  </button>
                  <span style={{ fontSize: 11, color: COLORS.slateLight }}>Updated {cp.lastUpdated}</span>
                </div>

                {/* --- Goals section --- */}
                <div style={{ padding: '10px 16px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Target style={{ width: 11, height: 11 }} /> Goals
                    </span>
                    <button
                      onClick={() => setEditingGoal({ planId: cp.id })}
                      style={addBtnStyle}
                    >
                      <Plus style={{ width: 10, height: 10 }} /> Add Goal
                    </button>
                  </div>

                  {/* Goal editor: create mode */}
                  {editingGoal && editingGoal.planId === cp.id && !editingGoal.goal && (
                    <div style={{ marginBottom: 10 }}>
                      <GoalEditor
                        patientConditions={patientConditions}
                        onSave={(g) => handleGoalSave(cp.id, g, true)}
                        onCancel={() => setEditingGoal(null)}
                      />
                    </div>
                  )}

                  {cp.goals.length > 0 && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                      <thead>
                        <tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                          <th style={goalThStyle}>Goal</th>
                          <th style={{ ...goalThStyle, width: 80 }}>Status</th>
                          <th style={{ ...goalThStyle, width: 70 }}>Priority</th>
                          <th style={{ ...goalThStyle, width: 70 }}>Baseline</th>
                          <th style={{ ...goalThStyle, width: 70 }}>Current</th>
                          <th style={{ ...goalThStyle, width: 70 }}>Target</th>
                          <th style={{ ...goalThStyle, width: 120 }}>Progress</th>
                          <th style={{ ...goalThStyle, width: 30 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {cp.goals.map(g => (
                          <tr key={g.id}>
                            <td colSpan={editingGoal?.goal?.id === g.id ? 8 : undefined} style={editingGoal?.goal?.id === g.id ? { padding: '6px 0' } : { padding: '6px 6px', fontWeight: 600, color: COLORS.navy }}>
                              {editingGoal?.goal?.id === g.id ? (
                                <GoalEditor
                                  goal={g}
                                  patientConditions={patientConditions}
                                  onSave={(updated) => handleGoalSave(cp.id, updated, false)}
                                  onCancel={() => setEditingGoal(null)}
                                />
                              ) : g.title}
                            </td>
                            {editingGoal?.goal?.id !== g.id && (
                              <>
                                <td style={{ padding: '6px 6px' }}><StatusBadge status={g.status} /></td>
                                <td style={{ padding: '6px 6px' }}><PriorityBadge priority={g.priority} /></td>
                                <td style={{ padding: '6px 6px', color: COLORS.slateLight, fontSize: 11 }}>{g.baseline || '--'}</td>
                                <td style={{ padding: '6px 6px', fontWeight: 600, color: COLORS.navy, fontSize: 11 }}>{g.current || '--'}</td>
                                <td style={{ padding: '6px 6px', color: COLORS.slateLight, fontSize: 11 }}>{g.targetDate}</td>
                                <td style={{ padding: '6px 6px' }}>
                                  <ProgressBar pct={g.progressPct} status={g.status} />
                                </td>
                                <td style={{ padding: '6px 6px', textAlign: 'center' }}>
                                  <button
                                    onClick={() => setEditingGoal({ planId: cp.id, goal: g })}
                                    style={{ ...iconBtnSmStyle }}
                                    title="Edit goal"
                                  >
                                    <Pencil style={{ width: 11, height: 11 }} />
                                  </button>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* --- Tasks section --- */}
                <div style={{ padding: '10px 16px', borderBottom: cp.aiInterventions.length > 0 ? `1px solid ${COLORS.borderLight}` : 'none' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <CheckCircle2 style={{ width: 11, height: 11 }} /> Tasks
                    </span>
                    <button
                      onClick={() => setEditingTask({ planId: cp.id })}
                      style={addBtnStyle}
                    >
                      <Plus style={{ width: 10, height: 10 }} /> Add Task
                    </button>
                  </div>

                  {/* Task editor: create mode */}
                  {editingTask && editingTask.planId === cp.id && !editingTask.task && (
                    <div style={{ marginBottom: 10 }}>
                      <TaskEditor
                        goals={cp.goals}
                        onSave={(t) => handleTaskSave(cp.id, t, true)}
                        onCancel={() => setEditingTask(null)}
                      />
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {cp.tasks.map(t => (
                      <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                        <StatusBadge status={t.status} />
                        <span style={{ fontWeight: 600, fontSize: 11, color: COLORS.navy, flex: 1 }}>{t.title}</span>
                        {t.autoGenerated && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 700, color: '#2563EB', background: '#EFF6FF', padding: '1px 6px', borderRadius: 10 }}>
                            <Sparkles style={{ width: 9, height: 9 }} /> AI
                          </span>
                        )}
                        <PriorityBadge priority={t.priority} />
                        <span style={{ fontSize: 11, color: COLORS.slateLight, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Calendar style={{ width: 10, height: 10 }} /> {t.dueDate}
                        </span>
                        <span style={{ fontSize: 11, color: COLORS.slateLight, minWidth: 60, textAlign: 'right' }}>{t.assignee}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* --- AI Suggested Interventions --- */}
                {cp.aiInterventions.length > 0 && (
                  <div style={{ padding: '10px 16px', background: '#EFF6FF' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.blue, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Sparkles style={{ width: 11, height: 11 }} /> AI Suggested Interventions
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {cp.aiInterventions.filter(ai => !dismissedAI.has(ai.id)).map(ai => (
                        <div key={ai.id} style={{ background: COLORS.white, borderRadius: 8, border: `1px solid #bfdbfe`, padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                            <Sparkles style={{ width: 13, height: 13, color: '#2563EB', flexShrink: 0, marginTop: 1 }} />
                            <span style={{ fontWeight: 600, fontSize: 12, color: COLORS.navy, flex: 1 }}>{ai.suggestion}</span>
                            <span style={{
                              fontSize: 11, fontWeight: 800, color: COLORS.white,
                              background: ai.confidence >= 85 ? COLORS.emerald : ai.confidence >= 75 ? COLORS.amber : COLORS.slateLight,
                              padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap',
                            }}>
                              {ai.confidence}%
                            </span>
                          </div>
                          <div style={{ fontSize: 11, color: COLORS.slateLight, marginLeft: 21, marginBottom: 8 }}>{ai.rationale} &middot; Source: {ai.source}</div>
                          {/* Accept / Dismiss buttons */}
                          <div style={{ display: 'flex', gap: 6, marginLeft: 21 }}>
                            <button
                              onClick={() => handleAcceptAI(cp, ai.id, ai.suggestion)}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px',
                                borderRadius: 6, border: 'none', background: COLORS.emerald, color: COLORS.white,
                                fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
                              }}
                            >
                              <Check style={{ width: 10, height: 10 }} /> Accept
                            </button>
                            <button
                              onClick={() => setDismissedAI(prev => new Set(prev).add(ai.id))}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px',
                                borderRadius: 6, border: `1px solid ${COLORS.border}`, background: COLORS.white,
                                color: COLORS.slateLight, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
                              }}
                            >
                              <XCircle style={{ width: 10, height: 10 }} /> Dismiss
                            </button>
                          </div>
                        </div>
                      ))}
                      {cp.aiInterventions.every(ai => dismissedAI.has(ai.id)) && (
                        <div style={{ fontSize: 11, color: COLORS.slateLight, textAlign: 'center', padding: 8 }}>
                          All AI suggestions have been addressed.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* --- Mark as Reviewed --- */}
                <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${COLORS.borderLight}` }}>
                  {reviewedPlanId === cp.id ? (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 14px', borderRadius: 8, background: COLORS.emeraldLight,
                      color: '#086e62', fontSize: 12, fontWeight: 600,
                    }}>
                      <ShieldCheck style={{ width: 14, height: 14 }} />
                      Reviewed by D. Reyes on {formatDate(new Date())}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleMarkReviewed(cp.id)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '6px 14px', borderRadius: 8,
                        border: `1px solid ${COLORS.emerald}`, background: COLORS.white,
                        color: COLORS.emerald, fontSize: 12, fontWeight: 600,
                        cursor: 'pointer', fontFamily: FONTS.body,
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = COLORS.emeraldLight; }}
                      onMouseLeave={e => { e.currentTarget.style.background = COLORS.white; }}
                    >
                      <ShieldCheck style={{ width: 14, height: 14 }} /> Mark as Reviewed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DRILL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'drill' && drillFilter) {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <button
            onClick={() => { setViewMode('dashboard'); setDrillFilter(null); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px',
              borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.white,
              color: COLORS.navy, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <ArrowLeft style={{ width: 14, height: 14 }} /> Back
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            Showing: {drillLabels[drillFilter] ?? drillFilter}
          </span>
          <span style={{ fontSize: 12, color: COLORS.slateLight }}>{filteredRows.length} patients</span>
        </div>
        <CMPatientList
          data={filteredRows}
          columns={drillColumns}
          kpis={[]}
          onSelect={handleSelect}
        />
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DASHBOARD VIEW
     ═══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: FONTS.body }}>
      {editingCarePlan && (
        <div style={{ marginBottom: 14 }}>
          <CarePlanEditor
            members={memberOptions}
            memberContexts={memberContexts}
            dynamicWorkflowEnabled={dynamicWorkflowEnabled}
            templateLibraryEnabled={templateLibraryEnabled}
            templateSectionsEnabled={templateSectionsEnabled}
            initialMemberId={editingCarePlan.memberId}
            plan={editingCarePlan.plan || null}
            onCancel={() => setEditingCarePlan(null)}
            onSave={handleSaveCarePlan}
          />
        </div>
      )}
      {!editingCarePlan && (
        <div style={{ marginBottom: 14 }}>
          <button
            data-testid="care-plan-create-button"
            onClick={() => setEditingCarePlan({ memberId: memberOptions[0]?.id || '' })}
            style={{ ...addBtnStyle, fontSize: 12, padding: '6px 12px' }}
          >
            <Plus style={{ width: 12, height: 12 }} /> New Care Plan
          </button>
        </div>
      )}
      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="Members with Active Plans"
          value={String(memberCounts.active)}
          prev="98"
          icon={ClipboardList}
          trend="up"
          suffix=""
          color={COLORS.blue}
          delay={0}
          onClick={() => { setDrillFilter('active'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members Needing Review"
          value={String(memberCounts.needsReview)}
          prev="22"
          icon={FileText}
          trend="down"
          suffix=""
          color={COLORS.amber}
          delay={100}
          onClick={() => { setDrillFilter('needs-review'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members with AI Suggestions"
          value={String(memberCounts.aiSuggestions)}
          prev="41"
          icon={Sparkles}
          trend="up"
          suffix=""
          color="#2563EB"
          delay={200}
          onClick={() => { setDrillFilter('ai-suggestions'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members with Goals At Risk"
          value={String(memberCounts.goalsAtRisk)}
          prev="18"
          icon={AlertTriangle}
          trend="down"
          suffix=""
          color={COLORS.rose}
          delay={300}
          onClick={() => { setDrillFilter('goals-at-risk'); setViewMode('drill'); }}
        />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        <ChartCard title={chart1.title} delay={300}>
          <RenderChart chart={chart1} />
        </ChartCard>
        <ChartCard title={chart2.title} delay={400}>
          <RenderChart chart={chart2} />
        </ChartCard>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS & STYLES
   ═══════════════════════════════════════════════════════════════ */
function CarePlanEditor({
  members,
  memberContexts,
  dynamicWorkflowEnabled,
  templateLibraryEnabled,
  templateSectionsEnabled,
  initialMemberId,
  plan,
  onCancel,
  onSave,
}: {
  members: Array<{ id: string; name: string }>;
  memberContexts: Record<string, {
    assessments: Array<{ id: string; label: string }>;
    outreach: Array<{ id: string; label: string }>;
    programs: string[];
    conditions: string[];
    riskLevel: string;
    recentlyDischarged: boolean;
    overdueHra: boolean;
    medicationAdherenceConcern: boolean;
    positiveBhScreening: boolean;
  }>;
  dynamicWorkflowEnabled: boolean;
  templateLibraryEnabled: boolean;
  templateSectionsEnabled: boolean;
  initialMemberId: string;
  plan: CMCarePlan | null;
  onCancel: () => void;
  onSave: (input: {
    memberId: string;
    relatedAssessmentId: string;
    relatedOutreachId: string;
    carePlanTitle: string;
    carePlanType: string;
    programFocusArea: string;
    priorityLevel: 'Critical' | 'High' | 'Medium' | 'Low';
    workflowStatus: 'draft' | 'active' | 'on hold' | 'completed' | 'closed';
    effectiveDate: string;
    targetCompletionDate: string;
    responsibleOwner: string;
    problemNeed: string;
    goalStatement: string;
    interventionsSummary: string;
    barriers: string;
    memberPreferences: string;
    nextReviewDate: string;
    outcomeProgressNotes: string;
  }) => void;
}) {
  const [draft, setDraft] = useState({
    memberId: plan?.memberId || initialMemberId || members[0]?.id || '',
    relatedAssessmentId: plan?.relatedAssessmentId || '',
    relatedOutreachId: plan?.relatedOutreachId || '',
    carePlanTitle: plan?.carePlanTitle || plan?.templateName || (dynamicWorkflowEnabled ? ALL_CARE_PLAN_TEMPLATES[0].name : ''),
    carePlanType: plan?.carePlanType || plan?.condition || (dynamicWorkflowEnabled ? ALL_CARE_PLAN_TEMPLATES[0].name : ''),
    programFocusArea: plan?.programFocusArea || '',
    priorityLevel: plan?.priorityLevel || 'Medium',
    workflowStatus: plan?.workflowStatus || (plan?.status === 'Draft' ? 'draft' : plan?.status === 'Completed' ? 'completed' : 'active'),
    effectiveDate: plan?.effectiveDate || '',
    targetCompletionDate: plan?.targetCompletionDate || '',
    responsibleOwner: plan?.responsibleOwner || '',
    problemNeed: plan?.problemNeed || '',
    goalStatement: plan?.goalStatement || '',
    interventionsSummary: plan?.interventionsSummary || '',
    barriers: plan?.barriers || '',
    memberPreferences: plan?.memberPreferences || '',
    nextReviewDate: plan?.nextReviewDate || '',
    outcomeProgressNotes: plan?.outcomeProgressNotes || '',
  });

  const memberContext = memberContexts[draft.memberId] || {
    assessments: [],
    outreach: [],
    programs: [],
    conditions: [],
    riskLevel: 'MEDIUM',
    recentlyDischarged: false,
    overdueHra: false,
    medicationAdherenceConcern: false,
    positiveBhScreening: false,
  };
  const recommendedTemplates = dynamicWorkflowEnabled
    ? recommendCarePlanTemplates({
      conditions: memberContext.conditions,
      riskLevel: memberContext.riskLevel,
      recentlyDischarged: memberContext.recentlyDischarged,
      overdueHra: memberContext.overdueHra,
      positiveBhScreening: memberContext.positiveBhScreening,
      medicationAdherenceConcern: memberContext.medicationAdherenceConcern,
    })
    : [];
  const template: CarePlanTemplateResult = dynamicWorkflowEnabled
    ? getCarePlanTemplate({
      carePlanType: draft.carePlanType,
      priorityLevel: draft.priorityLevel,
      programFocusArea: draft.programFocusArea,
      hasRelatedAssessment: Boolean(draft.relatedAssessmentId),
      hasRelatedOutreach: Boolean(draft.relatedOutreachId),
    })
    : {
      template: {
        id: 'care-generic',
        name: 'Care Plan',
        description: 'Generic care plan template when dynamic workflows are disabled.',
        sections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'],
        defaultGoalStatement: '',
        defaultInterventionsSummary: '',
        defaultBarriersPrompt: '',
        defaultPreferencesPrompt: '',
        defaultOwner: '',
        defaultReviewCadenceDays: 30,
        goalLibrary: [],
        interventionLibrary: [],
        requires: ['responsibleOwner'],
      },
      visibleSections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'] as Array<'member-context' | 'problem-need' | 'goals' | 'interventions' | 'barriers' | 'preferences' | 'review' | 'progress' | 'outreach-linkage'>,
      requiredFields: ['responsibleOwner'] as Array<'responsibleOwner' | 'nextReviewDate' | 'barriers' | 'memberPreferences'>,
    };

  const applyTemplate = () => {
    const suggestedDate = getSuggestedNextReviewDate(draft.effectiveDate, template.template.defaultReviewCadenceDays);
    setDraft((prev) => ({
      ...prev,
      goalStatement: prev.goalStatement || template.template.defaultGoalStatement,
      interventionsSummary: prev.interventionsSummary || template.template.defaultInterventionsSummary,
      barriers: prev.barriers || template.template.defaultBarriersPrompt,
      memberPreferences: prev.memberPreferences || template.template.defaultPreferencesPrompt,
      responsibleOwner: prev.responsibleOwner || template.template.defaultOwner,
      nextReviewDate: prev.nextReviewDate || suggestedDate,
      programFocusArea: prev.programFocusArea || memberContext.programs[0] || '',
    }));
  };

  const showBarriers = template.visibleSections.includes('barriers');
  const showPreferences = template.visibleSections.includes('preferences');
  const showOutreachLinkage = template.visibleSections.includes('outreach-linkage');
  const requiredMissing = !draft.memberId
    || !draft.carePlanTitle
    || !draft.carePlanType
    || !draft.problemNeed
    || !draft.goalStatement
    || (template.requiredFields.includes('responsibleOwner') && !draft.responsibleOwner)
    || (template.requiredFields.includes('nextReviewDate') && !draft.nextReviewDate)
    || (template.requiredFields.includes('barriers') && !draft.barriers)
    || (template.requiredFields.includes('memberPreferences') && !draft.memberPreferences);

  return (
    <CMEditorContainer
      title={plan ? 'Edit Care Plan' : 'Create Care Plan'}
      subtitle="Use a consistent member-centered workflow with owner assignment, linked records, status, review dates, and progress history."
    >
      {dynamicWorkflowEnabled && (
        <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 11, color: '#1e40af', fontWeight: 600 }}>
            Dynamic workflow enabled: template-driven defaults and risk-based section requirements.
          </div>
          <button data-testid="care-plan-apply-template-button" onClick={applyTemplate} style={{ ...addBtnStyle, borderColor: '#93c5fd', color: '#1d4ed8' }}>
            Apply Template Defaults
          </button>
        </div>
      )}
      {dynamicWorkflowEnabled && template.suggestedEscalation && (
        <CMInlineNotice tone="danger">{template.suggestedEscalation}</CMInlineNotice>
      )}
      {dynamicWorkflowEnabled && recommendedTemplates.length > 0 && (
        <div style={{ marginBottom: 10, background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 10px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 6 }}>Recommended Templates</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {recommendedTemplates.map((candidate) => {
              const selected = draft.carePlanType === candidate.name;
              return (
                <button
                  key={candidate.id}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, carePlanType: candidate.name, carePlanTitle: prev.carePlanTitle || candidate.name }))}
                  style={{
                    borderRadius: 999,
                    border: `1px solid ${selected ? '#2563eb' : COLORS.border}`,
                    background: selected ? '#dbeafe' : '#fff',
                    color: selected ? '#1d4ed8' : COLORS.slate,
                    padding: '3px 10px',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {candidate.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        <Field label="Member">
          <AppSelect
            dataTestId="care-plan-member-select"
            value={draft.memberId}
            onChange={(value) => setDraft((p) => ({ ...p, memberId: value }))}
            options={members.map((member) => ({ value: member.id, label: member.name }))}
            selectStyle={editorInputStyle}
          />
        </Field>
        <Field label="Related Assessment">
          <AppSelect
            dataTestId="care-plan-related-assessment-select"
            value={draft.relatedAssessmentId}
            onChange={(value) => setDraft((p) => ({ ...p, relatedAssessmentId: value }))}
            options={[
              { value: '', label: 'Not linked' },
              ...memberContext.assessments.map((assessment) => ({ value: assessment.id, label: assessment.label })),
            ]}
            selectStyle={editorInputStyle}
          />
        </Field>
        <Field label="Program / Focus Area">
          <AppSelect
            dataTestId="care-plan-program-select"
            value={draft.programFocusArea}
            onChange={(value) => setDraft((p) => ({ ...p, programFocusArea: value }))}
            options={[
              { value: '', label: 'Not linked' },
              ...memberContext.programs.map((program) => ({ value: program, label: program })),
            ]}
            selectStyle={editorInputStyle}
          />
        </Field>
        {showOutreachLinkage && (
          <Field label="Related Outreach">
            <AppSelect
              dataTestId="care-plan-related-outreach-select"
              value={draft.relatedOutreachId}
              onChange={(value) => setDraft((p) => ({ ...p, relatedOutreachId: value }))}
              options={[
                { value: '', label: 'Not linked' },
                ...memberContext.outreach.map((outreach) => ({ value: outreach.id, label: outreach.label })),
              ]}
              selectStyle={editorInputStyle}
            />
          </Field>
        )}
        <Field label="Care Plan Title">
          <input data-testid="care-plan-title-input" value={draft.carePlanTitle} onChange={(e) => setDraft((p) => ({ ...p, carePlanTitle: e.target.value }))} style={editorInputStyle} />
        </Field>
        <Field label="Care Plan Type">
          {dynamicWorkflowEnabled && templateLibraryEnabled ? (
            <AppSelect
              dataTestId="care-plan-type-input"
              value={draft.carePlanType}
              onChange={(value) => setDraft((p) => ({ ...p, carePlanType: value, carePlanTitle: p.carePlanTitle || value }))}
              options={ALL_CARE_PLAN_TEMPLATES.map((tpl) => ({ value: tpl.name, label: tpl.name }))}
              selectStyle={editorInputStyle}
            />
          ) : (
            <input data-testid="care-plan-type-input" value={draft.carePlanType} onChange={(e) => setDraft((p) => ({ ...p, carePlanType: e.target.value }))} style={editorInputStyle} />
          )}
        </Field>
        <Field label="Priority / Risk Level">
          <AppSelect
            dataTestId="care-plan-priority-select"
            value={draft.priorityLevel}
            onChange={(value) => setDraft((p) => ({ ...p, priorityLevel: value as 'Critical' | 'High' | 'Medium' | 'Low' }))}
            options={[
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
            ]}
            selectStyle={editorInputStyle}
          />
        </Field>
        <Field label="Status">
          <AppSelect
            dataTestId="care-plan-status-select"
            value={draft.workflowStatus}
            onChange={(value) => setDraft((p) => ({ ...p, workflowStatus: value as 'draft' | 'active' | 'on hold' | 'completed' | 'closed' }))}
            options={[
              { value: 'draft', label: 'Draft' },
              { value: 'active', label: 'Active' },
              { value: 'on hold', label: 'On Hold' },
              { value: 'completed', label: 'Completed' },
              { value: 'closed', label: 'Closed' },
            ]}
            selectStyle={editorInputStyle}
          />
        </Field>
        <Field label="Effective Date"><input data-testid="care-plan-effective-date-input" type="date" value={draft.effectiveDate} onChange={(e) => setDraft((p) => ({ ...p, effectiveDate: e.target.value }))} style={editorInputStyle} /></Field>
        <Field label="Target Completion Date"><input data-testid="care-plan-target-date-input" type="date" value={draft.targetCompletionDate} onChange={(e) => setDraft((p) => ({ ...p, targetCompletionDate: e.target.value }))} style={editorInputStyle} /></Field>
        <Field label="Responsible Owner"><input data-testid="care-plan-owner-input" value={draft.responsibleOwner} onChange={(e) => setDraft((p) => ({ ...p, responsibleOwner: e.target.value }))} style={editorInputStyle} /></Field>
        <Field label="Next Review Date"><input data-testid="care-plan-next-review-input" type="date" value={draft.nextReviewDate} onChange={(e) => setDraft((p) => ({ ...p, nextReviewDate: e.target.value }))} style={editorInputStyle} /></Field>
      </div>

      <div style={{ marginTop: 10 }}><Field label="Problem / Need"><textarea data-testid="care-plan-problem-textarea" value={draft.problemNeed} onChange={(e) => setDraft((p) => ({ ...p, problemNeed: e.target.value }))} style={{ ...editorInputStyle, minHeight: 58, resize: 'vertical' }} /></Field></div>
      <div style={{ marginTop: 10 }}><Field label="Goal"><textarea data-testid="care-plan-goal-textarea" value={draft.goalStatement} onChange={(e) => setDraft((p) => ({ ...p, goalStatement: e.target.value }))} style={{ ...editorInputStyle, minHeight: 58, resize: 'vertical' }} /></Field></div>
      <div style={{ marginTop: 10 }}><Field label="Interventions / Actions"><textarea data-testid="care-plan-interventions-textarea" value={draft.interventionsSummary} onChange={(e) => setDraft((p) => ({ ...p, interventionsSummary: e.target.value }))} style={{ ...editorInputStyle, minHeight: 58, resize: 'vertical' }} /></Field></div>
      {showBarriers && <div style={{ marginTop: 10 }}><Field label="Barriers"><textarea data-testid="care-plan-barriers-textarea" value={draft.barriers} onChange={(e) => setDraft((p) => ({ ...p, barriers: e.target.value }))} style={{ ...editorInputStyle, minHeight: 52, resize: 'vertical' }} /></Field></div>}
      {showPreferences && <div style={{ marginTop: 10 }}><Field label="Member Preferences"><textarea data-testid="care-plan-preferences-textarea" value={draft.memberPreferences} onChange={(e) => setDraft((p) => ({ ...p, memberPreferences: e.target.value }))} style={{ ...editorInputStyle, minHeight: 52, resize: 'vertical' }} /></Field></div>}
      {dynamicWorkflowEnabled && templateLibraryEnabled && (
        <div style={{ marginTop: 10, background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 6 }}>Template Recommendations</div>
          <div style={{ fontSize: 12, color: COLORS.slate }}><strong>Goals:</strong> {template.template.goalLibrary.join(', ')}</div>
          <div style={{ fontSize: 12, color: COLORS.slate, marginTop: 4 }}><strong>Interventions:</strong> {template.template.interventionLibrary.join(', ')}</div>
        </div>
      )}
      {dynamicWorkflowEnabled && templateSectionsEnabled && (
        <div style={{ marginTop: 10, background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.slate }}>
          <strong>Enabled Workflow Sections:</strong> {template.visibleSections.join(' · ')}
        </div>
      )}
      <div style={{ marginTop: 10 }}><Field label="Outcome / Progress Notes"><textarea data-testid="care-plan-outcome-textarea" value={draft.outcomeProgressNotes} onChange={(e) => setDraft((p) => ({ ...p, outcomeProgressNotes: e.target.value }))} style={{ ...editorInputStyle, minHeight: 52, resize: 'vertical' }} /></Field></div>

      <CMFormActions
        onCancel={onCancel}
        onSave={() => onSave(draft)}
        disabled={requiredMissing}
        saveLabel="Save Care Plan"
        saveTestId="care-plan-save-button"
      />
    </CMEditorContainer>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 700, marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
}

function ProgressBar({ pct, status }: { pct: number; status: string }) {
  const barColor = status === 'Met' ? '#0a8a7a' : status === 'At Risk' ? '#e85d4a' : status === 'Not Started' ? '#7b8fa0' : '#2563EB';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden' }}>
        <div style={{ height: '100%', borderRadius: 3, background: barColor, width: `${pct}%`, transition: 'width 0.3s' }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color: barColor, minWidth: 28, textAlign: 'right' }}>{pct}%</span>
    </div>
  );
}

function formatDate(d: Date): string {
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
}

/* ═══════════════════════════════════════════════════════════════
   SHARED STYLES
   ═══════════════════════════════════════════════════════════════ */
const goalThStyle: React.CSSProperties = {
  textAlign: 'left', padding: '5px 6px', fontSize: 11, fontWeight: 700,
  color: '#7b8fa0', textTransform: 'uppercase', letterSpacing: '0.4px',
};

const editorInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 13,
  fontFamily: FONTS.body,
  color: COLORS.navy,
  outline: 'none',
  boxSizing: 'border-box',
  background: '#fff',
};

const addBtnStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 4,
  padding: '3px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
  background: COLORS.white, color: COLORS.blue, fontSize: 11, fontWeight: 600,
  cursor: 'pointer', fontFamily: FONTS.body,
};

const iconBtnSmStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 22, height: 22, borderRadius: 4, border: `1px solid ${COLORS.border}`,
  background: COLORS.white, color: COLORS.slateLight, cursor: 'pointer',
  padding: 0,
};
