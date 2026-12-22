import Link from 'next/link';
import type { Account, FinancialTransaction, TransactionType } from '@/lib/api/finance-types';
import type { SpaceMember } from '@/lib/api/space-types';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import { transactionTypeLabel } from '@/lib/finance/labels';
import { spaceTransactionsHref } from '@/lib/finance/routes';
import { CrossSpaceSummaryBadge } from '@/components/finance/cross-space-summary-badge';
import { TransactionAccountFilter } from '@/components/finance/transaction-account-filter';
import { EmptyState } from '@/components/ui/empty-state';
import { transactionContextLine } from '@/lib/finance/transaction-summary';
import styles from './finance-forms.module.css';

type SpaceTransactionsPanelProps = {
  spaceId: string;
  transactions: FinancialTransaction[];
  activeType?: TransactionType;
  accountId?: string;
  accounts?: Account[];
  members?: SpaceMember[];
};

const TYPE_FILTERS: { value: TransactionType | ''; label: string }[] = [
  { value: '', label: 'Todos' },
  { value: 'INCOME', label: 'Ingresos' },
  { value: 'EXPENSE', label: 'Gastos' },
  { value: 'TRANSFER', label: 'Transferencias' },
  { value: 'OPENING_BALANCE', label: 'Saldos iniciales' },
];

function filterHref(
  spaceId: string,
  options: { type?: TransactionType; accountId?: string } = {},
): string {
  return spaceTransactionsHref(spaceId, options);
}

export function SpaceTransactionsPanel({
  spaceId,
  transactions,
  activeType,
  accountId,
  accounts = [],
  members = [],
}: SpaceTransactionsPanelProps) {
  const accountName = (id: string) => accounts.find((row) => row.id === id)?.name ?? 'Cuenta';
  const memberName = (userId: string) =>
    members.find((row) => row.userId === userId)?.displayName ?? 'Miembro';
  const hasActiveAccounts = accounts.some((row) => !row.archivedAt);
  const hasFilters = Boolean(activeType || accountId);

  return (
    <section aria-labelledby="space-transactions-title">
      <h2 id="space-transactions-title" className={styles.sectionTitle}>
        Movimientos
      </h2>

      <div className={styles.txFilters}>
        <div className={styles.txFilterRow}>
          <p className={styles.txFilterLegend} id="tx-type-filter-label">
            Tipo
          </p>
          <nav
            className={styles.txFilterChips}
            aria-labelledby="tx-type-filter-label"
            aria-label="Filtrar por tipo"
          >
            {TYPE_FILTERS.map((filter) => {
              const isActive = (filter.value || undefined) === (activeType || undefined);
              return (
                <Link
                  key={filter.label}
                  href={filterHref(spaceId, {
                    type: filter.value || undefined,
                    accountId,
                  })}
                  className={isActive ? styles.txFilterChipActive : styles.txFilterChip}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {filter.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {hasActiveAccounts ? (
          <div className={styles.txFilterRow}>
            <p className={styles.txFilterLegend} id="tx-account-filter-label">
              Cuenta
            </p>
            <TransactionAccountFilter
              spaceId={spaceId}
              accounts={accounts}
              activeType={activeType}
              accountId={accountId}
            />
          </div>
        ) : null}
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          title="No hay movimientos"
          description={
            hasFilters
              ? 'Prueba otro tipo o cuenta, o quita los filtros para ver todo el historial.'
              : 'Cuando registres ingresos, gastos o transferencias, aparecerán aquí.'
          }
          actions={
            hasFilters ? (
              <Link className={styles.itemLink} href={filterHref(spaceId)}>
                Quitar filtros
              </Link>
            ) : null
          }
        />
      ) : (
        <ul className={styles.list}>
          {transactions.map((tx) => {
            const context = transactionContextLine(tx, accountName, memberName);
            return (
              <li key={tx.id} className={styles.listItem}>
                <div className={styles.listItemHeader}>
                  <strong>{transactionTypeLabel(tx.type)}</strong>
                  <span>{formatMoneyAmount(tx.amount, tx.currency)}</span>
                </div>
                {tx.description ? <p className={styles.meta}>{tx.description}</p> : null}
                {context ? <p className={styles.meta}>{context}</p> : null}
                {tx.crossSpaceSummary ? (
                  <CrossSpaceSummaryBadge summary={tx.crossSpaceSummary} />
                ) : null}
                <p className={styles.meta}>
                  Fecha: {new Date(tx.occurredAt).toLocaleString('es')}
                  {tx.createdAt !== tx.occurredAt
                    ? ` · Registro: ${new Date(tx.createdAt).toLocaleString('es')}`
                    : ''}
                </p>
                <p>
                  <Link
                    className={styles.itemLink}
                    href={`/spaces/${spaceId}/transactions/${tx.id}`}
                  >
                    Ver / editar
                  </Link>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
