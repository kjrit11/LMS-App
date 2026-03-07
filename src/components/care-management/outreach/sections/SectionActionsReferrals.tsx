import { useState } from 'react';
import { Plus, Trash2, CheckCircle } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import AppSelect from '@/components/shared/AppSelect';
import type { CMDemoPatient } from '@/config/cmPatients';

interface Props { patient: CMDemoPatient; }

interface Action {
  id: number;
  type: 'action' | 'referral' | 'resource';
  description: string;
  responsible: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
}

const PRIORITY_COLORS = {
  High:   { bg: '#fde0dc', text: '#c43a2e' },
  Medium: { bg: '#fdf0cc', text: '#c08a20' },
  Low:    { bg: '#d0f0ed', text: '#086e62' },
};

const TYPE_COLORS = {
  action:   { bg: '#EFF6FF', text: '#151744', label: 'Action' },
  referral: { bg: '#EFF6FF', text: '#1D4ED8', label: 'Referral' },
  resource: { bg: '#fdf0cc', text: '#c08a20', label: 'Resource' },
};

function buildInitialActions(patient: CMDemoPatient): Action[] {
  const actions: Action[] = [];
  let id = 1;
  const today = new Date();
  const in7 = new Date(today.getTime() + 7 * 86400000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  const in14 = new Date(today.getTime() + 14 * 86400000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  const in30 = new Date(today.getTime() + 30 * 86400000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

  if (patient.outreachContext.outreachType === 'Post-Discharge TCC') {
    actions.push({ id: id++, type: 'action', description: 'Schedule PCP follow-up within 7 days of discharge', responsible: 'Care Coordinator', dueDate: in7, priority: 'High', completed: false });
    actions.push({ id: id++, type: 'action', description: 'Medication reconciliation with clinical pharmacist', responsible: 'Pharmacist', dueDate: in7, priority: 'High', completed: false });
  }

  const nonAdherent = patient.medications.filter(m => !m.adherent);
  if (nonAdherent.length > 0) {
    actions.push({ id: id++, type: 'action', description: `Address medication adherence barriers for ${nonAdherent.map(m => m.name.split(' ')[0]).join(', ')}`, responsible: 'Pharmacist + CC', dueDate: in14, priority: 'High', completed: false });
  }

  const openGaps = patient.qualityGaps.filter(g => g.status === 'Open' && g.daysLeft <= 30);
  if (openGaps.length > 0) {
    actions.push({ id: id++, type: 'action', description: openGaps[0].action, responsible: 'Care Coordinator', dueDate: openGaps[0].dueDate, priority: openGaps[0].daysLeft <= 14 ? 'High' : 'Medium', completed: false });
  }

  const highSdoh = patient.sdohScreening.filter(s => s.acuity === 'High');
  if (highSdoh.length > 0) {
    actions.push({ id: id++, type: 'resource', description: `Connect to community resources for ${highSdoh[0].domain}`, responsible: 'Social Worker', dueDate: in14, priority: 'Medium', completed: false });
  }

  if (patient.bhScores.phq9Score >= 10) {
    actions.push({ id: id++, type: 'referral', description: 'Behavioral health referral — depression management', responsible: 'Care Coordinator', dueDate: in14, priority: 'Medium', completed: false });
  }

  actions.push({ id: id++, type: 'action', description: 'Schedule next care coordinator outreach call', responsible: 'Care Coordinator', dueDate: in30, priority: 'Low', completed: false });

  return actions;
}

export function SectionActionsReferrals({ patient }: Props) {
  const [actions, setActions] = useState<Action[]>(buildInitialActions(patient));
  const [showAdd, setShowAdd] = useState(false);
  const [newAction, setNewAction] = useState<Partial<Action>>({
    type: 'action', priority: 'Medium', description: '', responsible: '', dueDate: '',
  });

  const completedCount = actions.filter(a => a.completed).length;

  const toggleComplete = (id: number) => {
    setActions(prev => prev.map(a => a.id === id ? { ...a, completed: !a.completed } : a));
  };

  const removeAction = (id: number) => {
    setActions(prev => prev.filter(a => a.id !== id));
  };

  const addAction = () => {
    if (!newAction.description) return;
    const today = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
    setActions(prev => [...prev, {
      id: Date.now(),
      type: newAction.type as 'action' | 'referral' | 'resource',
      description: newAction.description!,
      responsible: newAction.responsible ?? 'Care Coordinator',
      dueDate: newAction.dueDate ?? today,
      priority: newAction.priority as 'High' | 'Medium' | 'Low',
      completed: false,
    }]);
    setNewAction({ type: 'action', priority: 'Medium', description: '', responsible: '', dueDate: '' });
    setShowAdd(false);
  };

  const byPriority = { High: 0, Medium: 1, Low: 2 };
  const sorted = [...actions].sort((a, b) => (a.completed ? 1 : -1) - (b.completed ? 1 : -1) || byPriority[a.priority] - byPriority[b.priority]);

  return (
    <div>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Total Actions', value: actions.length, color: COLORS.navy },
          { label: 'High Priority', value: actions.filter(a => a.priority === 'High').length, color: COLORS.rose },
          { label: 'Referrals', value: actions.filter(a => a.type === 'referral').length, color: '#2563EB' },
          { label: 'Completed', value: completedCount, color: COLORS.emerald },
        ].map(kpi => (
          <div key={kpi.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{kpi.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: kpi.color, fontFamily: FONTS.head }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Action list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        {sorted.map(action => {
          const tc = TYPE_COLORS[action.type];
          const pc = PRIORITY_COLORS[action.priority];

          return (
            <div
              key={action.id}
              style={{
                background: action.completed ? '#e6f5f3' : COLORS.white,
                border: `1px solid ${action.completed ? COLORS.emerald : action.priority === 'High' ? '#fca5a5' : COLORS.border}`,
                borderRadius: 10, padding: '12px 14px',
                display: 'flex', alignItems: 'flex-start', gap: 12,
                opacity: action.completed ? 0.75 : 1, transition: 'all 0.15s',
              }}
            >
              <button onClick={() => toggleComplete(action.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0, marginTop: 2 }}>
                {action.completed
                  ? <CheckCircle style={{ width: 20, height: 20, color: COLORS.emerald }} />
                  : <div style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${COLORS.border}`, background: COLORS.white }} />
                }
              </button>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: action.completed ? '#065f46' : COLORS.navy, fontFamily: FONTS.body, textDecoration: action.completed ? 'line-through' : 'none' }}>
                    {action.description}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ padding: '1px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: tc.bg, color: tc.text }}>{tc.label}</span>
                  <span style={{ padding: '1px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: pc.bg, color: pc.text }}>{action.priority}</span>
                  <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                    {action.responsible} · Due: <span style={{ fontFamily: 'monospace' }}>{action.dueDate}</span>
                  </span>
                </div>
              </div>

              <button
                onClick={() => removeAction(action.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, flexShrink: 0, color: COLORS.slateLight }}
              >
                <Trash2 style={{ width: 14, height: 14 }} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add action */}
      {!showAdd ? (
        <button
          onClick={() => setShowAdd(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
            borderRadius: 10, border: `1.5px dashed ${COLORS.border}`,
            background: 'transparent', color: COLORS.primary, fontSize: 13,
            fontWeight: 600, fontFamily: FONTS.body, cursor: 'pointer', width: '100%',
          }}
        >
          <Plus style={{ width: 16, height: 16 }} />
          Add Action / Referral / Resource
        </button>
      ) : (
        <div style={{ padding: '14px 16px', borderRadius: 10, border: `1px solid ${COLORS.primary}`, background: '#F8F9FC' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 12 }}>New Action Item</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
            {[
              { key: 'type', label: 'Type', options: ['action', 'referral', 'resource'] },
              { key: 'priority', label: 'Priority', options: ['High', 'Medium', 'Low'] },
            ].map(f => (
              <div key={f.key}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{f.label}</label>
                <AppSelect
                  value={(newAction as Record<string, string>)[f.key] ?? ''}
                  onChange={(value) => setNewAction((prev) => ({ ...prev, [f.key]: value }))}
                  options={f.options.map((option) => ({ value: option, label: option }))}
                  selectStyle={{ width: '100%', padding: '7px 10px', fontSize: 12, fontFamily: FONTS.body, border: `1px solid ${COLORS.border}`, borderRadius: 6, color: COLORS.navy, background: COLORS.white, boxSizing: 'border-box', outline: 'none', cursor: 'pointer' }}
                />
              </div>
            ))}
            {[
              { key: 'description', label: 'Description *', placeholder: 'Action description' },
              { key: 'responsible', label: 'Responsible', placeholder: 'Care Coordinator' },
              { key: 'dueDate', label: 'Due Date', placeholder: 'MM/DD/YYYY' },
            ].map(f => (
              <div key={f.key}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{f.label}</label>
                <input type="text" value={(newAction as Record<string, string>)[f.key] ?? ''} onChange={e => setNewAction(prev => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder}
                  style={{ width: '100%', padding: '7px 10px', fontSize: 12, fontFamily: FONTS.body, border: `1px solid ${COLORS.border}`, borderRadius: 6, color: COLORS.navy, background: COLORS.white, boxSizing: 'border-box', outline: 'none' }} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={addAction} disabled={!newAction.description} style={{ padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONTS.body, cursor: newAction.description ? 'pointer' : 'not-allowed', border: 'none', background: newAction.description ? COLORS.navy : COLORS.border, color: COLORS.white }}>
              Add Item
            </button>
            <button onClick={() => setShowAdd(false)} style={{ padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: FONTS.body, cursor: 'pointer', border: `1px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.slate }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
