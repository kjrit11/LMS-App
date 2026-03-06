import { X } from 'lucide-react';
import { colors } from '@/design-system/tokens';

export interface GlobalFilterState {
  dateRange: string;
  lob: string;
  riskTier: string;
}

interface GlobalFilterBarProps {
  filters: GlobalFilterState;
  lobOptions: Array<{ id: string; label: string }>;
  onChange: (filters: GlobalFilterState) => void;
}

export default function GlobalFilterBar({ filters, lobOptions, onChange }: GlobalFilterBarProps) {
  const defaultFilterValues: GlobalFilterState = {
    dateRange: 'current-quarter',
    lob: 'all',
    riskTier: 'all',
  };

  const chips = [
    filters.dateRange !== 'current-quarter' ? { key: 'dateRange' as const, label: `Date: ${filters.dateRange}` } : null,
    filters.lob !== 'all' ? { key: 'lob' as const, label: `LOB: ${filters.lob}` } : null,
    filters.riskTier !== 'all' ? { key: 'riskTier' as const, label: `Risk: ${filters.riskTier}` } : null,
  ].filter(Boolean) as Array<{ key: keyof GlobalFilterState; label: string }>;

  const update = (key: keyof GlobalFilterState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <section
      aria-label="Global workspace filters"
      className="ci-card-surface"
      style={{
        borderRadius: 0,
        borderLeft: 'none',
        borderRight: 'none',
        padding: '8px 16px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.core.secondaryText, fontWeight: 700 }}>
        Date Range
        <select value={filters.dateRange} onChange={(e) => update('dateRange', e.target.value)} style={{ height: 32, borderRadius: 8, border: `1px solid ${colors.core.border}`, padding: '0 8px', fontSize: 12 }}>
          <option value="current-quarter">Current Quarter</option>
          <option value="last-quarter">Last Quarter</option>
          <option value="ytd">Year to Date</option>
        </select>
      </label>

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.core.secondaryText, fontWeight: 700 }}>
        Program / LOB
        <select value={filters.lob} onChange={(e) => update('lob', e.target.value)} style={{ height: 32, borderRadius: 8, border: `1px solid ${colors.core.border}`, padding: '0 8px', fontSize: 12 }}>
          <option value="all">All</option>
          {lobOptions.map((lob) => <option key={lob.id} value={lob.id}>{lob.label}</option>)}
        </select>
      </label>

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.core.secondaryText, fontWeight: 700 }}>
        Risk Tier
        <select value={filters.riskTier} onChange={(e) => update('riskTier', e.target.value)} style={{ height: 32, borderRadius: 8, border: `1px solid ${colors.core.border}`, padding: '0 8px', fontSize: 12 }}>
          <option value="all">All</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11, color: colors.core.metadataText, fontWeight: 600 }}>Showing: {filters.dateRange === 'current-quarter' ? 'Jan 1 - Mar 31' : filters.dateRange === 'last-quarter' ? 'Oct 1 - Dec 31' : 'Year to Date'}</span>
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => update(chip.key, defaultFilterValues[chip.key])}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 8px',
              borderRadius: 999,
              border: `1px solid ${colors.core.border}`,
              background: '#f8fafc',
              fontSize: 11,
              color: colors.core.secondaryText,
              cursor: 'pointer',
            }}
          >
            {chip.label}
            <X size={12} />
          </button>
        ))}
      </div>
    </section>
  );
}
