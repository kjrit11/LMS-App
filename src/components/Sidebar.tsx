import { useState, useEffect, useMemo, type ComponentType } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutPanelLeft,
  LogOut,
  Search,
  X,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';
import { MARKET_LABELS } from '@/config/markets';
import { NAV_SECTION_GROUP_LABELS, NAV_SECTION_ORDER } from '@/config/navigation';
import { buildNavFromAccess } from '@/lib/navigationAccess';
import type { Persona } from '@/types';

const NAV = {
  width: 276,
  widthCollapsed: 76,
  widthMobile: 312,
  rowHeight: 44,
  childRowHeight: 38,
  fontSize: 14,
  childFontSize: 13,
  iconSize: 18,
  iconSizeChild: 15,
  leftPad: 14,
  childIndent: 18,
  activeBg: 'linear-gradient(135deg, rgba(37,99,235,0.14), rgba(59,130,246,0.06))',
  activeBorder: 'rgba(37,99,235,0.2)',
  activeText: '#0f172a',
  text: '#334155',
  muted: '#64748b',
  subtle: '#94a3b8',
  hoverBg: 'rgba(255,255,255,0.76)',
  sectionText: '#64748b',
  sidebarBg: 'linear-gradient(180deg, #f8fbff 0%, #f4f7fb 100%)',
  sidebarBorder: '#d9e2ec',
  surface: 'rgba(255,255,255,0.84)',
  surfaceBorder: 'rgba(148,163,184,0.2)',
  shadow: '0 12px 32px rgba(15, 23, 42, 0.06)',
} as const;

interface SidebarProps {
  persona: Persona;
  collapsed: boolean;
  onToggle: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
  isMobile?: boolean;
  mobileOpen?: boolean;
  onRequestClose?: () => void;
}

interface NavBtnProps {
  icon: ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  active: boolean;
  collapsed: boolean;
  depth?: number;
  hasChevron?: boolean;
  isOpen?: boolean;
  dataTestId?: string;
  chevronTestId?: string;
  onClick: () => void;
  onChevronClick?: () => void;
}

