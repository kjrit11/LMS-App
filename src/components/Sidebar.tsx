import { useState, useEffect, useMemo, type ComponentType } from 'react';
import { ChevronRight, ChevronLeft, Search, LogOut } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';
import { MARKET_LABELS } from '@/config/markets';
import { NAV_SECTION_GROUP_LABELS, NAV_SECTION_ORDER } from '@/config/navigation';
import { buildNavFromAccess } from '@/lib/navigationAccess';
import type { Persona } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   STYLE CONSTANTS
   ═══════════════════════════════════════════════════════════════ */

const NAV = {
  width: 240,
  widthCollapsed: 56,
  rowHeight: 36,
  fontSize: 13,
  fontWeight: 500,
  fontWeightActive: 600,
  lineHeight: '18px',
  iconSize: 16,
  iconSizeChild: 14,
  leftPad: 16,
  iconGap: 10,
  childIndent: 16,
  accentBarWidth: 3,
  // Colors
  activeBg: '#EFF6FF',      // ci-accent-soft (blue-50)
  activeAccent: '#2563EB',   // ci-accent (blue-600)
  activeText: '#0F172A',     // slate-900 (dark ink)
  hoverBg: '#f8fafc',        // slate-50
  textColor: '#334155',      // slate-700
  textMuted: '#64748b',      // slate-500
  chevronColor: '#94a3b8',   // slate-400
  // Section headers
  sectionFontSize: 11,
  sectionFontWeight: 600,
  sectionLetterSpacing: '0.06em',
  sectionColor: '#64748b',   // slate-500
  sectionPaddingTop: 14,
  sectionPaddingBottom: 6,
} as const;

/* ═══════════════════════════════════════════════════════════════
   SECTION HEADER
   ═══════════════════════════════════════════════════════════════ */

