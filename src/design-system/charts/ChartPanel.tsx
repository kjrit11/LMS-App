import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { colors, typography } from '@/design-system/tokens';
import { formatChartNumericValue } from '@/lib/formatters';

type ChartType = 'bar' | 'grouped-bar' | 'line' | 'area' | 'donut';

interface SeriesConfig {
  key: string;
  label: string;
  color?: string;
}

interface ChartPanelProps {
  title: string;
  type: ChartType;
  data: Array<Record<string, unknown>>;
  xKey: string;
  series: SeriesConfig[];
  onDrill?: (selection: { key: string; value: string }) => void;
  height?: number;
}

function safeSeriesColor(index: number): string {
  const palette = [
    colors.chart.chart1,
    colors.chart.chart2,
    colors.chart.chart3,
    colors.chart.chart4,
    colors.chart.chart5,
    colors.chart.chart6,
  ];
  return palette[index % palette.length];
}

const axisStyle = {
  fontSize: typography.axisLabel.fontSize,
  fill: colors.core.metadataText,
  fontWeight: typography.axisLabel.fontWeight,
};

export default function ChartPanel({ title, type, data, xKey, series, onDrill, height = 260 }: ChartPanelProps) {
  const tooltipFormatter = (value: unknown, name: string) => [formatChartNumericValue(title, name || '', value), name];
  const renderHeader = (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: colors.core.primaryNavy }}>{title}</h3>
      {onDrill && <span style={{ fontSize: 11, color: colors.core.metadataText }}>Click chart to drill</span>}
    </div>
  );

  const drillForSeries = (seriesKey: string) => {
    if (!onDrill) return;
    onDrill({ key: seriesKey, value: 'all' });
  };

  const chartNode = type === 'line' ? (
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke={colors.core.background} />
      <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
      <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
      <Tooltip formatter={tooltipFormatter} />
      <Legend />
      {series.map((s, idx) => (
        <Line
          key={s.key}
          dataKey={s.key}
          name={s.label}
          type="monotone"
          stroke={s.color || safeSeriesColor(idx)}
          strokeWidth={2.5}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
          onClick={() => drillForSeries(s.key)}
        />
      ))}
    </LineChart>
  ) : null;

  const areaNode = type === 'area' ? (
    <AreaChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke={colors.core.background} />
      <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
      <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
      <Tooltip formatter={tooltipFormatter} />
      <Legend />
      {series.map((s, idx) => (
        <Area
          key={s.key}
          dataKey={s.key}
          name={s.label}
          type="monotone"
          stroke={s.color || safeSeriesColor(idx)}
          fill={s.color || safeSeriesColor(idx)}
          fillOpacity={0.15}
          strokeWidth={2}
          onClick={() => drillForSeries(s.key)}
        />
      ))}
    </AreaChart>
  ) : null;

  const barNode = (type === 'bar' || type === 'grouped-bar') ? (
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke={colors.core.background} />
      <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
      <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
      <Tooltip formatter={tooltipFormatter} />
      <Legend />
      {series.map((s, idx) => (
        <Bar
          key={s.key}
          dataKey={s.key}
          name={s.label}
          radius={[4, 4, 0, 0]}
          fill={s.color || safeSeriesColor(idx)}
          onClick={() => drillForSeries(s.key)}
        />
      ))}
    </BarChart>
  ) : null;

  const donutNode = type === 'donut' ? (
    <PieChart>
      <Tooltip formatter={tooltipFormatter} />
      <Legend />
      <Pie
        data={data}
        dataKey={series[0]?.key || 'value'}
        nameKey={xKey}
        innerRadius={62}
        outerRadius={92}
        onClick={() => drillForSeries(series[0]?.key || 'value')}
      >
        {data.map((entry, idx) => (
          <Cell key={String(entry[xKey] ?? idx)} fill={safeSeriesColor(idx)} />
        ))}
      </Pie>
    </PieChart>
  ) : null;

  return (
    <div className="ci-card-surface" style={{ padding: '20px 24px' }}>
      {renderHeader}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          {chartNode || areaNode || barNode || donutNode || <LineChart data={[]} />}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
