import { ChevronRight } from 'lucide-react';
import { colors } from '@/design-system/tokens';

export default function CohortCard({
  name,
  subtitle,
  stats,
  onClick,
}: {
  name: string;
  subtitle: string;
  stats: Array<{ label: string; value: string | number }>;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="ci-focus-visible"
      onClick={onClick}
      style={{
        width: '100%',
        textAlign: 'left',
        background: '#fff',
        border: `1px solid ${colors.core.border}`,
        borderRadius: 12,
        padding: 16,
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: colors.core.primaryNavy }}>{name}</div>
          <div style={{ marginTop: 3, fontSize: 12, color: colors.core.metadataText }}>{subtitle}</div>
        </div>
        <ChevronRight size={16} color={colors.core.metadataText} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(stats.length, 1)}, minmax(0,1fr))`, gap: 8, marginTop: 12 }}>
        {stats.map((stat) => (
          <div key={stat.label}>
            <div style={{ fontSize: 11, color: colors.core.metadataText, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{stat.label}</div>
            <div className="ci-metric-value" style={{ marginTop: 2, fontSize: 18, fontWeight: 700, color: colors.core.primaryNavy }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>
    </button>
  );
}
