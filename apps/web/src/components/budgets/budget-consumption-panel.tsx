import type { Budget } from '@/lib/api/budget-types';
import type { Category } from '@/lib/api/finance-types';
import type { ConsumptionReport } from '@/lib/api/report-types';
import { BudgetConsumptionCards } from '@/components/budgets/budget-consumption-cards';
import { CreateBudgetAction } from '@/components/budgets/create-budget-action';
import { Card, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { buildBudgetConsumptionRows } from '@/lib/reports/budget-consumption-rows';
import styles from './budget-comparison.module.css';

type BudgetConsumptionPanelProps = {
  spaceId: string;
  report: ConsumptionReport;
  budgets: Budget[];
  categories: Category[];
  defaultCurrency: string;
};

export function BudgetConsumptionPanel({
  spaceId,
  report,
  budgets,
  categories,
  defaultCurrency,
}: BudgetConsumptionPanelProps) {
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name]));
  const rows = buildBudgetConsumptionRows(report, budgets, categoryNameById);

  return (
    <Card aria-labelledby="budget-consumption-title">
      <CardHeader
        titleId="budget-consumption-title"
        title="Presupuestos vs consumo"
        actions={
          <CreateBudgetAction
            spaceId={spaceId}
            defaultCurrency={defaultCurrency}
            expenseCategories={categories}
            defaultPeriodStart={report.periodStartLocal}
            defaultPeriodEnd={report.periodEndLocal}
          />
        }
      />
      <p className={styles.sectionHint}>
        Topes del mes del informe. Sin categoría = comparación con el total consumido en esa moneda.
      </p>

      {rows.length === 0 ? (
        <EmptyState
          icon="📊"
          title="No hay presupuestos para este mes"
          description="Crea un tope para ver la barra de avance frente al consumo real."
        />
      ) : (
        <BudgetConsumptionCards spaceId={spaceId} rows={rows} />
      )}
    </Card>
  );
}