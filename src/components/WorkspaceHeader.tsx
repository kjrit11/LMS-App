import { COLORS, FONTS } from '@/config/tokens';
import type { ReactNode } from 'react';

interface WorkspaceHeaderProps {
  title: string;
  description?: string;
  contextControl?: ReactNode;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
}

export default function WorkspaceHeader({ title, description, contextControl, primaryAction, secondaryAction }: WorkspaceHeaderProps) {
  return (
    <section
      style={{
        background: COLORS.white,
        borderBottom: `1px solid ${COLORS.border}`,
        padding: '14px 20px 12px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 14,
        flexShrink: 0,
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontFamily: FONTS.head,
            fontSize: 20,
            fontWeight: 800,
            color: COLORS.navy,
            lineHeight: 1.2,
          }}
        >
          {title}
        </h1>
        {description && (
          <p
            style={{
              margin: '4px 0 0',
              fontFamily: FONTS.body,
              fontSize: 13,
              color: COLORS.slateLight,
              lineHeight: 1.35,
            }}
          >
            {description}
          </p>
        )}
        {contextControl && (
          <div style={{ marginTop: 8 }}>
            {contextControl}
          </div>
        )}
      </div>
      {(primaryAction || secondaryAction) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {secondaryAction}
          {primaryAction}
        </div>
      )}
    </section>
  );
}
