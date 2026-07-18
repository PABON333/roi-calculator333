import { formatCurrency, formatPercent } from '../utils/calculations';

function StatCard({ label, value, valueClass }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <span className={`stat-value ${valueClass || ''}`}>{value}</span>
    </div>
  );
}

function Results({ result }) {
  const { roi, paybackPeriod, totalNetProfit, monthlyNetProfit } = result;
  const period = result.cashFlowData.length;

  const paybackText = paybackPeriod === null
    ? 'Never'
    : paybackPeriod > period
      ? `${paybackPeriod} mo (beyond period)`
      : `${paybackPeriod} month${paybackPeriod === 1 ? '' : 's'}`;

  return (
    <div className="results">
      <h2 className="results-title">Results</h2>
      <div className="stats-grid">
        <StatCard
          label="Return on Investment"
          value={formatPercent(roi)}
          valueClass={roi >= 0 ? 'positive' : 'negative'}
        />
        <StatCard
          label="Payback Period"
          value={paybackText}
          valueClass={paybackPeriod === null ? 'negative' : ''}
        />
        <StatCard
          label="Total Net Profit"
          value={formatCurrency(totalNetProfit)}
          valueClass={totalNetProfit >= 0 ? 'positive' : 'negative'}
        />
        <StatCard
          label="Monthly Net Profit"
          value={formatCurrency(monthlyNetProfit)}
          valueClass={monthlyNetProfit >= 0 ? 'positive' : 'negative'}
        />
      </div>
    </div>
  );
}

export default Results;
