import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { TIER_COLORS } from '@/config/clinicalConstants';

interface Props { patient: CMDemoPatient; }

function SnapshotCard({ title, accent = COLORS.navy, children }: { title: string; accent?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 14, overflow: 'hidden' }}>
      <div style={{ borderLeft: `4px solid ${accent}`, padding: '10px 14px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{title}</span>
      </div>
      <div style={{ padding: '14px' }}>{children}</div>
    </div>
  );
}

function DataRow({ label, value, highlight, mono }: { label: string; value: string; highlight?: boolean; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 6, marginBottom: 6, borderBottom: `1px solid #eef2f5` }}>
      <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: highlight ? COLORS.rose : COLORS.navy, fontFamily: mono ? 'monospace' : FONTS.body }}>
        {value}
      </span>
    </div>
  );
}

export function SectionMemberSnapshot({ patient }: Props) {
  const { demographics: d, riskProfile: r, conditions, medications, qualityGaps, sdohScreening, bhScores, outreachContext: ctx } = patient;
  const tierCfg = TIER_COLORS[r.tier] ?? { bg: '#eef2f5', text: '#7b8fa0', label: r.tier };

  const activeConditions = conditions.filter(c => c.status === 'Active');
  const openGaps = qualityGaps.filter(g => g.status === 'Open');
  const nonAdherent = medications.filter(m => !m.adherent);
  const highSdoh = sdohScreening.filter(s => s.acuity === 'High' || s.acuity === 'Medium');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
      {/* Left column */}
      <div>
        {/* Risk overview */}
        <SnapshotCard title="Risk Overview" accent={COLORS.rose}>
          <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
            {[
              { label: 'RAF', value: r.raf.toFixed(2), color: r.raf >= 2.0 ? COLORS.rose : COLORS.emerald },
              { label: 'LACE', value: String(r.lace), color: r.lace >= 10 ? COLORS.rose : COLORS.emerald },
              { label: 'CCI', value: String(r.charlson), color: r.charlson >= 4 ? COLORS.rose : COLORS.emerald },
            ].map(kpi => (
              <div key={kpi.label} style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{kpi.label}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: kpi.color, fontFamily: FONTS.head }}>{kpi.value}</div>
              </div>
            ))}
          </div>
          <DataRow label="Risk Tier" value={r.tier} />
          <DataRow label="Readmit Risk" value={r.readmitRisk} highlight={r.readmitRisk === 'High'} />
          {r.daysSinceDischarge !== undefined && (
            <DataRow label="Days Since Discharge" value={`${r.daysSinceDischarge} days`} highlight={r.daysSinceDischarge <= 30} />
          )}
        </SnapshotCard>

        {/* Active conditions (top 4) */}
        <SnapshotCard title={`Active Conditions (${activeConditions.length})`} accent={COLORS.amber}>
          {activeConditions.slice(0, 5).map(c => (
            <div key={c.icd10} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 6, marginBottom: 6, borderBottom: `1px solid #eef2f5` }}>
              <span style={{ fontSize: 12, color: COLORS.navy, fontFamily: FONTS.body }}>{c.description}</span>
              <span style={{ fontSize: 11, fontFamily: 'monospace', color: COLORS.primary }}>{c.icd10}</span>
            </div>
          ))}
          {activeConditions.length > 5 && (
            <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>+{activeConditions.length - 5} more conditions</div>
          )}
        </SnapshotCard>

        {/* Quality gaps */}
        <SnapshotCard title={`Open Quality Gaps (${openGaps.length})`} accent={COLORS.primary}>
          {openGaps.slice(0, 4).map(g => (
            <div key={g.measure} style={{ paddingBottom: 8, marginBottom: 8, borderBottom: `1px solid #eef2f5` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.body }}>{g.measure}</span>
                <span style={{
                  padding: '1px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700,
                  background: g.daysLeft <= 0 ? '#fde0dc' : g.daysLeft <= 14 ? '#fdf0cc' : '#d0f0ed',
                  color: g.daysLeft <= 0 ? '#c43a2e' : g.daysLeft <= 14 ? '#c08a20' : '#086e62',
                }}>
                  {g.daysLeft <= 0 ? 'OVERDUE' : `${g.daysLeft}d`}
                </span>
              </div>
              <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>{g.action}</div>
            </div>
          ))}
        </SnapshotCard>
      </div>

      {/* Right column */}
      <div>
        {/* Demographics / contact */}
        <SnapshotCard title="Member Contact Information" accent={COLORS.navy}>
          <DataRow label="Member ID" value={d.memberId} mono />
          <DataRow label="Date of Birth" value={d.dob} mono />
          <DataRow label="Primary Phone" value={d.phone} mono />
          {d.altPhone && <DataRow label="Alternate Phone" value={d.altPhone} mono />}
          <DataRow label="Language" value={d.language + (d.interpreterNeeded ? ' ⚠ Interpreter' : '')} />
          <DataRow label="PCP" value={d.pcp} />
          <DataRow label="PCP Phone" value={d.pcpPhone} mono />
          <DataRow label="Emergency Contact" value={`${d.emergencyContact} · ${d.emergencyPhone}`} />
        </SnapshotCard>

        {/* Medication non-adherence */}
        {nonAdherent.length > 0 && (
          <SnapshotCard title={`⚠️ Medication Adherence Issues (${nonAdherent.length})`} accent={COLORS.rose}>
            {nonAdherent.map(m => (
              <div key={m.name} style={{ paddingBottom: 8, marginBottom: 8, borderBottom: `1px solid #eef2f5` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.body }}>{m.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: COLORS.rose, fontFamily: FONTS.head }}>{m.pdc}%</span>
                </div>
                {m.barriers && <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>{m.barriers}</div>}
              </div>
            ))}
          </SnapshotCard>
        )}

        {/* SDoH acuity */}
        {highSdoh.length > 0 && (
          <SnapshotCard title={`Social Needs (${highSdoh.length} active)`} accent={COLORS.amber}>
            {highSdoh.map(s => (
              <div key={s.domain} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 6, marginBottom: 6, borderBottom: `1px solid #eef2f5` }}>
                <span style={{ fontSize: 12, color: COLORS.navy, fontFamily: FONTS.body }}>{s.domain}</span>
                <span style={{
                  padding: '1px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700,
                  background: s.acuity === 'High' ? '#fde0dc' : '#fdf0cc',
                  color: s.acuity === 'High' ? '#c43a2e' : '#c08a20',
                }}>
                  {s.acuity}
                </span>
              </div>
            ))}
          </SnapshotCard>
        )}

        {/* BH scores */}
        <SnapshotCard title="Behavioral Health Screening" accent="#2563EB">
          <DataRow label="PHQ-9 (Depression)" value={`${bhScores.phq9Score} — ${bhScores.phq9Severity}`} highlight={bhScores.phq9Score >= 10} />
          <DataRow label="GAD-7 (Anxiety)" value={`${bhScores.gad7Score} — ${bhScores.gad7Severity}`} highlight={bhScores.gad7Score >= 10} />
          <DataRow label="AUDIT-C (Alcohol)" value={`${bhScores.auditC} — ${bhScores.auditCSeverity}`} />
          <DataRow label="Substance Use" value={bhScores.substanceUse} />
        </SnapshotCard>
      </div>
    </div>
  );
}
