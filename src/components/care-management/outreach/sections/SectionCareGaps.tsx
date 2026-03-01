import { useState } from 'react';
import { CheckCircle, Circle, AlertTriangle } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';

interface Props { patient: CMDemoPatient; }

export function SectionCareGaps({ patient }: Props) {
  const [addressed, setAddressed] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const gaps = patient.qualityGaps;
  const openGaps = gaps.filter(g => g.status === 'Open');
  const pendingGaps = gaps.filter(g => g.status === 'Pending');
  const closedGaps = gaps.filter(g => g.status === 'Closed');

  const addressedCount = Object.values(addressed).filter(Boolean).length;

  const urgencyColor = (days: number) => {
    if (days <= 0) return { bg: '#fde0dc', text: '#c43a2e', label: 'OVERDUE' };
    if (days <= 7) return { bg: '#fde0dc', text: '#c43a2e', label: `${days}d` };
    if (days <= 30) return { bg: '#fdf0cc', text: '#c08a20', label: `${days}d` };
    return { bg: '#d0f0ed', text: '#086e62', label: `${days}d` };
  };

  const programColor = (prog: string) => {
    const map: Record<string, { bg: string; text: string }> = {
      'HEDIS':  { bg: '#d4e8f5', text: '#032d4a' },
      'Stars':  { bg: '#ede9fe', text: '#6C2BD9' },
      'MSSP':   { bg: '#cffafe', text: '#0e7490' },
      'MIPS':   { bg: '#fdf0cc', text: '#c08a20' },
      'CAHPS':  { bg: '#d0f0ed', text: '#086e62' },
    };
    return map[prog] ?? { bg: '#eef2f5', text: '#7b8fa0' };
  };

  const renderGapRow = (gap: typeof gaps[0]) => {
    const uc = urgencyColor(gap.daysLeft);
    const pc = programColor(gap.program);
    const isAddressed = !!addressed[gap.measure];

    return (
      <div
        key={gap.measure}
        style={{
          background: isAddressed ? '#e6f5f3' : COLORS.white,
          border: `1px solid ${isAddressed ? COLORS.emerald : gap.daysLeft <= 30 && gap.status === 'Open' ? '#fca5a5' : COLORS.border}`,
          borderRadius: 10, padding: '14px 16px', marginBottom: 10,
          transition: 'all 0.15s',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          {/* Check toggle */}
          <button
            onClick={() => setAddressed(prev => ({ ...prev, [gap.measure]: !prev[gap.measure] }))}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0, marginTop: 2 }}
          >
            {isAddressed
              ? <CheckCircle style={{ width: 20, height: 20, color: COLORS.emerald }} />
              : <Circle style={{ width: 20, height: 20, color: COLORS.border }} />
            }
          </button>

          {/* Gap details */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{
                fontSize: 13, fontWeight: 600, color: isAddressed ? '#065f46' : COLORS.navy, fontFamily: FONTS.body,
                textDecoration: isAddressed ? 'line-through' : 'none',
              }}>
                {gap.measure}
              </span>
              <span style={{ padding: '1px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: pc.bg, color: pc.text }}>
                {gap.program}
              </span>
              <span style={{ padding: '1px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: uc.bg, color: uc.text }}>
                {uc.label}
              </span>
            </div>

            <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 8 }}>
              <strong style={{ color: COLORS.slate }}>Required action:</strong> {gap.action}
              {' · '}
              <strong style={{ color: COLORS.slate }}>Due:</strong> {gap.dueDate}
            </div>

            {/* Note field */}
            {isAddressed && (
              <input
                type="text"
                placeholder="Document action taken (e.g., 'Ordered lab, scheduled with specialist')..."
                value={notes[gap.measure] ?? ''}
                onChange={e => setNotes(prev => ({ ...prev, [gap.measure]: e.target.value }))}
                style={{
                  width: '100%', padding: '7px 10px', fontSize: 12, fontFamily: FONTS.body,
                  border: `1px solid ${COLORS.emerald}`, borderRadius: 6, color: COLORS.navy,
                  background: COLORS.white, boxSizing: 'border-box', outline: 'none',
                }}
              />
            )}
          </div>

          {/* Status badge */}
          <span style={{
            padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: gap.status === 'Open' ? '#fde0dc' : gap.status === 'Pending' ? '#fdf0cc' : '#d0f0ed',
            color: gap.status === 'Open' ? '#c43a2e' : gap.status === 'Pending' ? '#c08a20' : '#086e62',
            whiteSpace: 'nowrap', flexShrink: 0,
          }}>
            {gap.status}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Total Gaps', value: gaps.length, color: COLORS.navy },
          { label: 'Open', value: openGaps.length, color: COLORS.rose },
          { label: 'Pending', value: pendingGaps.length, color: COLORS.amber },
          { label: 'Addressed Today', value: addressedCount, color: COLORS.emerald },
        ].map(kpi => (
          <div key={kpi.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{kpi.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: kpi.color, fontFamily: FONTS.head }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Urgent alert */}
      {openGaps.some(g => g.daysLeft <= 14) && (
        <div style={{
          background: '#fdf0cc', border: `1px solid ${COLORS.amber}`, borderRadius: 8,
          padding: '12px 16px', marginBottom: 14,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <AlertTriangle style={{ width: 18, height: 18, color: COLORS.amber, flexShrink: 0 }} />
          <div style={{ fontSize: 12, color: '#92400e', fontFamily: FONTS.body }}>
            <strong>{openGaps.filter(g => g.daysLeft <= 14).length} gap(s)</strong> closing within 14 days.
            Address these during today's contact if member is reached.
          </div>
        </div>
      )}

      {/* Open gaps */}
      {openGaps.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.rose, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Open Gaps ({openGaps.length})
          </div>
          {openGaps.sort((a, b) => a.daysLeft - b.daysLeft).map(renderGapRow)}
        </div>
      )}

      {/* Pending gaps */}
      {pendingGaps.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.amber, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Pending ({pendingGaps.length})
          </div>
          {pendingGaps.map(renderGapRow)}
        </div>
      )}

      {/* Closed gaps */}
      {closedGaps.length > 0 && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.emerald, fontFamily: FONTS.head, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Closed ({closedGaps.length})
          </div>
          {closedGaps.map(renderGapRow)}
        </div>
      )}
    </div>
  );
}
