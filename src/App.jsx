import { useState } from 'react';
import InputForm from './components/InputForm';
import Results from './components/Results';
import ComparisonInputs from './components/ComparisonInputs';
import ComparisonResults from './components/ComparisonResults';
import CashFlowChart from './components/CashFlowChart';
import MonthlyTable from './components/MonthlyTable';
import { calculate, calculateWithRamp } from './utils/calculations';

const EMPTY_BASE = { setupCost: '', monthlyRevenue: '', monthlyCosts: '', period: '' };
const EMPTY_SCENARIO = { rampMonths: '', rampRevenue: '' };

const COMPARE_SERIES = [
  { key: 'baseline',   color: '#3399ff', name: 'Baseline' },
  { key: 'rotation',   color: '#34d399', name: 'Internal Rotation' },
  { key: 'onboarding', color: '#f59e0b', name: 'New Onboarding' },
];

function isBaseReady(v) {
  return v.setupCost !== '' && v.monthlyRevenue !== '' && v.monthlyCosts !== '' && v.period !== '';
}

function isScenarioReady(s) {
  return s.rampMonths !== '' && s.rampRevenue !== '';
}

function App() {
  const [mode, setMode] = useState('single');
  const [values, setValues] = useState(EMPTY_BASE);
  const [rotation, setRotation] = useState(EMPTY_SCENARIO);
  const [onboarding, setOnboarding] = useState(EMPTY_SCENARIO);

  const baseReady = isBaseReady(values);
  const baseParams = baseReady ? {
    setupCost: Number(values.setupCost),
    monthlyRevenue: Number(values.monthlyRevenue),
    monthlyCosts: Number(values.monthlyCosts),
    period: Number(values.period),
  } : null;

  const baseResult = baseParams ? calculate(baseParams) : null;

  const rotationResult = mode === 'compare' && baseParams && isScenarioReady(rotation)
    ? calculateWithRamp({ ...baseParams, rampMonths: rotation.rampMonths, rampRevenue: rotation.rampRevenue })
    : null;

  const onboardingResult = mode === 'compare' && baseParams && isScenarioReady(onboarding)
    ? calculateWithRamp({ ...baseParams, rampMonths: onboarding.rampMonths, rampRevenue: onboarding.rampRevenue })
    : null;

  // Build chart data — single mode uses cashFlow key, compare mode merges all series
  const chartData = baseResult
    ? mode === 'compare'
      ? baseResult.cashFlowData.map((d, i) => ({
          month: d.month,
          baseline: d.cashFlow,
          ...(rotationResult   ? { rotation:   rotationResult.cashFlowData[i].cashFlow }   : {}),
          ...(onboardingResult ? { onboarding: onboardingResult.cashFlowData[i].cashFlow } : {}),
        }))
      : baseResult.cashFlowData
    : null;

  // Only show compare series that have data
  const activeSeries = mode === 'compare'
    ? COMPARE_SERIES.filter(s =>
        s.key === 'baseline' ||
        (s.key === 'rotation' && rotationResult) ||
        (s.key === 'onboarding' && onboardingResult)
      )
    : undefined;

  const showResults = baseResult !== null;
  const showCompareResults = mode === 'compare' && showResults && (rotationResult || onboardingResult);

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

            <div className="mode-toggle">
              <button
                className={`mode-tab ${mode === 'single' ? 'active' : ''}`}
                onClick={() => setMode('single')}
              >
                Single Scenario
              </button>
              <button
                className={`mode-tab ${mode === 'compare' ? 'active' : ''}`}
                onClick={() => setMode('compare')}
              >
                Compare Scenarios
              </button>
            </div>

            {mode === 'compare' && (
              <ComparisonInputs
                rotation={rotation}
                onRotationChange={setRotation}
                onboarding={onboarding}
                onOnboardingChange={setOnboarding}
              />
            )}
          </aside>

          <section className="panel panel-results">
            {showResults ? (
              <>
                {mode === 'single' && <Results result={baseResult} />}
                {showCompareResults && (
                  <ComparisonResults
                    baseline={{ ...baseResult, revenueLost: 0, recoveryMonths: null }}
                    rotation={rotationResult}
                    onboarding={onboardingResult}
                  />
                )}
                {mode === 'compare' && !showCompareResults && (
                  <div className="empty-state" style={{ minHeight: '120px' }}>
                    <p>Fill in at least one scenario on the left to compare.</p>
                  </div>
                )}
                <CashFlowChart data={chartData} series={activeSeries} />
                <MonthlyTable
                  baselineData={baseResult.cashFlowData}
                  rotationData={rotationResult?.cashFlowData ?? null}
                  onboardingData={onboardingResult?.cashFlowData ?? null}
                />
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
