import { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, Save, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { COLORS, FONTS, CHART_COLORS } from '@/config/tokens';
import { PATIENTS, PAYER_NAMES, PROGRAM_NAMES } from '@/config/patientData';
import type { Patient } from '@/config/patientData';
import type { DynamicCohortCriteria, DynamicCohort } from '@/types';
import { filterPatients, computeCohortStats } from './cohortFilterEngine';
import ConditionPicker from './ConditionPicker';
import CareGapPicker from './CareGapPicker';

const SWATCH_COLORS = [CHART_COLORS.chart1, CHART_COLORS.chart2, CHART_COLORS.chart3, COLORS.emerald, COLORS.amber, COLORS.violet];

interface CohortBuilderProps {
  onSave: (cohort: DynamicCohort) => void;
  onSelectPatient?: (p: Patient) => void;
}

function Section({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen ?? true);
  return (
    <div style={{ marginBottom: 12 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6, width: '100%',
          padding: '6px 0', background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head,
          textTransform: 'uppercase', letterSpacing: '0.5px',
        }}
      >
        {open ? <ChevronDown style={{ width: 14, height: 14 }} /> : <ChevronRight style={{ width: 14, height: 14 }} />}
        {title}
      </button>
      {open && <div style={{ paddingLeft: 4, paddingTop: 4 }}>{children}</div>}
    </div>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', marginBottom: 8 }}>
      <span style={{ display: 'block', fontSize: 11, fontWeight: 600, color: COLORS.slate, fontFamily: FONTS.body, marginBottom: 3 }}>{text}</span>
      {children}
    </label>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '6px 10px', border: `1px solid ${COLORS.border}`, borderRadius: 6,
  fontSize: 12, fontFamily: FONTS.body, outline: 'none', boxSizing: 'border-box',
};

function CheckboxGroup({ options, selected, onChange }: { options: string[]; selected: string[]; onChange: (v: string[]) => void }) {
  const toggle = (opt: string) => onChange(selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt]);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {options.map(opt => (
        <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontFamily: FONTS.body, color: COLORS.slate, cursor: 'pointer' }}>
          <input type="checkbox" checked={selected.includes(opt)} onChange={() => toggle(opt)} style={{ accentColor: COLORS.blue }} />
          {opt}
        </label>
      ))}
    </div>
  );
}

