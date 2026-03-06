import { COLORS, FONTS } from '@/config/tokens';

export interface WorkspaceTab {
  id: string;
  label: string;
  page: string;
}

interface TopWorkspaceNavProps {
  domainLabel: string;
  tabs: WorkspaceTab[];
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function TopWorkspaceNav({ domainLabel, tabs, activePage, onNavigate }: TopWorkspaceNavProps) {
  if (tabs.length <= 1) return null;

  return (
    <div
      data-testid="top-workspace-nav"
      style={{
        background: COLORS.white,
        borderBottom: `1px solid ${COLORS.border}`,
        padding: '10px 24px 0',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <h2
          style={{
            margin: 0,
            fontFamily: FONTS.head,
            fontSize: 15,
            fontWeight: 700,
            color: COLORS.navy,
          }}
        >
          {domainLabel}
        </h2>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          overflowX: 'auto',
          paddingBottom: 8,
          scrollbarWidth: 'thin',
        }}
      >
        {tabs.map((tab) => {
          const isActive = tab.page === activePage;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`workspace-tab-${tab.id}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(tab.page)}
              style={{
                border: 'none',
                background: 'transparent',
                color: isActive ? COLORS.navy : COLORS.slateLight,
                borderBottom: isActive ? `2px solid ${COLORS.blue}` : '2px solid transparent',
                fontFamily: FONTS.body,
                fontSize: 12.5,
                fontWeight: isActive ? 700 : 600,
                cursor: 'pointer',
                padding: '7px 10px',
                whiteSpace: 'nowrap',
                transition: 'color 0.15s ease, border-color 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.color = COLORS.slate;
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.color = COLORS.slateLight;
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