function SectionHeader({ label }: { label: string }) {
  return (
    <div
      style={{
        fontSize: NAV.sectionFontSize,
        fontWeight: NAV.sectionFontWeight,
        letterSpacing: NAV.sectionLetterSpacing,
        color: NAV.sectionColor,
        textTransform: 'uppercase',
        padding: `${NAV.sectionPaddingTop}px ${NAV.leftPad}px ${NAV.sectionPaddingBottom}px`,
        fontFamily: FONTS.body,
        userSelect: 'none',
      }}
    >
      {label}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   NAV BUTTON
   ═══════════════════════════════════════════════════════════════ */

interface NavBtnProps {
  icon: ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  active: boolean;
  onClick: () => void;
  onChevronClick?: () => void;
  depth?: number;
  hasChevron?: boolean;
  isOpen?: boolean;
  collapsed?: boolean;
  dataTestId?: string;
  chevronTestId?: string;
}

function NavBtn({ icon: Icon, label, active, onClick, onChevronClick, depth = 0, hasChevron, isOpen, collapsed, dataTestId, chevronTestId }: NavBtnProps) {
  const leftPad = collapsed ? 0 : NAV.leftPad + depth * NAV.childIndent;
  const iconSz = depth > 0 ? NAV.iconSizeChild : NAV.iconSize;

  return (
    <div style={{ display: 'flex', alignItems: 'stretch', width: '100%', height: NAV.rowHeight }}>
      <button
        data-testid={dataTestId}
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        data-active={active || undefined}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: NAV.iconGap,
          flex: 1,
          height: NAV.rowHeight,
          padding: collapsed ? '0' : `0 10px 0 ${leftPad}px`,
          border: 'none',
          cursor: 'pointer',
          borderRadius: 0,
          fontSize: NAV.fontSize,
          fontFamily: FONTS.body,
          fontWeight: active ? NAV.fontWeightActive : NAV.fontWeight,
          lineHeight: NAV.lineHeight,
          transition: 'background-color 0.12s ease, color 0.12s ease',
          background: active ? NAV.activeBg : 'transparent',
          color: active ? NAV.activeText : NAV.textColor,
          borderLeft: active && !collapsed
            ? `${NAV.accentBarWidth}px solid ${NAV.activeAccent}`
            : `${NAV.accentBarWidth}px solid transparent`,
          justifyContent: collapsed ? 'center' : 'flex-start',
          outline: 'none',
          position: 'relative',
        }}
        onMouseEnter={(e) => {
          if (!active) e.currentTarget.style.background = NAV.hoverBg;
        }}
        onMouseLeave={(e) => {
          if (!active) e.currentTarget.style.background = 'transparent';
        }}
        onFocus={(e) => {
          e.currentTarget.style.boxShadow = `inset 0 0 0 2px #2563EB`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {collapsed ? (
          <Icon style={{ width: NAV.iconSize, height: NAV.iconSize, opacity: active ? 1 : 0.55, flexShrink: 0 }} />
        ) : (
          <Icon style={{ width: iconSz, height: iconSz, opacity: active ? 1 : 0.6, flexShrink: 0 }} />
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
      </button>
      {!collapsed && hasChevron && (
        <button
          type="button"
          data-testid={chevronTestId}
          aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${label}`}
          aria-expanded={Boolean(isOpen)}
          onClick={onChevronClick}
          style={{
            width: 28,
            height: NAV.rowHeight,
            border: 'none',
            borderLeft: `1px solid ${COLORS.borderLight}`,
            background: active ? NAV.activeBg : 'transparent',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            outline: 'none',
          }}
          onFocus={(e) => {
            e.currentTarget.style.boxShadow = `inset 0 0 0 2px #2563EB`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <ChevronRight
            style={{
              width: 14,
              height: 14,
              color: NAV.chevronColor,
              transition: 'transform 0.15s ease',
              transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
              flexShrink: 0,
            }}
          />
        </button>
      )}
    </div>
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

  const { navSections: allNavSections, qualityGroups, selectedMarket } = useAppConfig();

  const filteredSections = buildNavFromAccess(allNavSections, qualityGroups, persona, selectedMarket)
    .filter((entry) => NAV_SECTION_ORDER.includes(entry.section.id))
    .sort((a, b) => {
      const ai = NAV_SECTION_ORDER.indexOf(a.section.id);
      const bi = NAV_SECTION_ORDER.indexOf(b.section.id);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

  const sidebarExpansionStorageKey = useMemo(
    () => `sidebar-expanded:${selectedMarket ?? 'default'}:${persona.id}`,
    [persona.id, selectedMarket],
  );

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(sidebarExpansionStorageKey);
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

  // Auto-expand quality-programs section when navigating to the section entry.
  useEffect(() => {
    if (activePage === 'quality-programs') {
      setExpandedSections((prev) => new Set([...prev, 'quality-programs']));
    }
  }, [activePage]);

  // Auto-expand the parent section when a child route is active.
  useEffect(() => {
    const parentWithActiveChild = filteredSections.find((entry) =>
      entry.allowedSubs.some((sub) => sub.id === activePage)
    );
    if (!parentWithActiveChild) return;
    setExpandedSections((prev) => {
      if (prev.has(parentWithActiveChild.section.id)) return prev;
      const next = new Set(prev);
      next.add(parentWithActiveChild.section.id);
      return next;
    });
  }, [activePage, filteredSections]);

  // Prune stale expanded section ids when market/persona nav visibility changes.
  useEffect(() => {
    const validIds = new Set(filteredSections.map((entry) => entry.section.id));
    setExpandedSections((prev) => {
      const next = new Set([...prev].filter((id) => validIds.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [filteredSections]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        sidebarExpansionStorageKey,
        JSON.stringify([...expandedSections]),
      );
    } catch {
      // Ignore storage failures; sidebar expansion still works in-memory.
    }
  }, [expandedSections, sidebarExpansionStorageKey]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Track which group headers have already been rendered
  const renderedGroups = new Set<string>();

  return (
    <aside
      style={{
        width: collapsed ? NAV.widthCollapsed : NAV.width,
        height: '100%',
        background: COLORS.white,
        borderRight: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {/* ── Market context + canonical patient search ── */}
      {!collapsed && (
        <div style={{ padding: '8px 12px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
          {selectedMarket && (
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 6 }}>
              {MARKET_LABELS[selectedMarket]}
            </div>
          )}
          <div
            data-testid="sidebar-patient-search"
            role="button"
            tabIndex={0}
            onClick={() => onNavigate('__patient_search__')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigate('__patient_search__'); } }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              height: 36,
              padding: '0 10px',
              borderRadius: 6,
              background: '#f1f5f9',
              border: `1px solid ${COLORS.borderLight}`,
              cursor: 'pointer',
              transition: 'border-color 0.12s, background 0.12s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#94a3b8'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = COLORS.borderLight; }}
          >
            <Search style={{ width: 14, height: 14, color: '#94a3b8', flexShrink: 0 }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#64748b', fontFamily: FONTS.body, flex: 1 }}>
              Patient Search
            </span>
            <span
              style={{
                fontSize: 11,
                color: '#cbd5e1',
                fontFamily: FONTS.body,
                background: '#e2e8f0',
                padding: '1px 5px',
                borderRadius: 3,
                lineHeight: '16px',
              }}
            >
              ⌘K
            </span>
          </div>
        </div>
      )}
      {collapsed && (
        <div style={{ padding: '8px 0', display: 'flex', justifyContent: 'center', borderBottom: `1px solid ${COLORS.borderLight}` }}>
          <button
            data-testid="sidebar-patient-search-collapsed"
            onClick={() => onNavigate('__patient_search__')}
            aria-label="Patient search"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: `1px solid ${COLORS.borderLight}`,
              background: '#f1f5f9',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              outline: 'none',
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px #2563EB'; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
          >
            <Search style={{ width: 14, height: 14, color: '#94a3b8' }} />
          </button>
        </div>
      )}

      {/* ── Navigation items with section headers ── */}
      <nav style={{ flex: 1, overflowY: 'auto', paddingTop: 4, paddingBottom: 4 }}>
        {filteredSections.map((entry) => {
          const section = entry.section;
          const hasSubs = entry.allowedSubs.length > 0;
          const isOpen = expandedSections.has(section.id);
          const hasActiveChild = entry.allowedSubs.some((sub) => activePage === sub.id);
          const isActive = activePage === section.id || hasActiveChild;

          // Determine if we need a group header before this item
          const groupLabel = NAV_SECTION_GROUP_LABELS[section.id] ?? '';
          let showGroupHeader = false;
          if (groupLabel && !renderedGroups.has(groupLabel) && !collapsed) {
            renderedGroups.add(groupLabel);
            showGroupHeader = true;
          }

          return (
            <div key={section.id}>
              {showGroupHeader && <SectionHeader label={groupLabel} />}

              <NavBtn
                icon={section.icon}
                label={section.label}
                active={isActive}
                hasChevron={hasSubs}
                isOpen={isOpen}
                collapsed={collapsed}
                dataTestId={`sidebar-item-${section.id}`}
                chevronTestId={hasSubs ? `sidebar-toggle-${section.id}` : undefined}
                onClick={() => {
                  if (hasSubs && !isOpen) {
                    toggleSection(section.id);
                  }
                  onNavigate(section.id);
                }}
                onChevronClick={hasSubs ? () => toggleSection(section.id) : undefined}
              />

              {/* Sub items */}
              {hasSubs && isOpen && !collapsed && (
                <div
                  style={{
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {/* Static subsections (only active ones) */}
                  {entry.allowedSubs.map((sub) => (
                    <NavBtn
                      key={sub.id}
                      icon={sub.icon}
                      label={sub.label}
                      depth={1}
                      dataTestId={`sidebar-sub-${sub.id}`}
                      active={activePage === sub.id}
                      onClick={() => onNavigate(sub.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* ── Footer: Switch Persona & Sign Out ── */}
      <div style={{ padding: '8px 0', borderTop: `1px solid ${COLORS.border}`, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <button
          data-testid="sidebar-switch-persona"
          onClick={() => onNavigate('__back__')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
            height: 34,
            padding: `0 ${NAV.leftPad}px`,
            border: 'none',
            borderRadius: 0,
            background: 'transparent',
            cursor: 'pointer',
            fontFamily: FONTS.body,
            fontSize: 12,
            color: NAV.textMuted,
            fontWeight: 500,
            transition: 'background 0.12s',
            outline: 'none',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = NAV.hoverBg)}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          onFocus={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 0 2px #2563EB'; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
        >
          <ChevronLeft style={{ width: 14, height: 14, flexShrink: 0 }} />
          {!collapsed && 'Switch Persona'}
        </button>
        <button
          data-testid="sidebar-logout"
          onClick={() => onNavigate('__logout__')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
            height: 34,
            padding: `0 ${NAV.leftPad}px`,
            border: 'none',
            borderRadius: 0,
            background: 'transparent',
            cursor: 'pointer',
            fontFamily: FONTS.body,
            fontSize: 12,
            color: NAV.textMuted,
            fontWeight: 500,
            transition: 'background 0.12s, color 0.12s',
            outline: 'none',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = NAV.textMuted; }}
          onFocus={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 0 2px #2563EB'; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
        >
          <LogOut style={{ width: 13, height: 13, flexShrink: 0 }} />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  );
}
