export function calculate({ setupCost, monthlyRevenue, monthlyCosts, period }) {
  const monthlyNetProfit = monthlyRevenue - monthlyCosts;
  const totalNetProfit = monthlyNetProfit * period - setupCost;
  const roi = setupCost > 0 ? (totalNetProfit / setupCost) * 100 : 0;
  const paybackPeriod = monthlyNetProfit > 0 ? Math.ceil(setupCost / monthlyNetProfit) : null;

  const cashFlowData = Array.from({ length: period }, (_, i) => ({
    month: i + 1,
    cashFlow: monthlyNetProfit * (i + 1) - setupCost,
  }));

  return { monthlyNetProfit, totalNetProfit, roi, paybackPeriod, cashFlowData };
}

export function formatCurrency(value) {
  return '$' + Math.round(value).toLocaleString('en-US');
}

export function formatPercent(value) {
  return value.toFixed(1) + '%';
}
