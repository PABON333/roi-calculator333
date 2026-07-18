import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '../utils/calculations';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-month">Month {label}</p>
      <p className={value >= 0 ? 'positive' : 'negative'}>
        {formatCurrency(value)}
      </p>
    </div>
  );
}

function CashFlowChart({ data }) {
  const allValues = data.map(d => d.cashFlow);
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const padding = (max - min) * 0.15 || 5000;

  return (
    <div className="chart-container">
      <h3 className="chart-title">Cumulative Cash Flow</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2d4a" />
          <XAxis
            dataKey="month"
            stroke="#8892aa"
            tick={{ fill: '#8892aa', fontSize: 12 }}
            label={{ value: 'Month', position: 'insideBottom', offset: -2, fill: '#8892aa', fontSize: 12 }}
          />
          <YAxis
            stroke="#8892aa"
            tick={{ fill: '#8892aa', fontSize: 11 }}
            tickFormatter={v => '$' + (v / 1000).toFixed(0) + 'k'}
            domain={[min - padding, max + padding]}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#555577" strokeDasharray="6 3" label={{ value: 'Break even', fill: '#8892aa', fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="cashFlow"
            stroke="#3399ff"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: '#3399ff' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CashFlowChart;
