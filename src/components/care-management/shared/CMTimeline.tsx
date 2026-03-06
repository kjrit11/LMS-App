import { COLORS, FONTS } from '@/config/tokens';

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ style?: React.CSSProperties }>;
  color: string;
  badge?: React.ReactNode;
  detail?: React.ReactNode;
}

interface Props {
  entries: TimelineEntry[];
  emptyMessage?: string;
}

export default function CMTimeline({ entries, emptyMessage = 'No entries yet.' }: Props) {
  if (entries.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 32, color: COLORS.slateLight, fontSize: 13, fontFamily: FONTS.body }}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', paddingLeft: 28 }}>
      {/* Vertical line */}
      <div style={{ position: 'absolute', left: 9, top: 6, bottom: 6, width: 2, background: COLORS.border, borderRadius: 1 }} />

      {entries.map((entry, i) => {
        const Icon = entry.icon;
        return (
          <div key={entry.id} style={{ position: 'relative', marginBottom: i < entries.length - 1 ? 16 : 0 }}>
            {/* Dot */}
            <div style={{
              position: 'absolute', left: -28 + 3, top: 4,
              width: 14, height: 14, borderRadius: 7,
              background: entry.color + '20', border: `2px solid ${entry.color}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {Icon && <Icon style={{ width: 8, height: 8, color: entry.color }} />}
            </div>

            {/* Content */}
            <div style={{
              background: COLORS.white, borderRadius: 8,
              border: `1px solid ${COLORS.border}`, padding: '10px 14px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.body }}>
                    {entry.title}
                  </div>
                  {entry.subtitle && (
                    <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>
                      {entry.subtitle}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {entry.badge}
                  <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {entry.date}
                  </span>
                </div>
              </div>
              {entry.detail && <div style={{ marginTop: 8 }}>{entry.detail}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
