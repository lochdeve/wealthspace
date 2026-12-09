import Link from 'next/link';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { listAccountsWithCookie } from '@/lib/api/accounts';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { spaceTypeLabel } from '@/lib/spaces/labels';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { Amount } from '@/components/ui/amount';
import { EmptyState } from '@/components/ui/empty-state';
import styles from '@/app/(app)/app-pages.module.css';
import financeStyles from '@/components/finance/finance-forms.module.css';

type PageProps = {
  params: Promise<{ spaceId: string }>;
  searchParams: Promise<{ archived?: string }>;
};

export default async function SpaceAccountsPage({ params, searchParams }: PageProps) {
  await requireUser();
  const { spaceId } = await params;
  const { archived } = await searchParams;
  const includeArchived = archived === '1';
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

  const accounts = await listAccountsWithCookie(spaceId, cookieHeader, { includeArchived });

  return (
    <section aria-labelledby="accounts-title">
      <SyncActiveSpace spaceId={space.id} />
      <header className={styles.pageHeader}>
        <div>
          <h1 id="accounts-title" className={styles.title}>
            Cuentas
          </h1>
          <p className={styles.lead}>
            {spaceTypeLabel(space.type)} · saldos calculados por la API.
          </p>
        </div>
        <nav className={styles.pageHeaderActions} aria-label="Acciones">
          <Link href={`/spaces/${spaceId}/accounts/new`}>Nueva cuenta</Link>
          <Link href={`/spaces/${spaceId}/transactions`}>Movimientos</Link>
          <Link href={`/spaces/${spaceId}/categories`}>Categorías</Link>
          <Link
            href={
              includeArchived
                ? `/spaces/${spaceId}/accounts`
                : `/spaces/${spaceId}/accounts?archived=1`
            }
          >
            {includeArchived ? 'Ocultar archivadas' : 'Ver archivadas'}
          </Link>
          <Link href={`/spaces/${spaceId}`}>← Espacio</Link>
        </nav>
      </header>

      {accounts.length === 0 ? (
        <EmptyState
          icon="💳"
          title="No hay cuentas"
          description="Crea la primera cuenta para empezar a registrar movimientos."
          actions={
            <Link className={styles.inlineLink} href={`/spaces/${spaceId}/accounts/new`}>
              Crear la primera cuenta
            </Link>
          }
        />
      ) : (
        <ul className={financeStyles.list}>
          {accounts.map((account) => (
            <li key={account.id} className={financeStyles.listItem}>
              <div className={financeStyles.listItemHeader}>
                <Link href={`/spaces/${spaceId}/accounts/${account.id}`}>
                  <strong>{account.name}</strong>
                </Link>
                <Amount tone={account.balance.trim().startsWith('-') ? 'negative' : 'neutral'}>
                  {formatMoneyAmount(account.balance, account.currency)}
                </Amount>
              </div>
              <p className={financeStyles.meta}>
                Alta: {new Date(account.createdAt).toLocaleDateString('es')}
                {account.archivedAt ? ' · Archivada' : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
