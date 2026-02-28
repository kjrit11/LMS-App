import { ChevronRight, ArrowLeft } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { LOB_CONFIG, type LobId } from '@/config/navigation';
import { useAppConfig } from '@/config/AppConfigContext';
import type { Persona, QualityGroup } from '@/types';

interface LobDetailHubProps {
  lobId: LobId;
  persona: Persona;
  onNavigate: (page: string) => void;
}

export default function LobDetailHub({ lobId, persona, onNavigate }: LobDetailHubProps) {
  const { qualityGroups } = useAppConfig();
  const lob = LOB_CONFIG.find((l) => l.id === lobId);

  if (!lob) return null;

  const personaProgIds = persona.qualityPrograms;
  const visibleGroups: (QualityGroup & { programs: { id: string; label: string }[] })[] = qualityGroups
    .map((g) => ({
      ...g,
      programs: g.programs.filter((p) => personaProgIds.includes(p.id)),
    }))
    .filter((g) => g.programs.length > 0 && g.id.startsWith(lob.groupPrefix));

  const Icon = lob.icon;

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
        {/* Back button */}
        <button
          onClick={() => onNavigate('quality-programs')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px 5px 8px',
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            background: COLORS.white,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            color: COLORS.slateLight,
            fontFamily: FONTS.body,
            marginBottom: 16,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#7A7F96';
            e.currentTarget.style.color = COLORS.navy;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = COLORS.border;
            e.currentTarget.style.color = COLORS.slateLight;
          }}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          All Lines of Business
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#F0F1F5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon style={{ width: 22, height: 22, color: '#5A607F' }} />
          </div>
          <div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 2,
              }}
            >
              {lob.label}
            </h1>
            <p style={{ fontSize: 14, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              {visibleGroups.length} {visibleGroups.length === 1 ? 'category' : 'categories'} &middot;{' '}
              {visibleGroups.reduce((s, g) => s + g.programs.length, 0)} programs
            </p>
          </div>
        </div>
      </div>

      {/* Category Group Cards */}
      <div style={{ padding: '28px 40px 60px', maxWidth: 1280 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 20,
          }}
        >
          {visibleGroups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <div
                key={group.id}
                style={{
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 14,
                  background: COLORS.white,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#7A7F9660';
                  e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.border;
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Card header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '16px 20px 12px',
                    borderBottom: `1px solid ${COLORS.borderLight}`,
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: '#F0F1F5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <GroupIcon style={{ width: 18, height: 18, color: '#5A607F' }} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: COLORS.navy,
                        fontFamily: FONTS.head,
                      }}
                    >
                      {group.label}
                    </div>
                    <div style={{ fontSize: 12, color: COLORS.slateLight }}>
                      {group.programs.length} {group.programs.length === 1 ? 'program' : 'programs'}
                    </div>
                  </div>
                </div>

                {/* Program list */}
                <div style={{ padding: '6px 8px' }}>
                  {group.programs.map((prog) => (
                    <button
                      key={prog.id}
                      onClick={() => onNavigate(prog.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        width: '100%',
                        padding: '8px 12px',
                        border: 'none',
                        borderRadius: 8,
                        background: 'transparent',
                        cursor: 'pointer',
                        fontSize: 13,
                        fontWeight: 500,
                        color: COLORS.slate,
                        fontFamily: FONTS.body,
                        textAlign: 'left',
                        transition: 'all 0.12s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#F0F1F5';
                        e.currentTarget.style.color = COLORS.navy;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = COLORS.slate;
                      }}
                    >
                      <span style={{ flex: 1 }}>{prog.label}</span>
                      <ChevronRight
                        style={{ width: 14, height: 14, color: '#B0B4C4', flexShrink: 0 }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
