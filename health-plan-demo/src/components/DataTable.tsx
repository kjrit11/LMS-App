import { COLORS, FONTS } from '@/config/tokens';
import type { TableConfig } from '@/types';

const STATUS_COLORS: Record<string, string> = {
  improving: COLORS.emerald,
  'on-track': COLORS.emerald,
  exceeding: COLORS.emerald,
  active: COLORS.emerald,
  complete: COLORS.blue,
  flat: COLORS.amber,
  'at-risk': COLORS.amber,
  retraining: COLORS.amber,
  'on-target': COLORS.blue,
  declining: COLORS.rose,
  outreach: COLORS.violet,
  'chart-review': COLORS.blue,
  pending: COLORS.slateLight,
  High: COLORS.amber,
  Critical: COLORS.rose,
  Medium: COLORS.blue,
};

interface DataTableProps extends TableConfig {
  delay: number;
  onRowClick?: (rowIndex: number) => void;
}

export default function DataTable({ title, headers, rows, delay, onRowClick }: DataTableProps) {
  const getStatusColor = (val: string) => STATUS_COLORS[val] || COLORS.slateLight;

  return (
    <div
      style={{
        background: COLORS.white,
        borderRadius: 12,
        padding: '20px 24px',
        border: `1px solid ${COLORS.border}`,
        animation: `fadeSlideUp 0.5s ease ${delay}ms both`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: COLORS.navy,
            fontFamily: FONTS.head,
          }}
        >
          {title}
        </h3>
        {onRowClick && (
          <span style={{ fontSize: 10, color: COLORS.slateLight, fontFamily: FONTS.body, opacity: 0.5 }}>
            Click any row to drill →
          </span>
        )}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: FONTS.body,
            fontSize: 13,
          }}
        >
          <thead>
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    fontSize: 11,
                    fontWeight: 700,
                    color: COLORS.slateLight,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    borderBottom: `2px solid ${COLORS.border}`,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr
                key={ri}
                onClick={onRowClick ? () => onRowClick(ri) : undefined}
                style={{
                  borderBottom: `1px solid ${COLORS.borderLight}`,
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (onRowClick) e.currentTarget.style.background = '#f8fafc';
                }}
                onMouseLeave={(e) => {
                  if (onRowClick) e.currentTarget.style.background = 'transparent';
                }}
              >
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    style={{
                      padding: '10px 12px',
                      color: ci === 0 ? COLORS.navy : COLORS.slate,
                      fontWeight: ci === 0 ? 600 : 400,
                    }}
                  >
                    {ci === headers.length - 1 ? (
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 10px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 600,
                          background: getStatusColor(cell) + '18',
                          color: getStatusColor(cell),
                        }}
                      >
                        {cell}
                      </span>
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
