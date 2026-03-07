import { ArrowUpRight } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { formatMetricValue } from '@/lib/formatters';
import type { KpiData } from '@/types';

interface KpiCardProps extends KpiData {
  delay: number;
  onClick?: () => void;
  dataTestId?: string;
}

export default function KpiCard({ label, value, prev, icon: Icon, trend, suffix, color, delay, onClick, dataTestId }: KpiCardProps) {
  const displayValue = formatMetricValue(label, value, { suffix });
  const displayPrev = formatMetricValue(label, prev, { suffix });
  const isPositiveTrend =
    (trend === 'up' && !label.includes('Below') && !label.includes('Risk') && !label.includes('Suspected')) ||
    (trend === 'down' &&
      (label.includes('MLR') ||
        label.includes('Medical Loss') ||
        label.includes('PMPM') ||
        label.includes('Below') ||
        label.includes('Latency') ||
        label.includes('Suspected')));

  return (
    <div
      data-testid={dataTestId}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `View details for ${label}` : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter') onClick(); } : undefined}
      style={{
        background: COLORS.white,
        borderRadius: 12,
        padding: '22px 24px',
        border: `1px solid ${COLORS.border}`,
        position: 'relative',
        overflow: 'hidden',
        animation: `fadeSlideUp 0.5s ease ${delay}ms both`,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = color;
          e.currentTarget.style.boxShadow = `0 4px 16px ${color}18`;
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = COLORS.border;
          e.currentTarget.style.boxShadow = 'none';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: color }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p
            style={{
              fontSize: 12,
              color: COLORS.slateLight,
              fontFamily: FONTS.body,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: 8,
            }}
          >
            {label}
          </p>
          <p
            data-testid={dataTestId ? `${dataTestId}-value` : undefined}
            className="ci-metric-value"
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: COLORS.navy,
              fontFamily: FONTS.head,
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {displayValue}
            <span style={{ fontSize: 16, fontWeight: 500, color: COLORS.slateLight }}>{suffix}</span>
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}>
            <ArrowUpRight
              style={{
                width: 14,
                height: 14,
                color: isPositiveTrend ? COLORS.emerald : COLORS.rose,
                transform: isPositiveTrend ? 'none' : 'rotate(90deg)',
              }}
            />
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: isPositiveTrend ? COLORS.emerald : COLORS.rose,
                fontFamily: FONTS.body,
              }}
            >
              vs prior: {displayPrev}
            </span>
          </div>
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: color + '12',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon style={{ width: 22, height: 22, color }} />
        </div>
      </div>
      {/* Click hint */}
      {onClick && (
        <div
            style={{
              position: 'absolute',
              bottom: 8,
              right: 12,
              fontSize: 11,
              color: COLORS.slateLight,
              fontFamily: FONTS.body,
              opacity: 0.5,
          }}
        >
          Click to drill →
        </div>
      )}
    </div>
  );
}