export default function CohortBuilder({ onSave, onSelectPatient }: CohortBuilderProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(SWATCH_COLORS[0]);
  const [criteria, setCriteria] = useState<DynamicCohortCriteria>({});

  const update = (patch: Partial<DynamicCohortCriteria>) => setCriteria(prev => ({ ...prev, ...patch }));

  const matched = useMemo(() => filterPatients(PATIENTS, criteria), [criteria]);
  const stats = useMemo(() => computeCohortStats(matched), [matched]);

  const riskChartData = [
    { level: 'High', count: matched.filter(p => p.riskLevel === 'HIGH').length, fill: COLORS.rose },
    { level: 'Medium', count: matched.filter(p => p.riskLevel === 'MEDIUM').length, fill: COLORS.amber },
    { level: 'Low', count: matched.filter(p => p.riskLevel === 'LOW').length, fill: COLORS.emerald },
  ];

  const hasCriteria = Object.values(criteria).some(v => v !== undefined && (typeof v !== 'object' || (v as string[]).length > 0));
  const canSave = name.trim() && hasCriteria;

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      id: `dyn-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      color,
      criteria,
      createdAt: new Date().toISOString(),
    });
  };

  const handleReset = () => {
    setName('');
    setDescription('');
    setColor(SWATCH_COLORS[0]);
    setCriteria({});
  };

  return (
    <div style={{ display: 'flex', gap: 0, flex: 1, minHeight: 0, height: '100%', overflow: 'hidden' }}>
      {/* ── Left: Criteria Form ── */}
      <div style={{ width: '42%', minHeight: 0, borderRight: `1px solid ${COLORS.border}`, overflowY: 'auto', padding: '20px 20px 40px' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 16 }}>
          Build New Cohort
        </h3>

        <Section title="Identity" defaultOpen>
          <Label text="Cohort Name">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. High-Risk Diabetics" style={inputStyle} />
          </Label>
          <Label text="Description">
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description..." rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
          </Label>
          <Label text="Color">
            <div style={{ display: 'flex', gap: 6 }}>
              {SWATCH_COLORS.map(c => (
                <div
                  key={c}
                  onClick={() => setColor(c)}
                  style={{
                    width: 24, height: 24, borderRadius: 6, background: c, cursor: 'pointer',
                    border: color === c ? '2px solid #fff' : '2px solid transparent',
                    boxShadow: color === c ? `0 0 0 2px ${c}` : 'none',
                    transition: 'all 0.15s',
                  }}
                />
              ))}
            </div>
          </Label>
        </Section>

        <Section title="Demographics">
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <Label text="Age Min">
              <input type="number" value={criteria.ageMin ?? ''} onChange={e => update({ ageMin: e.target.value ? +e.target.value : undefined })} placeholder="18" style={{ ...inputStyle, width: 80 }} />
            </Label>
            <Label text="Age Max">
              <input type="number" value={criteria.ageMax ?? ''} onChange={e => update({ ageMax: e.target.value ? +e.target.value : undefined })} placeholder="99" style={{ ...inputStyle, width: 80 }} />
            </Label>
          </div>
          <Label text="Gender">
            <CheckboxGroup options={['Male', 'Female']} selected={criteria.genders ?? []} onChange={v => update({ genders: v.length ? v as ('Male' | 'Female')[] : undefined })} />
          </Label>
        </Section>

        <Section title="Clinical Profile">
          <Label text="Risk Level">
            <CheckboxGroup options={['HIGH', 'MEDIUM', 'LOW']} selected={criteria.riskLevels ?? []} onChange={v => update({ riskLevels: v.length ? v as ('HIGH' | 'MEDIUM' | 'LOW')[] : undefined })} />
          </Label>
          <Label text="Conditions">
            <ConditionPicker selected={criteria.conditions ?? []} onChange={v => update({ conditions: v.length ? v : undefined })} />
          </Label>
          <div style={{ display: 'flex', gap: 8 }}>
            <Label text="RAF Min">
              <input type="number" step="0.1" value={criteria.rafMin ?? ''} onChange={e => update({ rafMin: e.target.value ? +e.target.value : undefined })} placeholder="0.0" style={{ ...inputStyle, width: 80 }} />
            </Label>
            <Label text="RAF Max">
              <input type="number" step="0.1" value={criteria.rafMax ?? ''} onChange={e => update({ rafMax: e.target.value ? +e.target.value : undefined })} placeholder="5.0" style={{ ...inputStyle, width: 80 }} />
            </Label>
          </div>
        </Section>

        <Section title="Coverage & Programs" defaultOpen={false}>
          <Label text="Payer">
            <CheckboxGroup options={PAYER_NAMES} selected={criteria.payers ?? []} onChange={v => update({ payers: v.length ? v : undefined })} />
          </Label>
          <Label text="Programs">
            <CheckboxGroup options={PROGRAM_NAMES} selected={criteria.programs ?? []} onChange={v => update({ programs: v.length ? v : undefined })} />
          </Label>
        </Section>

        <Section title="Care Gaps" defaultOpen={false}>
          <Label text="Measures">
            <CareGapPicker selected={criteria.careGapMeasures ?? []} onChange={v => update({ careGapMeasures: v.length ? v : undefined })} />
          </Label>
          <Label text="Status">
            <CheckboxGroup options={['Open', 'Closed', 'Pending']} selected={criteria.careGapStatuses ?? []} onChange={v => update({ careGapStatuses: v.length ? v as ('Open' | 'Closed' | 'Pending')[] : undefined })} />
          </Label>
        </Section>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <button
            onClick={handleSave}
            disabled={!canSave}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              padding: '10px 16px', borderRadius: 8, border: 'none',
              background: canSave ? COLORS.blue : COLORS.border, color: '#fff',
              fontSize: 12, fontWeight: 700, fontFamily: FONTS.body, cursor: canSave ? 'pointer' : 'not-allowed',
              transition: 'all 0.15s',
            }}
          >
            <Save style={{ width: 14, height: 14 }} /> Save Cohort
          </button>
          <button
            onClick={handleReset}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              padding: '10px 16px', borderRadius: 8,
              border: `1px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.slate,
              fontSize: 12, fontWeight: 600, fontFamily: FONTS.body, cursor: 'pointer',
            }}
          >
            <RotateCcw style={{ width: 13, height: 13 }} /> Reset
          </button>
        </div>
      </div>

      {/* ── Right: Live Preview ── */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 24px', background: COLORS.bg }}>
        {/* Match count */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20,
          padding: '14px 18px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}`,
        }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12, background: `${COLORS.blue}12`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Users style={{ width: 20, height: 20, color: COLORS.blue }} />
          </div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>
              {matched.length.toLocaleString()}
            </div>
            <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              patients match criteria
            </div>
          </div>
        </div>

        {/* Summary KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
          {[
            { label: 'Avg Age', value: stats.avgAge },
            { label: 'Avg RAF', value: stats.avgRaf },
            { label: 'High Risk', value: `${stats.highPct}%` },
            { label: 'Low Risk', value: `${stats.lowPct}%` },
          ].map(kpi => (
            <div key={kpi.label} style={{
              padding: '10px 12px', borderRadius: 10, background: COLORS.white, border: `1px solid ${COLORS.border}`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{kpi.value}</div>
              <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 2 }}>{kpi.label}</div>
            </div>
          ))}
        </div>

        {/* Risk distribution chart */}
        {matched.length > 0 && (
          <div style={{ padding: '14px 16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}`, marginBottom: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Risk Distribution
            </div>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={riskChartData} layout="vertical" margin={{ left: 0, right: 10, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: COLORS.slateLight }} />
                <YAxis type="category" dataKey="level" tick={{ fontSize: 11, fill: COLORS.slate }} width={55} />
                <Tooltip contentStyle={{ fontSize: 11, fontFamily: FONTS.body }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={18}>
                  {riskChartData.map((d, i) => (
                    <rect key={i} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Patient list preview */}
        <div style={{ borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
          <div style={{
            padding: '10px 14px', borderBottom: `1px solid ${COLORS.border}`,
            fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head,
            textTransform: 'uppercase', letterSpacing: '0.4px',
          }}>
            Patient Preview ({Math.min(matched.length, 25)} of {matched.length.toLocaleString()})
          </div>
          {/* Header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 50px 70px 65px 90px',
            padding: '6px 14px', borderBottom: `1px solid ${COLORS.border}`, background: '#FAFBFC',
            fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase',
          }}>
            <span>Name</span><span>Age</span><span>Risk</span><span>RAF</span><span>Payer</span>
          </div>
          {/* Rows */}
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {matched.length === 0 && (
              <div style={{ padding: 24, textAlign: 'center', color: COLORS.slateLight, fontSize: 12, fontFamily: FONTS.body }}>
                No patients match current criteria. Adjust filters to see results.
              </div>
            )}
            {matched.slice(0, 25).map(p => (
              <div
                key={p.id}
                onClick={() => onSelectPatient?.(p)}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr 50px 70px 65px 90px',
                  padding: '7px 14px', borderBottom: `1px solid ${COLORS.border}`,
                  fontSize: 11, fontFamily: FONTS.body, color: COLORS.slate,
                  cursor: onSelectPatient ? 'pointer' : 'default',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#F5F6FA'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontWeight: 600, color: COLORS.navy }}>{p.firstName} {p.lastName}</span>
                <span>{p.age}</span>
                <span style={{
                  display: 'inline-block', padding: '1px 6px', borderRadius: 4, fontSize: 11, fontWeight: 700,
                  background: p.riskLevel === 'HIGH' ? `${COLORS.rose}15` : p.riskLevel === 'MEDIUM' ? `${COLORS.amber}15` : `${COLORS.emerald}15`,
                  color: p.riskLevel === 'HIGH' ? COLORS.rose : p.riskLevel === 'MEDIUM' ? COLORS.amber : COLORS.emerald,
                }}>{p.riskLevel}</span>
                <span>{p.raf.toFixed(2)}</span>
                <span style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.payer}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
