import { ArrowUpRight } from 'lucide-react';
import { colors, typography } from '@/design-system/tokens';
import { formatMetricValue } from '@/lib/formatters';

type StatusTone = 'success' | 'warning' | 'critical' | 'info';

const toneMap: Record<StatusTone, string> = {
  success: colors.semantic.success,
  warning: colors.semantic.warning,
  critical: colors.semantic.critical,
  info: colors.core.actionBlue,
};

export default function KpiCard({
  label,
  value,
  comparison,
  tone = 'info',
  onClick,
}: {
  label: string;
  value: string;
  comparison?: string;
  tone?: StatusTone;
  onClick: () => void;
}) {
  const accent = toneMap[tone];
  const displayValue = formatMetricValue(label, value);
  const displayComparison = comparison ? formatMetricValue(label, comparison) : undefined;
  return (
    <button
      type="button"
      className="ci-focus-visible"
      onClick={onClick}
      aria-label={`View details for ${label}`}
      style={{
        width: '100%',
        textAlign: 'left',
        background: '#fff',
        border: `1px solid ${colors.core.border}`,
        borderRadius: 12,
        padding: '22px 24px',
        position: 'relative',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = `0 4px 16px ${accent}22`;
        e.currentTarget.style.borderColor = colors.core.actionBlue;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = colors.core.border;
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: accent }} />
      <div style={{ ...typography.kpiLabel, color: colors.core.metadataText }}>{label}</div>
      <div className="ci-metric-value" style={{ ...typography.kpiValue, marginTop: 8, color: colors.core.primaryNavy }}>{displayValue}</div>
      {displayComparison && (
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: colors.core.secondaryText }}>
          <ArrowUpRight size={14} />
          <span>{displayComparison}</span>
        </div>
      )}
      <div style={{ marginTop: 10, fontSize: 11, color: colors.core.metadataText }}>View details</div>
    </button>
  );
}
