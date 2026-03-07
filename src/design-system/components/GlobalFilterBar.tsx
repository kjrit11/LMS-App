import { X } from 'lucide-react';
import { colors } from '@/design-system/tokens';
import AppSelect from '@/components/shared/AppSelect';

export interface GlobalFilterState {
  dateRange: string;
  lob: string;
  riskTier: string;
}

interface GlobalFilterBarProps {
  filters: GlobalFilterState;
  lobOptions: Array<{ id: string; label: string }>;
  onChange: (filters: GlobalFilterState) => void;
  isRefreshing?: boolean;
  lastRefreshedAt?: number;
}

export default function GlobalFilterBar({
  filters,
  lobOptions,
  onChange,
  isRefreshing = false,
  lastRefreshedAt,
}: GlobalFilterBarProps) {
  const defaultFilterValues: GlobalFilterState = {
    dateRange: 'current-quarter',
    lob: 'all',
    riskTier: 'all',
  };

  const lobLabelMap = new Map(lobOptions.map((lobOption) => [lobOption.id, lobOption.label]));
  const dateLabelMap: Record<string, string> = {
    'current-quarter': 'Current Quarter',
    'last-quarter': 'Last Quarter',
    ytd: 'Year to Date',
  };

  const chips = [
    filters.dateRange !== 'current-quarter' ? { key: 'dateRange' as const, label: `Date: ${dateLabelMap[filters.dateRange] || filters.dateRange}` } : null,
    filters.lob !== 'all' ? { key: 'lob' as const, label: `LOB: ${lobLabelMap.get(filters.lob) || filters.lob}` } : null,
    filters.riskTier !== 'all' ? { key: 'riskTier' as const, label: `Risk: ${filters.riskTier}` } : null,
  ].filter(Boolean) as Array<{ key: keyof GlobalFilterState; label: string }>;

  const update = (key: keyof GlobalFilterState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const lastRefreshedText = (() => {
    if (isRefreshing) return 'Updating...';
    if (!lastRefreshedAt) return 'LIVE';
    const seconds = Math.max(0, Math.round((Date.now() - lastRefreshedAt) / 1000));
    if (seconds < 60) return `LIVE • Last refreshed ${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    return `LIVE • Last refreshed ${minutes}m ago`;
  })();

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
        <AppSelect
          dataTestId="global-filter-date-range"
          ariaLabel="Date Range"
          value={filters.dateRange}
          onChange={(value) => update('dateRange', value)}
          options={[
            { value: 'current-quarter', label: 'Current Quarter' },
            { value: 'last-quarter', label: 'Last Quarter' },
            { value: 'ytd', label: 'Year to Date' },
          ]}
          selectStyle={{ height: 32, fontSize: 12 }}
        />
      </label>

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.core.secondaryText, fontWeight: 700 }}>
        Program / LOB
        <AppSelect
          dataTestId="global-filter-lob"
          ariaLabel="Program or line of business"
          value={filters.lob}
          onChange={(value) => update('lob', value)}
          options={[{ value: 'all', label: 'All' }, ...lobOptions.map((lob) => ({ value: lob.id, label: lob.label }))]}
          selectStyle={{ height: 32, fontSize: 12 }}
        />
      </label>

      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.core.secondaryText, fontWeight: 700 }}>
        Risk Tier
        <AppSelect
          dataTestId="global-filter-risk-tier"
          ariaLabel="Risk tier"
          value={filters.riskTier}
          onChange={(value) => update('riskTier', value)}
          options={[
            { value: 'all', label: 'All' },
            { value: 'critical', label: 'Critical' },
            { value: 'high', label: 'High' },
            { value: 'medium', label: 'Medium' },
            { value: 'low', label: 'Low' },
          ]}
          selectStyle={{ height: 32, fontSize: 12 }}
        />
      </label>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span
          data-testid="global-filter-refresh-status"
          style={{
            fontSize: 11,
            color: isRefreshing ? colors.semantic.info : colors.core.metadataText,
            fontWeight: 700,
            minWidth: 120,
          }}
        >
          {lastRefreshedText}
        </span>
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
