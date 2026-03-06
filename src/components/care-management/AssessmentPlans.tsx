import { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, CalendarClock, CheckCircle2, ClipboardList, Plus, Search } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import type { CMAssessmentPlan, Persona } from '@/types';
import {
  ALL_ASSESSMENT_PLAN_TEMPLATES,
  buildAssessmentPlanInstanceEntityDocs,
  buildAssessmentTemplateEntityDocs,
  buildStatusHistory,
  defaultAssessmentPlanWorkflowPayload,
  getAssessmentPlanTemplate,
  getSuggestedDueDate,
  recommendAssessmentPlanTemplates,
  type AssessmentPlanTemplateResult,
} from '@/config/careManagementWorkflowTemplates';
import { workflowEntityService } from '@/services/workflowEntityService';

function statusColor(status: CMAssessmentPlan['status']): { bg: string; text: string } {
  if (status === 'Completed') return { bg: '#d1fae5', text: '#047857' };
  if (status === 'Overdue') return { bg: '#fee2e2', text: '#b91c1c' };
  if (status === 'In Progress') return { bg: '#dbeafe', text: '#1d4ed8' };
  if (status === 'Cancelled') return { bg: '#e2e8f0', text: '#475569' };
  return { bg: '#fef3c7', text: '#b45309' };
}

function fmtIsoDate(input?: string): string {
  if (!input) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const baseInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 13,
  color: COLORS.navy,
  fontFamily: FONTS.body,
  outline: 'none',
  boxSizing: 'border-box',
};