function SectionHeader({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) {
    return (
      <div
        style={{
          margin: '10px 12px 8px',
          borderTop: `1px solid ${NAV.surfaceBorder}`,
          opacity: 0.8,
        }}
      />
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        margin: '16px 12px 8px',
        padding: '0 6px',
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.08em',
          color: NAV.sectionText,
          textTransform: 'uppercase',
          fontFamily: FONTS.body,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
      <div style={{ flex: 1, height: 1, background: NAV.surfaceBorder }} />
    </div>
  );
}

function NavBtn({
  icon: Icon,
  label,
  active,
  collapsed,
  depth = 0,
  hasChevron,
  isOpen,
  dataTestId,
  chevronTestId,
  onClick,
  onChevronClick,
}: NavBtnProps) {
  const isChild = depth > 0;
  const rowHeight = isChild ? NAV.childRowHeight : NAV.rowHeight;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'stretch',
        margin: collapsed ? '0 10px 6px' : isChild ? '0 12px 6px 24px' : '0 12px 6px',
      }}
    >
      <button
        type="button"
        title={collapsed ? label : undefined}
        aria-label={collapsed ? label : undefined}
        data-testid={dataTestId}
        aria-current={active ? 'page' : undefined}
        onClick={onClick}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: collapsed ? 0 : 10,
          flex: 1,
          minWidth: 0,
          height: rowHeight,
          padding: collapsed ? '0' : `0 12px 0 ${isChild ? 12 : NAV.leftPad}px`,
          borderRadius: 14,
          border: `1px solid ${active ? NAV.activeBorder : 'transparent'}`,
          background: active ? NAV.activeBg : 'transparent',
          color: active ? NAV.activeText : isChild ? NAV.muted : NAV.text,
          cursor: 'pointer',
          justifyContent: collapsed ? 'center' : 'flex-start',
          fontFamily: FONTS.body,
          fontSize: isChild ? NAV.childFontSize : NAV.fontSize,
          fontWeight: active ? 700 : isChild ? 600 : 650,
          lineHeight: 1.2,
          boxShadow: active ? 'inset 0 1px 0 rgba(255,255,255,0.5)' : 'none',
          outline: 'none',
          transition: 'background 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.16s ease',
        }}
        onMouseEnter={(e) => {
          if (!active) e.currentTarget.style.background = NAV.hoverBg;
        }}
        onMouseLeave={(e) => {
          if (!active) e.currentTarget.style.background = 'transparent';
        }}
        onFocus={(e) => {
          e.currentTarget.style.boxShadow = `0 0 0 2px rgba(37, 99, 235, 0.24)`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.boxShadow = active ? 'inset 0 1px 0 rgba(255,255,255,0.5)' : 'none';
        }}
      >
        <span
          style={{
            width: isChild ? 28 : 30,
            height: isChild ? 28 : 30,
            minWidth: isChild ? 28 : 30,
            borderRadius: isChild ? 9 : 10,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: active ? 'rgba(255,255,255,0.86)' : collapsed && !isChild ? 'rgba(255,255,255,0.78)' : 'transparent',
            border: active ? `1px solid ${NAV.activeBorder}` : '1px solid transparent',
            boxShadow: active ? '0 4px 10px rgba(37, 99, 235, 0.12)' : 'none',
            flexShrink: 0,
          }}
        >
          <Icon
            style={{
              width: isChild ? NAV.iconSizeChild : NAV.iconSize,
              height: isChild ? NAV.iconSizeChild : NAV.iconSize,
              color: active ? COLORS.primary : isChild ? NAV.subtle : NAV.muted,
              flexShrink: 0,
            }}
          />
        </span>
        {!collapsed && (
          <span
            style={{
              flex: 1,
              minWidth: 0,
              textAlign: 'left',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </span>
        )}
      </button>
      {!collapsed && hasChevron && (
        <button
          type="button"
          data-testid={chevronTestId}
          aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${label}`}
          aria-expanded={Boolean(isOpen)}
          onClick={onChevronClick}
          style={{
            width: 34,
            minWidth: 34,
            height: rowHeight,
            marginLeft: 6,
            borderRadius: 12,
            border: `1px solid ${active ? NAV.activeBorder : 'transparent'}`,
            background: active ? 'rgba(255,255,255,0.76)' : 'transparent',
            color: NAV.subtle,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            outline: 'none',
            transition: 'background 0.16s ease, border-color 0.16s ease, transform 0.16s ease',
          }}
          onMouseEnter={(e) => {
            if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.72)';
          }}
          onMouseLeave={(e) => {
            if (!active) e.currentTarget.style.background = 'transparent';
          }}
          onFocus={(e) => {
            e.currentTarget.style.boxShadow = `0 0 0 2px rgba(37, 99, 235, 0.24)`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <ChevronRight
            style={{
              width: 14,
              height: 14,
              transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 0.18s ease',
            }}
          />
        </button>
      )}
    </div>
  );
}

export default function Sidebar({
  persona,
  collapsed,
  onToggle,
  activePage,
  onNavigate,
  isMobile = false,
  mobileOpen = true,
  onRequestClose,
}: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const { navSections: allNavSections, qualityGroups, selectedMarket } = useAppConfig();

  const filteredSections = useMemo(
    () =>
      buildNavFromAccess(allNavSections, qualityGroups, persona, selectedMarket)
        .filter((entry) => NAV_SECTION_ORDER.includes(entry.section.id))
        .sort((a, b) => {
          const ai = NAV_SECTION_ORDER.indexOf(a.section.id);
          const bi = NAV_SECTION_ORDER.indexOf(b.section.id);
          return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        }),
    [allNavSections, persona, qualityGroups, selectedMarket],
  );

  const sidebarExpansionStorageKey = useMemo(
    () => `sidebar-expanded:${selectedMarket ?? 'default'}:${persona.id}`,
    [persona.id, selectedMarket],
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(sidebarExpansionStorageKey);
      if (!raw) {
        setExpandedSections(new Set());
        return;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        setExpandedSections(new Set());
        return;
      }
      setExpandedSections(new Set(parsed.filter((value): value is string => typeof value === 'string')));
    } catch {
      setExpandedSections(new Set());
    }
  }, [sidebarExpansionStorageKey]);

  useEffect(() => {
    if (activePage === 'quality-programs') {
      setExpandedSections((prev) => new Set([...prev, 'quality-programs']));
    }
  }, [activePage]);

  useEffect(() => {
    const parentWithActiveChild = filteredSections.find((entry) =>
      entry.allowedSubs.some((sub) => sub.id === activePage),
    );
    if (!parentWithActiveChild) return;
    setExpandedSections((prev) => {
      if (prev.has(parentWithActiveChild.section.id)) return prev;
      const next = new Set(prev);
      next.add(parentWithActiveChild.section.id);
      return next;
    });
  }, [activePage, filteredSections]);

  useEffect(() => {
    const validIds = new Set(filteredSections.map((entry) => entry.section.id));
    setExpandedSections((prev) => {
      const next = new Set([...prev].filter((id) => validIds.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [filteredSections]);

  useEffect(() => {
    try {
      window.localStorage.setItem(sidebarExpansionStorageKey, JSON.stringify([...expandedSections]));
    } catch {
      // local persistence is best-effort only
    }
  }, [expandedSections, sidebarExpansionStorageKey]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleNavigate = (page: string) => {
    onNavigate(page);
    if (isMobile) onRequestClose?.();
  };

  const renderedGroups = new Set<string>();
  const effectiveCollapsed = !isMobile && collapsed;

  const sidebarContent = (
    <aside
      data-testid="app-sidebar"
      aria-label="Primary navigation"
      style={{
        width: isMobile ? NAV.widthMobile : effectiveCollapsed ? NAV.widthCollapsed : NAV.width,
        height: '100%',
        background: NAV.sidebarBg,
        borderRight: `1px solid ${NAV.sidebarBorder}`,
        boxShadow: NAV.shadow,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: isMobile ? 'relative' : 'static',
        transition: 'width 0.22s ease, transform 0.22s ease',
      }}
    >
      <div
        style={{
          padding: effectiveCollapsed ? '10px 10px 8px' : '12px 14px 10px',
          borderBottom: `1px solid ${NAV.surfaceBorder}`,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.92), rgba(255,255,255,0.75))',
          backdropFilter: 'blur(12px)',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: effectiveCollapsed ? 'center' : 'space-between',
            gap: 10,
            marginBottom: effectiveCollapsed ? 8 : 10,
          }}
        >
          {!effectiveCollapsed && (
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: NAV.sectionText,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  fontFamily: FONTS.body,
                  marginBottom: 4,
                }}
              >
                Active Market
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  lineHeight: 1.1,
                  color: COLORS.navy,
                  fontFamily: FONTS.head,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {selectedMarket ? MARKET_LABELS[selectedMarket] : 'Navigation'}
              </div>
            </div>
          )}

          <button
            type="button"
            data-testid={isMobile ? 'sidebar-close-toggle' : 'sidebar-collapse-toggle'}
            aria-label={isMobile ? 'Close navigation' : effectiveCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            title={isMobile ? 'Close navigation' : effectiveCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            onClick={isMobile ? () => onRequestClose?.() : onToggle}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              border: `1px solid ${NAV.surfaceBorder}`,
              background: NAV.surface,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: NAV.muted,
              cursor: 'pointer',
              outline: 'none',
              flexShrink: 0,
            }}
          >
            {isMobile ? <X style={{ width: 16, height: 16 }} /> : <LayoutPanelLeft style={{ width: 16, height: 16 }} />}
          </button>
        </div>

        {!effectiveCollapsed ? (
          <div
            data-testid="sidebar-patient-search"
            role="button"
            tabIndex={0}
            onClick={() => handleNavigate('__patient_search__')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleNavigate('__patient_search__');
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              height: 42,
              padding: '0 12px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.92)',
              border: `1px solid ${NAV.surfaceBorder}`,
              cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(148, 163, 184, 0.08)',
            }}
          >
            <Search style={{ width: 16, height: 16, color: NAV.subtle, flexShrink: 0 }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: NAV.muted, fontFamily: FONTS.body, flex: 1 }}>
              Patient Search
            </span>
            <span
              style={{
                fontSize: 11,
                color: '#94a3b8',
                fontFamily: FONTS.body,
                background: '#e2e8f0',
                padding: '2px 6px',
                borderRadius: 6,
                lineHeight: '15px',
              }}
            >
              ⌘K
            </span>
          </div>
        ) : (
          <button
            type="button"
            data-testid="sidebar-patient-search-collapsed"
            title="Patient Search"
            aria-label="Patient Search"
            onClick={() => handleNavigate('__patient_search__')}
            style={{
              width: '100%',
              height: 40,
              borderRadius: 14,
              border: `1px solid ${NAV.surfaceBorder}`,
              background: 'rgba(255,255,255,0.92)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: NAV.subtle,
            }}
          >
            <Search style={{ width: 16, height: 16 }} />
          </button>
        )}
      </div>

      <nav
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: effectiveCollapsed ? '10px 0 14px' : '10px 0 14px',
        }}
      >
        {filteredSections.map((entry) => {
          const section = entry.section;
          const hasSubs = entry.allowedSubs.length > 0;
          const isOpen = expandedSections.has(section.id);
          const hasActiveChild = entry.allowedSubs.some((sub) => activePage === sub.id);
          const isActive = activePage === section.id || hasActiveChild;

          const groupLabel = NAV_SECTION_GROUP_LABELS[section.id] ?? '';
          let showGroupHeader = false;
          if (groupLabel && !renderedGroups.has(groupLabel)) {
            renderedGroups.add(groupLabel);
            showGroupHeader = true;
          }

          return (
            <div key={section.id}>
              {showGroupHeader && <SectionHeader label={groupLabel} collapsed={effectiveCollapsed} />}
              <NavBtn
                icon={section.icon}
                label={section.label}
                active={isActive}
                collapsed={effectiveCollapsed}
                hasChevron={hasSubs && !effectiveCollapsed}
                isOpen={isOpen}
                dataTestId={`sidebar-item-${section.id}`}
                chevronTestId={hasSubs ? `sidebar-toggle-${section.id}` : undefined}
                onClick={() => {
                  if (hasSubs && !isOpen) toggleSection(section.id);
                  handleNavigate(section.id);
                }}
                onChevronClick={hasSubs ? () => toggleSection(section.id) : undefined}
              />

              {hasSubs && isOpen && !effectiveCollapsed && (
                <div
                  id={`sidebar-group-${section.id}`}
                  style={{
                    overflow: 'hidden',
                    animation: 'fadeIn 0.18s ease',
                    marginBottom: 6,
                  }}
                >
                  {entry.allowedSubs.map((sub) => (
                    <NavBtn
                      key={sub.id}
                      icon={sub.icon}
                      label={sub.label}
                      depth={1}
                      collapsed={false}
                      active={activePage === sub.id}
                      dataTestId={`sidebar-sub-${sub.id}`}
                      onClick={() => handleNavigate(sub.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div
        style={{
          padding: effectiveCollapsed ? '10px 10px 12px' : '10px 12px 14px',
          borderTop: `1px solid ${NAV.surfaceBorder}`,
          background: 'rgba(255,255,255,0.72)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          title={effectiveCollapsed ? 'Switch Persona' : undefined}
          aria-label={effectiveCollapsed ? 'Switch Persona' : undefined}
          data-testid="sidebar-switch-persona"
          onClick={() => handleNavigate('__back__')}
          style={{
            height: 40,
            width: '100%',
            borderRadius: 14,
            border: `1px solid ${NAV.surfaceBorder}`,
            background: 'rgba(255,255,255,0.92)',
            cursor: 'pointer',
            fontFamily: FONTS.body,
            fontSize: 13,
            color: NAV.muted,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: effectiveCollapsed ? 'center' : 'flex-start',
            gap: 10,
            padding: effectiveCollapsed ? '0' : '0 14px',
          }}
        >
          <ChevronLeft style={{ width: 16, height: 16, flexShrink: 0 }} />
          {!effectiveCollapsed && 'Switch Persona'}
        </button>
        <button
          type="button"
          title={effectiveCollapsed ? 'Sign Out' : undefined}
          aria-label={effectiveCollapsed ? 'Sign Out' : undefined}
          data-testid="sidebar-logout"
          onClick={() => handleNavigate('__logout__')}
          style={{
            height: 40,
            width: '100%',
            borderRadius: 14,
            border: '1px solid rgba(239, 68, 68, 0.12)',
            background: 'rgba(255,255,255,0.92)',
            cursor: 'pointer',
            fontFamily: FONTS.body,
            fontSize: 13,
            color: '#b91c1c',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: effectiveCollapsed ? 'center' : 'flex-start',
            gap: 10,
            padding: effectiveCollapsed ? '0' : '0 14px',
          }}
        >
          <LogOut style={{ width: 15, height: 15, flexShrink: 0 }} />
          {!effectiveCollapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );

  if (!isMobile) return sidebarContent;
  if (!mobileOpen) return null;

  return (
    <>
      <div
        data-testid="sidebar-mobile-backdrop"
        onClick={onRequestClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.32)',
          backdropFilter: 'blur(4px)',
          zIndex: 39,
        }}
      />
      <div
        style={{
          position: 'fixed',
          inset: '60px auto 0 0',
          zIndex: 40,
          height: 'calc(100dvh - 60px)',
        }}
      >
        {sidebarContent}
      </div>
    </>
  );
}
