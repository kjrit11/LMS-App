import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { COLORS, FONTS } from '@/config/tokens';

interface UtilityHeaderProps {
  environmentLabel?: string;
  onSignOut?: () => void;
  leftControl?: ReactNode;
  rightContent?: ReactNode;
  signOutTestId?: string;
}

export default function UtilityHeader({ environmentLabel, onSignOut, leftControl, rightContent, signOutTestId = 'utility-signout-button' }: UtilityHeaderProps) {
  return (
    <header
      style={{
        height: 60,
        borderBottom: `1px solid ${COLORS.border}`,
        background: 'rgba(255,255,255,0.94)',
        backdropFilter: 'blur(14px)',
        position: 'sticky',
        top: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 18px 0 16px',
        flexShrink: 0,
        zIndex: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {leftControl}
        <img
          src="/careinmotion-logo.svg"
          alt="CareInMotion"
          style={{ width: 28, height: 28, borderRadius: 7, flexShrink: 0 }}
        />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: FONTS.head, fontWeight: 800, color: COLORS.navy, fontSize: 16, lineHeight: 1.15 }}>
            CareInMotion
          </div>
          {environmentLabel && (
            <div style={{ fontFamily: FONTS.body, fontSize: 11, color: COLORS.slateLight, marginTop: 1 }}>
              {environmentLabel}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {rightContent}
        {onSignOut && (
          <button
            data-testid={signOutTestId}
            onClick={onSignOut}
            style={{
              background: 'none',
              border: `1px solid ${COLORS.border}`,
              borderRadius: 8,
              color: COLORS.slate,
              cursor: 'pointer',
              fontFamily: FONTS.body,
              fontSize: 12.5,
              fontWeight: 600,
              padding: '6px 10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f8fafc';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = COLORS.border;
            }}
          >
            <LogOut size={13} />
            Sign Out
          </button>
        )}
      </div>
    </header>
  );
}
