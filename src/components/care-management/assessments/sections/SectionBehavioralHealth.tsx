import { useState } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { BH_SEVERITY_COLORS, SAFETY_SCREENING } from '@/config/clinicalConstants';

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

const TH: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', color: COLORS.white, fontSize: 11, fontWeight: 700 };
const TD = (i: number): React.CSSProperties => ({ padding: '8px 12px', fontSize: 12, fontFamily: FONTS.body, background: i % 2 === 0 ? COLORS.white : '#F8F9FC' });

export function SectionBehavioralHealth({ patient }: Props) {
  const { bhScores: bh } = patient;
  const [safety, setSafety] = useState<Record<number, boolean | null>>(patient.safetyAnswers);
  const [safetySubmitted, setSafetySubmitted] = useState(false);

  const hasSafetyRisk = safety[3] === true || safety[4] === true;
  const allAnswered = SAFETY_SCREENING.every((_, i) => safety[i] !== null && safety[i] !== undefined);

  const bhRows = [
    { condition: 'Depression (PHQ-9)', tool: 'PHQ-9', score: bh.phq9Score, severity: bh.phq9Severity, date: bh.phq9Date, threshold: 10 },
    { condition: 'Anxiety (GAD-7)',    tool: 'GAD-7', score: bh.gad7Score, severity: bh.gad7Severity, date: bh.gad7Date, threshold: 10 },
    { condition: 'Alcohol Use (AUDIT-C)', tool: 'AUDIT-C', score: bh.auditC, severity: bh.auditCSeverity, date: bh.auditCDate, threshold: 4 },
    { condition: 'Substance Use',      tool: 'Clinical', score: null,       severity: bh.substanceUse, date: bh.phq9Date, threshold: null },
  ];

  return (
    <div>
      {/* Safety alert if risk detected */}
      {hasSafetyRisk && safetySubmitted && (
        <div style={{ background: '#fee2e2', border: `2px solid ${COLORS.rose}`, borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 24 }}>🚨</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#991b1b', fontFamily: FONTS.head, marginBottom: 4 }}>
                SAFETY CONCERN IDENTIFIED — Immediate Action Required
              </div>
              <div style={{ fontSize: 12, color: '#7f1d1d', fontFamily: FONTS.body, marginBottom: 8 }}>
                Patient has indicated risk of harm to self or others. This assessment cannot be completed without supervisor review.
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: COLORS.rose, color: COLORS.white, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: FONTS.body }}>
                  Escalate to Supervisor Now
                </button>
                <button style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid ${COLORS.rose}`, background: COLORS.white, color: COLORS.rose, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: FONTS.body }}>
                  Contact Crisis Line
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BH Status Table */}
      <SectionCard title="Behavioral Health Screening Status" accent={COLORS.rose}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: COLORS.navy }}>
                {['Condition / Domain', 'Screening Tool', 'Score', 'Severity', 'Last Screened', 'Action'].map(h => <th key={h} style={TH}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {bhRows.map((row, i) => {
                const c = BH_SEVERITY_COLORS[row.severity] ?? BH_SEVERITY_COLORS['Not Screened'];
                const atRisk = row.threshold !== null && row.score !== null && row.score >= row.threshold;
                return (
                  <tr key={row.condition}>
                    <td style={{ ...TD(i), fontWeight: 600, color: COLORS.navy }}>{row.condition}</td>
                    <td style={{ ...TD(i), color: COLORS.primary, fontFamily: 'monospace', fontWeight: 600 }}>{row.tool}</td>
                    <td style={{ ...TD(i), fontWeight: 700, fontSize: 14, color: atRisk ? COLORS.rose : COLORS.emerald }}>
                      {row.score !== null ? row.score : '—'}
                    </td>
                    <td style={TD(i)}>
                      <span style={{ padding: '2px 8px', borderRadius: 20, background: c.bg, color: c.text, fontWeight: 600, fontSize: 11 }}>{row.severity}</span>
                    </td>
                    <td style={{ ...TD(i), color: COLORS.slateLight }}>{row.date}</td>
                    <td style={TD(i)}>
                      {atRisk
                        ? <span style={{ padding: '2px 8px', borderRadius: 20, background: COLORS.roseLight, color: COLORS.rose, fontWeight: 700, fontSize: 10 }}>FOLLOW-UP NEEDED</span>
                        : <span style={{ padding: '2px 8px', borderRadius: 20, background: COLORS.emeraldLight, color: '#046C4E', fontWeight: 700, fontSize: 10 }}>ROUTINE MONITORING</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Safety Screening */}
      <SectionCard title="Safety Screening — Required Completion" accent={COLORS.rose}>
        <div style={{ background: '#fef2f2', border: `1px solid #fca5a5`, borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: 12, color: '#991b1b', fontFamily: FONTS.body }}>
          <strong>⚠️ This section is required.</strong> All five questions must be answered before the assessment can be submitted.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {SAFETY_SCREENING.map((question, idx) => {
            const isSensitive = idx >= 3;
            const answer = safety[idx];
            return (
              <div key={idx} style={{
                padding: '12px 14px', borderRadius: 8, border: `1px solid ${isSensitive && answer === true ? COLORS.rose : COLORS.border}`,
                background: isSensitive && answer === true ? '#fff5f5' : COLORS.white,
              }}>
                <div style={{ fontSize: 13, color: COLORS.navy, fontFamily: FONTS.body, marginBottom: 8, fontWeight: isSensitive ? 600 : 400 }}>
                  {idx + 1}. {question}
                  {isSensitive && <span style={{ marginLeft: 8, fontSize: 10, fontWeight: 700, color: COLORS.rose, background: COLORS.roseLight, padding: '1px 6px', borderRadius: 10 }}>SENSITIVE</span>}
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  {['Yes', 'No', 'Prefer not to answer'].map(opt => {
                    const boolVal = opt === 'Yes' ? true : opt === 'No' ? false : null;
                    const isSelected = answer === boolVal;
                    return (
                      <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name={`safety-${idx}`}
                          checked={isSelected}
                          onChange={() => setSafety(prev => ({ ...prev, [idx]: boolVal }))}
                          style={{ accentColor: opt === 'Yes' && isSensitive ? COLORS.rose : COLORS.primary, cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: 12, fontFamily: FONTS.body, color: isSelected && opt === 'Yes' && isSensitive ? COLORS.rose : COLORS.navy, fontWeight: isSelected ? 600 : 400 }}>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
          <button
            onClick={() => setSafetySubmitted(true)}
            disabled={!allAnswered}
            style={{
              padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              fontFamily: FONTS.body, cursor: allAnswered ? 'pointer' : 'not-allowed',
              border: 'none', background: allAnswered ? COLORS.navy : COLORS.border,
              color: COLORS.white, opacity: allAnswered ? 1 : 0.6,
            }}
          >
            {safetySubmitted ? 'Screening Recorded ✓' : 'Record Safety Screening'}
          </button>
          {!allAnswered && (
            <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, alignSelf: 'center' }}>
              {SAFETY_SCREENING.filter((_, i) => safety[i] === null || safety[i] === undefined).length} question(s) remaining
            </span>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