function AssessmentPlanEditor({
  members,
  campaigns,
  memberOutreachById,
  memberInsights,
  dynamicWorkflowEnabled,
  templateLibraryEnabled,
  templateSectionsEnabled,
  initial,
  onCancel,
  onSave,
}: {
  members: Array<{ id: string; name: string }>;
  campaigns: Array<{ id: string; name: string }>;
  memberOutreachById: Record<string, Array<{ id: string; label: string }>>;
  memberInsights: Record<string, {
    conditions: string[];
    riskLevel: string;
    recentlyDischarged: boolean;
    overdueHra: boolean;
    positiveBhScreening: boolean;
  }>;
  dynamicWorkflowEnabled: boolean;
  templateLibraryEnabled: boolean;
  templateSectionsEnabled: boolean;
  initial: CMAssessmentPlan | null;
  onCancel: () => void;
  onSave: (draft: Omit<CMAssessmentPlan, 'id' | 'createdBy' | 'createdDate' | 'updatedBy' | 'updatedDate'>) => void;
}) {
  const [draft, setDraft] = useState({
    memberId: initial?.memberId || members[0]?.id || '',
    assessmentType: initial?.assessmentType || (dynamicWorkflowEnabled ? ALL_ASSESSMENT_PLAN_TEMPLATES[0].name : ''),
    relatedCampaignId: initial?.relatedCampaignId || '',
    relatedOutreachId: initial?.relatedOutreachId || '',
    dueDate: fmtIsoDate(initial?.dueDate) || '',
    assignedUser: initial?.assignedUser || '',
    status: initial?.status || 'Pending',
    frequency: initial?.frequency || 'Quarterly',
    triggerReason: initial?.triggerReason || '',
    notes: initial?.notes || '',
    completionDate: fmtIsoDate(initial?.completionDate) || '',
    followUpRequired: initial?.followUpRequired ?? true,
    relatedAssessmentId: initial?.relatedAssessmentId || '',
    followUpOwner: initial?.followUpOwner || '',
    followUpInstructions: initial?.followUpInstructions || '',
    selectedCondition: typeof initial?.workflowFieldValues?.selectedCondition === 'string' ? initial.workflowFieldValues.selectedCondition : '',
    positiveScreening: initial?.workflowFieldValues?.positiveScreening === true,
    isPostHospitalization: initial?.workflowFieldValues?.isPostHospitalization === true,
  });

  const outreachOptions = memberOutreachById[draft.memberId] || [];
  const insight = memberInsights[draft.memberId] || {
    conditions: [],
    riskLevel: 'MEDIUM',
    recentlyDischarged: false,
    overdueHra: false,
    positiveBhScreening: false,
  };
  const recommendedTemplates = dynamicWorkflowEnabled
    ? recommendAssessmentPlanTemplates({
      conditions: insight.conditions,
      riskLevel: insight.riskLevel,
      recentlyDischarged: insight.recentlyDischarged,
      overdueHra: insight.overdueHra,
      positiveBhScreening: insight.positiveBhScreening,
    })
    : [];
  const template: AssessmentPlanTemplateResult = dynamicWorkflowEnabled
    ? getAssessmentPlanTemplate({
      assessmentType: draft.assessmentType,
      frequency: draft.frequency,
      followUpRequired: draft.followUpRequired,
      hasRelatedOutreach: Boolean(draft.relatedOutreachId),
      hasRelatedCampaign: Boolean(draft.relatedCampaignId),
      selectedCondition: draft.selectedCondition || undefined,
      isPostHospitalization: draft.isPostHospitalization,
      positiveScreening: draft.positiveScreening,
    })
    : {
      template: {
        id: 'assessment-generic',
        name: 'Assessment Plan',
        description: 'Generic assessment template when dynamic workflows are disabled.',
        sections: ['assessment-details', 'timing', 'ownership', 'outreach-linkage', 'follow-up', 'notes'],
        defaultTriggerReason: '',
        defaultNotes: '',
        suggestedDueInDays: 21,
        suggestedFrequency: 'Monthly',
        requireFollowUpFields: false,
        followUpPattern: 'Document follow-up outcomes.',
      },
      visibleSections: ['assessment-details', 'timing', 'ownership', 'outreach-linkage', 'follow-up', 'notes'],
    };

  const applyTemplate = () => {
    const suggestedDueDate = getSuggestedDueDate(template.template.suggestedDueInDays);
    setDraft((prev) => ({
      ...prev,
      frequency: prev.frequency || template.template.suggestedFrequency,
      dueDate: prev.dueDate || suggestedDueDate,
      triggerReason: prev.triggerReason || template.template.defaultTriggerReason,
      notes: prev.notes || template.template.defaultNotes,
      followUpRequired: prev.followUpRequired || template.template.requireFollowUpFields,
      followUpOwner: prev.followUpOwner || prev.assignedUser,
      followUpInstructions: prev.followUpInstructions || 'Complete follow-up workflow and document outcomes.',
    }));
  };

  const showOutreachLinkage = template.visibleSections.includes('outreach-linkage');
  const showFollowUp = template.visibleSections.includes('follow-up');

  return (
    <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, marginBottom: 12, fontFamily: FONTS.head }}>
        {initial ? 'Edit Assessment Plan' : 'Create Assessment Plan'}
      </div>
      {dynamicWorkflowEnabled && (
        <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '8px 10px' }}>
          <div style={{ fontSize: 11, color: '#1e40af', fontWeight: 600 }}>
            Dynamic workflow enabled: assessment template and cadence rules applied.
          </div>
          <button data-testid="assessment-plan-apply-template-button" onClick={applyTemplate} style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #93c5fd', background: '#fff', color: '#1d4ed8', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
            Apply Template Defaults
          </button>
        </div>
      )}
      {dynamicWorkflowEnabled && template.suggestedAction && (
        <div style={{ marginBottom: 12, background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', borderRadius: 8, padding: '8px 10px', fontSize: 11, fontWeight: 600 }}>
          {template.suggestedAction}
        </div>
      )}
      {dynamicWorkflowEnabled && recommendedTemplates.length > 0 && (
        <div style={{ marginBottom: 12, background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 10px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 6 }}>Recommended Templates</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {recommendedTemplates.map((candidate) => {
              const selected = draft.assessmentType === candidate.name;
              return (
                <button
                  key={candidate.id}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, assessmentType: candidate.name }))}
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Member</div>
          <select data-testid="assessment-plan-member-select" value={draft.memberId} onChange={(e) => setDraft((p) => ({ ...p, memberId: e.target.value }))} style={baseInputStyle}>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Assessment Type</div>
          {dynamicWorkflowEnabled && templateLibraryEnabled ? (
            <select data-testid="assessment-plan-type-input" value={draft.assessmentType} onChange={(e) => setDraft((p) => ({ ...p, assessmentType: e.target.value }))} style={baseInputStyle}>
              {ALL_ASSESSMENT_PLAN_TEMPLATES.map((tpl) => <option key={tpl.id} value={tpl.name}>{tpl.name}</option>)}
            </select>
          ) : (
            <input data-testid="assessment-plan-type-input" value={draft.assessmentType} onChange={(e) => setDraft((p) => ({ ...p, assessmentType: e.target.value }))} style={baseInputStyle} />
          )}
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Due Date</div>
          <input data-testid="assessment-plan-due-date-input" type="date" value={draft.dueDate} onChange={(e) => setDraft((p) => ({ ...p, dueDate: e.target.value }))} style={baseInputStyle} />
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Assigned User</div>
          <input data-testid="assessment-plan-assigned-user-input" value={draft.assignedUser} onChange={(e) => setDraft((p) => ({ ...p, assignedUser: e.target.value }))} style={baseInputStyle} />
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Status</div>
          <select data-testid="assessment-plan-status-select" value={draft.status} onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value as CMAssessmentPlan['status'] }))} style={baseInputStyle}>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Overdue">Overdue</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Frequency / Cadence</div>
          <input data-testid="assessment-plan-frequency-input" value={draft.frequency} onChange={(e) => setDraft((p) => ({ ...p, frequency: e.target.value }))} style={baseInputStyle} />
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Related Campaign</div>
          {showOutreachLinkage ? (
            <select data-testid="assessment-plan-campaign-input" value={draft.relatedCampaignId} onChange={(e) => setDraft((p) => ({ ...p, relatedCampaignId: e.target.value }))} style={baseInputStyle}>
              <option value="">Not linked</option>
              {campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.name}</option>)}
            </select>
          ) : (
            <input data-testid="assessment-plan-campaign-input" value={draft.relatedCampaignId} onChange={(e) => setDraft((p) => ({ ...p, relatedCampaignId: e.target.value }))} style={baseInputStyle} />
          )}
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Related Outreach</div>
          {showOutreachLinkage ? (
            <select data-testid="assessment-plan-outreach-input" value={draft.relatedOutreachId} onChange={(e) => setDraft((p) => ({ ...p, relatedOutreachId: e.target.value }))} style={baseInputStyle}>
              <option value="">Not linked</option>
              {outreachOptions.map((outreach) => <option key={outreach.id} value={outreach.id}>{outreach.label}</option>)}
            </select>
          ) : (
            <input data-testid="assessment-plan-outreach-input" value={draft.relatedOutreachId} onChange={(e) => setDraft((p) => ({ ...p, relatedOutreachId: e.target.value }))} style={baseInputStyle} />
          )}
        </div>
      </div>
      {dynamicWorkflowEnabled && template.template.id === 'assessment-chronic-condition' && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Condition Focus</div>
          <select data-testid="assessment-plan-condition-input" value={draft.selectedCondition} onChange={(e) => setDraft((p) => ({ ...p, selectedCondition: e.target.value }))} style={baseInputStyle}>
            <option value="">Select condition</option>
            {(template.template.supportsConditions || []).map((condition) => <option key={condition} value={condition}>{condition.toUpperCase()}</option>)}
          </select>
        </div>
      )}
      {dynamicWorkflowEnabled && template.template.id === 'assessment-bh-screening' && (
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <input id="bh-positive-screening" type="checkbox" checked={draft.positiveScreening} onChange={(e) => setDraft((p) => ({ ...p, positiveScreening: e.target.checked }))} />
          <label htmlFor="bh-positive-screening" style={{ fontSize: 13, color: COLORS.slate }}>Positive screening identified</label>
        </div>
      )}
      {dynamicWorkflowEnabled && template.template.id === 'assessment-transitional-care' && (
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <input id="post-hospitalization" type="checkbox" checked={draft.isPostHospitalization} onChange={(e) => setDraft((p) => ({ ...p, isPostHospitalization: e.target.checked }))} />
          <label htmlFor="post-hospitalization" style={{ fontSize: 13, color: COLORS.slate }}>Confirmed post-hospitalization workflow</label>
        </div>
      )}

      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Trigger Reason</div>
        <input data-testid="assessment-plan-trigger-input" value={draft.triggerReason} onChange={(e) => setDraft((p) => ({ ...p, triggerReason: e.target.value }))} style={baseInputStyle} />
      </div>
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Notes</div>
        <textarea data-testid="assessment-plan-notes-textarea" value={draft.notes} onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))} rows={4} style={{ ...baseInputStyle, resize: 'vertical' }} />
      </div>

      <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Completion Date</div>
          <input data-testid="assessment-plan-completion-date-input" type="date" value={draft.completionDate} onChange={(e) => setDraft((p) => ({ ...p, completionDate: e.target.value }))} style={baseInputStyle} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 22 }}>
          <input id="follow-up-required" type="checkbox" checked={draft.followUpRequired} onChange={(e) => setDraft((p) => ({ ...p, followUpRequired: e.target.checked }))} />
          <label htmlFor="follow-up-required" style={{ fontSize: 13, color: COLORS.slate }}>Follow-up required</label>
        </div>
      </div>

      {showFollowUp && (
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Follow-up Owner</div>
            <input data-testid="assessment-plan-followup-owner-input" value={draft.followUpOwner} onChange={(e) => setDraft((p) => ({ ...p, followUpOwner: e.target.value }))} style={baseInputStyle} />
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Follow-up Instructions</div>
            <input data-testid="assessment-plan-followup-instructions-input" value={draft.followUpInstructions} onChange={(e) => setDraft((p) => ({ ...p, followUpInstructions: e.target.value }))} style={baseInputStyle} />
          </div>
        </div>
      )}
      {dynamicWorkflowEnabled && templateLibraryEnabled && (
        <div style={{ marginTop: 12, background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.slate }}>
          <strong>Template Cadence:</strong> {template.template.suggestedFrequency} · <strong>Follow-up Pattern:</strong> {template.template.followUpPattern}
        </div>
      )}
      {dynamicWorkflowEnabled && templateSectionsEnabled && (
        <div style={{ marginTop: 10, background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: 10, fontSize: 12, color: COLORS.slate }}>
          <strong>Enabled Workflow Sections:</strong> {template.visibleSections.join(' · ')}
        </div>
      )}

      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button onClick={onCancel} style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', color: COLORS.slate, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
        <button
          data-testid="assessment-plan-save-button"
          onClick={() => onSave({
            memberId: draft.memberId,
            assessmentType: draft.assessmentType,
            relatedCampaignId: draft.relatedCampaignId || undefined,
            relatedOutreachId: draft.relatedOutreachId || undefined,
            dueDate: draft.dueDate,
            assignedUser: draft.assignedUser,
            status: draft.status,
            frequency: draft.frequency,
            triggerReason: draft.triggerReason,
            notes: draft.notes,
            completionDate: draft.completionDate || undefined,
            followUpRequired: draft.followUpRequired,
            relatedAssessmentId: draft.relatedAssessmentId || undefined,
            followUpOwner: draft.followUpOwner || undefined,
            followUpInstructions: draft.followUpInstructions || undefined,
            templateId: template.template.id,
            templateName: template.template.name,
            templateSections: [...template.visibleSections],
            workflowFieldValues: {
              ...defaultAssessmentPlanWorkflowPayload(template.template),
              selectedCondition: draft.selectedCondition || '',
              positiveScreening: draft.positiveScreening,
              isPostHospitalization: draft.isPostHospitalization,
            },
          })}
          disabled={!draft.memberId || !draft.assessmentType || !draft.dueDate || !draft.assignedUser || !draft.triggerReason || (showFollowUp && draft.followUpRequired && !draft.followUpOwner)}
          style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: !draft.memberId || !draft.assessmentType || !draft.dueDate || !draft.assignedUser || !draft.triggerReason || (showFollowUp && draft.followUpRequired && !draft.followUpOwner) ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: 700, cursor: !draft.memberId || !draft.assessmentType || !draft.dueDate || !draft.assignedUser || !draft.triggerReason || (showFollowUp && draft.followUpRequired && !draft.followUpOwner) ? 'not-allowed' : 'pointer' }}
        >
          Save Assessment Plan
        </button>
      </div>
    </div>
  );
}

