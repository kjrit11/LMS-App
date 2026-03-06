import type { ComponentType, ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { colors } from '@/design-system/tokens';

type AlertVariant = 'success' | 'warning' | 'critical' | 'info';

const VARIANT_META: Record<AlertVariant, { bg: string; fg: string; icon: ComponentType<{ size?: number }> }> = {
  success: { bg: colors.semanticSurface.successSurface, fg: colors.semantic.success, icon: CheckCircle2 },
  warning: { bg: colors.semanticSurface.warningSurface, fg: colors.semantic.warning, icon: AlertTriangle },
  critical: { bg: colors.semanticSurface.criticalSurface, fg: colors.semantic.critical, icon: AlertCircle },
  info: { bg: colors.semanticSurface.infoSurface, fg: colors.semantic.info, icon: Info },
};

export default function AlertBanner({
  variant,
  title,
  description,
  action,
}: {
  variant: AlertVariant;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const meta = VARIANT_META[variant];
  const Icon = meta.icon;

  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 12,
        borderRadius: 10,
        border: `1px solid ${meta.fg}33`,
        background: meta.bg,
        padding: '10px 12px',
      }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <Icon size={16} />
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: meta.fg }}>{title}</div>
          <div style={{ fontSize: 12, lineHeight: 1.45, color: '#334155' }}>{description}</div>
        </div>
      </div>
      {action}
    </div>
  );
}
