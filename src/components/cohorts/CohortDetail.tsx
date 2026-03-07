import { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { COLORS, FONTS } from '@/config/tokens';
import { PATIENTS } from '@/config/patientData';
import type { Patient } from '@/config/patientData';
import type { CohortDefinition, DynamicCohort } from '@/types';
import { filterPatients, computeCohortStats } from './cohortFilterEngine';

interface CohortDetailProps {
  cohort: CohortDefinition | null;
  dynamicCohort: DynamicCohort | null;
  onBack: () => void;
  onSelectPatient?: (p: Patient) => void;
}

export default function CohortDetail({ cohort, dynamicCohort, onBack, onSelectPatient }: CohortDetailProps) {
  const patients = useMemo(() => {
    if (dynamicCohort) return filterPatients(PATIENTS, dynamicCohort.criteria);
    return [];
  }, [dynamicCohort]);

  const stats = useMemo(() => computeCohortStats(patients), [patients]);

  const title = cohort?.name ?? dynamicCohort?.name ?? 'Cohort Detail';
  const accentColor = cohort?.color ?? dynamicCohort?.color ?? COLORS.blue;

  // Age histogram for dynamic cohorts
  const ageHistogram = useMemo(() => {
    if (!dynamicCohort) return [];
    const buckets: Record<string, number> = { '18-34': 0, '35-49': 0, '50-64': 0, '65-74': 0, '75-84': 0, '85+': 0 };
    patients.forEach(p => {
      if (p.age < 35) buckets['18-34']++;
      else if (p.age < 50) buckets['35-49']++;
      else if (p.age < 65) buckets['50-64']++;
      else if (p.age < 75) buckets['65-74']++;
      else if (p.age < 85) buckets['75-84']++;
      else buckets['85+']++;
    });
    return Object.entries(buckets).map(([range, count]) => ({ range, count }));
  }, [patients, dynamicCohort]);

  // Top conditions for dynamic cohorts
  const topConditions = useMemo(() => {
    if (!dynamicCohort) return [];
    const counts: Record<string, number> = {};
    patients.forEach(p => p.conditions.filter(c => c.status === 'Active').forEach(c => {
      counts[c.name] = (counts[c.name] || 0) + 1;
    }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => ({ name, count }));
  }, [patients, dynamicCohort]);

  return (
    <div style={{ flex: 1, minHeight: 0, height: '100%', overflowY: 'auto', padding: '20px 24px' }}>
      {/* Header */}
      <button
        onClick={onBack}
        style={{
          display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none',
          cursor: 'pointer', color: COLORS.slate, fontSize: 12, fontWeight: 600, fontFamily: FONTS.body,
          marginBottom: 12, padding: 0,
        }}
      >
        <ArrowLeft style={{ width: 14, height: 14 }} /> Back
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 6, height: 32, borderRadius: 3, background: accentColor }} />
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>{title}</h2>
          <p style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, margin: '2px 0 0' }}>
            {cohort?.description ?? dynamicCohort?.description ?? ''}
          </p>
        </div>
      </div>

      {/* ── Pre-defined cohort view ── */}
      {cohort && (
        <>
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Members', value: cohort.memberCount.toLocaleString() },
              { label: 'HEDIS Rate', value: `${cohort.hedisRate}%` },
              { label: 'Gap Closure', value: `${cohort.gapClosure}%` },
              { label: 'PMPM', value: `$${cohort.pmpm}` },
            ].map(k => (
              <div key={k.label} style={{ padding: '14px 16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{k.value}</div>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 2, textTransform: 'uppercase' }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Risk Distribution */}
            <div style={{ padding: '16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Risk Distribution</div>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={cohort.riskDistribution} dataKey="count" nameKey="level" cx="50%" cy="50%" outerRadius={55} innerRadius={30}>
                    {cohort.riskDistribution.map((seg, i) => <Cell key={i} fill={seg.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 11, fontFamily: FONTS.body }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                {cohort.riskDistribution.map(s => (
                  <span key={s.level} style={{ fontSize: 11, color: COLORS.slate, fontFamily: FONTS.body, display: 'flex', alignItems: 'center', gap: 3 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color, display: 'inline-block' }} /> {s.level}: {s.count}
                  </span>
                ))}
              </div>
            </div>

            {/* 6-Month Trend */}
            <div style={{ padding: '16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Member Trend</div>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={cohort.trendData} margin={{ left: -10, right: 10, top: 5, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: COLORS.slateLight }} />
                  <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} />
                  <Tooltip contentStyle={{ fontSize: 11, fontFamily: FONTS.body }} />
                  <Line type="monotone" dataKey="members" stroke={accentColor} strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Top Care Gaps */}
            <div style={{ padding: '16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Top Care Gaps</div>
              {cohort.topCareGaps.map(g => (
                <div key={g.measure} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: `1px solid ${COLORS.border}` }}>
                  <span style={{ fontSize: 11, color: COLORS.slate, fontFamily: FONTS.body }}>{g.measure}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: COLORS.slateLight }}>{g.openCount} open</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy }}>{g.rate}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── Dynamic cohort view ── */}
      {dynamicCohort && (
        <>
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Members', value: patients.length.toLocaleString() },
              { label: 'Avg Age', value: stats.avgAge },
              { label: 'Avg RAF', value: stats.avgRaf },
              { label: 'High Risk', value: `${stats.highPct}%` },
            ].map(k => (
              <div key={k.label} style={{ padding: '14px 16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}`, textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{k.value}</div>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 2, textTransform: 'uppercase' }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Age Histogram */}
            <div style={{ padding: '16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Age Distribution</div>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={ageHistogram} margin={{ left: -10, right: 10, top: 5, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
                  <XAxis dataKey="range" tick={{ fontSize: 11, fill: COLORS.slateLight }} />
                  <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} />
                  <Tooltip contentStyle={{ fontSize: 11, fontFamily: FONTS.body }} />
                  <Bar dataKey="count" fill={accentColor} radius={[4, 4, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top Conditions */}
            <div style={{ padding: '16px', borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Top Conditions</div>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={topConditions} layout="vertical" margin={{ left: 0, right: 10, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: COLORS.slateLight }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: COLORS.slate }} width={110} />
                  <Tooltip contentStyle={{ fontSize: 11, fontFamily: FONTS.body }} />
                  <Bar dataKey="count" fill={accentColor} radius={[0, 4, 4, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Patient list */}
          <div style={{ borderRadius: 12, background: COLORS.white, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
            <div style={{
              padding: '10px 14px', borderBottom: `1px solid ${COLORS.border}`,
              fontSize: 11, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head,
              textTransform: 'uppercase', letterSpacing: '0.4px',
            }}>
              Cohort Members ({patients.length.toLocaleString()})
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 50px 70px 65px 1fr 90px',
              padding: '6px 14px', borderBottom: `1px solid ${COLORS.border}`, background: '#FAFBFC',
              fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase',
            }}>
              <span>Name</span><span>Age</span><span>Risk</span><span>RAF</span><span>Conditions</span><span>Payer</span>
            </div>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {patients.slice(0, 50).map(p => (
                <div
                  key={p.id}
                  onClick={() => onSelectPatient?.(p)}
                  style={{
                    display: 'grid', gridTemplateColumns: '1fr 50px 70px 65px 1fr 90px',
                    padding: '7px 14px', borderBottom: `1px solid ${COLORS.border}`,
                    fontSize: 11, fontFamily: FONTS.body, color: COLORS.slate,
                    cursor: onSelectPatient ? 'pointer' : 'default', transition: 'background 0.1s',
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
                  <span style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.conditions.filter(c => c.status === 'Active').slice(0, 3).map(c => c.name).join(', ')}
                  </span>
                  <span style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.payer}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
