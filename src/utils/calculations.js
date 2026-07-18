export function calculate({ setupCost, monthlyRevenue, monthlyCosts, period }) {
  const monthlyNetProfit = monthlyRevenue - monthlyCosts;
  const totalNetProfit = monthlyNetProfit * period - setupCost;
  const roi = setupCost > 0 ? (totalNetProfit / setupCost) * 100 : 0;
  const paybackPeriod = monthlyNetProfit > 0 ? Math.ceil(setupCost / monthlyNetProfit) : null;

  const cashFlowData = Array.from({ length: period }, (_, i) => ({
    month: i + 1,
    revenue: monthlyRevenue,
    costs: monthlyCosts,
    netProfit: monthlyNetProfit,
    cashFlow: monthlyNetProfit * (i + 1) - setupCost,
  }));

  return { monthlyNetProfit, totalNetProfit, roi, paybackPeriod, cashFlowData };
}

export function calculateWithRamp({ setupCost, monthlyRevenue, monthlyCosts, period, rampMonths, rampRevenue }) {
  const rm = Math.min(Number(rampMonths), period);
  const rampProfit = Number(rampRevenue) - monthlyCosts;
  const fullProfit = monthlyRevenue - monthlyCosts;

  const cashFlowData = Array.from({ length: period }, (_, i) => {
    const month = i + 1;
    const inRamp = month <= rm;
    const revenue = inRamp ? Number(rampRevenue) : monthlyRevenue;
    const netProfit = inRamp ? rampProfit : fullProfit;
    const cashFlow = inRamp
      ? rampProfit * month - setupCost
      : rampProfit * rm + fullProfit * (month - rm) - setupCost;
    return { month, revenue, costs: monthlyCosts, netProfit, cashFlow };
  });

  const paybackPeriod = cashFlowData.find(d => d.cashFlow >= 0)?.month ?? null;
  const totalNetProfit = cashFlowData[period - 1].cashFlow;
  const roi = setupCost > 0 ? (totalNetProfit / setupCost) * 100 : 0;
  const revenueLost = (monthlyRevenue - Number(rampRevenue)) * rm;
  const recoveryMonths = fullProfit > 0 ? Math.ceil(revenueLost / fullProfit) : null;

  return { cashFlowData, paybackPeriod, totalNetProfit, roi, revenueLost, recoveryMonths };
}

export function formatCurrency(value) {
  return '$' + Math.round(value).toLocaleString('en-US');
}

export function formatPercent(value) {
  return value.toFixed(1) + '%';
}
