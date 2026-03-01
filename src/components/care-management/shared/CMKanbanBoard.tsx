import { ChevronRight, ChevronLeft } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';

export interface KanbanCard {
  id: string;
  title: string;
  subtitle: string;
  badges: React.ReactNode;
  detail?: string;
}

export interface KanbanColumn {
  id: string;
  label: string;
  color: string;
  cards: KanbanCard[];
}

interface Props {
  columns: KanbanColumn[];
  onMoveCard: (cardId: string, fromColumnId: string, toColumnId: string) => void;
  onCardClick?: (cardId: string) => void;
}

export default function CMKanbanBoard({ columns, onMoveCard, onCardClick }: Props) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${columns.length}, 1fr)`,
      gap: 10, minHeight: 300,
    }}>
      {columns.map((col, ci) => (
        <div key={col.id} style={{
          background: '#eef2f5', borderRadius: 10,
          border: `1px solid ${COLORS.border}`, padding: 10,
          display: 'flex', flexDirection: 'column',
        }}>
          {/* Column header */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10,
            padding: '6px 8px', borderRadius: 6, background: col.color + '12',
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: 4, background: col.color,
            }} />
            <span style={{
              fontSize: 11, fontWeight: 700, color: col.color,
              fontFamily: FONTS.body, flex: 1,
            }}>
              {col.label}
            </span>
            <span style={{
              fontSize: 10, fontWeight: 700, color: col.color,
              background: col.color + '20', borderRadius: 10,
              padding: '1px 6px',
            }}>
              {col.cards.length}
            </span>
          </div>

          {/* Cards */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, overflow: 'auto' }}>
            {col.cards.map(card => (
              <div
                key={card.id}
                onClick={() => onCardClick?.(card.id)}
                style={{
                  background: COLORS.white, borderRadius: 8,
                  border: `1px solid ${COLORS.border}`, padding: '8px 10px',
                  cursor: onCardClick ? 'pointer' : 'default',
                  transition: 'box-shadow 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy, marginBottom: 3 }}>
                  {card.title}
                </div>
                <div style={{ fontSize: 10, color: COLORS.slateLight, marginBottom: 6 }}>
                  {card.subtitle}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
                  {card.badges}
                </div>
                {card.detail && (
                  <div style={{ fontSize: 10, color: COLORS.slate, lineHeight: 1.4 }}>
                    {card.detail}
                  </div>
                )}
                {/* Move buttons */}
                <div style={{ display: 'flex', gap: 4, marginTop: 6, justifyContent: 'flex-end' }}>
                  {ci > 0 && (
                    <button
                      onClick={e => { e.stopPropagation(); onMoveCard(card.id, col.id, columns[ci - 1].id); }}
                      title={`Move to ${columns[ci - 1].label}`}
                      style={moveBtn}
                    >
                      <ChevronLeft style={{ width: 12, height: 12 }} />
                    </button>
                  )}
                  {ci < columns.length - 1 && (
                    <button
                      onClick={e => { e.stopPropagation(); onMoveCard(card.id, col.id, columns[ci + 1].id); }}
                      title={`Move to ${columns[ci + 1].label}`}
                      style={moveBtn}
                    >
                      <ChevronRight style={{ width: 12, height: 12 }} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {col.cards.length === 0 && (
              <div style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: COLORS.slateLight, fontSize: 11, fontStyle: 'italic',
              }}>
                No items
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

const moveBtn: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 22, height: 22, borderRadius: 4,
  border: `1px solid ${COLORS.border}`, background: COLORS.white,
  color: COLORS.slate, cursor: 'pointer', padding: 0,
};
