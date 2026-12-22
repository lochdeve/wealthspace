import Link from 'next/link';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { getAccountWithCookie, listAccountsWithCookie } from '@/lib/api/accounts';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { listCategoriesWithCookie } from '@/lib/api/categories';
import { listSpaceMembersWithCookie } from '@/lib/api/memberships';
import { listTransactionsWithCookie } from '@/lib/api/transactions';
import { AccountDetailActions } from '@/components/finance/account-detail-actions';
import { AccountDetailOperations } from '@/components/finance/account-detail-operations';
import { AccountTransactionsList } from '@/components/finance/account-transactions-list';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import { spaceTransactionsHref } from '@/lib/finance/routes';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { Amount } from '@/components/ui/amount';
import { BackLink } from '@/components/ui/back-link';
import { EmptyState } from '@/components/ui/empty-state';
import styles from '@/app/(app)/app-pages.module.css';
import financeStyles from '@/components/finance/finance-forms.module.css';

type PageProps = {
  params: Promise<{ spaceId: string; accountId: string }>;
};

export default async function AccountDetailPage({ params }: PageProps) {
  await requireUser();
  const { spaceId, accountId } = await params;
  const cookieHeader = await getSessionCookieHeader();
  if (!cookieHeader) {
    return null;
  }

  let space;
  try {
    space = await getSpaceWithCookie(spaceId, cookieHeader);
  } catch (error) {
    rethrowUnlessSpaceFound(error);
  }

  let account;
  try {
    account = await getAccountWithCookie(spaceId, accountId, cookieHeader);
  } catch (error) {
    rethrowUnlessSpaceFound(error);
  }

  const [
    transactions,
    openingBalanceRows,
    allAccounts,
    incomeCategories,
    expenseCategories,
    members,
  ] = await Promise.all([
    listTransactionsWithCookie(spaceId, cookieHeader, { accountId, limit: 30 }),
    listTransactionsWithCookie(spaceId, cookieHeader, {
      accountId,
      type: 'OPENING_BALANCE',
      limit: 1,
    }),
    listAccountsWithCookie(spaceId, cookieHeader),
    listCategoriesWithCookie(spaceId, cookieHeader, 'INCOME'),
    listCategoriesWithCookie(spaceId, cookieHeader, 'EXPENSE'),
    space.type === 'SHARED'
      ? listSpaceMembersWithCookie(spaceId, cookieHeader)
      : Promise.resolve([]),
  ]);
  const hasOpeningBalance = openingBalanceRows.length > 0;
  const transferTargets = allAccounts.filter(
    (row) => row.id !== accountId && !row.archivedAt && row.currency === account.currency,
  );
  const isArchived = Boolean(account.archivedAt);

  return (
    <article aria-labelledby="account-detail-title">
      <SyncActiveSpace spaceId={space.id} />
      <BackLink href={`/spaces/${spaceId}/accounts`}>Cuentas</BackLink>
      <header className={financeStyles.accountSummary}>
        <h1 id="account-detail-title" className={financeStyles.accountSummaryTitle}>
          {account.name}
        </h1>
        <div className={financeStyles.accountSummarySaldoRow}>
          <span className={financeStyles.accountSummarySaldoLabel}>Saldo</span>
          <Amount
            size="lg"
            tone={account.balance.trim().startsWith('-') ? 'negative' : 'neutral'}
            className={financeStyles.balanceDisplay}
          >
            {formatMoneyAmount(account.balance, account.currency)}
          </Amount>
        </div>
        <p className={financeStyles.accountSummaryMeta}>
          <span className={styles.badge}>{account.currency}</span>
          {isArchived ? <span className={styles.badge}>Archivada</span> : null}
          <span>
            Creada el{' '}
            <time dateTime={account.createdAt.split('T')[0]}>
              {new Date(account.createdAt).toLocaleDateString('es', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </time>
          </span>
        </p>
      </header>

      <section aria-labelledby="account-tx-title">
        <div className={styles.sectionToolbar}>
          <h2 id="account-tx-title" className={styles.sectionHeading}>
            Movimientos
          </h2>
          {!isArchived ? (
            <div className={styles.sectionToolbarActions}>
              <AccountDetailActions
                spaceId={spaceId}
                spaceType={space.type}
                account={account}
                hasOpeningBalance={hasOpeningBalance}
                incomeCategories={incomeCategories}
                expenseCategories={expenseCategories}
                transferTargets={transferTargets}
              />
            </div>
          ) : null}
        </div>
        {transactions.length === 0 ? (
          <EmptyState
            title="Aún no hay movimientos"
            description={
              isArchived
                ? 'Esta cuenta no tiene movimientos registrados.'
                : 'Usa los botones de la derecha para registrar saldo inicial, ingreso o gasto.'
            }
            actions={
              <Link
                className={financeStyles.itemLink}
                href={spaceTransactionsHref(spaceId, { accountId })}
              >
                Ver historial filtrado por esta cuenta
              </Link>
            }
          />
        ) : (
          <>
            <AccountTransactionsList
              spaceId={spaceId}
              transactions={transactions}
              accounts={allAccounts}
              members={members}
            />
            <p className={financeStyles.meta}>
              <Link
                className={financeStyles.itemLink}
                href={spaceTransactionsHref(spaceId, { accountId })}
              >
                Ver historial completo
              </Link>
            </p>
          </>
        )}
      </section>

      <AccountDetailOperations spaceId={spaceId} account={account} />
    </article>
  );
}
