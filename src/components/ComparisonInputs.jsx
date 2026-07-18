function ScenarioCard({ title, color, values, onChange }) {
  function handle(field, raw) {
    onChange({ ...values, [field]: raw === '' ? '' : Number(raw) });
  }

  return (
    <div className="scenario-card">
      <div className="scenario-card-header">
        <span className="scenario-dot" style={{ background: color }} />
        <h3 className="scenario-card-title">{title}</h3>
      </div>
      <div className="form-group">
        <label>Ramp-up period (months)</label>
        <p className="field-hint">Months until the consultant bills at full rate.</p>
        <input
          type="number"
          min="0"
          max="36"
          placeholder="e.g. 2"
          value={values.rampMonths}
          onChange={e => handle('rampMonths', e.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Billing during ramp-up ($)</label>
        <p className="field-hint">Monthly client billing during this period.</p>
        <input
          type="number"
          min="0"
          placeholder="e.g. 15000"
          value={values.rampRevenue}
          onChange={e => handle('rampRevenue', e.target.value)}
        />
      </div>
    </div>
  );
}

function ComparisonInputs({ rotation, onRotationChange, onboarding, onOnboardingChange }) {
  return (
    <div className="comparison-inputs">
      <p className="comparison-note">
        Define each scenario's ramp-up phase to compare against the baseline.
      </p>
      <ScenarioCard
        title="Internal Rotation"
        color="#34d399"
        values={rotation}
        onChange={onRotationChange}
      />
      <ScenarioCard
        title="New Onboarding"
        color="#f59e0b"
        values={onboarding}
        onChange={onOnboardingChange}
      />
    </div>
  );
}

export default ComparisonInputs;
