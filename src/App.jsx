import { useState } from 'react';
import InputForm from './components/InputForm';
import Results from './components/Results';
import CashFlowChart from './components/CashFlowChart';
import { calculate } from './utils/calculations';

const EMPTY = { setupCost: '', monthlyRevenue: '', monthlyCosts: '', period: '' };

function isReady(v) {
  return v.setupCost !== '' && v.monthlyRevenue !== '' && v.monthlyCosts !== '' && v.period !== '';
}

function App() {
  const [values, setValues] = useState(EMPTY);

  const ready = isReady(values);
  const result = ready
    ? calculate({
        setupCost: Number(values.setupCost),
        monthlyRevenue: Number(values.monthlyRevenue),
        monthlyCosts: Number(values.monthlyCosts),
        period: Number(values.period),
      })
    : null;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <span className="header-logo">EPAM</span>
          <h1 className="header-title">Consulting ROI Calculator</h1>
        </div>
      </header>

      <main className="app-main">
        <div className="layout">
          <aside className="panel panel-form">
            <h2 className="panel-title">Engagement Parameters</h2>
            <InputForm values={values} onChange={setValues} />
          </aside>

          <section className="panel panel-results">
            {result ? (
              <>
                <Results result={result} />
                <CashFlowChart data={result.cashFlowData} />
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <p>Fill in the parameters on the left to see your ROI results.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