export default function AssessmentPlans({ activePersona }: { activePersona: Persona }) {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CMAssessmentPlan['status']>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<CMAssessmentPlan | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const dynamicWorkflowEnabled = (activePersona.navSubItems || []).includes('cm-assessment-plan-dynamic-workflows');
  const templateLibraryEnabled = dynamicWorkflowEnabled || (activePersona.navSubItems || []).includes('cm-assessment-plan-templates');
  const templateSectionsEnabled = dynamicWorkflowEnabled || (activePersona.navSubItems || []).includes('cm-template-sections');

  useEffect(() => {
    if (!templateLibraryEnabled) return;
    workflowEntityService.upsertMany(buildAssessmentTemplateEntityDocs()).catch(() => undefined);
  }, [templateLibraryEnabled]);

  const members = useMemo(() => state.patients.map((p) => ({ id: p.patient.id, name: `${p.patient.firstName} ${p.patient.lastName}` })), [state.patients]);
  const memberNameById = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m.name])), [members]);
  const memberOutreachById = useMemo(() =>
    Object.fromEntries(state.patients.map((p) => [
      p.patient.id,
      (p.outreach || []).slice(0, 12).map((o) => ({ id: o.id, label: `${o.date} · ${o.channel} · ${o.outcome}` })),
    ])),
  [state.patients]);
  const memberInsights = useMemo(() =>
    Object.fromEntries(state.patients.map((p) => ([
      p.patient.id,
      {
        conditions: (p.patient.conditions || []).map((condition) => condition.name),
        riskLevel: p.patient.riskLevel,
        recentlyDischarged: (p.patient.edIpVisits || []).some((visit) => visit.type === 'Inpatient'),
        overdueHra: (p.assessments || []).some((a) => /hra|health risk/i.test(a.name) && (a.status === 'Due' || a.status === 'Overdue')),
        positiveBhScreening: (p.assessments || []).some((a) => /phq|gad|behavior|substance/i.test(a.name) && (a.riskResult === 'HIGH' || a.status === 'Overdue')),
      },
    ]))),
  [state.patients]);
  const campaignOptions = useMemo(() => state.campaigns.map((c) => ({ id: c.id, name: c.name })), [state.campaigns]);

  const plans = useMemo(() =>
    state.patients.flatMap((p) => (p.assessmentPlans || []).map((plan) => ({ ...plan, memberName: `${p.patient.firstName} ${p.patient.lastName}` }))),
  [state.patients]);

  const filtered = useMemo(() => plans.filter((plan) => {
    if (statusFilter !== 'all' && plan.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      plan.memberName.toLowerCase().includes(q)
      || plan.assessmentType.toLowerCase().includes(q)
      || plan.triggerReason.toLowerCase().includes(q)
    );
  }), [plans, search, statusFilter]);

  const selected = useMemo(() => plans.find((plan) => plan.id === selectedId) || null, [plans, selectedId]);
  const overdueCount = plans.filter((plan) => plan.status === 'Overdue').length;
  const completedCount = plans.filter((plan) => plan.status === 'Completed').length;
  const pendingCount = plans.filter((plan) => plan.status === 'Pending' || plan.status === 'In Progress').length;

  const savePlan = (draft: Omit<CMAssessmentPlan, 'id' | 'createdBy' | 'createdDate' | 'updatedBy' | 'updatedDate'>, existing?: CMAssessmentPlan) => {
    const now = new Date().toISOString();
    const actor = user?.displayName || user?.email || 'System';
    const templateResult = getAssessmentPlanTemplate({
      assessmentType: draft.assessmentType,
      frequency: draft.frequency,
      followUpRequired: draft.followUpRequired,
      hasRelatedOutreach: Boolean(draft.relatedOutreachId),
      hasRelatedCampaign: Boolean(draft.relatedCampaignId),
      selectedCondition: typeof draft.workflowFieldValues?.selectedCondition === 'string' ? draft.workflowFieldValues.selectedCondition : undefined,
      positiveScreening: draft.workflowFieldValues?.positiveScreening === true,
      isPostHospitalization: draft.workflowFieldValues?.isPostHospitalization === true,
    });
    const statusHistory = buildStatusHistory(existing?.statusHistory, draft.status, actor, now);
    const workflowFieldValues = {
      ...defaultAssessmentPlanWorkflowPayload(templateResult.template),
      ...(draft.workflowFieldValues || {}),
    };
    if (existing) {
      const updatedPlan: CMAssessmentPlan = {
        ...existing,
        ...draft,
        dueDate: draft.dueDate,
        completionDate: draft.completionDate || undefined,
        followUpOwner: draft.followUpOwner || undefined,
        followUpInstructions: draft.followUpInstructions || undefined,
        templateId: templateLibraryEnabled ? templateResult.template.id : draft.templateId,
        templateName: templateLibraryEnabled ? templateResult.template.name : draft.templateName,
        templateSections: templateSectionsEnabled ? [...templateResult.visibleSections] : draft.templateSections,
        workflowFieldValues,
        statusHistory,
        updatedBy: actor,
        updatedDate: now,
      };
      dispatch({
        type: 'UPDATE_ASSESSMENT_PLAN',
        memberId: existing.memberId,
        planId: existing.id,
        updates: updatedPlan,
      });
      workflowEntityService.upsertMany(buildAssessmentPlanInstanceEntityDocs(updatedPlan)).catch(() => undefined);
      addToast('Assessment plan updated');
      setEditingPlan(null);
      return;
    }

    const created: CMAssessmentPlan = {
      id: `ap-${Date.now()}`,
      ...draft,
      dueDate: draft.dueDate,
      completionDate: draft.completionDate || undefined,
      followUpOwner: draft.followUpOwner || undefined,
      followUpInstructions: draft.followUpInstructions || undefined,
      templateId: templateLibraryEnabled ? templateResult.template.id : draft.templateId,
      templateName: templateLibraryEnabled ? templateResult.template.name : draft.templateName,
      templateSections: templateSectionsEnabled ? [...templateResult.visibleSections] : draft.templateSections,
      workflowFieldValues,
      statusHistory,
      createdBy: actor,
      createdDate: now,
      updatedBy: actor,
      updatedDate: now,
    };
    dispatch({ type: 'ADD_ASSESSMENT_PLAN', memberId: created.memberId, plan: created });
    workflowEntityService.upsertMany(buildAssessmentPlanInstanceEntityDocs(created)).catch(() => undefined);
    addToast('Assessment plan created');
    setShowCreate(false);
    setSelectedId(created.id);
  };

  if (selected) {
    const sc = statusColor(selected.status);
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <button onClick={() => setSelectedId(null)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', color: COLORS.navy, fontWeight: 600, cursor: 'pointer' }}>
            <ArrowLeft size={14} /> Back
          </button>
          <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy }}>{selected.assessmentType}</div>
          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 14, background: sc.bg, color: sc.text }}>{selected.status}</span>
        </div>

        {editingPlan ? (
          <AssessmentPlanEditor
            members={members}
            campaigns={campaignOptions}
            memberOutreachById={memberOutreachById}
            memberInsights={memberInsights}
            dynamicWorkflowEnabled={dynamicWorkflowEnabled}
            templateLibraryEnabled={templateLibraryEnabled}
            templateSectionsEnabled={templateSectionsEnabled}
            initial={editingPlan}
            onCancel={() => setEditingPlan(null)}
            onSave={(draft) => savePlan(draft, editingPlan)}
          />
        ) : (
          <div style={{ marginBottom: 12 }}>
            <button data-testid="assessment-plan-edit-button" onClick={() => setEditingPlan(selected)} style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', color: COLORS.navy, fontWeight: 600, cursor: 'pointer' }}>Edit Assessment Plan</button>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
          <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 8 }}>Assessment Details</div>
            <div style={{ fontSize: 13, color: COLORS.slate, lineHeight: 1.7 }}>
              <div><strong>Member:</strong> {memberNameById[selected.memberId] || selected.memberId}</div>
              <div><strong>Type:</strong> {selected.assessmentType}</div>
              <div><strong>Trigger:</strong> {selected.triggerReason}</div>
              <div><strong>Cadence:</strong> {selected.frequency}</div>
            </div>
          </div>
          <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 8 }}>Ownership & Dates</div>
            <div style={{ fontSize: 13, color: COLORS.slate, lineHeight: 1.7 }}>
              <div><strong>Assigned:</strong> {selected.assignedUser}</div>
              <div><strong>Due:</strong> {selected.dueDate}</div>
              <div><strong>Completed:</strong> {selected.completionDate || 'Not completed'}</div>
              <div><strong>Follow-up:</strong> {selected.followUpRequired ? 'Required' : 'Not required'}</div>
              <div><strong>Follow-up Owner:</strong> {selected.followUpOwner || 'Not set'}</div>
            </div>
          </div>
          <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, gridColumn: '1 / -1' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 8 }}>Outreach / Campaign Linkage</div>
            <div style={{ fontSize: 13, color: COLORS.slate, lineHeight: 1.7 }}>
              <div><strong>Campaign:</strong> {selected.relatedCampaignId || 'Not linked'}</div>
              <div><strong>Outreach:</strong> {selected.relatedOutreachId || 'Not linked'}</div>
              <div><strong>Related Assessment:</strong> {selected.relatedAssessmentId || 'Not linked'}</div>
              <div><strong>Notes:</strong> {selected.notes || 'No notes'}</div>
              <div><strong>Follow-up Instructions:</strong> {selected.followUpInstructions || 'None'}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: FONTS.body }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Pending / In Progress', value: pendingCount, icon: CalendarClock, color: '#2563eb' },
          { label: 'Completed', value: completedCount, icon: CheckCircle2, color: '#047857' },
          { label: 'Overdue', value: overdueCount, icon: ClipboardList, color: '#b91c1c' },
        ].map((kpi) => (
          <div key={kpi.label} style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 700 }}>{kpi.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy }}>{kpi.value}</div>
              </div>
              <kpi.icon size={18} color={kpi.color} />
            </div>
          </div>
        ))}
      </div>

      {showCreate && (
        <AssessmentPlanEditor
          members={members}
          campaigns={campaignOptions}
          memberOutreachById={memberOutreachById}
          memberInsights={memberInsights}
          dynamicWorkflowEnabled={dynamicWorkflowEnabled}
          templateLibraryEnabled={templateLibraryEnabled}
          templateSectionsEnabled={templateSectionsEnabled}
          initial={null}
          onCancel={() => setShowCreate(false)}
          onSave={(draft) => savePlan(draft)}
        />
      )}

      <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ padding: 14, borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
          <button data-testid="assessment-plan-create-button" onClick={() => setShowCreate((v) => !v)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
            <Plus size={14} /> New Assessment Plan
          </button>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | CMAssessmentPlan['status'])} style={{ ...baseInputStyle, maxWidth: 180 }}>
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Overdue">Overdue</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <div style={{ marginLeft: 'auto', position: 'relative' }}>
            <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 10 }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search assessment plans..." style={{ ...baseInputStyle, paddingLeft: 30, width: 280 }} />
          </div>
        </div>

        <table data-testid="assessment-plan-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Member', 'Assessment Type', 'Due Date', 'Assigned', 'Status', 'Frequency'].map((h) => (
                <th key={h} style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.4, borderBottom: `1px solid ${COLORS.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((plan) => {
              const sc = statusColor(plan.status);
              return (
                <tr data-testid={`assessment-plan-row-${plan.id}`} key={plan.id} onClick={() => setSelectedId(plan.id)} style={{ cursor: 'pointer', borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: COLORS.navy, fontWeight: 600 }}>{plan.memberName}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: COLORS.slate }}>{plan.assessmentType}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: COLORS.slate }}>{plan.dueDate}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: COLORS.slate }}>{plan.assignedUser}</td>
                  <td style={{ padding: '10px 12px' }}><span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 14, background: sc.bg, color: sc.text }}>{plan.status}</span></td>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: COLORS.slate }}>{plan.frequency}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 30, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>
                  No assessment plans match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
