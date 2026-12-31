import type { Money } from '@/data/schemas/types';

/**
 * Format integer paisa as BDT using South Asian grouping (e.g. 12899000 -> "৳1,28,990").
 * Always uses deterministic integer math; never floats.
 */
export function formatBDT(paisa: Money, options?: { showPaisa?: boolean; symbol?: string }): string {
  const symbol = options?.symbol ?? '৳';
  const negative = paisa < 0;
  const abs = Math.abs(Math.round(paisa));
  const taka = Math.floor(abs / 100);
  const remPaisa = abs % 100;

  const formattedTaka = formatSouthAsianInteger(taka);
  const paisaPart = options?.showPaisa || remPaisa > 0 ? `.${String(remPaisa).padStart(2, '0')}` : '';
  return `${negative ? '-' : ''}${symbol}${formattedTaka}${paisaPart}`;
}

export function formatSouthAsianInteger(n: number): string {
  const str = String(Math.max(0, Math.floor(n)));
  if (str.length <= 3) return str;
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${groupedRest},${lastThree}`;
}

export function bdtToPaisa(taka: number): Money {
  return Math.round(taka * 100);
}

export function paisaToBdt(paisa: Money): number {
  return Math.round(paisa) / 100;
}

export function calcDiscountPercent(regular: Money, offer: Money): number {
  if (regular <= 0 || offer >= regular) return 0;
  return Math.round(((regular - offer) * 100) / regular);
}

export interface EmiPlanOption {
  months: number;
  feePercent: number; // simulated processing/markup %
  principal: Money;
  feeAmount: Money;
  totalRepayment: Money;
  monthlyInstallment: Money;
  bankLabel: string;
}

/**
 * Transparent local demo EMI calculator.
 * Uses explicit fictional fee schedule; not a real bank quote.
 */
export function calculateDemoEmiPlans(regularPrice: Money): EmiPlanOption[] {
  const tiers = [
    { months: 3, feePercent: 0, bankLabel: 'Demo 0% 3-Month Plan' },
    { months: 6, feePercent: 2.5, bankLabel: 'Demo 6-Month Standard' },
    { months: 9, feePercent: 4.5, bankLabel: 'Demo 9-Month Flex' },
    { months: 12, feePercent: 6.5, bankLabel: 'Demo 12-Month Extended' },
    { months: 18, feePercent: 9.5, bankLabel: 'Demo 18-Month Long Term' },
    { months: 24, feePercent: 12.5, bankLabel: 'Demo 24-Month Max' },
  ];
  return tiers.map((t) => {
    const feeAmount = Math.round((regularPrice * t.feePercent) / 100);
    const totalRepayment = regularPrice + feeAmount;
    const monthlyInstallment = Math.round(totalRepayment / t.months);
    return {
      months: t.months,
      feePercent: t.feePercent,
      principal: regularPrice,
      feeAmount,
      totalRepayment,
      monthlyInstallment,
      bankLabel: t.bankLabel,
    };
  });
}

/**
 * Transparent fictional replacement / upgrade buyback estimator.
 */
export function calculateDemoReplacementEstimate(
  regularPrice: Money,
  monthsUsed: number,
  condition: 'mint' | 'good' | 'fair'
): { estimatedBuyback: Money; netUpgradeCost: Money; retentionPercent: number } {
  const baseRetention = Math.max(25, 78 - monthsUsed * 3);
  const conditionFactor = condition === 'mint' ? 100 : condition === 'good' ? 88 : 72;
  const retentionPercent = Math.round((baseRetention * conditionFactor) / 100);
  const estimatedBuyback = Math.round((regularPrice * retentionPercent) / 100);
  const netUpgradeCost = Math.max(0, regularPrice - estimatedBuyback);
  return { estimatedBuyback, netUpgradeCost, retentionPercent };
}
