import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';

interface SectionDef {
  id: number;
  label: string;
}

interface CMTopBarSectionNavProps {
  sections: readonly SectionDef[];
  activeSection: number;
  completedSections: Set<number>;
  onNavigate: (sectionId: number) => void;
  onPrev: () => void;
  onNext: () => void;
  accentColor?: string;
}

export function CMTopBarSectionNav({
  sections,
  activeSection,
  completedSections,
  onNavigate,
  onPrev,
  onNext,
  accentColor = COLORS.navy,
}: CMTopBarSectionNavProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  /* Auto-scroll active tab into view */
  useEffect(() => {
    if (activeRef.current && scrollRef.current) {
      const container = scrollRef.current;
      const el = activeRef.current;
      const elLeft = el.offsetLeft;
      const elRight = elLeft + el.offsetWidth;
      const containerLeft = container.scrollLeft;
      const containerRight = containerLeft + container.offsetWidth;

      if (elLeft < containerLeft + 16) {
        container.scrollTo({ left: elLeft - 16, behavior: 'smooth' });
      } else if (elRight > containerRight - 16) {
        container.scrollTo({ left: elRight - container.offsetWidth + 16, behavior: 'smooth' });
      }
    }
  }, [activeSection]);

  const isFirst = activeSection <= sections[0].id;
  const isLast = activeSection >= sections[sections.length - 1].id;

  return (
    <div style={{
      background: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      marginBottom: 16,
      overflow: 'hidden',
    }}>
      {/* Tab bar row */}
      <div style={{ display: 'flex', alignItems: 'center', borderBottom: `1px solid ${COLORS.border}` }}>
        {/* Scrollable tabs */}
        <div
          ref={scrollRef}
          style={{
            flex: 1,
            display: 'flex',
            gap: 2,
            overflowX: 'auto',
            padding: '10px 12px',
            scrollbarWidth: 'none',
          }}
        >
          {sections.map((sec) => {
            const isActive = sec.id === activeSection;
            const isDone = completedSections.has(sec.id) && !isActive;
            return (
              <button
                key={sec.id}
                ref={isActive ? activeRef : undefined}
                onClick={() => onNavigate(sec.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  fontFamily: FONTS.body,
                  fontSize: 12,
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? accentColor : isDone ? '#eef2f5' : 'transparent',
                  color: isActive ? COLORS.white : isDone ? COLORS.slateLight : COLORS.slate,
                  transition: 'all 0.15s',
                  flexShrink: 0,
                  borderBottom: isActive ? `3px solid transparent` : '3px solid transparent',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#eef2f5'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = isDone ? '#eef2f5' : 'transparent'; }}
              >
                {/* Numbered pill */}
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 20, height: 20,
                  borderRadius: 10,
                  fontSize: 11,
                  fontWeight: 700,
                  background: isActive ? 'rgba(255,255,255,0.25)' : isDone ? COLORS.emerald : COLORS.border,
                  color: isActive ? COLORS.white : isDone ? COLORS.white : COLORS.slateLight,
                  flexShrink: 0,
                }}>
                  {isDone ? '✓' : sec.id}
                </span>
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Section counter + prev/next */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 12px',
          borderLeft: `1px solid ${COLORS.border}`,
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
            {activeSection} / {sections.length}
          </span>
          <button
            onClick={onPrev}
            disabled={isFirst}
            style={{
              width: 28, height: 28, borderRadius: 6,
              border: `1px solid ${COLORS.border}`,
              background: isFirst ? '#eef2f5' : COLORS.white,
              cursor: isFirst ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: isFirst ? 0.4 : 1, transition: 'all 0.15s',
            }}
            onMouseEnter={e => { if (!isFirst) e.currentTarget.style.borderColor = accentColor; }}
            onMouseLeave={e => { if (!isFirst) e.currentTarget.style.borderColor = COLORS.border; }}
          >
            <ChevronLeft style={{ width: 14, height: 14, color: COLORS.slate }} />
          </button>
          <button
            onClick={onNext}
            disabled={isLast}
            style={{
              width: 28, height: 28, borderRadius: 6,
              border: `1px solid ${isLast ? COLORS.border : accentColor}`,
              background: isLast ? '#eef2f5' : accentColor,
              cursor: isLast ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: isLast ? 0.4 : 1, transition: 'all 0.15s',
            }}
          >
            <ChevronRight style={{ width: 14, height: 14, color: isLast ? COLORS.slate : COLORS.white }} />
          </button>
        </div>
      </div>

      {/* Active section label bar */}
      <div style={{
        padding: '8px 16px',
        background: '#F8F9FC',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <div style={{
          width: 4, height: 16, borderRadius: 2,
          background: accentColor,
          flexShrink: 0,
        }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.head }}>
          Section {activeSection}: {sections.find(s => s.id === activeSection)?.label}
        </span>
        {completedSections.size > 0 && (
          <span style={{
            marginLeft: 'auto',
            fontSize: 11,
            color: COLORS.slateLight,
            fontFamily: FONTS.body,
          }}>
            {completedSections.size} of {sections.length} complete
          </span>
        )}
      </div>
    </div>
  );
}
