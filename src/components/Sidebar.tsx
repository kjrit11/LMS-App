import { useState, useEffect, type ComponentType } from 'react';
import { ChevronRight, ChevronLeft, ChevronDown, Search, LogOut } from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES, DEFAULT_PERSONA_THEME } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';
import { MARKET_LABELS } from '@/config/markets';
import { LOB_CONFIG } from '@/config/navigation';
import { buildNavFromAccess } from '@/lib/navigationAccess';
import type { Persona } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   STYLE CONSTANTS
   ═══════════════════════════════════════════════════════════════ */

const NAV = {
  width: 232,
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

/** Maps nav section IDs to their visual group header */
const DEFAULT_SECTION_GROUPS: Record<string, string> = {
  'overview': '',
  'population-health': 'POPULATION HEALTH',
  'quality-programs': 'POPULATION HEALTH',
  'risk': 'POPULATION HEALTH',
  'sdoh': 'POPULATION HEALTH',
  'care-management': 'CARE MANAGEMENT',
  'data-quality': 'ANALYTICS & DATA',
  'ai-insights': 'ANALYTICS & DATA',
  'contract-management': 'ADMINISTRATION',
  'operations': 'ADMINISTRATION',
};

/**
 * Preferred rendering order — ensures items within the same group
 * are contiguous so section headers appear correctly.
 */
const DEFAULT_SECTION_RENDER_ORDER: string[] = [
  'overview',
  'population-health', 'quality-programs', 'risk', 'sdoh',
  'care-management',
  'contract-management', 'operations',
  'data-quality', 'ai-insights',
];

const ACO_SECTION_GROUPS: Record<string, string> = {
  'overview': '',
  'population-health': 'POPULATION HEALTH',
  'risk': 'POPULATION HEALTH',
  'sdoh': 'POPULATION HEALTH',
  'quality-programs': 'VALUE BASED PERFORMANCE',
  'cost-utilization': 'VALUE BASED PERFORMANCE',
  'care-management': 'CARE DELIVERY',
  'patient-engagement': 'CARE DELIVERY',
  'provider-performance': 'PROVIDER PERFORMANCE',
  'contract-management': 'PROGRAM MANAGEMENT',
  'attribution': 'PROGRAM MANAGEMENT',
  'aco-command-center': 'INSIGHTS',
  'operations': 'OPERATIONS',
  'data-quality': 'OPERATIONS',
  'ai-insights': 'AI',
};

const ACO_SECTION_RENDER_ORDER: string[] = [
  'overview',
  'population-health', 'risk', 'sdoh',
  'quality-programs', 'cost-utilization',
  'care-management', 'patient-engagement',
  'provider-performance',
  'contract-management', 'attribution',
  'aco-command-center',
  'operations', 'data-quality',
  'ai-insights',
];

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
  depth?: number;
  hasChevron?: boolean;
  isOpen?: boolean;
  collapsed?: boolean;
}

