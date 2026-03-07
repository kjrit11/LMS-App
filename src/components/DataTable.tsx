import { useState, useMemo } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import AppSelect from '@/components/shared/AppSelect';
import { formatTableCellValue } from '@/lib/formatters';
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
  mvp: '#b45309',
  development: COLORS.blue,
  planned: COLORS.slateLight,
};

interface DataTableProps extends TableConfig {
  delay: number;
  onRowClick?: (rowIndex: number) => void;
  dataTestId?: string;
  rowTestIdPrefix?: string;
}

export default function DataTable({ title, headers, rows, delay, onRowClick, filterableColumns, dataTestId, rowTestIdPrefix = 'dashboard-table-row' }: DataTableProps) {
  const getStatusColor = (val: string) => STATUS_COLORS[val] || COLORS.slateLight;

  // Filter state: one active filter value per filterable column index
  const [activeFilters, setActiveFilters] = useState<Record<number, string>>({});

  // Build unique values per filterable column
  const filterOptions = useMemo(() => {
    if (!filterableColumns || filterableColumns.length === 0) return {};
    const opts: Record<number, string[]> = {};
    for (const ci of filterableColumns) {
      const vals = new Set<string>();
      for (const row of rows) {
        if (row[ci]) vals.add(row[ci]);
      }
      opts[ci] = Array.from(vals).sort();
    }
    return opts;
  }, [rows, filterableColumns]);

  // Compute filtered rows (keep original index for drill-through mapping)
  const filteredRows = useMemo(() => {
    const indexed = rows.map((row, idx) => ({ row, originalIndex: idx }));
    if (Object.keys(activeFilters).length === 0) return indexed;
    return indexed.filter(({ row }) =>
      Object.entries(activeFilters).every(([ci, val]) => {
        if (!val) return true;
        return row[Number(ci)] === val;
      })
    );
  }, [rows, activeFilters]);

  const hasFilters = filterableColumns && filterableColumns.length > 0;
  const isFiltered = Object.values(activeFilters).some(Boolean);

  return (
    <div
      data-testid={dataTestId}
      style={{
        background: COLORS.white,
        borderRadius: 12,
        padding: '20px 24px',
        border: `1px solid ${COLORS.border}`,
        animation: `fadeSlideUp 0.5s ease ${delay}ms both`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: hasFilters ? 12 : 16 }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isFiltered && (
            <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              {filteredRows.length} of {rows.length}
            </span>
          )}
          {onRowClick && (
            <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, opacity: 0.5 }}>
              Click any row to drill →
            </span>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      {hasFilters && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {filterableColumns!.map((ci) => {
            const options = filterOptions[ci] || [];
            if (options.length <= 1) return null;
            return (
              <div key={ci} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#7b8fa0', fontFamily: FONTS.body }}>
                  {headers[ci]}:
                </span>
                <AppSelect
                  ariaLabel={`${headers[ci]} filter`}
                  value={activeFilters[ci] || 'all'}
                  onChange={(value) => {
                    setActiveFilters((prev) => {
                      const next = { ...prev };
                      if (value && value !== 'all') next[ci] = value;
                      else delete next[ci];
                      return next;
                    });
                  }}
                  options={[
                    { value: 'all', label: 'All' },
                    ...options.map((v) => ({ value: v, label: v })),
                  ]}
                  minWidth={120}
                  selectStyle={{
                    height: 28,
                    borderRadius: 6,
                    borderColor: activeFilters[ci] ? '#2563EB' : COLORS.border,
                    background: activeFilters[ci] ? '#eef2ff' : COLORS.white,
                    fontSize: 11,
                    fontWeight: 500,
                    padding: '0 26px 0 8px',
                  }}
                />
              </div>
            );
          })}
          {isFiltered && (
            <button
              onClick={() => setActiveFilters({})}
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                border: `1px solid ${COLORS.border}`,
                background: 'transparent',
                fontSize: 11,
                fontWeight: 600,
                color: '#e85d4a',
                cursor: 'pointer',
                fontFamily: FONTS.body,
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: FONTS.body,
            fontSize: 13,
            fontVariantNumeric: 'tabular-nums',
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
            {filteredRows.map(({ row, originalIndex }) => (
              <tr
                key={originalIndex}
                data-testid={`${rowTestIdPrefix}-${originalIndex}`}
                onClick={onRowClick ? () => onRowClick(originalIndex) : undefined}
                role={onRowClick ? 'button' : undefined}
                aria-label={onRowClick ? `Open row ${originalIndex + 1}` : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter') onRowClick(originalIndex); } : undefined}
                style={{
                  borderBottom: `1px solid ${COLORS.borderLight}`,
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'background 0.15s ease',
                  minHeight: 44,
                }}
                onMouseEnter={(e) => {
                  if (onRowClick) e.currentTarget.style.background = '#eef2f5';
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
                      formatTableCellValue(headers[ci] || '', cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {filteredRows.length === 0 && (
              <tr>
                <td
                  colSpan={headers.length}
                  style={{ padding: '20px 12px', textAlign: 'center', color: '#7b8fa0', fontSize: 12, fontStyle: 'italic' }}
                >
                  No rows match current filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
