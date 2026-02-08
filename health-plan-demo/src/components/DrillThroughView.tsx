import { ArrowLeft, CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { RenderChart } from './ChartCard';
import type { DrillDetail, DrillInsight } from '@/types';

function InsightBadge({ insight }: { insight: DrillInsight }) {
  const config = {
    positive: { icon: CheckCircle2, color: COLORS.emerald, bg: COLORS.emeraldLight },
    negative: { icon: XCircle, color: COLORS.rose, bg: COLORS.roseLight },
    warning: { icon: AlertTriangle, color: COLORS.amber, bg: COLORS.amberLight },
    neutral: { icon: Info, color: COLORS.blue, bg: COLORS.blueLight },
  }[insight.type];
  const Icon = config.icon;

  return (
    <div
      style={{
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
        padding: '12px 16px',
        borderRadius: 10,
        background: config.bg + '60',
        border: `1px solid ${config.color}20`,
      }}
    >
      <Icon style={{ width: 16, height: 16, color: config.color, flexShrink: 0, marginTop: 1 }} />
      <span style={{ fontSize: 13, color: COLORS.slate, fontFamily: FONTS.body, lineHeight: 1.5 }}>
        {insight.text}
      </span>
    </div>
  );
}

interface DrillThroughViewProps {
  detail: DrillDetail;
  onBack: () => void;
}

export default function DrillThroughView({ detail, onBack }: DrillThroughViewProps) {
  if (!detail) {
    onBack();
    return null;
  }

  const tableHeaders = detail.breakdownTable?.headers ?? [];
  const tableRows = detail.breakdownTable?.rows ?? [];

  const statusColor = (val: string | number) => {
    const s = String(val).toLowerCase();
    const map: Record<string, string> = {
      above: COLORS.emerald, passing: COLORS.emerald, met: COLORS.emerald, done: COLORS.emerald,
      'on-track': COLORS.emerald, exceeding: COLORS.emerald, 'above-target': COLORS.emerald, active: COLORS.emerald,
      improving: COLORS.emerald, complete: COLORS.blue, 'on-target': COLORS.blue, stable: COLORS.blue,
      'at-risk': COLORS.amber, 'low-risk': COLORS.blue, flat: COLORS.amber, retraining: COLORS.amber,
      breached: COLORS.rose, declining: COLORS.rose, priority: COLORS.rose, critical: COLORS.rose,
      high: COLORS.amber, medium: COLORS.blue,
    };
    return map[s] || null;
  };

  const isStatusColumn = (header: string) => {
    const lower = header.toLowerCase();
    return ['status', 'trend', 'priority', 'sla status', 'outreach status'].includes(lower);
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: COLORS.bg }}>
      {/* ── Header ── */}
      <div
        style={{
          padding: '24px 40px',
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <button
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            background: COLORS.white,
            cursor: 'pointer',
            fontSize: 13,
            fontFamily: FONTS.body,
            fontWeight: 500,
            color: COLORS.slateLight,
            marginBottom: 16,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = detail.color;
            e.currentTarget.style.color = detail.color;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = COLORS.border;
            e.currentTarget.style.color = COLORS.slateLight;
          }}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          Back to Dashboard
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <div style={{ width: 4, height: 28, borderRadius: 2, background: detail.color }} />
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 2,
              }}
            >
              {detail.title}
            </h1>
            <p style={{ fontSize: 13, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              {detail.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ padding: '24px 40px 60px', maxWidth: 1280 }}>
        {/* Summary Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.min(detail.summaryCards.length, 4)}, 1fr)`,
            gap: 16,
            marginBottom: 24,
          }}
        >
          {detail.summaryCards.map((card, i) => (
            <div
              key={card.label}
              style={{
                background: COLORS.white,
                borderRadius: 10,
                padding: '16px 20px',
                border: `1px solid ${COLORS.border}`,
                animation: `fadeSlideUp 0.4s ease ${80 + i * 60}ms both`,
              }}
            >
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: COLORS.slateLight,
                  fontFamily: FONTS.body,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: 4,
                }}
              >
                {card.label}
              </p>
              <p
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.navy,
                  fontFamily: FONTS.head,
                  lineHeight: 1.1,
                }}
              >
                {card.value}
              </p>
              {card.subtext && (
                <p
                  style={{
                    fontSize: 11,
                    color: COLORS.slateLight,
                    fontFamily: FONTS.body,
                    marginTop: 4,
                  }}
                >
                  {card.subtext}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Chart (optional) */}
        {detail.chart && (
          <div
            style={{
              background: COLORS.white,
              borderRadius: 12,
              padding: '20px 24px',
              border: `1px solid ${COLORS.border}`,
              marginBottom: 24,
              animation: 'fadeSlideUp 0.4s ease 300ms both',
            }}
          >
            <h3
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 20,
              }}
            >
              {detail.chart.title}
            </h3>
            <RenderChart chart={detail.chart} />
          </div>
        )}

        {/* Breakdown Table */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: 12,
            padding: '20px 24px',
            border: `1px solid ${COLORS.border}`,
            marginBottom: 24,
            animation: 'fadeSlideUp 0.4s ease 400ms both',
          }}
        >
          <h3
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: COLORS.navy,
              fontFamily: FONTS.head,
              marginBottom: 16,
            }}
          >
            Detailed Breakdown
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontFamily: FONTS.body,
                fontSize: 13,
              }}
            >
              <thead>
                <tr>
                  {tableHeaders.map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: 'left',
                        padding: '8px 12px',
                        fontSize: 11,
                        fontWeight: 700,
                        color: COLORS.slateLight,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: `2px solid ${COLORS.border}`,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, ri) => (
                  <tr key={ri} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                    {tableHeaders.map((h, ci) => {
                      const val = row[h];
                      const sc = isStatusColumn(h) ? statusColor(val) : null;
                      return (
                        <td
                          key={h}
                          style={{
                            padding: '10px 12px',
                            color: ci === 0 ? COLORS.navy : COLORS.slate,
                            fontWeight: ci === 0 ? 600 : 400,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {sc ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 10px',
                                borderRadius: 20,
                                fontSize: 11,
                                fontWeight: 600,
                                background: sc + '18',
                                color: sc,
                              }}
                            >
                              {String(val)}
                            </span>
                          ) : (
                            String(val ?? '')
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Insights */}
        {detail.insights && detail.insights.length > 0 && (
          <div
            style={{
              animation: 'fadeSlideUp 0.4s ease 500ms both',
            }}
          >
            <h3
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 12,
              }}
            >
              Key Insights
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {detail.insights.map((insight, i) => (
                <InsightBadge key={i} insight={insight} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
