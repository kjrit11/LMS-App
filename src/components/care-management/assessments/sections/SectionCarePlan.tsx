import { useState } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { useCMData } from '@/context/CareManagementDataContext';

interface Props { patient: CMDemoPatient; memberId?: string; }

function SectionCard({ title, accent = COLORS.navy, children }: { title: string; accent?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 16, overflow: 'hidden' }}>
      <div style={{ borderLeft: `4px solid ${accent}`, padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{title}</span>
      </div>
      <div style={{ padding: '16px' }}>{children}</div>
    </div>
  );
}

/* ─── Static care plan goals & interventions (seeded from patient profile) ─── */
interface CarePlanGoal {
  id: number;
  category: string;
  goal: string;
  intervention: string;
  responsible: string;
  targetDate: string;
  status: 'Active' | 'In Progress' | 'Met' | 'Deferred';
  measure: string;
}

const GOAL_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  'Active':      { bg: '#EFF6FF', text: '#151744' },
  'In Progress': { bg: '#fdf0cc', text: '#c08a20' },
  'Met':         { bg: '#d0f0ed', text: '#086e62' },
  'Deferred':    { bg: '#eef2f5', text: '#7b8fa0' },
};

const CATEGORY_ACCENT: Record<string, string> = {
  'Clinical':       COLORS.rose,
  'Self-Management': COLORS.primary,
  'Education':      '#2563EB',
  'Behavioral':     '#0891b2',
  'Social':         COLORS.amber,
  'Preventive':     COLORS.emerald,
};

const ALL_BARRIERS = [
  'Transportation', 'Cost of medications', 'Language / Communication barrier',
  'Caregiver burden', 'Low health literacy', 'Mental health barriers',
  'Limited social support', 'Housing instability', 'Food insecurity',
  'Work / schedule conflicts', 'Fear / distrust of healthcare',
  'Cognitive impairment', 'Physical limitations', 'Technology access',
];

function buildGoals(patient: CMDemoPatient): CarePlanGoal[] {
  const goals: CarePlanGoal[] = [];
  let id = 1;

  // Clinical goals from conditions
  if (patient.conditions.some(c => c.icd10.startsWith('E11'))) {
    goals.push({
      id: id++, category: 'Clinical',
      goal: 'Achieve HbA1c < 8% within 90 days',
      intervention: 'Monthly HbA1c monitoring; reinforce medication adherence with pharmacist',
      responsible: 'Care Coordinator + PCP', targetDate: '05/31/2026',
      status: 'Active', measure: 'HbA1c lab result',
    });
  }
  if (patient.conditions.some(c => c.icd10.startsWith('I50'))) {
    goals.push({
      id: id++, category: 'Clinical',
      goal: 'Reduce CHF exacerbations — maintain daily weight monitoring',
      intervention: 'CHF action plan; daily weights; fluid restriction education; cardiac follow-up',
      responsible: 'Cardiologist + CC', targetDate: '04/30/2026',
      status: 'In Progress', measure: 'ED visits / 90 days',
    });
  }

  // Self-management from medication non-adherence
  const nonAdherent = patient.medications.filter(m => !m.adherent);
  if (nonAdherent.length > 0) {
    goals.push({
      id: id++, category: 'Self-Management',
      goal: `Improve PDC ≥ 80% for all chronic medications within 60 days`,
      intervention: `Pillbox review; auto-refill enrollment; barrier counseling for ${nonAdherent.map(m => m.name.split(' ')[0]).join(', ')}`,
      responsible: 'Pharmacist + CC', targetDate: '04/28/2026',
      status: 'In Progress', measure: 'PDC % — claims',
    });
  }

  // Quality gap goals
  const openGaps = patient.qualityGaps.filter(g => g.status === 'Open');
  if (openGaps.length > 0) {
    goals.push({
      id: id++, category: 'Preventive',
      goal: `Close ${openGaps.length} open HEDIS/Stars care gaps before measure year end`,
      intervention: openGaps.slice(0, 2).map(g => g.action).join('; '),
      responsible: 'Care Coordinator', targetDate: '03/31/2026',
      status: 'Active', measure: 'Care gap count',
    });
  }

  // SDoH goals
  const highSdoh = patient.sdohScreening.filter(s => s.acuity === 'High' || s.acuity === 'Medium');
  if (highSdoh.length > 0) {
    goals.push({
      id: id++, category: 'Social',
      goal: `Address ${highSdoh[0].domain} barriers to care access`,
      intervention: `Community resource referral; connect to local assistance programs for ${highSdoh[0].domain.toLowerCase()}`,
      responsible: 'Social Worker + CC', targetDate: '04/15/2026',
      status: 'Active', measure: 'Resource referral accepted',
    });
  }

  // BH goal if PHQ > 10
  if (patient.bhScores.phq9Score >= 10) {
    goals.push({
      id: id++, category: 'Behavioral',
      goal: 'Reduce PHQ-9 score by ≥ 5 points within 60 days',
      intervention: 'Psychiatry follow-up; medication adherence for antidepressant; behavioral health referral if needed',
      responsible: 'Psychiatrist + CC', targetDate: '04/28/2026',
      status: 'Active', measure: 'PHQ-9 score',
    });
  }

  // Education goal
  goals.push({
    id: id++, category: 'Education',
    goal: 'Patient demonstrates understanding of disease self-management and warning signs',
    intervention: 'Disease-specific education materials (Spanish preferred); teach-back method; health literacy assessment',
    responsible: 'Care Coordinator', targetDate: '03/31/2026',
    status: 'In Progress', measure: 'Teach-back completion',
  });

  return goals;
}

