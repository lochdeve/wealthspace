import Link from 'next/link';
import type { SharedExpenseDetail } from '@/lib/api/shared-expense-types';
import { expenseTitle, splitModeLabel } from '@/lib/finance/shared-expense-view';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import { sharedExpenseDetailHref, sharedExpensesHref } from '@/lib/finance/routes';
import styles from './finance-forms.module.css';

type SharedExpensesListPanelProps = {
  spaceId: string;
  expenses: SharedExpenseDetail[];
  includeVoided: boolean;
};

export function SharedExpensesListPanel({
  spaceId,
  expenses,
  includeVoided,
}: SharedExpensesListPanelProps) {
  return (
    <section aria-labelledby="shared-expenses-list-label">
      <div className={styles.txFilters}>
        <div className={styles.txFilterRow}>
          <p className={styles.txFilterLegend} id="shared-expenses-list-label">
            Mostrar
          </p>
          <nav
            className={styles.txFilterChips}
            aria-labelledby="shared-expenses-list-label"
            aria-label="Filtrar gastos compartidos"
          >
            <Link
              href={sharedExpensesHref(spaceId)}
              className={includeVoided ? styles.txFilterChip : styles.txFilterChipActive}
              aria-current={includeVoided ? undefined : 'page'}
            >
              Activos
            </Link>
            <Link
              href={sharedExpensesHref(spaceId, { includeVoided: true })}
              className={includeVoided ? styles.txFilterChipActive : styles.txFilterChip}
              aria-current={includeVoided ? 'page' : undefined}
            >
              Incluir anulados
            </Link>
          </nav>
        </div>
      </div>
      {expenses.length === 0 ? (
        <p className={styles.meta}>
          {includeVoided
            ? 'No hay gastos compartidos con este filtro.'
            : 'Todavía no hay gastos compartidos. Registra el primero cuando repartáis un gasto.'}
        </p>
      ) : (
        <ul className={styles.list}>
          {expenses.map((expense) => {
            const voided = Boolean(expense.voidedAt);
            return (
              <li key={expense.id} className={styles.listItem}>
                <div className={styles.listItemHeader}>
                  <strong>{expenseTitle(expense.description)}</strong>
                  <span>{formatMoneyAmount(expense.totalAmount, expense.currency)}</span>
                </div>
                {voided ? (
                  <p className={styles.meta}>
                    <strong>Anulado</strong>
                    {expense.voidedAt
                      ? ` · ${new Date(expense.voidedAt).toLocaleString('es')}`
                      : null}
                  </p>
                ) : null}
                <p className={styles.meta}>
                  {new Date(expense.occurredAt).toLocaleString('es')} ·{' '}
                  {splitModeLabel(expense.splitMode)}
                </p>
                <p>
                  <Link href={sharedExpenseDetailHref(spaceId, expense.id)}>Ver detalle</Link>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
