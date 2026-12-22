import { redirect } from 'next/navigation';
import { getSessionCookieHeader, getCurrentUser, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { listAccountsWithCookie } from '@/lib/api/accounts';
import { listCategoriesWithCookie } from '@/lib/api/categories';
import { listSpaceMembersWithCookie } from '@/lib/api/memberships';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { CreateSharedExpenseForm } from '@/components/finance/create-shared-expense-form';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { sharedExpensesHref } from '@/lib/finance/routes';
import { BackLink } from '@/components/ui/back-link';
import { FormModalPage } from '@/components/ui/form-modal-page';
import styles from '@/app/(app)/app-pages.module.css';

type PageProps = {
  params: Promise<{ spaceId: string }>;
};

export default async function NewSharedExpensePage({ params }: PageProps) {
  await requireUser();
  const user = await getCurrentUser();
  const { spaceId } = await params;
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

  const [members, accounts, categories, personalAccounts] = await Promise.all([
    listSpaceMembersWithCookie(spaceId, cookieHeader),
    listAccountsWithCookie(spaceId, cookieHeader),
    listCategoriesWithCookie(spaceId, cookieHeader, 'EXPENSE'),
    listAccountsWithCookie(user.personalSpaceId, cookieHeader),
  ]);

  return (
    <article aria-labelledby="shared-expense-title">
      <SyncActiveSpace spaceId={space.id} />
      <BackLink href={sharedExpensesHref(spaceId)}>Gastos compartidos</BackLink>
      <header className={styles.pageHeader}>
        <div>
          <h1 id="shared-expense-title" className={styles.title}>
            Gasto compartido
          </h1>
          <p className={styles.lead}>
            Reparto entre miembros: por defecto a partes iguales con todos los participantes.
            Pagador por defecto: tú. Genera deudas entre miembros al guardar (sin confirmación).
          </p>
        </div>
      </header>
      <FormModalPage
        title="Gasto compartido"
        description="Reparto entre miembros: por defecto a partes iguales con todos los participantes."
        closeHref={sharedExpensesHref(spaceId)}
        size="lg"
      >
        <CreateSharedExpenseForm
          spaceId={spaceId}
          currentUserId={user.id}
          actorRole={space.role}
          members={members}
          accounts={accounts}
          personalAccounts={personalAccounts}
          categories={categories}
          displayCurrency={space.displayCurrency}
        />
      </FormModalPage>
    </article>
  );
}