const TH: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', color: COLORS.white, fontSize: 11, fontWeight: 700 };
const TD = (i: number): React.CSSProperties => ({ padding: '8px 12px', fontSize: 12, fontFamily: FONTS.body, background: i % 2 === 0 ? COLORS.white : '#F8F9FC', verticalAlign: 'top' });

export function SectionCarePlan({ patient, memberId }: Props) {
  const { state } = useCMData();
  const goals = buildGoals(patient);
  const [memberGoals, setMemberGoals] = useState(patient.memberStatedGoals);
  const [barriers, setBarriers] = useState<string[]>(patient.barriersSelected);
  const [carePlanSaved, setCarePlanSaved] = useState(false);
  const persistedMember = memberId ? state.patients.find((entry) => entry.patient.id === memberId) : undefined;
  const persistedCarePlans = persistedMember?.carePlans || [];
  const persistedAssessmentPlans = persistedMember?.assessmentPlans || [];
  const activeCarePlans = persistedCarePlans.filter((plan) => plan.status === 'Active' || plan.workflowStatus === 'active');
  const pendingAssessmentPlans = persistedAssessmentPlans.filter((plan) => plan.status === 'Pending' || plan.status === 'In Progress' || plan.status === 'Overdue');

  const toggleBarrier = (b: string) => {
    setBarriers(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]);
    setCarePlanSaved(false);
  };

  const activeCount = goals.filter(g => g.status === 'Active' || g.status === 'In Progress').length;
  const metCount = goals.filter(g => g.status === 'Met').length;

  return (
    <div>
      {persistedMember && (
        <SectionCard title="Operational Workflow Records (Persisted)" accent={COLORS.primary}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, marginBottom: 12 }}>
            <div style={{ background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>Active Care Plans</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{activeCarePlans.length}</div>
            </div>
            <div style={{ background: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>Pending Assessment Plans</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{pendingAssessmentPlans.length}</div>
            </div>
          </div>
          <div style={{ overflowX: 'auto', marginBottom: 10 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: COLORS.navy }}>
                  {['Record Type', 'Name', 'Owner', 'Status', 'Review / Due', 'Linked Context', 'Recent History'].map((header) => (
                    <th key={header} style={TH}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ...persistedCarePlans.map((plan) => ({
                    kind: 'Care Plan',
                    name: plan.carePlanTitle || plan.templateName,
                    owner: plan.responsibleOwner || 'Unassigned',
                    status: plan.workflowStatus || plan.status,
                    due: plan.nextReviewDate || plan.targetCompletionDate || 'Not set',
                    linked: [plan.relatedAssessmentId, plan.relatedOutreachId].filter(Boolean).join(' · ') || 'None',
                    history: plan.statusHistory?.slice(-1)[0]?.status || 'No recent updates',
                  })),
                  ...persistedAssessmentPlans.map((plan) => ({
                    kind: 'Assessment Plan',
                    name: plan.assessmentType,
                    owner: plan.assignedUser || 'Unassigned',
                    status: plan.status,
                    due: plan.dueDate || 'Not set',
                    linked: [plan.relatedCampaignId, plan.relatedOutreachId].filter(Boolean).join(' · ') || 'None',
                    history: plan.statusHistory?.slice(-1)[0]?.status || 'No recent updates',
                  })),
                ].slice(0, 12).map((item, index) => (
                  <tr key={`${item.kind}-${item.name}-${index}`}>
                    <td style={TD(index)}>{item.kind}</td>
                    <td style={{ ...TD(index), fontWeight: 700, color: COLORS.navy }}>{item.name}</td>
                    <td style={TD(index)}>{item.owner}</td>
                    <td style={TD(index)}>{item.status}</td>
                    <td style={{ ...TD(index), whiteSpace: 'nowrap' }}>{item.due}</td>
                    <td style={TD(index)}>{item.linked}</td>
                    <td style={TD(index)}>{item.history}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Total Goals', value: goals.length, color: COLORS.primary },
          { label: 'Active / In Progress', value: activeCount, color: COLORS.amber },
          { label: 'Goals Met', value: metCount, color: COLORS.emerald },
        ].map(kpi => (
          <div key={kpi.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{kpi.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: kpi.color, fontFamily: FONTS.head }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Goals & Interventions Table */}
      <SectionCard title="Care Plan Goals & Interventions" accent={COLORS.emerald}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: COLORS.navy }}>
                {['#', 'Category', 'Goal', 'Intervention', 'Responsible', 'Target Date', 'Status', 'Measure'].map(h => (
                  <th key={h} style={TH}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {goals.map((g, i) => {
                const sc = GOAL_STATUS_COLORS[g.status] ?? GOAL_STATUS_COLORS['Active'];
                const catColor = CATEGORY_ACCENT[g.category] ?? COLORS.primary;
                return (
                  <tr key={g.id}>
                    <td style={{ ...TD(i), fontWeight: 700, color: COLORS.slateLight, textAlign: 'center' }}>{g.id}</td>
                    <td style={TD(i)}>
                      <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 20, background: catColor + '22', color: catColor, fontWeight: 700, fontSize: 11, whiteSpace: 'nowrap' }}>
                        {g.category}
                      </span>
                    </td>
                    <td style={{ ...TD(i), maxWidth: 200, fontWeight: 600, color: COLORS.navy }}>{g.goal}</td>
                    <td style={{ ...TD(i), maxWidth: 220, color: COLORS.slate }}>{g.intervention}</td>
                    <td style={{ ...TD(i), whiteSpace: 'nowrap', color: COLORS.slateLight }}>{g.responsible}</td>
                    <td style={{ ...TD(i), whiteSpace: 'nowrap', fontFamily: 'monospace', color: COLORS.slate }}>{g.targetDate}</td>
                    <td style={TD(i)}>
                      <span style={{ padding: '2px 8px', borderRadius: 20, background: sc.bg, color: sc.text, fontWeight: 600, fontSize: 11, whiteSpace: 'nowrap' }}>{g.status}</span>
                    </td>
                    <td style={{ ...TD(i), color: COLORS.slateLight, fontSize: 11 }}>{g.measure}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Member-Stated Goals */}
      <SectionCard title="Member-Stated Goals (Patient's Own Words)" accent={COLORS.primary}>
        <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 8 }}>
          Document the member's own goals and priorities in their words. This section is required for person-centered care plan compliance.
        </div>
        <textarea
          value={memberGoals}
          onChange={e => { setMemberGoals(e.target.value); setCarePlanSaved(false); }}
          rows={4}
          style={{
            width: '100%', padding: '10px 12px', fontSize: 13, fontFamily: FONTS.body,
            border: `1px solid ${COLORS.border}`, borderRadius: 8, resize: 'vertical',
            color: COLORS.navy, background: COLORS.white, boxSizing: 'border-box',
            outline: 'none',
          }}
          placeholder="Enter member's stated goals in their own words..."
        />
        <div style={{ marginTop: 6, fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          {memberGoals.length} characters · Interpreter present:{' '}
          <strong style={{ color: patient.demographics.interpreterNeeded ? COLORS.amber : COLORS.emerald }}>
            {patient.demographics.interpreterNeeded ? 'Yes' : 'No'}
          </strong>
        </div>
      </SectionCard>

      {/* Barriers to Care */}
      <SectionCard title="Barriers to Care — Select All That Apply" accent={COLORS.amber}>
        <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 12 }}>
          Identify barriers that may impede goal achievement. Selected barriers drive care coordination interventions.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 }}>
          {ALL_BARRIERS.map(b => {
            const selected = barriers.includes(b);
            return (
              <label
                key={b}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                  borderRadius: 8, border: `1px solid ${selected ? COLORS.amber : COLORS.border}`,
                  background: selected ? '#fef8e8' : COLORS.white, cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleBarrier(b)}
                  style={{ accentColor: COLORS.amber, cursor: 'pointer', flexShrink: 0 }}
                />
                <span style={{ fontSize: 12, fontFamily: FONTS.body, color: selected ? '#92400e' : COLORS.slate, fontWeight: selected ? 600 : 400 }}>
                  {b}
                </span>
              </label>
            );
          })}
        </div>
        {barriers.length > 0 && (
          <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, background: '#fef8e8', border: `1px solid ${COLORS.amber}` }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#92400e', fontFamily: FONTS.body }}>
              {barriers.length} barrier{barriers.length !== 1 ? 's' : ''} identified:
            </span>
            <span style={{ fontSize: 12, color: '#92400e', fontFamily: FONTS.body, marginLeft: 6 }}>
              {barriers.join(' · ')}
            </span>
          </div>
        )}
      </SectionCard>

      {/* Save button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button
          onClick={() => setCarePlanSaved(true)}
          style={{
            padding: '9px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600,
            fontFamily: FONTS.body, cursor: 'pointer',
            border: 'none', background: COLORS.emerald, color: COLORS.white,
          }}
        >
          {carePlanSaved ? 'Care Plan Saved ✓' : 'Save Care Plan'}
        </button>
      </div>
    </div>
  );
}
