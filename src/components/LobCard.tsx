import type { ComponentType } from 'react';
import { ChevronRight } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';

interface LobCardProps {
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties }>;
  color: string;
  colorLight: string;
  programCount: number;
  groupCount: number;
  onClick: () => void;
}

export default function LobCard({
  label,
  icon: Icon,
  color,
  colorLight,
  programCount,
  groupCount,
  onClick,
}: LobCardProps) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: '10px 12px',
        border: `1px solid ${COLORS.border}`,
        borderRadius: 10,
        background: COLORS.white,
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.2s ease',
        marginBottom: 4,
        fontFamily: FONTS.body,
        textAlign: 'left',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = color;
        e.currentTarget.style.boxShadow = `0 2px 8px ${color}18`;
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = COLORS.border;
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: color,
        }}
      />

      {/* Icon circle */}
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: colorLight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon style={{ width: 16, height: 16, color }} />
      </div>

      {/* Label + counts */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: COLORS.navy,
            fontFamily: FONTS.head,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: 11,
            color: COLORS.slateLight,
            marginTop: 1,
          }}
        >
          {groupCount} {groupCount === 1 ? 'group' : 'groups'} &middot; {programCount} programs
        </div>
      </div>

      {/* Right arrow */}
      <ChevronRight
        style={{ width: 14, height: 14, color: '#7A7F96', flexShrink: 0 }}
      />
    </button>
  );
}
