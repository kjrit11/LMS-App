import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { formatChartNumericValue, formatMetricValue } from '@/lib/formatters';
import type { ProgressItem, AlertItem, ActivityItem, DonutConfig } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   PROGRESS BAR ROW
   ═══════════════════════════════════════════════════════════════ */
export function ProgressRow({ items, delay }: { items: ProgressItem[]; delay: number }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.min(items.length, 4)}, 1fr)`,
        gap: 20,
        marginBottom: 28,
        animation: `fadeSlideUp 0.5s ease ${delay}ms both`,
      }}
    >
      {items.map((item, i) => {
        const pct = Math.min((item.value / item.target) * 100, 100);
        const isComplete = item.value >= item.target;
        const displayValue = formatMetricValue(item.label, String(item.value), { suffix: item.suffix });
        const displayTarget = formatMetricValue(item.label, String(item.target), { suffix: item.suffix });
        return (
          <div
            key={i}
            style={{
              background: COLORS.white,
              borderRadius: 12,
              padding: '18px 20px',
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                {item.label}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: isComplete ? COLORS.emerald : item.color, fontFamily: FONTS.body }}>
                {displayValue} / {displayTarget}
              </span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: '#eef2f5', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  borderRadius: 3,
                  background: isComplete ? COLORS.emerald : item.color,
                  width: `${pct}%`,
                  transition: 'width 0.8s ease',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <span style={{ fontSize: 11, color: '#7b8fa0', fontFamily: FONTS.body }}>
                {pct.toFixed(0)}% complete
              </span>
              {isComplete && (
                <span style={{ fontSize: 11, color: COLORS.emerald, fontWeight: 600, fontFamily: FONTS.body }}>
                  Target met
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ALERT BANNERS
   ═══════════════════════════════════════════════════════════════ */
const ALERT_CONFIG = {
  positive: { icon: CheckCircle2, bg: '#e6f5f3', border: '#a3e8e0', color: COLORS.emerald },
  negative: { icon: XCircle, bg: '#fef2f0', border: '#fcd0cc', color: COLORS.rose },
  warning:  { icon: AlertTriangle, bg: '#fef8e8', border: '#f5d87a', color: COLORS.amber },
  info:     { icon: Info, bg: '#EFF6FF', border: '#3B82F6', color: COLORS.blue },
};

export function AlertBanners({ alerts, delay }: { alerts: AlertItem[]; delay: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24, animation: `fadeSlideUp 0.5s ease ${delay}ms both` }}>
      {alerts.map((alert, i) => {
        const cfg = ALERT_CONFIG[alert.type];
        const Icon = cfg.icon;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 10,
              background: cfg.bg,
              border: `1px solid ${cfg.border}`,
            }}
          >
            <Icon style={{ width: 18, height: 18, color: cfg.color, flexShrink: 0, marginTop: 1 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 2 }}>
                {alert.title}
              </div>
              <div style={{ fontSize: 12, color: COLORS.slate, fontFamily: FONTS.body, lineHeight: 1.5 }}>
                {alert.message}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ACTIVITY FEED
   ═══════════════════════════════════════════════════════════════ */
export function ActivityFeed({ activities, delay }: { activities: ActivityItem[]; delay: number }) {
  return (
    <div
      style={{
        background: COLORS.white,
        borderRadius: 12,
        padding: '20px 24px',
        border: `1px solid ${COLORS.border}`,
        animation: `fadeSlideUp 0.5s ease ${delay}ms both`,
        marginBottom: 28,
      }}
    >
      <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 16 }}>
        Recent Activity
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {activities.map((act, i) => {
          const Icon = act.icon;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: '10px 0',
                borderBottom: i < activities.length - 1 ? `1px solid ${COLORS.borderLight}` : 'none',
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: act.color + '15',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon style={{ width: 16, height: 16, color: act.color }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.body }}>
                  {act.label}
                </div>
                <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 1 }}>
                  {act.detail}
                </div>
              </div>
              <span style={{ fontSize: 11, color: '#7b8fa0', fontFamily: FONTS.body, flexShrink: 0, marginTop: 2 }}>
                {act.time}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DONUT CHART ROW
   ═══════════════════════════════════════════════════════════════ */
const tooltipStyle = {
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 12,
  fontFamily: FONTS.body,
};

export function DonutRow({ donuts, delay, onDonutClick, testIdPrefix = 'dashboard-donut-card' }: { donuts: DonutConfig[]; delay: number; onDonutClick?: (index: number) => void; testIdPrefix?: string }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.min(donuts.length, 3)}, 1fr)`,
        gap: 20,
        marginBottom: 28,
        animation: `fadeSlideUp 0.5s ease ${delay}ms both`,
      }}
    >
      {donuts.map((donut, i) => {
        const clickable = onDonutClick !== undefined;
        const displayCenterValue = donut.centerValue && donut.centerLabel
          ? formatMetricValue(`${donut.title} ${donut.centerLabel}`, donut.centerValue)
          : donut.centerValue;
        return (
        <div
          key={i}
          data-testid={`${testIdPrefix}-${i}`}
          onClick={clickable ? () => onDonutClick(i) : undefined}
          role={clickable ? 'button' : undefined}
          tabIndex={clickable ? 0 : undefined}
          onKeyDown={clickable ? (e) => { if (e.key === 'Enter') onDonutClick(i); } : undefined}
          style={{
            background: COLORS.white,
            borderRadius: 12,
            padding: '20px 24px',
            border: `1px solid ${COLORS.border}`,
            cursor: clickable ? 'pointer' : 'default',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            if (clickable) {
              e.currentTarget.style.borderColor = COLORS.slate;
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(51,65,85,0.08)';
            }
          }}
          onMouseLeave={(e) => {
            if (clickable) {
              e.currentTarget.style.borderColor = COLORS.border;
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
              {donut.title}
            </h3>
            {clickable && (
              <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, opacity: 0.5 }}>
                Click to drill →
              </span>
            )}
          </div>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={donut.segments}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {donut.segments.map((seg, j) => (
                    <Cell key={j} fill={seg.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, name: string) => [formatChartNumericValue(donut.title, name || '', value), name]}
                />
              </PieChart>
            </ResponsiveContainer>
            {donut.centerLabel && (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1 }}>
                  <span data-testid={`${testIdPrefix}-${i}-center-value`}>{displayCenterValue}</span>
                </div>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 2 }}>
                  {donut.centerLabel}
                </div>
              </div>
            )}
          </div>
          {/* Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 4 }}>
            {donut.segments.map((seg, j) => (
              <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: seg.color }} />
                <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                  {seg.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
      })}
    </div>
  );
}
