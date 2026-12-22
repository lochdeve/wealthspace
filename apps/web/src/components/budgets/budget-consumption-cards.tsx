'use client';

import type { BudgetConsumptionRow } from '@/lib/reports/budget-consumption-rows';
import { BudgetConsumptionRowCard } from '@/components/budgets/budget-consumption-row-card';
import styles from './budget-comparison.module.css';

type BudgetConsumptionCardsProps = {
  spaceId: string;
  rows: BudgetConsumptionRow[];
};

export function BudgetConsumptionCards({ spaceId, rows }: BudgetConsumptionCardsProps) {
  return (
    <ul className={styles.list}>
      {rows.map((row) => (
        <li key={row.budgetId}>
          <BudgetConsumptionRowCard spaceId={spaceId} row={row} />
        </li>
      ))}
    </ul>
  );
}