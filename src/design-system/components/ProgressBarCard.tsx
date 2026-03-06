import { colors } from '@/design-system/tokens';

function colorByPercent(value: number): string {
  if (value >= 90) return colors.semantic.success;
  if (value >= 70) return colors.core.actionBlue;
  if (value >= 50) return colors.semantic.warning;
  return colors.semantic.critical;
}

export default function ProgressBarCard({
  title,
  actual,
  target,
  onClick,
}: {
  title: string;
  actual: number;
  target: number;
  onClick?: () => void;
}) {
  const pct = target <= 0 ? 0 : Math.min(100, Math.round((actual / target) * 100));
  const fill = colorByPercent(pct);

  return (
    <div
      className="ci-card-surface ci-focus-visible"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter') onClick(); } : undefined}
      style={{
        padding: '16px 18px',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 700, color: colors.core.secondaryText, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {title}
      </div>
      <div className="ci-metric-value" style={{ marginTop: 8, fontSize: 28, fontWeight: 700, color: colors.core.primaryNavy }}>
        {pct}%
      </div>
      <div style={{ marginTop: 10, height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: fill, transition: 'width 0.25s ease' }} />
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: colors.core.metadataText }}>
        Actual <span className="ci-numeric" style={{ fontWeight: 700 }}>{actual}</span> of <span className="ci-numeric" style={{ fontWeight: 700 }}>{target}</span>
      </div>
    </div>
  );
}
