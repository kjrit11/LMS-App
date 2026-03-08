const countFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().replace(/,/g, '');
  if (!cleaned) return null;
  const suffixMatch = cleaned.match(/([kmb])$/i);
  const suffix = suffixMatch?.[1]?.toUpperCase();
  const multiplier = suffix === 'K' ? 1_000 : suffix === 'M' ? 1_000_000 : suffix === 'B' ? 1_000_000_000 : 1;
  const numericToken = cleaned
    .replace(/([kmb])$/i, '')
    .replace(/[^0-9.+-]/g, '');
  const parsed = Number(numericToken);
  if (!Number.isFinite(parsed)) return null;
  return parsed * multiplier;
}

export function parseMetricNumber(value: unknown): number | null {
  return toNumber(value);
}

function formatCompactCount(parsed: number): string {
  const abs = Math.abs(parsed);
  if (abs >= 1_000_000_000) return `${(parsed / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${(parsed / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(parsed / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`;
  return countFormatter.format(Math.round(parsed));
}

export function formatCountCompact(value: number | string | null | undefined): string {
  const parsed = toNumber(value);
  if (parsed === null) return value == null ? '' : String(value);
  return formatCompactCount(parsed);
}

function hasToken(text: string, tokens: string[]): boolean {
  const lower = text.toLowerCase();
  return tokens.some((token) => lower.includes(token));
}

export function formatRAF(value: number | string | null | undefined): string {
  const parsed = toNumber(value);
  if (parsed === null) return value == null ? '' : String(value);
  return parsed.toFixed(2);
}

export function formatPercent(value: number | string | null | undefined, decimals = 1): string {
  const parsed = toNumber(value);
  if (parsed === null) return value == null ? '' : String(value);
  return `${parsed.toFixed(decimals)}%`;
}

export function formatCount(value: number | string | null | undefined): string {
  const parsed = toNumber(value);
  if (parsed === null) return value == null ? '' : String(value);
  return formatCompactCount(parsed);
}

export function formatCurrency(value: number | string | null | undefined): string {
  const parsed = toNumber(value);
  if (parsed === null) return value == null ? '' : String(value);
  const abs = Math.abs(parsed);
  if (abs >= 1_000_000_000) return `$${(parsed / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `$${(parsed / 1_000_000).toFixed(1)}M`;
  return `$${countFormatter.format(Math.round(parsed))}`;
}

export function formatMetricValue(
  label: string,
  value: string | number,
  opts?: { suffix?: string },
): string {
  const raw = String(value);
  const suffix = opts?.suffix ?? '';
  const labelOrSuffix = `${label} ${suffix}`.toLowerCase();
  const parsed = toNumber(raw);
  if (parsed === null) return raw;

  const isCurrency = raw.includes('$') || suffix.includes('$') || hasToken(labelOrSuffix, ['pmpm', 'cost', 'savings', 'revenue', 'spend', 'paid', 'dollars']);
  const isPercent = raw.includes('%')
    || suffix.includes('%')
    || hasToken(labelOrSuffix, ['capture rate', 'closure rate', 'compliance', 'accuracy', 'percent']);
  const isRaf = hasToken(labelOrSuffix, ['raf']);
  const isCount = hasToken(labelOrSuffix, ['member', 'members', 'lives', 'patients', 'count', 'claims', 'admissions', 'visits', 'gaps', 'opportunities']);

  if (isRaf) return formatRAF(parsed);
  if (isCurrency) return formatCurrency(parsed);
  if (isPercent) return formatPercent(parsed, 1);
  if (isCount || Number.isInteger(parsed)) return formatCount(parsed);
  return parsed.toFixed(2);
}

export function formatTableCellValue(header: string, value: string | number): string {
  const raw = String(value);
  if (!raw.trim()) return raw;
  if (!/[0-9]/.test(raw)) return raw;
  return formatMetricValue(header, raw);
}

export function formatChartNumericValue(
  chartTitle: string,
  seriesKey: string,
  value: unknown,
): string | number {
  if (typeof value !== 'number' && typeof value !== 'string') return String(value ?? '');
  return formatMetricValue(`${chartTitle} ${seriesKey}`, String(value));
}
