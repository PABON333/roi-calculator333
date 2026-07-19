import { useState, useEffect } from 'react';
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
  const [theme, setTheme] = useState('dark');
  const [mode, setMode] = useState('single');
  const [values, setValues] = useState(EMPTY_BASE);
  const [rotation, setRotation] = useState(EMPTY_SCENARIO);
  const [onboarding, setOnboarding] = useState(EMPTY_SCENARIO);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const isDark = theme === 'dark';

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

  const activeSeries = mode === 'compare'
    ? COMPARE_SERIES.filter(s =>
        s.key === 'baseline' ||
        (s.key === 'rotation' && rotationResult) ||
        (s.key === 'onboarding' && onboardingResult)
      )
    : undefined;

  const showResults = baseResult !== null;
  const showCompareResults = mode === 'compare' && showResults && (rotationResult || onboardingResult);

  async function handleExport() {
    if (!showResults || exporting) return;
    setExporting(true);
    try {
      const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas'),
      ]);

      const el = document.getElementById('results-panel');
      const canvas = await html2canvas(el, { scale: 2, useCORS: true, logging: false });

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 15;

      // Title
      pdf.setFontSize(22);
      pdf.setTextColor(51, 153, 255);
      pdf.text('ROI Analysis Report', pageW / 2, 22, { align: 'center' });

      // Date
      const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(date, pageW / 2, 30, { align: 'center' });

      // Divider
      pdf.setDrawColor(200, 210, 230);
      pdf.setLineWidth(0.3);
      pdf.line(margin, 35, pageW - margin, 35);

      // Image — split across pages if needed
      const imgData = canvas.toDataURL('image/png');
      const imgW = pageW - margin * 2;
      const imgH = (canvas.height * imgW) / canvas.width;
      const startY = 40;
      const usableH = pageH - margin;

      let remaining = imgH;
      let srcY = startY;

      while (remaining > 0) {
        const sliceH = Math.min(remaining, usableH - (srcY === startY ? startY : margin));
        pdf.addImage(imgData, 'PNG', margin, srcY, imgW, imgH);
        remaining -= sliceH;
        if (remaining > 0) {
          pdf.addPage();
          srcY = margin - (imgH - remaining);
        }
      }

      pdf.save('roi-analysis-report.pdf');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <span className="header-logo">EPAM</span>
          <h1 className="header-title">Consulting ROI Calculator</h1>
          <div className="header-actions">
            <button className="header-btn" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button
              className="header-btn header-btn-primary"
              onClick={handleExport}
              disabled={!showResults || exporting}
            >
              {exporting ? 'Exporting...' : 'Export PDF'}
            </button>
          </div>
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

          <section id="results-panel" className="panel panel-results">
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
                <CashFlowChart data={chartData} series={activeSeries} isDark={isDark} />
                <MonthlyTable
                  baselineData={baseResult.cashFlowData}
                  rotationData={rotationResult?.cashFlowData ?? null}
                  onboardingData={onboardingResult?.cashFlowData ?? null}
                />
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">&#x1F4CA;</div>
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
