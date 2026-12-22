import { redirect } from 'next/navigation';
import { getSessionCookieHeader, getCurrentUser, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { listAccountsWithCookie } from '@/lib/api/accounts';
import { listCategoriesWithCookie } from '@/lib/api/categories';
import { listSpaceMembersWithCookie } from '@/lib/api/memberships';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import {
  getSharedExpenseWithCookie,
  listSharedExpenseRevisionsWithCookie,
} from '@/lib/api/shared-expenses';
import { SharedExpenseDetailActions } from '@/components/finance/shared-expense-detail-actions';
import { SharedExpenseDetailPanel } from '@/components/finance/shared-expense-detail-panel';
import { SharedExpenseRevisionsPanel } from '@/components/finance/shared-expense-revisions-panel';
import { canLinkPersonalPaymentAsPayer } from '@/lib/finance/personal-cash-link';
import { canMutateSharedExpense } from '@/lib/finance/shared-expense-permissions';
import { sharedExpensesHref } from '@/lib/finance/routes';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { BackLink } from '@/components/ui/back-link';
import styles from '@/app/(app)/app-pages.module.css';

type PageProps = {
  params: Promise<{ spaceId: string; expenseId: string }>;
};

export default async function SharedExpenseDetailPage({ params }: PageProps) {
  await requireUser();
  const user = await getCurrentUser();
  const { spaceId, expenseId } = await params;
  const cookieHeader = await getSessionCookieHeader();
  if (!cookieHeader || !user) {
    return null;
  }

  let space;
  try {
    space = await getSpaceWithCookie(spaceId, cookieHeader);
  } catch (error) {
    rethrowUnlessSpaceFound(error);
  }

  if (space.type !== 'SHARED') {
    redirect(`/spaces/${spaceId}/accounts`);
  }

  let expense;
  try {
    expense = await getSharedExpenseWithCookie(spaceId, expenseId, cookieHeader);
  } catch (error) {
    rethrowUnlessSpaceFound(error);
  }

  const [members, accounts, categories, revisions, personalAccounts] = await Promise.all([
    listSpaceMembersWithCookie(spaceId, cookieHeader),
    listAccountsWithCookie(spaceId, cookieHeader),
    listCategoriesWithCookie(spaceId, cookieHeader, 'EXPENSE'),
    listSharedExpenseRevisionsWithCookie(spaceId, expenseId, cookieHeader),
    listAccountsWithCookie(user.personalSpaceId, cookieHeader),
  ]);

  const canMutate = canMutateSharedExpense(space.role, user.id, expense);
  const showLinkPersonalPayment = canLinkPersonalPaymentAsPayer(
    expense.payment.source,
    expense.payment.source === 'MEMBER' ? expense.payment.paidByUserId : '',
    user.id,
    Boolean(expense.voidedAt),
    expense.myPersonalCashLink,
  );

  return (
    <article aria-labelledby="shared-expense-detail-page-title">
      <SyncActiveSpace spaceId={space.id} />
      <BackLink
        href={sharedExpensesHref(spaceId, { includeVoided: Boolean(expense.voidedAt) })}
      >
        Gastos compartidos
      </BackLink>
      <header className={styles.pageHeader}>
        <div>
          <h1 id="shared-expense-detail-page-title" className={styles.title}>
            Detalle del gasto
          </h1>
          <p className={styles.lead}>{space.name}</p>
        </div>
        <div className={styles.headerActions}>
          <SharedExpenseDetailActions
            spaceId={spaceId}
            expenseId={expenseId}
            expense={expense}
            currentUserId={user.id}
            actorRole={space.role}
            members={members}
            accounts={accounts}
            personalAccounts={personalAccounts}
            categories={categories}
            displayCurrency={space.displayCurrency}
            canMutate={canMutate}
            showLinkPersonalPayment={showLinkPersonalPayment}
          />
        </div>
      </header>
      <SharedExpenseDetailPanel
        expense={expense}
        viewerUserId={user.id}
        members={members}
        accounts={accounts}
      />
      <SharedExpenseRevisionsPanel revisions={revisions} members={members} />
    </article>
  );
}
