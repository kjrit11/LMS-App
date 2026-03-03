import { useState, useMemo } from 'react';
import {
  ClipboardList, FileText, Sparkles, AlertTriangle, Target,
  ChevronDown, Plus, Calendar, CheckCircle2, ArrowLeft, Pencil,
  Check, XCircle, History, ShieldCheck,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { STAFF } from '@/config/careManagementData';
import { StatusBadge, PriorityBadge } from './shared/CMStatusBadge';
import { CMPatientList, CMPatientHeader } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getCarePlansCharts } from '@/config/cmChartData';
import GoalEditor from './care-plans/GoalEditor';
import TaskEditor from './care-plans/TaskEditor';
import CarePlanTimeline from './care-plans/CarePlanTimeline';
import type { CMGoal, CMTask, CMCarePlan } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CARE PLANS — dashboard / drill / detail
   ═══════════════════════════════════════════════════════════════ */
export default function CarePlans({
  onSelectPatient,
}: {
  onSelectPatient?: (patientId: string) => void;
}) {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState<'dashboard' | 'drill' | 'detail'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  /* --- detail-view inline editor state --- */
  const [editingGoal, setEditingGoal] = useState<{ planId: string; goal?: CMGoal } | null>(null);
  const [editingTask, setEditingTask] = useState<{ planId: string; task?: CMTask } | null>(null);
  const [detailTab, setDetailTab] = useState<'plans' | 'history'>('plans');
  const [reviewedPlanId, setReviewedPlanId] = useState<string | null>(null);
  const [dismissedAI, setDismissedAI] = useState<Set<string>>(() => new Set());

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

  /* ---------- detail-view data ---------- */
  const detail = useMemo(() => {
    if (!selectedPatientId) return null;
    return state.patients.find(d => d.patient.id === selectedPatientId) ?? null;
  }, [selectedPatientId, state.patients]);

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
      dispatch({ type: 'ADD_GOAL', patientId: detail.patient.id, planId, goal });
      dispatch({
        type: 'ADD_CARE_PLAN_VERSION', planId,
        version: {
          versionId: `v-${Date.now()}`, timestamp: new Date().toISOString(),
          changedBy: 'D. Reyes', changeType: 'Goal Added',
          summary: `Added goal: ${goal.title}`,
        },
      });
    } else {
      dispatch({ type: 'UPDATE_GOAL', patientId: detail.patient.id, planId, goalId: goal.id, updates: goal });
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
      dispatch({ type: 'ADD_TASK', patientId: detail.patient.id, planId, task });
      dispatch({
        type: 'ADD_CARE_PLAN_VERSION', planId,
        version: {
          versionId: `v-${Date.now()}`, timestamp: new Date().toISOString(),
          changedBy: 'D. Reyes', changeType: 'Task Added',
          summary: `Added task: ${task.title}`,
        },
      });
    } else {
      dispatch({ type: 'UPDATE_TASK', patientId: detail.patient.id, planId, taskId: task.id, updates: task });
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
    dispatch({ type: 'ADD_TASK', patientId: detail.patient.id, planId: cp.id, task });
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

  /* ═══════════════════════════════════════════════════════════════
     DETAIL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'detail' && detail) {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMPatientHeader patient={detail.patient} onBack={() => { setSelectedPatientId(null); setViewMode('drill'); setEditingGoal(null); setEditingTask(null); }} />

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
                <select
                  disabled
                  value={detail.carePlans[0]?.templateName ?? ''}
                  style={{
                    padding: '5px 28px 5px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
                    fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate, background: COLORS.white,
                    appearance: 'none', cursor: 'default', opacity: 0.8,
                  }}
                >
                  {detail.carePlans.map(cp => (
                    <option key={cp.id} value={cp.templateName}>{cp.templateName}</option>
                  ))}
                </select>
                <ChevronDown style={{ position: 'absolute', right: 8, top: 7, width: 12, height: 12, color: COLORS.slateLight, pointerEvents: 'none' }} />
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
                  <span style={{ fontSize: 10, color: COLORS.slateLight }}>Updated {cp.lastUpdated}</span>
                </div>

                {/* --- Goals section --- */}
                <div style={{ padding: '10px 16px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'space-between' }}>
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
                                <td style={{ padding: '6px 6px', color: COLORS.slateLight, fontSize: 10 }}>{g.targetDate}</td>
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
                  <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'space-between' }}>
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
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 9, fontWeight: 700, color: '#7c3aed', background: '#ede9fe', padding: '1px 6px', borderRadius: 10 }}>
                            <Sparkles style={{ width: 9, height: 9 }} /> AI
                          </span>
                        )}
                        <PriorityBadge priority={t.priority} />
                        <span style={{ fontSize: 10, color: COLORS.slateLight, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Calendar style={{ width: 10, height: 10 }} /> {t.dueDate}
                        </span>
                        <span style={{ fontSize: 10, color: COLORS.slateLight, minWidth: 60, textAlign: 'right' }}>{t.assignee}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* --- AI Suggested Interventions --- */}
                {cp.aiInterventions.length > 0 && (
                  <div style={{ padding: '10px 16px', background: '#d4e8f5' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.blue, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Sparkles style={{ width: 11, height: 11 }} /> AI Suggested Interventions
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {cp.aiInterventions.filter(ai => !dismissedAI.has(ai.id)).map(ai => (
                        <div key={ai.id} style={{ background: COLORS.white, borderRadius: 8, border: `1px solid #bfdbfe`, padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                            <Sparkles style={{ width: 13, height: 13, color: '#7c3aed', flexShrink: 0, marginTop: 1 }} />
                            <span style={{ fontWeight: 600, fontSize: 12, color: COLORS.navy, flex: 1 }}>{ai.suggestion}</span>
                            <span style={{
                              fontSize: 10, fontWeight: 800, color: COLORS.white,
                              background: ai.confidence >= 85 ? COLORS.emerald : ai.confidence >= 75 ? COLORS.amber : COLORS.slateLight,
                              padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap',
                            }}>
                              {ai.confidence}%
                            </span>
                          </div>
                          <div style={{ fontSize: 10, color: COLORS.slateLight, marginLeft: 21, marginBottom: 8 }}>{ai.rationale} &middot; Source: {ai.source}</div>
                          {/* Accept / Dismiss buttons */}
                          <div style={{ display: 'flex', gap: 6, marginLeft: 21 }}>
                            <button
                              onClick={() => handleAcceptAI(cp, ai.id, ai.suggestion)}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px',
                                borderRadius: 6, border: 'none', background: COLORS.emerald, color: COLORS.white,
                                fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
                              }}
                            >
                              <Check style={{ width: 10, height: 10 }} /> Accept
                            </button>
                            <button
                              onClick={() => setDismissedAI(prev => new Set(prev).add(ai.id))}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px',
                                borderRadius: 6, border: `1px solid ${COLORS.border}`, background: COLORS.white,
                                color: COLORS.slateLight, fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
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
            <ArrowLeft style={{ width: 14, height: 14 }} /> Back to Dashboard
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
      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="Active Plans"
          value={String(kpiCounts.totalActive)}
          prev="98"
          icon={ClipboardList}
          trend="up"
          suffix=""
          color={COLORS.blue}
          delay={0}
          onClick={() => { setDrillFilter('active'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Needs Review"
          value={String(kpiCounts.needsReview)}
          prev="22"
          icon={FileText}
          trend="down"
          suffix=""
          color={COLORS.amber}
          delay={100}
          onClick={() => { setDrillFilter('needs-review'); setViewMode('drill'); }}
        />
        <KpiCard
          label="AI Suggestions"
          value={String(kpiCounts.aiSuggestions)}
          prev="41"
          icon={Sparkles}
          trend="up"
          suffix=""
          color="#7c3aed"
          delay={200}
          onClick={() => { setDrillFilter('ai-suggestions'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Goals At Risk"
          value={String(kpiCounts.goalsAtRisk)}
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
function ProgressBar({ pct, status }: { pct: number; status: string }) {
  const barColor = status === 'Met' ? '#0a8a7a' : status === 'At Risk' ? '#e85d4a' : status === 'Not Started' ? '#7b8fa0' : '#045c8c';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden' }}>
        <div style={{ height: '100%', borderRadius: 3, background: barColor, width: `${pct}%`, transition: 'width 0.3s' }} />
      </div>
      <span style={{ fontSize: 10, fontWeight: 700, color: barColor, minWidth: 28, textAlign: 'right' }}>{pct}%</span>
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
  textAlign: 'left', padding: '5px 6px', fontSize: 9, fontWeight: 700,
  color: '#7b8fa0', textTransform: 'uppercase', letterSpacing: '0.4px',
};

const addBtnStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 4,
  padding: '3px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
  background: COLORS.white, color: COLORS.blue, fontSize: 10, fontWeight: 600,
  cursor: 'pointer', fontFamily: FONTS.body,
};

const iconBtnSmStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 22, height: 22, borderRadius: 4, border: `1px solid ${COLORS.border}`,
  background: COLORS.white, color: COLORS.slateLight, cursor: 'pointer',
  padding: 0,
};
