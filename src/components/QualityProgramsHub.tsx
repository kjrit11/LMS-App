import { COLORS, FONTS } from '@/config/tokens';
import { LOB_CONFIG } from '@/config/navigation';
import { useAppConfig } from '@/config/AppConfigContext';
import type { Persona } from '@/types';

interface QualityProgramsHubProps {
  persona: Persona;
  onNavigate: (page: string) => void;
}

export default function QualityProgramsHub({ persona, onNavigate }: QualityProgramsHubProps) {
  const { qualityGroups } = useAppConfig();
  const personaProgIds = persona.qualityPrograms;

  // Filter groups by persona visibility
  const visibleGroups = qualityGroups
    .map((g) => ({
      ...g,
      programs: g.programs.filter((p) => personaProgIds.includes(p.id)),
    }))
    .filter((g) => g.programs.length > 0);

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: COLORS.bg }}>
      {/* Header */}
      <div
        style={{
          padding: '32px 40px 24px',
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <div style={{ width: 6, height: 6, borderRadius: 3, background: '#7A7F96' }} />
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#7A7F96',
              fontFamily: FONTS.body,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Quality Programs
          </span>
        </div>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 800,
            color: COLORS.navy,
            fontFamily: FONTS.head,
            marginBottom: 4,
          }}
        >
          Lines of Business
        </h1>
        <p style={{ fontSize: 14, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          Select a line of business to explore quality programs, measures, and performance dashboards.
        </p>
      </div>

      {/* LOB Cards Grid */}
      <div style={{ padding: '28px 40px 60px', maxWidth: 1280 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 20,
          }}
        >
          {LOB_CONFIG.map((lob) => {
            const lobGroups = visibleGroups.filter((g) =>
              g.id.startsWith(lob.groupPrefix)
            );
            if (lobGroups.length === 0) return null;
            const totalPrograms = lobGroups.reduce(
              (sum, g) => sum + g.programs.length,
              0
            );
            const Icon = lob.icon;

            return (
              <button
                key={lob.id}
                onClick={() => onNavigate(`lob-${lob.id}`)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 0,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 14,
                  background: COLORS.white,
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                  textAlign: 'left',
                  fontFamily: FONTS.body,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#7A7F96';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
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
                    height: 4,
                    background: '#B0B4C4',
                  }}
                />

                <div style={{ padding: '20px 24px' }}>
                  {/* Icon + Label row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: '#F0F1F5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon style={{ width: 24, height: 24, color: '#5A607F' }} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 800,
                          color: COLORS.navy,
                          fontFamily: FONTS.head,
                        }}
                      >
                        {lob.label}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          color: COLORS.slateLight,
                          marginTop: 2,
                        }}
                      >
                        {lobGroups.length} {lobGroups.length === 1 ? 'category' : 'categories'} &middot; {totalPrograms} programs
                      </div>
                    </div>
                  </div>

                  {/* Category list preview */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {lobGroups.slice(0, 4).map((group) => (
                      <span
                        key={group.id}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: '#5A607F',
                          background: '#F0F1F5',
                          padding: '3px 10px',
                          borderRadius: 20,
                          fontFamily: FONTS.body,
                        }}
                      >
                        {group.label}
                      </span>
                    ))}
                    {lobGroups.length > 4 && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: COLORS.slateLight,
                          background: '#F0F1F5',
                          padding: '3px 10px',
                          borderRadius: 20,
                          fontFamily: FONTS.body,
                        }}
                      >
                        +{lobGroups.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
