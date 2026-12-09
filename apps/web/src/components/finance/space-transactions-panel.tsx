import Link from 'next/link';
import type { Account, FinancialTransaction, TransactionType } from '@/lib/api/finance-types';
import type { SpaceMember } from '@/lib/api/space-types';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import { transactionTypeLabel } from '@/lib/finance/labels';
import { CrossSpaceSummaryBadge } from '@/components/finance/cross-space-summary-badge';
import { transactionContextLine } from '@/lib/finance/transaction-summary';
import styles from './finance-forms.module.css';

type SpaceTransactionsPanelProps = {
  spaceId: string;
  transactions: FinancialTransaction[];
  activeType?: TransactionType;
  accountId?: string;
  accountFilterLabel?: string | null;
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

function transactionsHref(
  spaceId: string,
  options: { type?: TransactionType | ''; accountId?: string } = {},
): string {
  const params = new URLSearchParams();
  if (options.type) {
    params.set('type', options.type);
  }
  if (options.accountId) {
    params.set('accountId', options.accountId);
  }
  const query = params.toString();
  return query
    ? `/spaces/${spaceId}/transactions?${query}`
    : `/spaces/${spaceId}/transactions`;
}

export function SpaceTransactionsPanel({
  spaceId,
  transactions,
  activeType,
  accountId,
  accountFilterLabel,
  accounts = [],
  members = [],
}: SpaceTransactionsPanelProps) {
  const accountName = (id: string) => accounts.find((row) => row.id === id)?.name ?? 'Cuenta';
  const memberName = (userId: string) =>
    members.find((row) => row.userId === userId)?.displayName ?? 'Miembro';

  return (
    <section aria-labelledby="space-transactions-title">
      <h2 id="space-transactions-title" className={styles.sectionTitle}>
        Movimientos
      </h2>

      <div className={styles.filterBar}>
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel} id="tx-type-filter-label">
            Tipo
          </span>
          <nav
            className={styles.filterTrack}
            aria-labelledby="tx-type-filter-label"
            aria-label="Filtrar por tipo"
          >
            {TYPE_FILTERS.map((filter) => {
              const isActive = (filter.value || undefined) === (activeType || undefined);
              return (
                <Link
                  key={filter.label}
                  href={transactionsHref(spaceId, {
                    type: filter.value,
                    accountId,
                  })}
                  className={isActive ? styles.filterChipActive : styles.filterChip}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {filter.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {accountId && accountFilterLabel ? (
          <div className={styles.filterGroup} aria-label="Filtro de cuenta">
            <span className={styles.filterLabel}>Cuenta</span>
            <span className={styles.filterTrack}>
              <span className={styles.filterChipActive}>
                {accountFilterLabel}
                <Link
                  href={transactionsHref(spaceId, { type: activeType })}
                  className={styles.filterChipClear}
                  aria-label={`Quitar filtro de cuenta ${accountFilterLabel}`}
                >
                  ×
                </Link>
              </span>
            </span>
          </div>
        ) : null}
      </div>

      {transactions.length === 0 ? (
        <p className={styles.meta}>No hay movimientos con este filtro.</p>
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
