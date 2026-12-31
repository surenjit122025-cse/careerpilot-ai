/**
 * Simplified FY 2025-26 India New Tax Regime take-home pay estimator.
 */
export function calculateIndiaTakeHome({ baseLpa = 0, bonusLpa = 0, esopLpa = 0 }) {
  const base = Math.max(0, Number(baseLpa) || 0) * 100000;
  const bonus = Math.max(0, Number(bonusLpa) || 0) * 100000;
  const esop = Math.max(0, Number(esopLpa) || 0) * 100000;

  const cashComp = base + bonus;
  const totalCtc = cashComp + esop;

  const employeePfAnnual = base > 0 ? Math.min(21600, Math.round(base * 0.06)) : 0;
  const taxable = Math.max(0, cashComp - 75000);

  let tax = 0;
  if (taxable > 1200000) {
    const slabs = [
      [400000, 0],
      [400000, 0.05],
      [400000, 0.1],
      [400000, 0.15],
      [400000, 0.2],
      [400000, 0.25],
      [Infinity, 0.3],
    ];
    let remaining = taxable;
    for (const [band, rate] of slabs) {
      if (remaining <= 0) break;
      const chunk = Math.min(remaining, band);
      tax += chunk * rate;
      remaining -= chunk;
    }
    tax = Math.round(tax * 1.04); // 4% Health & Education Cess
  }

  const annualInHandCash = Math.max(0, cashComp - tax - employeePfAnnual);
  const monthlyBaseInHand = Math.round(Math.max(0, base - tax - employeePfAnnual) / 12);

  return {
    totalCtcLpa: Number((totalCtc / 100000).toFixed(2)),
    cashCompLpa: Number((cashComp / 100000).toFixed(2)),
    estimatedTaxAnnual: tax,
    monthlyBaseInHand,
    annualInHandCash: Math.round(annualInHandCash),
  };
}
