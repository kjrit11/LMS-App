import { COLORS, FONTS } from '@/config/tokens';

interface Tab {
  id: string;
  label: string;
  icon?: React.ComponentType<{ style?: React.CSSProperties }>;
  count?: number;
}

interface Props {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  accentColor?: string;
}

export default function CMTabBar({ tabs, activeTab, onTabChange, accentColor = '#2563EB' }: Props) {
  return (
    <div style={{ display: 'flex', gap: 4, marginBottom: 16, flexWrap: 'wrap' }}>
      {tabs.map(t => {
        const active = t.id === activeTab;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 20,
              border: active ? `1.5px solid ${accentColor}` : `1px solid ${COLORS.border}`,
              background: active ? accentColor + '10' : COLORS.white,
              color: active ? accentColor : COLORS.slate,
              fontSize: 12, fontWeight: active ? 700 : 500,
              fontFamily: FONTS.body, cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {Icon && <Icon style={{ width: 13, height: 13 }} />}
            {t.label}
            {t.count != null && (
              <span style={{
                background: active ? accentColor : COLORS.border,
                color: active ? '#fff' : COLORS.slate,
                borderRadius: 10, padding: '1px 6px', fontSize: 11, fontWeight: 700,
              }}>
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
