import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, Legend, ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '../utils/calculations';

const SINGLE_SERIES = [{ key: 'cashFlow', color: '#3399ff', name: 'Cash Flow' }];

const DARK_COLORS  = { grid: '#2a2d4a', axis: '#8892aa', refLine: '#555577' };
const LIGHT_COLORS = { grid: '#dde3f0', axis: '#94a3b8', refLine: '#cbd5e1' };

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-month">Month {label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.stroke }}>
          {p.name}: <span className={p.value >= 0 ? 'positive' : 'negative'}>{formatCurrency(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

function CashFlowChart({ data, series = SINGLE_SERIES, isDark = true }) {
  const c = isDark ? DARK_COLORS : LIGHT_COLORS;

  const allValues = data.flatMap(d => series.map(s => d[s.key]).filter(v => v != null));
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const padding = (max - min) * 0.15 || 5000;

  const isMulti = series.length > 1;

  return (
    <div className="chart-container">
      <h3 className="chart-title">Cumulative Cash Flow</h3>
      <ResponsiveContainer width="100%" height={isMulti ? 320 : 280}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: isMulti ? 10 : 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={c.grid} />
          <XAxis
            dataKey="month"
            stroke={c.axis}
            tick={{ fill: c.axis, fontSize: 12 }}
            label={{ value: 'Month', position: 'insideBottom', offset: -2, fill: c.axis, fontSize: 12 }}
          />
          <YAxis
            stroke={c.axis}
            tick={{ fill: c.axis, fontSize: 11 }}
            tickFormatter={v => '$' + (v / 1000).toFixed(0) + 'k'}
            domain={[min - padding, max + padding]}
          />
          <Tooltip content={<CustomTooltip />} />
          {isMulti && (
            <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '12px', color: c.axis }} />
          )}
          <ReferenceLine
            y={0}
            stroke={c.refLine}
            strokeDasharray="6 3"
            label={{ value: 'Break even', fill: c.axis, fontSize: 11 }}
          />
          {series.map(s => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: s.color }}
              connectNulls={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CashFlowChart;
