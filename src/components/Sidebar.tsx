import { useState, useEffect, type ComponentType } from 'react';
import { ChevronRight, ChevronLeft, Search, FileText, LogOut } from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';
import { LOB_CONFIG } from '@/config/navigation';
import type { Persona, QualityGroup } from '@/types';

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
        color: active ? accentColor : '#4a5e73',
        borderLeft: active && depth === 0 ? `3px solid ${accentColor}` : '3px solid transparent',
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = '#f1f5f9';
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
            color: '#94a3b8',
            transition: 'transform 0.2s ease',
            transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
          }}
        />
      )}
    </button>
  );
}

interface CategoryHeaderProps {
  icon: ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  count: number;
  isOpen: boolean;
  onClick: () => void;
}

function CategoryHeader({ icon: Icon, label, count, isOpen, onClick }: CategoryHeaderProps) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        width: '100%',
        padding: '6px 12px 4px 44px',
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        transition: 'opacity 0.15s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.7')}
      onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
    >
      <ChevronRight
        style={{
          width: 10,
          height: 10,
          color: '#94a3b8',
          transition: 'transform 0.2s ease',
          transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
        }}
      />
      <Icon style={{ width: 12, height: 12, color: '#94a3b8' }} />
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: '#94a3b8',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          fontFamily: FONTS.body,
          flex: 1,
          textAlign: 'left',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: '#94a3b8',
          background: '#f1f5f9',
          borderRadius: 10,
          padding: '1px 7px',
          minWidth: 18,
          textAlign: 'center',
        }}
      >
        {count}
      </span>
    </button>
  );
}

interface LobHeaderProps {
  icon: ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  count: number;
  isOpen: boolean;
  onClick: () => void;
}

