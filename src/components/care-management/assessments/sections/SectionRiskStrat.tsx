import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { RISK_THRESHOLDS, CM_ELIGIBILITY_TRIGGERS, BH_SEVERITY_COLORS, TIER_COLORS } from '@/config/clinicalConstants';

interface Props { patient: CMDemoPatient; }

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

function KpiCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', fontFamily: FONTS.body, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color, fontFamily: FONTS.head }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export function SectionRiskStrat({ patient }: Props) {
  const { riskProfile: r, bhScores: bh } = patient;
  const tierCfg = TIER_COLORS[r.tier] ?? { bg: '#eef2f5', text: '#7b8fa0', label: r.tier };

  const rafColor = r.raf >= RISK_THRESHOLDS.RAF_HIGH ? COLORS.rose : r.raf >= RISK_THRESHOLDS.RAF_RISING ? COLORS.amber : COLORS.emerald;
  const laceColor = r.lace >= RISK_THRESHOLDS.LACE_HIGH ? COLORS.rose : r.lace >= RISK_THRESHOLDS.LACE_MODERATE ? COLORS.amber : COLORS.emerald;
  const charlsonColor = r.charlson >= RISK_THRESHOLDS.CHARLSON_HIGH ? COLORS.rose : r.charlson >= 2 ? COLORS.amber : COLORS.emerald;

  const screeningRows = [
    { screen: 'PHQ-9 (Depression)',   score: bh.phq9Score,  max: 27, date: bh.phq9Date,  severity: bh.phq9Severity,   threshold: RISK_THRESHOLDS.PHQ9_AT_RISK },
    { screen: 'GAD-7 (Anxiety)',      score: bh.gad7Score,  max: 21, date: bh.gad7Date,  severity: bh.gad7Severity,   threshold: RISK_THRESHOLDS.GAD7_MODERATE },
    { screen: 'AUDIT-C (Alcohol)',    score: bh.auditC,     max: 12, date: bh.auditCDate, severity: bh.auditCSeverity, threshold: 4 },
    { screen: 'Morse Fall Risk',      score: bh.morseScore, max: 125,date: bh.phq9Date,  severity: bh.morseFallRisk,  threshold: RISK_THRESHOLDS.MORSE_HIGH },
    { screen: 'Pain (NRS)',           score: bh.painScore,  max: 10, date: bh.painDate,  severity: bh.painScore >= RISK_THRESHOLDS.PAIN_SEVERE ? 'Severe' : bh.painScore >= RISK_THRESHOLDS.PAIN_MODERATE ? 'Moderate' : 'Mild', threshold: RISK_THRESHOLDS.PAIN_MODERATE },
  ];

  return (
    <div>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        <KpiCard label="HCC RAF Score" value={r.raf.toFixed(2)} sub={r.raf >= RISK_THRESHOLDS.RAF_HIGH ? 'High Risk' : 'Moderate'} color={rafColor} />
        <KpiCard label="LACE Score"    value={String(r.lace)}   sub={r.lace >= RISK_THRESHOLDS.LACE_HIGH ? 'High Readmit Risk' : 'Moderate'} color={laceColor} />
        <KpiCard label="Charlson CCI"  value={String(r.charlson)} sub="Comorbidity Index" color={charlsonColor} />
        <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', fontFamily: FONTS.body, marginBottom: 6 }}>Risk Tier</div>
          <div style={{ display: 'inline-flex', padding: '6px 16px', borderRadius: 20, background: tierCfg.bg, color: tierCfg.text, fontSize: 16, fontWeight: 700, fontFamily: FONTS.head }}>{r.tier}</div>
          <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 4 }}>{r.readmitRisk} Readmit Risk</div>
        </div>
      </div>

      {/* Readmission context */}
      {r.lastDischarge && (
        <div style={{ background: '#fdf0cc', border: `1px solid #f5d87a`, borderRadius: 8, padding: '10px 14px', marginBottom: 16, display: 'flex', gap: 10 }}>
          <span style={{ fontSize: 18 }}>⚠️</span>
          <div>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#92400e', fontFamily: FONTS.head }}>Recent Discharge: </span>
            <span style={{ fontSize: 13, color: '#92400e', fontFamily: FONTS.body }}>
              {r.lastDischarge} ({r.daysSinceDischarge} days ago) — {r.readmitRisk} 30-day readmission risk
            </span>
          </div>
        </div>
      )}

      {/* Screening scores */}
      <SectionCard title="Validated Screening Scores" accent={COLORS.primary}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: FONTS.body }}>
            <thead>
              <tr style={{ background: COLORS.navy }}>
                {['Screening Tool', 'Score', 'Max', 'Severity', 'Date Administered', 'Status'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: COLORS.white, fontSize: 11, fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {screeningRows.map((row, i) => {
                const c = BH_SEVERITY_COLORS[row.severity] ?? BH_SEVERITY_COLORS['Not Screened'];
                const atRisk = row.score >= row.threshold;
                return (
                  <tr key={row.screen} style={{ background: i % 2 === 0 ? COLORS.white : '#F8F9FC' }}>
                    <td style={{ padding: '8px 12px', fontWeight: 600, color: COLORS.navy }}>{row.screen}</td>
                    <td style={{ padding: '8px 12px', fontWeight: 700, color: atRisk ? COLORS.rose : COLORS.emerald, fontSize: 14 }}>{row.score}</td>
                    <td style={{ padding: '8px 12px', color: COLORS.slateLight }}>{row.max}</td>
                    <td style={{ padding: '8px 12px' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 20, background: c.bg, color: c.text, fontWeight: 600, fontSize: 11 }}>{row.severity}</span>
                    </td>
                    <td style={{ padding: '8px 12px', color: COLORS.slate }}>{row.date}</td>
                    <td style={{ padding: '8px 12px' }}>
                      {atRisk
                        ? <span style={{ padding: '2px 8px', borderRadius: 20, background: COLORS.roseLight, color: COLORS.rose, fontWeight: 700, fontSize: 10 }}>AT RISK</span>
                        : <span style={{ padding: '2px 8px', borderRadius: 20, background: COLORS.emeraldLight, color: COLORS.emerald, fontWeight: 700, fontSize: 10 }}>OK</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* CM Eligibility Triggers */}
      <SectionCard title="CM Eligibility Triggers" accent={COLORS.amber}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 8 }}>
          {CM_ELIGIBILITY_TRIGGERS.map(trigger => {
            const active = patient.cmEligibilityTriggers.includes(trigger);
            return (
              <label key={trigger} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'default' }}>
                <span style={{
                  width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: active ? COLORS.primary : 'transparent',
                  border: `2px solid ${active ? COLORS.primary : COLORS.border}`,
                  color: COLORS.white, fontSize: 10, fontWeight: 700,
                }}>{active ? '✓' : ''}</span>
                <span style={{ fontSize: 12, color: active ? COLORS.navy : COLORS.slateLight, fontFamily: FONTS.body, fontWeight: active ? 600 : 400 }}>{trigger}</span>
              </label>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
