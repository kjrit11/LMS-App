import { useState } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { ADL_ACTIVITIES, ADL_STATUS_OPTIONS, HEALTH_LITERACY_ITEMS } from '@/config/clinicalConstants';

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

const ADL_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  'Independent': { bg: COLORS.emeraldLight, text: '#086e62' },
  'Assisted':    { bg: '#fdf0cc',            text: '#c08a20' },
  'Dependent':   { bg: COLORS.roseLight,     text: COLORS.rose },
  'N/A':         { bg: '#eef2f5',            text: COLORS.slateLight },
};

export function SectionFunctional({ patient }: Props) {
  const [adlStatus, setAdlStatus] = useState<Record<string, string>>(patient.adlStatus);
  const [literacy, setLiteracy] = useState<Record<number, boolean>>(patient.healthLiteracy);

  const dependentCount  = Object.values(adlStatus).filter(v => v === 'Dependent').length;
  const assistedCount   = Object.values(adlStatus).filter(v => v === 'Assisted').length;
  const independentCount = Object.values(adlStatus).filter(v => v === 'Independent').length;
  const literacyScore   = Object.values(literacy).filter(Boolean).length;

  return (
    <div>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Independent ADLs', value: independentCount, color: COLORS.emerald },
          { label: 'Assisted ADLs',    value: assistedCount,    color: COLORS.amber },
          { label: 'Dependent ADLs',   value: dependentCount,   color: dependentCount > 0 ? COLORS.rose : COLORS.emerald },
          { label: 'Health Literacy',  value: `${literacyScore}/${HEALTH_LITERACY_ITEMS.length}`, color: literacyScore >= 4 ? COLORS.emerald : literacyScore >= 2 ? COLORS.amber : COLORS.rose },
        ].map(k => (
          <div key={k.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', fontFamily: FONTS.body, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: k.color, fontFamily: FONTS.head }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* ADL Table */}
      <SectionCard title="Activities of Daily Living (ADLs)" accent="#7c3aed">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: COLORS.navy }}>
                <th style={{ padding: '8px 14px', textAlign: 'left', color: COLORS.white, fontSize: 11, fontWeight: 700 }}>Activity</th>
                {ADL_STATUS_OPTIONS.map(s => (
                  <th key={s} style={{ padding: '8px 14px', textAlign: 'center', color: COLORS.white, fontSize: 11, fontWeight: 700 }}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ADL_ACTIVITIES.map((activity, i) => {
                const current = adlStatus[activity] ?? 'Independent';
                const c = ADL_STATUS_COLORS[current];
                return (
                  <tr key={activity} style={{ background: i % 2 === 0 ? COLORS.white : '#F8F9FC' }}>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.body }}>
                      {activity}
                    </td>
                    {ADL_STATUS_OPTIONS.map(opt => (
                      <td key={opt} style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                          <input
                            type="radio"
                            name={activity}
                            value={opt}
                            checked={current === opt}
                            onChange={() => setAdlStatus(prev => ({ ...prev, [activity]: opt }))}
                            style={{ accentColor: c.text, width: 16, height: 16, cursor: 'pointer' }}
                          />
                        </label>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 12, padding: '10px 14px', background: '#eef2f5', borderRadius: 8, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {ADL_STATUS_OPTIONS.map(s => {
            const c = ADL_STATUS_COLORS[s];
            const count = Object.values(adlStatus).filter(v => v === s).length;
            return (
              <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: FONTS.body }}>
                <span style={{ padding: '2px 8px', borderRadius: 20, background: c.bg, color: c.text, fontWeight: 700, fontSize: 11 }}>{s}</span>
                <span style={{ color: COLORS.slate }}>{count}</span>
              </span>
            );
          })}
        </div>
      </SectionCard>

      {/* Health Literacy */}
      <SectionCard title="Health Literacy Assessment" accent={COLORS.primary}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {HEALTH_LITERACY_ITEMS.map((item, idx) => (
            <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', padding: '8px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: literacy[idx] ? COLORS.emeraldLight : COLORS.white }}>
              <input
                type="checkbox"
                checked={!!literacy[idx]}
                onChange={e => setLiteracy(prev => ({ ...prev, [idx]: e.target.checked }))}
                style={{ width: 16, height: 16, accentColor: COLORS.emerald, cursor: 'pointer', flexShrink: 0 }}
              />
              <span style={{ fontSize: 13, color: COLORS.navy, fontFamily: FONTS.body }}>{item}</span>
              {literacy[idx] && <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 700, color: '#086e62' }}>Confirmed ✓</span>}
            </label>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          Score: <strong style={{ color: COLORS.navy }}>{literacyScore} / {HEALTH_LITERACY_ITEMS.length}</strong>
          {literacyScore < 3 && <span style={{ marginLeft: 8, color: COLORS.amber }}>⚠️ Health literacy support recommended</span>}
        </div>
      </SectionCard>
    </div>
  );
}