function LobHeader({ icon: Icon, label, count, isOpen, onClick }: LobHeaderProps) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        width: '100%',
        padding: '7px 12px 7px 12px',
        border: 'none',
        background: isOpen ? '#f1f5f9' : 'transparent',
        cursor: 'pointer',
        borderRadius: 6,
        transition: 'all 0.15s ease',
        marginTop: 4,
      }}
      onMouseEnter={(e) => { if (!isOpen) e.currentTarget.style.background = '#f8fafc'; }}
      onMouseLeave={(e) => { if (!isOpen) e.currentTarget.style.background = 'transparent'; }}
    >
      <ChevronRight
        style={{
          width: 11,
          height: 11,
          color: '#94a3b8',
          transition: 'transform 0.2s ease',
          transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
          flexShrink: 0,
        }}
      />
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: 5,
          background: '#f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon style={{ width: 12, height: 12, color: '#64748b' }} />
      </div>
      <span
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: isOpen ? '#334155' : '#64748b',
          fontFamily: FONTS.body,
          flex: 1,
          textAlign: 'left',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: '#94a3b8',
          background: '#f1f5f9',
          borderRadius: 10,
          padding: '1px 7px',
          minWidth: 18,
          textAlign: 'center',
          flexShrink: 0,
        }}
      >
        {count}
      </span>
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
  const [expandedLobs, setExpandedLobs] = useState<Set<string>>(new Set());
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const { navSections: allNavSections, qualityGroups } = useAppConfig();
  const theme = PERSONA_THEMES[persona.id];
  const filteredSections = allNavSections.filter((s) => persona.navSections.includes(s.id));

  // Auto-expand quality-programs section and relevant LOB when navigating to a quality program
  useEffect(() => {
    if (activePage && (activePage.startsWith('ma-') || activePage.startsWith('mcaid-') || activePage.startsWith('ca-') || activePage.startsWith('comm-') || activePage.startsWith('lob-') || activePage === 'quality-programs')) {
      setExpandedSections((prev) => new Set([...prev, 'quality-programs']));
      // Auto-expand the relevant LOB
      const matchedLob = LOB_CONFIG.find((lob) => activePage.startsWith(lob.groupPrefix));
      if (matchedLob) {
        setExpandedLobs((prev) => new Set([...prev, matchedLob.id]));
      }
    }
  }, [activePage]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleLob = (id: string) => {
    setExpandedLobs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => {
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
                background: '#151744',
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
            <span style={{ fontSize: 15, fontWeight: 700, color: '#151744', fontFamily: FONTS.head }}>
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
            <ChevronLeft style={{ width: 14, height: 14, color: '#64748b' }} />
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
              background: '#f8fafc',
              border: `1px solid ${COLORS.border}`,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.accent; e.currentTarget.style.background = theme.accentLight + '40'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = '#f8fafc'; }}
          >
            <Search style={{ width: 14, height: 14, color: '#94a3b8' }} />
            <span style={{ fontSize: 13, color: '#94a3b8', fontFamily: FONTS.body }}>
              Patient Search
            </span>
            <span
              style={{
                marginLeft: 'auto',
                fontSize: 10,
                color: '#cbd5e1',
                fontFamily: FONTS.body,
                background: '#f1f5f9',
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
            style={{ width: 36, height: 36, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#f8fafc', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Search style={{ width: 16, height: 16, color: '#94a3b8' }} />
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
                active={isActive || (!!section.isQuality && (activePage === 'quality-programs' || activePage.startsWith('lob-')))}
                hasChevron={hasSubs}
                isOpen={isOpen}
                collapsed={collapsed}
                accentColor={theme.accent}
                onClick={() => {
                  if (section.isQuality) {
                    toggleSection(section.id);
                    onNavigate('quality-programs');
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
                    borderLeft: `1.5px solid ${COLORS.border}`,
                    overflow: 'hidden',
                    transition: 'all 0.25s ease',
                  }}
                >
                  {/* Static subsections */}
                  {section.subs?.map((sub) => (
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

                  {/* Dynamic Quality Programs — LOB > category groups > programs */}
                  {section.isQuality && (() => {
                    const personaProgIds = persona.qualityPrograms;
                    const visibleGroups = qualityGroups
                      .map((g) => ({
                        ...g,
                        programs: g.programs.filter((p) => personaProgIds.includes(p.id)),
                      }))
                      .filter((g) => g.programs.length > 0);

                    // Group by LOB
                    const lobGroupings = LOB_CONFIG.map((lob) => {
                      const groups = visibleGroups.filter((g) =>
                        g.programs.some((p) => p.id.startsWith(lob.groupPrefix))
                      );
                      const totalPrograms = groups.reduce((sum, g) => sum + g.programs.length, 0);
                      return { lob, groups, totalPrograms };
                    }).filter((lg) => lg.totalPrograms > 0);

                    return (
                      <>
                        {lobGroupings.map(({ lob, groups, totalPrograms }) => (
                          <div key={lob.id}>
                            <LobHeader
                              icon={lob.icon}
                              label={lob.label}
                              count={totalPrograms}
                              isOpen={expandedLobs.has(lob.id)}
                              onClick={() => toggleLob(lob.id)}
                            />
                            {expandedLobs.has(lob.id) && (
                              <div
                                style={{
                                  marginLeft: 12,
                                  paddingLeft: 10,
                                  borderLeft: `1.5px solid ${COLORS.border}`,
                                }}
                              >
                                {groups.map((group: QualityGroup) => (
                                  <div key={group.id}>
                                    <CategoryHeader
                                      icon={group.icon}
                                      label={group.label}
                                      count={group.programs.length}
                                      isOpen={expandedGroups.has(group.id)}
                                      onClick={() => toggleGroup(group.id)}
                                    />
                                    {expandedGroups.has(group.id) &&
                                      group.programs.map((prog) => (
                                        <NavBtn
                                          key={prog.id}
                                          icon={FileText}
                                          label={prog.label}
                                          depth={2}
                                          active={activePage === prog.id}
                                          accentColor={theme.accent}
                                          onClick={() => onNavigate(prog.id)}
                                        />
                                      ))}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </>
                    );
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
            background: '#f8fafc',
            cursor: 'pointer',
            fontFamily: FONTS.body,
            fontSize: 12,
            color: '#64748b',
            fontWeight: 500,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#f8fafc')}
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
            color: '#94a3b8',
            fontWeight: 500,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
        >
          <LogOut style={{ width: 13, height: 13 }} />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
