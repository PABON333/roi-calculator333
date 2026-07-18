function InputForm({ values, onChange }) {
  function handleChange(field, raw) {
    const num = raw === '' ? '' : Number(raw);
    onChange({ ...values, [field]: num });
  }

  return (
    <form className="input-form" onSubmit={e => e.preventDefault()}>
      <div className="form-group">
        <label htmlFor="setupCost">Project Setup Cost ($)</label>
        <p className="field-hint">Upfront costs to start the engagement — onboarding, equipment, etc.</p>
        <input
          id="setupCost"
          type="number"
          min="0"
          placeholder="e.g. 50000"
          value={values.setupCost}
          onChange={e => handleChange('setupCost', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="monthlyRevenue">Monthly Client Billing ($)</label>
        <p className="field-hint">What the client pays you each month.</p>
        <input
          id="monthlyRevenue"
          type="number"
          min="0"
          placeholder="e.g. 30000"
          value={values.monthlyRevenue}
          onChange={e => handleChange('monthlyRevenue', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="monthlyCosts">Monthly Employee + Operating Costs ($)</label>
        <p className="field-hint">Salaries, benefits, tools, and overhead per month.</p>
        <input
          id="monthlyCosts"
          type="number"
          min="0"
          placeholder="e.g. 20000"
          value={values.monthlyCosts}
          onChange={e => handleChange('monthlyCosts', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="period">Calculation Period (months)</label>
        <p className="field-hint">How far ahead to project the results.</p>
        <select
          id="period"
          value={values.period}
          onChange={e => handleChange('period', e.target.value)}
        >
          <option value="">— select —</option>
          <option value="12">12 months</option>
          <option value="24">24 months</option>
          <option value="36">36 months</option>
        </select>
      </div>
    </form>
  );
}

export default InputForm;
