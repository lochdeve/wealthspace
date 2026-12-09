import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionCookieHeader, getCurrentUser, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { listAccountsWithCookie } from '@/lib/api/accounts';
import { listSpaceMembersWithCookie } from '@/lib/api/memberships';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { listSettlementsWithCookie } from '@/lib/api/settlements';
import { SettlementsListPanel } from '@/components/finance/settlements-list-panel';
import { registerSettlementHref } from '@/lib/finance/routes';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import styles from '@/app/(app)/app-pages.module.css';
import ui from '@/components/ui/ui.module.css';

type PageProps = {
  params: Promise<{ spaceId: string }>;
  searchParams: Promise<{ includeVoided?: string; warning?: string }>;
};

export default async function SettlementsPage({ params, searchParams }: PageProps) {
  await requireUser();
  const user = await getCurrentUser();
  const { spaceId } = await params;
  const { includeVoided: includeVoidedParam, warning } = await searchParams;
  const includeVoided = includeVoidedParam === '1' || includeVoidedParam === 'true';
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

  const [settlements, members, personalAccounts] = await Promise.all([
    listSettlementsWithCookie(spaceId, cookieHeader, { includeVoided, limit: 100 }),
    listSpaceMembersWithCookie(spaceId, cookieHeader),
    listAccountsWithCookie(user.personalSpaceId, cookieHeader),
  ]);

  return (
    <section aria-labelledby="settlements-page-title">
      <SyncActiveSpace spaceId={space.id} />
      <header className={styles.pageHeader}>
        <div>
          <h1 id="settlements-page-title" className={styles.title}>
            Liquidaciones
          </h1>
          <p className={styles.lead}>Pagos anotados entre miembros (parciales o completos).</p>
        </div>
        <div className={styles.headerActions}>
          <Link className={ui.button} href={registerSettlementHref(spaceId)}>
            Registrar pago
          </Link>
        </div>
      </header>
      <SettlementsListPanel
        spaceId={spaceId}
        settlements={settlements}
        members={members}
        viewerUserId={user.id}
        actorRole={space.role}
        includeVoided={includeVoided}
        warningCode={warning}
        personalAccounts={personalAccounts}
      />
    </section>
  );
}