function NavBtn({ icon: Icon, label, active, onClick, depth = 0, hasChevron, isOpen, collapsed }: NavBtnProps) {
  const leftPad = collapsed ? 0 : NAV.leftPad + depth * NAV.childIndent;
  const iconSz = depth > 0 ? NAV.iconSizeChild : NAV.iconSize;

  return (
    <button
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      data-active={active || undefined}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: NAV.iconGap,
        width: '100%',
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
      {!collapsed && hasChevron && (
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

  const { navSections: allNavSections, qualityGroups, selectedMarket } = useAppConfig();
  const theme = PERSONA_THEMES[persona.id] || DEFAULT_PERSONA_THEME;
  const isAcoMarket = selectedMarket === 'acos';
  const sectionGroups = isAcoMarket ? ACO_SECTION_GROUPS : DEFAULT_SECTION_GROUPS;
  const renderOrder = isAcoMarket ? ACO_SECTION_RENDER_ORDER : DEFAULT_SECTION_RENDER_ORDER;

  const filteredSections = buildNavFromAccess(allNavSections, qualityGroups, persona, selectedMarket)
    .sort((a, b) => {
      const ai = renderOrder.indexOf(a.section.id);
      const bi = renderOrder.indexOf(b.section.id);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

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

  // Track which group headers have already been rendered
  const renderedGroups = new Set<string>();

  return (
    <aside
      style={{
        width: collapsed ? NAV.widthCollapsed : NAV.width,
        height: '100vh',
        background: COLORS.white,
        borderRight: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {/* ── Logo ── */}
      <div
        onClick={collapsed ? onToggle : undefined}
        style={{
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: collapsed ? 0 : '0 12px 0 16px',
          borderBottom: `1px solid ${COLORS.border}`,
          flexShrink: 0,
          cursor: collapsed ? 'pointer' : 'default',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {collapsed ? (
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                background: '#1E293B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <ChevronRight style={{ width: 12, height: 12, color: '#fff' }} />
            </div>
          ) : (
            <img
              src="/careinmotion-logo.svg"
              alt="CareInMotion"
              style={{ width: 26, height: 26, borderRadius: 6, flexShrink: 0 }}
            />
          )}
          {!collapsed && (
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1E293B', fontFamily: FONTS.head }}>
              CareIntelligence
            </span>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={onToggle}
            aria-label="Collapse sidebar"
            style={{
              width: 22,
              height: 22,
              borderRadius: 4,
              border: `1px solid ${COLORS.borderLight}`,
              background: COLORS.white,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              outline: 'none',
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px #2563EB'; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
          >
            <ChevronLeft style={{ width: 12, height: 12, color: NAV.chevronColor }} />
          </button>
        )}
      </div>

      {/* ── Persona badge with dropdown affordance ── */}
      {!collapsed && (
        <div style={{ padding: '8px 12px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
          {selectedMarket && (
            <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 6 }}>
              {MARKET_LABELS[selectedMarket]}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 8px',
              borderRadius: 6,
              background: theme.accent + '0a',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = theme.accent + '14'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = theme.accent + '0a'; }}
          >
            <persona.icon style={{ width: 14, height: 14, color: theme.accent, flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: theme.accent, fontFamily: FONTS.body, flex: 1 }}>
              {persona.title}
            </span>
            <ChevronDown style={{ width: 12, height: 12, color: theme.accent, opacity: 0.6, flexShrink: 0 }} />
          </div>
        </div>
      )}

      {/* ── Patient Search ── */}
      {!collapsed && (
        <div style={{ padding: '6px 12px' }}>
          <div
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
              outline: 'none',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#94a3b8'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = COLORS.borderLight; }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px #2563EB'; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
          >
            <Search style={{ width: 14, height: 14, color: '#94a3b8', flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: '#94a3b8', fontFamily: FONTS.body, flex: 1 }}>
              Search patients or MRN
            </span>
            <span
              style={{
                fontSize: 10,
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
        <div style={{ padding: '6px 0', display: 'flex', justifyContent: 'center' }}>
          <button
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
      <nav style={{ flex: 1, overflowY: 'auto', paddingTop: 2, paddingBottom: 4 }}>
        {filteredSections.map((entry) => {
          const section = entry.section;
          const hasSubs = section.isQuality ? entry.allowedLobPages.length > 0 : entry.allowedSubs.length > 0;
          const isOpen = expandedSections.has(section.id);
          const isActive = activePage === section.id;

          // Determine if we need a group header before this item
          const groupLabel = sectionGroups[section.id] ?? '';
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
                active={isActive || (!!section.isQuality && activePage.startsWith('lob-'))}
                hasChevron={hasSubs}
                isOpen={isOpen}
                collapsed={collapsed}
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
                      active={activePage === sub.id}
                      onClick={() => onNavigate(sub.id)}
                    />
                  ))}

                  {/* Quality Programs — flat LOB sub-items */}
                  {section.isQuality && (() => {
                    const visibleLobs = LOB_CONFIG.filter((lob) => entry.allowedLobPages.includes(`lob-${lob.id}`));
                    return visibleLobs.map((lob) => (
                      <NavBtn
                        key={lob.id}
                        icon={lob.icon}
                        label={lob.label}
                        depth={1}
                        active={activePage === `lob-${lob.id}`}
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
      <div style={{ padding: '8px 0', borderTop: `1px solid ${COLORS.border}`, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <button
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
