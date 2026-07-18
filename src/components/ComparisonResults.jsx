import { formatCurrency, formatPercent } from '../utils/calculations';

const SCENARIOS = [
  { key: 'baseline',   label: 'Baseline',           color: '#3399ff' },
  { key: 'rotation',   label: 'Internal Rotation',  color: '#34d399' },
  { key: 'onboarding', label: 'New Onboarding',      color: '#f59e0b' },
];

function ScenarioResultCard({ scenario, result, baselinePayback }) {
  const { label, color } = scenario;

  const paybackText = result.paybackPeriod === null
    ? 'Never'
    : `${result.paybackPeriod} mo`;

  const paybackDelay = baselinePayback != null && result.paybackPeriod != null
    ? result.paybackPeriod - baselinePayback
    : null;

  return (
    <div className="scenario-result-card">
      <div className="scenario-result-header">
        <span className="scenario-dot" style={{ background: color }} />
        <span className="scenario-result-title">{label}</span>
      </div>

      <div className="scenario-stat">
        <span className="stat-label">ROI</span>
        <span className={`stat-value ${result.roi >= 0 ? 'positive' : 'negative'}`}>
          {formatPercent(result.roi)}
        </span>
      </div>

      <div className="scenario-stat">
        <span className="stat-label">Break-even</span>
        <div>
          <span className="stat-value">{paybackText}</span>
          {paybackDelay > 0 && (
            <span className="scenario-delay negative"> +{paybackDelay} mo vs baseline</span>
          )}
        </div>
      </div>

      <div className="scenario-stat">
        <span className="stat-label">Net Profit</span>
        <span className={`stat-value ${result.totalNetProfit >= 0 ? 'positive' : 'negative'}`}>
          {formatCurrency(result.totalNetProfit)}
        </span>
      </div>

      {result.revenueLost > 0 && (
        <div className="scenario-stat">
          <span className="stat-label">Revenue lost to ramp</span>
          <span className="stat-value negative">{formatCurrency(-result.revenueLost)}</span>
        </div>
      )}

      {result.recoveryMonths != null && (
        <div className="scenario-stat">
          <span className="stat-label">Recovery time after ramp</span>
          <span className="stat-value">{result.recoveryMonths} mo</span>
        </div>
      )}
    </div>
  );
}

function ComparisonResults({ baseline, rotation, onboarding }) {
  const results = { baseline, rotation, onboarding };
  const baselinePayback = baseline?.paybackPeriod ?? null;

  return (
    <div className="comparison-results">
      <h2 className="results-title">Scenario Comparison</h2>
      <div className="comparison-grid">
        {SCENARIOS.map(s => {
          const result = results[s.key];
          if (!result) return null;
          return (
            <ScenarioResultCard
              key={s.key}
              scenario={s}
              result={result}
              baselinePayback={s.key === 'baseline' ? null : baselinePayback}
            />
          );
        })}
      </div>
    </div>
  );
}

export default ComparisonResults;
