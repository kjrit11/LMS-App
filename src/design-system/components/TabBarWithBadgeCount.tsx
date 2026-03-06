import { colors } from '@/design-system/tokens';

export interface BadgeTab {
  id: string;
  label: string;
  count?: number;
}

export default function TabBarWithBadgeCount({
  tabs,
  activeTab,
  onChange,
}: {
  tabs: BadgeTab[];
  activeTab: string;
  onChange: (tabId: string) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 4, overflowX: 'auto', borderBottom: `1px solid ${colors.core.border}` }}>
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            className="ci-focus-visible"
            onClick={() => onChange(tab.id)}
            style={{
              border: 'none',
              borderBottom: active ? `2px solid ${colors.core.actionBlue}` : '2px solid transparent',
              background: 'transparent',
              padding: '10px 12px',
              fontSize: 13,
              fontWeight: active ? 700 : 600,
              color: active ? colors.core.primaryNavy : colors.core.secondaryText,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {tab.label}
            {typeof tab.count === 'number' && tab.count > 0 && (
              <span
                className="ci-numeric"
                style={{
                  minWidth: 18,
                  height: 18,
                  borderRadius: 999,
                  padding: '0 6px',
                  fontSize: 11,
                  fontWeight: 700,
                  background: '#fee2e2',
                  color: '#b91c1c',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
