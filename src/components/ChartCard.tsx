import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';
import { COLORS, CHART_COLORS, FONTS } from '@/config/tokens';
import { formatChartNumericValue } from '@/lib/formatters';
import type { ChartConfig } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CHART CARD WRAPPER
   ═══════════════════════════════════════════════════════════════ */
export function ChartCard({
  title,
  children,
  delay,
  onClick,
  dataTestId,
}: {
  title: string;
  children: React.ReactNode;
  delay: number;
  onClick?: () => void;
  dataTestId?: string;
}) {
  return (
    <div
      data-testid={dataTestId}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `View details for ${title}` : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter') onClick(); } : undefined}
      style={{
        background: COLORS.white,
        borderRadius: 12,
        padding: '20px 24px',
        border: `1px solid ${COLORS.border}`,
        animation: `fadeSlideUp 0.5s ease ${delay}ms both`,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = COLORS.slate;
          e.currentTarget.style.boxShadow = '0 4px 16px rgba(51,65,85,0.08)';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = COLORS.border;
          e.currentTarget.style.boxShadow = 'none';
        }
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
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
        {onClick && (
          <span
            style={{
              fontSize: 11,
              color: COLORS.slateLight,
              fontFamily: FONTS.body,
              opacity: 0.5,
            }}
          >
            Click to drill →
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CHART RENDERER
   ═══════════════════════════════════════════════════════════════ */
const tooltipStyle = {
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 12,
  fontFamily: FONTS.body,
};

const axisTickStyle = { fontSize: 11, fill: '#7b8fa0' };
const legendStyle = { fontSize: 11, fontFamily: FONTS.body };

export function RenderChart({ chart }: { chart: ChartConfig }) {
  const tooltipFormatter = (value: unknown, name: string) =>
    [formatChartNumericValue(chart.title, name || '', value), name];

  /* ─── LINE ─── */
  if (chart.type === 'line' && chart.lines) {
    const xKey = Object.keys(chart.data[0]).find(
      (k) => !chart.lines!.some((l) => l.key === k)
    );
    return (
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={chart.data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f5" />
          <XAxis dataKey={xKey} tick={axisTickStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} formatter={tooltipFormatter} />
          <Legend wrapperStyle={legendStyle} />
          {chart.lines.map((l) => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              stroke={l.color}
              strokeWidth={2.5}
              dot={{ r: 3, fill: l.color }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  /* ─── AREA ─── */
  if (chart.type === 'area' && chart.areas) {
    const xKey = Object.keys(chart.data[0]).find(
      (k) => !chart.areas!.some((a) => a.key === k)
    );
    return (
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={chart.data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f5" />
          <XAxis dataKey={xKey} tick={axisTickStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} formatter={tooltipFormatter} />
          <Legend wrapperStyle={legendStyle} />
          {chart.areas.map((a) => (
            <Area
              key={a.key}
              type="monotone"
              dataKey={a.key}
              stroke={a.color}
              fill={a.color}
              fillOpacity={a.color === CHART_COLORS.target ? 0.5 : 0.15}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  /* ─── BAR ─── */
  if (chart.type === 'bar' && chart.bars) {
    const xKey = Object.keys(chart.data[0]).find(
      (k) => !chart.bars!.some((b) => b.key === k) && k !== 'color' && k !== 'target'
    );
    return (
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={chart.data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f5" />
          <XAxis dataKey={xKey} tick={axisTickStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} formatter={tooltipFormatter} />
          {(chart.data[0] as Record<string, unknown>).target !== undefined && (
            <Bar dataKey="target" fill={CHART_COLORS.target} radius={[4, 4, 0, 0]} name="Target" />
          )}
          {chart.bars.map((b) => (
            <Bar key={b.key} dataKey={b.key} radius={[4, 4, 0, 0]} name={b.name}>
              {chart.data.map((entry, i) => (
                <Cell key={i} fill={(entry as Record<string, string>).color || b.color} />
              ))}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  /* ─── RADAR ─── */
  if (chart.type === 'radar') {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={chart.data} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke={CHART_COLORS.target} />
          <PolarAngleAxis
            dataKey="metric"
            tick={{ fontSize: 11, fill: '#7b8fa0', fontFamily: FONTS.body }}
          />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 11, fill: '#7b8fa0' }} />
          <Radar name="Target" dataKey="target" stroke={CHART_COLORS.target} fill={CHART_COLORS.target} fillOpacity={0.4} />
          <Radar
            name="Score"
            dataKey="score"
            stroke={CHART_COLORS.chart1}
            fill={CHART_COLORS.chart1}
            fillOpacity={0.15}
            strokeWidth={2}
          />
          <Legend wrapperStyle={legendStyle} />
        </RadarChart>
      </ResponsiveContainer>
    );
  }

  return null;
}
