import { useMemo, useState } from 'react';
import { ArrowLeft, CalendarClock, CheckCircle2, ClipboardList, Plus, Search } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import type { CMAssessmentPlan } from '@/types';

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
  initial,
  onCancel,
  onSave,
}: {
  members: Array<{ id: string; name: string }>;
  initial: CMAssessmentPlan | null;
  onCancel: () => void;
  onSave: (draft: Omit<CMAssessmentPlan, 'id' | 'createdBy' | 'createdDate' | 'updatedBy' | 'updatedDate'>) => void;
}) {
  const [draft, setDraft] = useState({
    memberId: initial?.memberId || members[0]?.id || '',
    assessmentType: initial?.assessmentType || '',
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
  });

  return (
    <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, marginBottom: 12, fontFamily: FONTS.head }}>
        {initial ? 'Edit Assessment Plan' : 'Create Assessment Plan'}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Member</div>
          <select data-testid="assessment-plan-member-select" value={draft.memberId} onChange={(e) => setDraft((p) => ({ ...p, memberId: e.target.value }))} style={baseInputStyle}>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Assessment Type</div>
          <input data-testid="assessment-plan-type-input" value={draft.assessmentType} onChange={(e) => setDraft((p) => ({ ...p, assessmentType: e.target.value }))} style={baseInputStyle} />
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
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Related Campaign Id</div>
          <input data-testid="assessment-plan-campaign-input" value={draft.relatedCampaignId} onChange={(e) => setDraft((p) => ({ ...p, relatedCampaignId: e.target.value }))} style={baseInputStyle} />
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 4 }}>Related Outreach Id</div>
          <input data-testid="assessment-plan-outreach-input" value={draft.relatedOutreachId} onChange={(e) => setDraft((p) => ({ ...p, relatedOutreachId: e.target.value }))} style={baseInputStyle} />
        </div>
      </div>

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

      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button onClick={onCancel} style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', color: COLORS.slate, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
        <button
          data-testid="assessment-plan-save-button"
          onClick={() => onSave({ ...draft })}
          disabled={!draft.memberId || !draft.assessmentType || !draft.dueDate || !draft.assignedUser || !draft.triggerReason}
          style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: !draft.memberId || !draft.assessmentType || !draft.dueDate || !draft.assignedUser || !draft.triggerReason ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: 700, cursor: !draft.memberId || !draft.assessmentType || !draft.dueDate || !draft.assignedUser || !draft.triggerReason ? 'not-allowed' : 'pointer' }}
        >
          Save Assessment Plan
        </button>
      </div>
    </div>
  );
}

export default function AssessmentPlans() {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CMAssessmentPlan['status']>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<CMAssessmentPlan | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const members = useMemo(() => state.patients.map((p) => ({ id: p.patient.id, name: `${p.patient.firstName} ${p.patient.lastName}` })), [state.patients]);
  const memberNameById = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m.name])), [members]);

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
    if (existing) {
      dispatch({
        type: 'UPDATE_ASSESSMENT_PLAN',
        memberId: existing.memberId,
        planId: existing.id,
        updates: {
          ...draft,
          dueDate: draft.dueDate,
          completionDate: draft.completionDate || undefined,
          updatedBy: user?.displayName || user?.email || 'System',
          updatedDate: now,
        },
      });
      addToast('Assessment plan updated');
      setEditingPlan(null);
      return;
    }

    const created: CMAssessmentPlan = {
      id: `ap-${Date.now()}`,
      ...draft,
      dueDate: draft.dueDate,
      completionDate: draft.completionDate || undefined,
      createdBy: user?.displayName || user?.email || 'System',
      createdDate: now,
      updatedBy: user?.displayName || user?.email || 'System',
      updatedDate: now,
    };
    dispatch({ type: 'ADD_ASSESSMENT_PLAN', memberId: created.memberId, plan: created });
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
            </div>
          </div>
          <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, gridColumn: '1 / -1' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginBottom: 8 }}>Outreach / Campaign Linkage</div>
            <div style={{ fontSize: 13, color: COLORS.slate, lineHeight: 1.7 }}>
              <div><strong>Campaign:</strong> {selected.relatedCampaignId || 'Not linked'}</div>
              <div><strong>Outreach:</strong> {selected.relatedOutreachId || 'Not linked'}</div>
              <div><strong>Related Assessment:</strong> {selected.relatedAssessmentId || 'Not linked'}</div>
              <div><strong>Notes:</strong> {selected.notes || 'No notes'}</div>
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
