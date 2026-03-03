import { useState, useEffect, type ComponentType } from 'react';
import { ChevronRight, ChevronLeft, Search, LogOut } from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES, DEFAULT_PERSONA_THEME } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';
import { LOB_CONFIG } from '@/config/navigation';
import type { Persona } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   INTERNAL SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */

interface NavBtnProps {
  icon: ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  active: boolean;
  onClick: () => void;
  depth?: number;
  hasChevron?: boolean;
  isOpen?: boolean;
  collapsed?: boolean;
  accentColor: string;
}

function NavBtn({ icon: Icon, label, active, onClick, depth = 0, hasChevron, isOpen, collapsed, accentColor }: NavBtnProps) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: `8px 12px 8px ${collapsed ? 12 : 12 + depth * 16}px`,
        border: 'none',
        cursor: 'pointer',
        borderRadius: 8,
        fontSize: depth > 0 ? 13 : 14,
        fontFamily: FONTS.body,
        fontWeight: active ? 600 : 500,
        transition: 'all 0.15s ease',
        background: active ? accentColor + '10' : 'transparent',
        color: active ? accentColor : '#2c3e50',
        borderLeft: active && depth === 0 ? `3px solid ${accentColor}` : '3px solid transparent',
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = '#eef2f5';
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = 'transparent';
      }}
    >
      {collapsed ? (
        <Icon style={{ width: 18, height: 18, opacity: active ? 1 : 0.55, margin: '0 auto' }} />
      ) : (
        <Icon style={{ width: depth > 0 ? 14 : 16, height: depth > 0 ? 14 : 16, opacity: active ? 1 : 0.55, flexShrink: 0 }} />
      )}
      {!collapsed && (
        <span
          style={{
            flex: 1,
            textAlign: 'left',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </span>
      )}
      {!collapsed && hasChevron && (
        <ChevronRight
          style={{
            width: 14,
            height: 14,
            color: '#7b8fa0',
            transition: 'transform 0.2s ease',
            transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
          }}
        />
      )}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN SIDEBAR
   ═══════════════════════════════════════════════════════════════ */

interface SidebarProps {
  persona: Persona;
  collapsed: boolean;
  onToggle: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function Sidebar({ persona, collapsed, onToggle, activePage, onNavigate }: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const { navSections: allNavSections, qualityGroups } = useAppConfig();
  const theme = PERSONA_THEMES[persona.id] || DEFAULT_PERSONA_THEME;
  const filteredSections = allNavSections.filter((s) => persona.navSections.includes(s.id));

  // Auto-expand quality-programs section when navigating to a LOB or quality page
  useEffect(() => {
    if (activePage && (activePage.startsWith('lob-') || activePage === 'quality-programs')) {
      setExpandedSections((prev) => new Set([...prev, 'quality-programs']));
    }
  }, [activePage]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <aside
      style={{
        width: collapsed ? 60 : 260,
        height: '100vh',
        background: COLORS.white,
        borderRight: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {/* ── Logo ── */}
      <div
        onClick={collapsed ? onToggle : undefined}
        style={{
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: collapsed ? 0 : '0 16px',
          borderBottom: `1px solid ${COLORS.border}`,
          flexShrink: 0,
          cursor: collapsed ? 'pointer' : 'default',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {collapsed ? (
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: '#043a5c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.2s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <ChevronRight style={{ width: 14, height: 14, color: '#fff' }} />
            </div>
          ) : (
            <img
              src="/careinmotion-logo.svg"
              alt="CareInMotion"
              style={{ width: 30, height: 30, borderRadius: 8, flexShrink: 0 }}
            />
          )}
          {!collapsed && (
            <span style={{ fontSize: 15, fontWeight: 700, color: '#043a5c', fontFamily: FONTS.head }}>
              CareIntelligence
            </span>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={onToggle}
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.white,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft style={{ width: 14, height: 14, color: '#7b8fa0' }} />
          </button>
        )}
      </div>

      {/* ── Persona badge ── */}
      {!collapsed && (
        <div style={{ padding: '10px 16px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 10px',
              borderRadius: 8,
              background: theme.accent + '08',
            }}
          >
            <persona.icon style={{ width: 14, height: 14, color: theme.accent }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: theme.accent, fontFamily: FONTS.body }}>
              {persona.title}
            </span>
          </div>
        </div>
      )}

      {/* ── Patient Search ── */}
      {!collapsed && (
        <div style={{ padding: '8px 12px' }}>
          <div
            onClick={() => onNavigate('__patient_search__')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 10px',
              borderRadius: 8,
              background: '#eef2f5',
              border: `1px solid ${COLORS.border}`,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.accent; e.currentTarget.style.background = theme.accentLight + '40'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = '#eef2f5'; }}
          >
            <Search style={{ width: 14, height: 14, color: '#7b8fa0' }} />
            <span style={{ fontSize: 13, color: '#7b8fa0', fontFamily: FONTS.body }}>
              Patient Search
            </span>
            <span
              style={{
                marginLeft: 'auto',
                fontSize: 10,
                color: '#b8c4ce',
                fontFamily: FONTS.body,
                background: '#eef2f5',
                padding: '1px 6px',
                borderRadius: 4,
              }}
            >
              ⌘K
            </span>
          </div>
        </div>
      )}
      {collapsed && (
        <div style={{ padding: '8px 4px', display: 'flex', justifyContent: 'center' }}>
          <button
            onClick={() => onNavigate('__patient_search__')}
            style={{ width: 36, height: 36, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#eef2f5', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Search style={{ width: 16, height: 16, color: '#7b8fa0' }} />
          </button>
        </div>
      )}

      {/* ── Navigation items ── */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '4px 8px' }}>
        {filteredSections.map((section) => {
          const hasSubs = !!(section.subs || section.isQuality);
          const isOpen = expandedSections.has(section.id);
          const isActive = activePage === section.id;

          return (
            <div key={section.id}>
              <NavBtn
                icon={section.icon}
                label={section.label}
                active={isActive || (!!section.isQuality && activePage.startsWith('lob-'))}
                hasChevron={hasSubs}
                isOpen={isOpen}
                collapsed={collapsed}
                accentColor={theme.accent}
                onClick={() => {
                  if (section.isQuality) {
                    toggleSection(section.id);
                  } else if (hasSubs) {
                    toggleSection(section.id);
                  } else {
                    onNavigate(section.id);
                  }
                }}
              />

              {/* Sub items with collapse animation */}
              {hasSubs && isOpen && !collapsed && (
                <div
                  style={{
                    marginLeft: 20,
                    paddingLeft: 12,
                    overflow: 'hidden',
                    transition: 'all 0.25s ease',
                  }}
                >
                  {/* Static subsections (only active ones) */}
                  {section.subs?.filter((sub) => sub.active !== false).map((sub) => (
                    <NavBtn
                      key={sub.id}
                      icon={sub.icon}
                      label={sub.label}
                      depth={1}
                      active={activePage === sub.id}
                      accentColor={theme.accent}
                      onClick={() => onNavigate(sub.id)}
                    />
                  ))}

                  {/* Quality Programs — LOB sub-categories as flat nav items */}
                  {section.isQuality && (() => {
                    const personaProgIds = persona.qualityPrograms;
                    const lobsWithPrograms = LOB_CONFIG.filter((lob) =>
                      qualityGroups.some((g) =>
                        g.programs.some((p) => personaProgIds.includes(p.id) && p.id.startsWith(lob.groupPrefix))
                      )
                    );

                    return (
                      <>
                        {lobsWithPrograms.map((lob) => (
                          <NavBtn
                            key={lob.id}
                            icon={lob.icon}
                            label={lob.label}
                            depth={1}
                            active={activePage === `lob-${lob.id}`}
                            accentColor={theme.accent}
                            onClick={() => onNavigate(`lob-${lob.id}`)}
                          />
                        ))}
                      </>
                    );
                    return visibleLobs.map((lob) => (
                      <NavBtn
                        key={lob.id}
                        icon={lob.icon}
                        label={lob.label}
                        depth={1}
                        active={activePage === `lob-${lob.id}`}
                        accentColor={theme.accent}
                        onClick={() => onNavigate(`lob-${lob.id}`)}
                      />
                    ));
                  })()}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* ── Footer: Switch Persona & Sign Out ── */}
      <div style={{ padding: 12, borderTop: `1px solid ${COLORS.border}`, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <button
          onClick={() => onNavigate('__back__')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
            padding: '8px 10px',
            border: 'none',
            borderRadius: 8,
            background: '#eef2f5',
            cursor: 'pointer',
            fontFamily: FONTS.body,
            fontSize: 12,
            color: '#7b8fa0',
            fontWeight: 500,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#eef2f5')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#eef2f5')}
        >
          <ChevronLeft style={{ width: 14, height: 14 }} />
          {!collapsed && 'Switch Persona'}
        </button>
        <button
          onClick={() => onNavigate('__logout__')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
            padding: '8px 10px',
            border: 'none',
            borderRadius: 8,
            background: 'transparent',
            cursor: 'pointer',
            fontFamily: FONTS.body,
            fontSize: 12,
            color: '#7b8fa0',
            fontWeight: 500,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#fde0dc'; e.currentTarget.style.color = '#e85d4a'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7b8fa0'; }}
        >
          <LogOut style={{ width: 13, height: 13 }} />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
