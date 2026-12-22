import type { Budget } from '@/lib/api/budget-types';
import type { ConsumptionReport } from '@/lib/api/report-types';
import { buildBudgetConsumptionRows } from './budget-consumption-rows';

const baseReport: ConsumptionReport = {
  year: 2026,
  month: 11,
  timezone: 'Europe/Madrid',
  periodStartLocal: '2026-11-01',
  periodEndLocal: '2026-11-30',
  totalsByCurrency: [{ currency: 'EUR', amount: '120.0000' }],
  byCategory: [
    { categoryId: 'cat-food', currency: 'EUR', amount: '80.0000' },
    { categoryId: undefined, currency: 'EUR', amount: '40.0000' },
  ],
};

const categoryNames = new Map([['cat-food', 'Comida']]);

describe('buildBudgetConsumptionRows', () => {
  it('matches category budgets to category consumption', () => {
    const budgets: Budget[] = [
      {
        id: 'b1',
        name: 'Comida noviembre',
        amount: '100.0000',
        currency: 'EUR',
        periodStart: '2026-11-01',
        periodEnd: '2026-11-30',
        categoryId: 'cat-food',
        createdAt: '',
        updatedAt: '',
      },
    ];
    const rows = buildBudgetConsumptionRows(baseReport, budgets, categoryNames);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.consumedAmount).toBe('80.0000');
    expect(rows[0]?.remainingAmount).toBe('20.0000');
    expect(rows[0]?.percentUsed).toBe(80);
    expect(rows[0]?.overBudget).toBe(false);
  });

  it('matches global budgets to total consumption for the currency', () => {
    const budgets: Budget[] = [
      {
        id: 'b2',
        name: 'Mes',
        amount: '100.0000',
        currency: 'EUR',
        periodStart: '2026-11-01',
        periodEnd: '2026-11-30',
        createdAt: '',
        updatedAt: '',
      },
    ];
    const rows = buildBudgetConsumptionRows(baseReport, budgets, categoryNames);
    expect(rows[0]?.scopeLabel).toBe('Todo el consumo');
    expect(rows[0]?.consumedAmount).toBe('120.0000');
    expect(rows[0]?.overBudget).toBe(true);
  });
});