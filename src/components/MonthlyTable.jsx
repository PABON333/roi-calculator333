import { useState } from 'react';
import { formatCurrency } from '../utils/calculations';

function isBreakEvenRow(data, i) {
  return data[i].cashFlow >= 0 && (i === 0 || data[i - 1].cashFlow < 0);
}

function SingleTable({ data }) {
  return (
    <table className="breakdown-table">
      <thead>
        <tr>
          <th>Month</th>
          <th>Monthly Revenue</th>
          <th>Monthly Costs</th>
          <th>Net Profit</th>
          <th>Cumulative Cash Flow</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={row.month} className={isBreakEvenRow(data, i) ? 'break-even-row' : ''}>
            <td className="col-month">{row.month}</td>
            <td>{formatCurrency(row.revenue)}</td>
            <td>{formatCurrency(row.costs)}</td>
            <td className={row.netProfit >= 0 ? 'positive' : 'negative'}>{formatCurrency(row.netProfit)}</td>
            <td className={row.cashFlow >= 0 ? 'positive' : 'negative'}>{formatCurrency(row.cashFlow)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CompareTable({ baseline, rotation, onboarding }) {
  return (
    <table className="breakdown-table">
      <thead>
        <tr className="col-group-row">
          <th rowSpan={2} className="col-month-header">Month</th>
          <th rowSpan={2}>Costs</th>
          <th colSpan={3} className="col-group col-baseline">Baseline</th>
          {rotation   && <th colSpan={3} className="col-group col-rotation">Internal Rotation</th>}
          {onboarding && <th colSpan={3} className="col-group col-onboarding">New Onboarding</th>}
        </tr>
        <tr>
          <th>Revenue</th><th>Net Profit</th><th>Cum. Cash Flow</th>
          {rotation   && <><th>Revenue</th><th>Net Profit</th><th>Cum. Cash Flow</th></>}
          {onboarding && <><th>Revenue</th><th>Net Profit</th><th>Cum. Cash Flow</th></>}
        </tr>
      </thead>
      <tbody>
        {baseline.map((row, i) => {
          const rRow = rotation?.[i];
          const oRow = onboarding?.[i];
          return (
            <tr key={row.month} className={isBreakEvenRow(baseline, i) ? 'break-even-row' : ''}>
              <td className="col-month">{row.month}</td>
              <td>{formatCurrency(row.costs)}</td>
              {/* Baseline */}
              <td>{formatCurrency(row.revenue)}</td>
              <td className={row.netProfit >= 0 ? 'positive' : 'negative'}>{formatCurrency(row.netProfit)}</td>
              <td className={row.cashFlow >= 0 ? 'positive' : 'negative'}>{formatCurrency(row.cashFlow)}</td>
              {/* Rotation */}
              {rRow && <>
                <td className={rRow.revenue < row.revenue ? 'ramp-cell' : ''}>{formatCurrency(rRow.revenue)}</td>
                <td className={rRow.netProfit >= 0 ? 'positive' : 'negative'}>{formatCurrency(rRow.netProfit)}</td>
                <td className={rRow.cashFlow >= 0 ? 'positive' : 'negative'}>{formatCurrency(rRow.cashFlow)}</td>
              </>}
              {/* Onboarding */}
              {oRow && <>
                <td className={oRow.revenue < row.revenue ? 'ramp-cell' : ''}>{formatCurrency(oRow.revenue)}</td>
                <td className={oRow.netProfit >= 0 ? 'positive' : 'negative'}>{formatCurrency(oRow.netProfit)}</td>
                <td className={oRow.cashFlow >= 0 ? 'positive' : 'negative'}>{formatCurrency(oRow.cashFlow)}</td>
              </>}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function MonthlyTable({ baselineData, rotationData, onboardingData }) {
  const [open, setOpen] = useState(false);
  const isCompare = rotationData || onboardingData;

  return (
    <div className="table-section">
      <button className="toggle-table-btn" onClick={() => setOpen(o => !o)}>
        <span className={`toggle-chevron ${open ? 'open' : ''}`}>›</span>
        {open ? 'Hide Monthly Breakdown' : 'Show Monthly Breakdown'}
      </button>
      {open && (
        <div className="table-scroll">
          {isCompare
            ? <CompareTable baseline={baselineData} rotation={rotationData} onboarding={onboardingData} />
            : <SingleTable data={baselineData} />
          }
        </div>
      )}
    </div>
  );
}

export default MonthlyTable;
