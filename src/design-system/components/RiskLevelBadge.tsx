import { colors } from '@/design-system/tokens';

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';

const MAP: Record<RiskLevel, { bg: string; fg: string; label: string }> = {
  critical: { bg: colors.semanticSurface.criticalSurface, fg: colors.semantic.critical, label: 'Critical' },
  high: { bg: '#fee2e2', fg: '#b91c1c', label: 'High' },
  medium: { bg: colors.semanticSurface.warningSurface, fg: '#b45309', label: 'Medium' },
  low: { bg: '#e2e8f0', fg: '#334155', label: 'Low' },
  info: { bg: colors.semanticSurface.infoSurface, fg: colors.semantic.info, label: 'Info' },
};

export default function RiskLevelBadge({ level }: { level: RiskLevel }) {
  const token = MAP[level];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 22,
        padding: '0 10px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
        background: token.bg,
        color: token.fg,
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
      }}
    >
      {token.label}
    </span>
  );
}
