import type { Budget } from '@/lib/api/budget-types';
import type { ConsumptionReport } from '@/lib/api/report-types';

export type BudgetConsumptionRow = {
  budgetId: string;
  budgetName: string;
  categoryId?: string;
  scopeLabel: string;
  currency: string;
  budgetAmount: string;
  consumedAmount: string;
  remainingAmount: string;
  percentUsed: number | null;
  overBudget: boolean;
};

function parseAmount(amount: string): number | null {
  const trimmed = amount.trim();
  if (trimmed.length === 0) {
    return null;
  }
  const normalized = trimmed.replace(/\s/g, '').replace(',', '.');
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? value : null;
}

function formatAmount(value: number): string {
  return value.toFixed(4);
}

function consumedForBudget(report: ConsumptionReport, budget: Budget): string {
  if (budget.categoryId === undefined) {
    const total = report.totalsByCurrency.find((row) => row.currency === budget.currency);
    return total?.amount ?? '0.0000';
  }
  const row = report.byCategory.find(
    (entry) => entry.categoryId === budget.categoryId && entry.currency === budget.currency,
  );
  return row?.amount ?? '0.0000';
}

export function buildBudgetConsumptionRows(
  report: ConsumptionReport,
  budgets: Budget[],
  categoryNameById: Map<string, string>,
): BudgetConsumptionRow[] {
  return budgets.map((budget) => {
    const consumedAmount = consumedForBudget(report, budget);
    const budgetValue = parseAmount(budget.amount);
    const consumedValue = parseAmount(consumedAmount);
    let remainingAmount = budget.amount;
    let percentUsed: number | null = null;
    let overBudget = false;

    if (budgetValue !== null && consumedValue !== null) {
      const remaining = budgetValue - consumedValue;
      remainingAmount = formatAmount(remaining);
      overBudget = remaining < 0;
      if (budgetValue > 0) {
        percentUsed = Math.min(999, Math.round((consumedValue / budgetValue) * 100));
      }
    }

    const scopeLabel =
      budget.categoryId === undefined
        ? 'Todo el consumo'
        : (categoryNameById.get(budget.categoryId) ?? 'Categoría desconocida');

    return {
      budgetId: budget.id,
      budgetName: budget.name,
      categoryId: budget.categoryId,
      scopeLabel,
      currency: budget.currency,
      budgetAmount: budget.amount,
      consumedAmount,
      remainingAmount,
      percentUsed,
      overBudget,
    };
  });
}