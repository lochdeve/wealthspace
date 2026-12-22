'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteBudget } from '@/lib/api/budgets';
import { financeActionErrorMessage } from '@/lib/finance/finance-messages';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import type { BudgetConsumptionRow } from '@/lib/reports/budget-consumption-rows';
import { Amount } from '@/components/ui/amount';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ui from '@/components/ui/ui.module.css';
import styles from './budget-comparison.module.css';

type BudgetConsumptionRowCardProps = {
  spaceId: string;
  row: BudgetConsumptionRow;
};

function meterPercent(row: BudgetConsumptionRow): number {
  if (row.percentUsed === null) {
    return 0;
  }
  return Math.min(100, Math.max(0, row.percentUsed));
}

function meterTone(row: BudgetConsumptionRow): 'meterOk' | 'meterWarn' | 'meterOver' {
  if (row.overBudget) {
    return 'meterOver';
  }
  if (row.percentUsed !== null && row.percentUsed >= 85) {
    return 'meterWarn';
  }
  return 'meterOk';
}

function absoluteAmount(amount: string): string {
  const trimmed = amount.trim();
  return trimmed.startsWith('-') ? trimmed.slice(1) : trimmed;
}

function statusBadge(row: BudgetConsumptionRow) {
  if (row.overBudget) {
    return <Badge tone="negative">Te pasaste del tope</Badge>;
  }
  if (row.percentUsed !== null && row.percentUsed >= 85) {
    return <Badge tone="warning">Cerca del límite</Badge>;
  }
  return <Badge tone="positive">Dentro del tope</Badge>;
}

export function BudgetConsumptionRowCard({ spaceId, row }: BudgetConsumptionRowCardProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillPercent = meterPercent(row);
  const fillClass = meterTone(row);

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar el presupuesto «${row.budgetName}»?`)) {
      return;
    }
    setError(null);
    setPending(true);
    try {
      await deleteBudget(spaceId, row.budgetId);
      router.refresh();
    } catch (err) {
      setError(financeActionErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  const consumedLabel = formatMoneyAmount(row.consumedAmount, row.currency);
  const budgetLabel = formatMoneyAmount(row.budgetAmount, row.currency);
  const remainingLabel = formatMoneyAmount(row.remainingAmount, row.currency);
  const excessLabel = formatMoneyAmount(absoluteAmount(row.remainingAmount), row.currency);

  return (
    <article className={styles.rowSurface}>
      <div className={styles.rowHead}>
        <h3 className={styles.rowTitle}>{row.budgetName}</h3>
        <div className={styles.rowMeta}>
          <Badge tone="neutral">{row.scopeLabel}</Badge>
          {statusBadge(row)}
        </div>
      </div>

      <div className={styles.meterBlock}>
        <div className={styles.meterLabels}>
          <span>
            Consumido: <strong>{consumedLabel}</strong>
          </span>
          <span>
            Tope: <strong>{budgetLabel}</strong>
            {row.percentUsed !== null ? ` · ${row.percentUsed} %` : null}
          </span>
        </div>
        <div
          className={styles.meterTrack}
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={fillPercent}
          aria-label={`Consumo respecto al presupuesto ${row.budgetName}`}
        >
          <div
            className={`${styles.meterFill} ${styles[fillClass]}`}
            style={{ width: `${fillPercent}%` }}
          />
        </div>
      </div>

      <dl className={styles.stats}>
        <div className={styles.stat}>
          <dt className={styles.statLabel}>Tope</dt>
          <dd className={styles.statValue}>{budgetLabel}</dd>
        </div>
        <div className={styles.stat}>
          <dt className={styles.statLabel}>Consumido</dt>
          <dd className={styles.statValue}>{consumedLabel}</dd>
        </div>
        <div className={styles.stat}>
          <dt className={styles.statLabel}>{row.overBudget ? 'Exceso' : 'Disponible'}</dt>
          <dd className={styles.statValue}>
            <Amount tone={row.overBudget ? 'negative' : 'positive'}>
              {row.overBudget ? excessLabel : remainingLabel}
            </Amount>
          </dd>
        </div>
      </dl>

      <div className={styles.rowFooter}>
        <p className={styles.rowHint}>
          {row.categoryId === undefined
            ? 'Comparado con el total de consumo del mes en esta moneda.'
            : 'Comparado con el consumo de la categoría en este mes.'}
        </p>
        <Button type="button" variant="secondary" disabled={pending} onClick={handleDelete}>
          {pending ? 'Eliminando…' : 'Eliminar'}
        </Button>
      </div>

      {error ? (
        <p className={ui.alert} role="alert">
          {error}
        </p>
      ) : null}
    </article>
  );
}