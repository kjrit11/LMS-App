import { colors, density, type DensityMode } from '@/design-system/tokens';

interface WorkQueueTableProps<T extends Record<string, unknown>> {
  headers: Array<{ key: keyof T; label: string; align?: 'left' | 'right' }>;
  rows: T[];
  densityMode?: DensityMode;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

export default function WorkQueueTable<T extends Record<string, unknown>>({
  headers,
  rows,
  densityMode = 'comfortable',
  onRowClick,
  emptyMessage = 'No records found for this queue.',
}: WorkQueueTableProps<T>) {
  const rowHeight = density[densityMode].rowHeight;

  return (
    <div className="ci-card-surface" data-density={densityMode} style={{ overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={String(header.key)}
                style={{
                  textAlign: header.align ?? 'left',
                  padding: '10px 12px',
                  borderBottom: `1px solid ${colors.core.border}`,
                  color: colors.core.metadataText,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={headers.length}>
                <div className="ci-empty-state" style={{ border: 'none', borderRadius: 0 }}>{emptyMessage}</div>
              </td>
            </tr>
          )}
          {rows.map((row, idx) => (
            <tr
              key={idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={onRowClick ? 'ci-focus-visible' : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter') onRowClick(row); } : undefined}
              style={{
                borderBottom: `1px solid ${colors.core.borderLight}`,
                cursor: onRowClick ? 'pointer' : 'default',
                height: rowHeight,
              }}
            >
              {headers.map((header) => (
                <td
                  key={String(header.key)}
                  style={{
                    padding: '8px 12px',
                    textAlign: header.align ?? 'left',
                    color: colors.core.bodyText,
                    fontSize: 13,
                  }}
                >
                  {String(row[header.key] ?? '-')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
