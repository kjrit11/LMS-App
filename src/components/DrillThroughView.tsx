import { useState, useRef, useCallback } from 'react';
import { ArrowLeft, CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { RenderChart } from './ChartCard';
import PatientDrillList from './PatientDrillList';
import type { DrillDetail, DrillInsight, PatientFilter } from '@/types';
import type { Patient } from '@/config/patientData';
import { parseMetricNumber } from '@/lib/formatters';

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function metricLabelMatches(sourceLabel: string, detailTitle: string): boolean {
  const ignoredTokens = new Set(['detail', 'overall', 'performance', 'score', 'scores', 'rate', 'rates', 'summary', 'dashboard', 'view']);
  const sourceTokens = normalizeText(sourceLabel).split(' ').filter((token) => token && !ignoredTokens.has(token));
  const titleTokens = new Set(normalizeText(detailTitle).split(' ').filter((token) => token && !ignoredTokens.has(token)));
  if (sourceTokens.length === 0) return true;
  return sourceTokens.some((token) => titleTokens.has(token));
}

function metricValueMatches(sourceValue: string, valuesToCheck: string[]): boolean {
  const numericSource = parseMetricNumber(sourceValue);
  const rawSource = sourceValue.trim();
  const sourceHasPercent = rawSource.includes('%');
  const sourceHasCurrency = rawSource.includes('$');
  const sourceHasStar = rawSource.includes('★');

  return valuesToCheck.some((candidate) => {
    const rawCandidate = String(candidate).trim();
    if (rawCandidate === rawSource) return true;

    const numericCandidate = parseMetricNumber(rawCandidate);
    if (numericSource !== null && numericCandidate !== null && Math.abs(numericSource - numericCandidate) < 0.001) {
      if (sourceHasPercent && !rawCandidate.includes('%')) return false;
      if (sourceHasCurrency && !rawCandidate.includes('$')) return false;
      if (sourceHasStar && !rawCandidate.includes('★')) return false;
      return true;
    }

    return false;
  });
}

function InsightBadge({ insight }: { insight: DrillInsight }) {
  const config = {
    positive: { icon: CheckCircle2, color: COLORS.emerald, bg: COLORS.emeraldLight },
    negative: { icon: XCircle, color: COLORS.rose, bg: COLORS.roseLight },
    warning: { icon: AlertTriangle, color: COLORS.amber, bg: COLORS.amberLight },
    neutral: { icon: Info, color: COLORS.blue, bg: COLORS.blueLight },
  }[insight.type];
  const Icon = config.icon;

  return (
    <div
      style={{
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
        padding: '12px 16px',
        borderRadius: 10,
        background: config.bg + '60',
        border: `1px solid ${config.color}20`,
      }}
    >
      <Icon style={{ width: 16, height: 16, color: config.color, flexShrink: 0, marginTop: 1 }} />
      <span style={{ fontSize: 13, color: COLORS.slate, fontFamily: FONTS.body, lineHeight: 1.5 }}>
        {insight.text}
      </span>
    </div>
  );
}

interface DrillThroughViewProps {
  detail: DrillDetail;
  onBack: () => void;
  onSelectPatient?: (p: Patient) => void;
  onRowDrill?: (rowIndex: number) => void;
}

export default function DrillThroughView({ detail, onBack, onSelectPatient, onRowDrill }: DrillThroughViewProps) {
  const [activeRowFilter, setActiveRowFilter] = useState<PatientFilter | null>(null);
  const [selectedRowIdx, setSelectedRowIdx] = useState<number | null>(null);
  const patientListRef = useRef<HTMLDivElement>(null);

  const handleRowClick = useCallback((ri: number) => {
    if (!detail.rowFilters || !detail.rowFilters[ri]) return;
    const newFilter = detail.rowFilters[ri];
    if (selectedRowIdx === ri) {
      // Toggle off
      setActiveRowFilter(null);
      setSelectedRowIdx(null);
    } else {
      setActiveRowFilter(newFilter);
      setSelectedRowIdx(ri);
      // Scroll to patient list after a tick
      setTimeout(() => {
        patientListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [detail.rowFilters, selectedRowIdx]);

  const clearRowFilter = useCallback(() => {
    setActiveRowFilter(null);
    setSelectedRowIdx(null);
  }, []);

  if (!detail) {
    onBack();
    return null;
  }

  const tableHeaders = detail.breakdownTable?.headers ?? [];
  const tableRows = detail.breakdownTable?.rows ?? [];
  const sourceType = detail.queryContext?.sourceType;
  const expectedCount = Number(detail.queryContext?.filters?.summaryCount);
  const hasExpectedCount = Number.isFinite(expectedCount) && expectedCount >= 0;
  const detailRowCount = Number(detail.queryContext?.filters?.detailRowCount);
  const hasDetailRowCount = Number.isFinite(detailRowCount) && detailRowCount >= 0;
  const expectedLabel = String(detail.queryContext?.filters?.sourceLabel || detail.title).trim();
  const expectedValue = String(detail.queryContext?.filters?.sourceValue || '').trim();
  const valueCandidates = [
    ...detail.summaryCards.map((card) => String(card.value)),
    ...tableRows.flatMap((row) => Object.values(row).map((value) => String(value))),
  ];
  const metricLabelMatch = metricLabelMatches(expectedLabel, detail.title);
  const metricValueMatch = expectedValue ? metricValueMatches(expectedValue, valueCandidates) : true;
  const metricMatch = sourceType === 'chart' || sourceType === 'table-row'
    ? metricLabelMatch
    : metricLabelMatch && metricValueMatch;
  const countMatches = sourceType === 'kpi'
    ? metricValueMatch
    : (hasExpectedCount && hasDetailRowCount ? expectedCount === detailRowCount : null);
  const hasRowFilters = !!(detail.rowFilters && detail.rowFilters.length > 0 && detail.patientFilter && onSelectPatient);
  const hasRowDrill = !!onRowDrill && !hasRowFilters;

  const statusColor = (val: string | number) => {
    const s = String(val).toLowerCase();
    const map: Record<string, string> = {
      above: COLORS.emerald, passing: COLORS.emerald, met: COLORS.emerald, done: COLORS.emerald,
      'on-track': COLORS.emerald, exceeding: COLORS.emerald, 'above-target': COLORS.emerald, active: COLORS.emerald,
      improving: COLORS.emerald, complete: COLORS.blue, 'on-target': COLORS.blue, stable: COLORS.blue,
      'at-risk': COLORS.amber, 'low-risk': COLORS.blue, flat: COLORS.amber, retraining: COLORS.amber,
      breached: COLORS.rose, declining: COLORS.rose, priority: COLORS.rose, critical: COLORS.rose,
      high: COLORS.amber, medium: COLORS.blue,
    };
    return map[s] || null;
  };

  const isStatusColumn = (header: string) => {
    const lower = header.toLowerCase();
    return ['status', 'trend', 'priority', 'sla status', 'outreach status'].includes(lower);
  };

  return (
    <div data-testid="drilldown-detail-view" style={{ flex: 1, overflowY: 'auto', background: COLORS.bg }}>
      {/* ── Header ── */}
      <div
        style={{
          padding: '24px 40px',
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <button
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            background: COLORS.white,
            cursor: 'pointer',
            fontSize: 13,
            fontFamily: FONTS.body,
            fontWeight: 500,
            color: COLORS.slateLight,
            marginBottom: 16,
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = detail.color;
            e.currentTarget.style.color = detail.color;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = COLORS.border;
            e.currentTarget.style.color = COLORS.slateLight;
          }}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <div style={{ width: 4, height: 28, borderRadius: 2, background: detail.color }} />
          <div>
            <h1
              data-testid="drilldown-metric-title"
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 2,
              }}
            >
              {detail.title}
            </h1>
            <p style={{ fontSize: 13, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              {detail.subtitle}
            </p>
            {detail.queryContext && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: COLORS.slateLight,
                    fontFamily: FONTS.body,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {detail.queryContext.timeframe}
                </span>
                {Object.entries(detail.queryContext.filters).map(([key, value]) => (
                  <span
                    key={key}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '3px 8px',
                      borderRadius: 999,
                      border: `1px solid ${COLORS.border}`,
                      fontSize: 11,
                      color: COLORS.slate,
                      fontFamily: FONTS.body,
                      background: COLORS.white,
                    }}
                  >
                    {key}: {String(value)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ padding: '24px 40px 60px', maxWidth: 1280 }}>
        {/* Summary Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.min(detail.summaryCards.length, 4)}, 1fr)`,
            gap: 16,
            marginBottom: 24,
          }}
        >
          {detail.summaryCards.map((card, i) => (
            <div
              key={card.label}
              style={{
                background: COLORS.white,
                borderRadius: 10,
                padding: '16px 20px',
                border: `1px solid ${COLORS.border}`,
                animation: `fadeSlideUp 0.4s ease ${80 + i * 60}ms both`,
              }}
            >
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: COLORS.slateLight,
                  fontFamily: FONTS.body,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: 4,
                }}
              >
                {card.label}
              </p>
              <p
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.navy,
                  fontFamily: FONTS.head,
                  lineHeight: 1.1,
                }}
              >
                {card.value}
              </p>
              {card.subtext && (
                <p
                  style={{
                    fontSize: 11,
                    color: COLORS.slateLight,
                    fontFamily: FONTS.body,
                    marginTop: 4,
                  }}
                >
                  {card.subtext}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Chart (optional) */}
        {detail.chart && (
          <div
            style={{
              background: COLORS.white,
              borderRadius: 12,
              padding: '20px 24px',
              border: `1px solid ${COLORS.border}`,
              marginBottom: 24,
              animation: 'fadeSlideUp 0.4s ease 300ms both',
            }}
          >
            <h3
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 20,
              }}
            >
              {detail.chart.title}
            </h3>
            <RenderChart chart={detail.chart} />
          </div>
        )}

        {/* Breakdown Table */}
        <div
          data-testid="drilldown-breakdown-table"
          style={{
            background: COLORS.white,
            borderRadius: 12,
            padding: '20px 24px',
            border: `1px solid ${COLORS.border}`,
            marginBottom: 24,
            animation: 'fadeSlideUp 0.4s ease 400ms both',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                margin: 0,
              }}
            >
              Detailed Breakdown
            </h3>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span data-testid="drilldown-row-count" style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                {tableRows.length} record{tableRows.length === 1 ? '' : 's'}
              </span>
              {hasExpectedCount && (
                <span
                  data-testid="drilldown-summary-match"
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: countMatches ? COLORS.emerald : COLORS.amber,
                    fontFamily: FONTS.body,
                  }}
                >
                  {countMatches ? 'Summary matched' : 'Summary differs'}
                </span>
              )}
              <span
                data-testid="drilldown-metric-match"
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: metricMatch ? COLORS.emerald : COLORS.amber,
                  fontFamily: FONTS.body,
                }}
              >
                {metricMatch ? 'Metric matched' : 'Metric differs'}
              </span>
            </div>
            {hasRowFilters && (
              <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, fontStyle: 'italic' }}>
                Click a row to filter patients below
              </span>
            )}
            {hasRowDrill && (
              <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, fontStyle: 'italic' }}>
                Click any row to drill &rarr;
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
                  {tableHeaders.map((h) => (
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
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, ri) => {
                  const isFilterClickable = hasRowFilters && detail.rowFilters![ri];
                  const isClickable = isFilterClickable || hasRowDrill;
                  const isSelected = selectedRowIdx === ri;
                  return (
                    <tr
                      key={ri}
                      data-testid={`drilldown-breakdown-row-${ri}`}
                      onClick={
                        isFilterClickable
                          ? () => handleRowClick(ri)
                          : hasRowDrill
                            ? () => onRowDrill!(ri)
                            : undefined
                      }
                      style={{
                        borderBottom: `1px solid ${COLORS.borderLight}`,
                        cursor: isClickable ? 'pointer' : 'default',
                        transition: 'all 0.15s ease',
                        background: isSelected ? detail.color + '0c' : 'transparent',
                        borderLeft: isSelected ? `3px solid ${detail.color}` : '3px solid transparent',
                      }}
                      onMouseEnter={e => {
                        if (isClickable && !isSelected) {
                          e.currentTarget.style.background = '#eef2f5';
                        }
                      }}
                      onMouseLeave={e => {
                        if (isClickable && !isSelected) {
                          e.currentTarget.style.background = 'transparent';
                        }
                      }}
                    >
                      {tableHeaders.map((h, ci) => {
                        const val = row[h];
                        const sc = isStatusColumn(h) ? statusColor(val) : null;
                        return (
                          <td
                            key={h}
                            style={{
                              padding: '10px 12px',
                              color: ci === 0 ? COLORS.navy : COLORS.slate,
                              fontWeight: ci === 0 ? 600 : 400,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {sc ? (
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '2px 10px',
                                  borderRadius: 20,
                                  fontSize: 11,
                                  fontWeight: 600,
                                  background: sc + '18',
                                  color: sc,
                                }}
                              >
                                {String(val)}
                              </span>
                            ) : (
                              String(val ?? '')
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Insights */}
        {detail.insights && detail.insights.length > 0 && (
          <div
            style={{
              animation: 'fadeSlideUp 0.4s ease 500ms both',
              marginBottom: detail.patientFilter && onSelectPatient ? 24 : 0,
            }}
          >
            <h3
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 12,
              }}
            >
              Key Insights
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {detail.insights.map((insight, i) => (
                <InsightBadge key={i} insight={insight} />
              ))}
            </div>
          </div>
        )}

        {/* Patient Drill-Down List */}
        {detail.patientFilter && onSelectPatient && (
          <div ref={patientListRef}>
            <PatientDrillList
              filter={detail.patientFilter}
              color={detail.color}
              onSelectPatient={onSelectPatient}
              activeRowFilter={activeRowFilter}
              onClearRowFilter={clearRowFilter}
            />
          </div>
        )}
      </div>
    </div>
  );
}
