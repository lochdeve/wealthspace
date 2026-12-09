import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionCookieHeader, getCurrentUser, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { listAccountsWithCookie } from '@/lib/api/accounts';
import { getSpaceBalancesWithCookie } from '@/lib/api/balances';
import { listSpaceMembersWithCookie } from '@/lib/api/memberships';
import { listSettlementsWithCookie } from '@/lib/api/settlements';
import { SettlementCreditorLinkBanners } from '@/components/finance/settlement-creditor-link-banners';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { SpaceBalancesPanel } from '@/components/finance/space-balances-panel';
import { registerSettlementHref } from '@/lib/finance/routes';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import styles from '@/app/(app)/app-pages.module.css';
import ui from '@/components/ui/ui.module.css';

type PageProps = {
  params: Promise<{ spaceId: string }>;
};

export default async function SpaceBalancesPage({ params }: PageProps) {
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

  const [balances, members, settlements, personalAccounts] = await Promise.all([
    getSpaceBalancesWithCookie(spaceId, cookieHeader),
    listSpaceMembersWithCookie(spaceId, cookieHeader),
    listSettlementsWithCookie(spaceId, cookieHeader, { limit: 100 }),
    listAccountsWithCookie(user.personalSpaceId, cookieHeader),
  ]);

  return (
    <section aria-labelledby="balances-page-title">
      <SyncActiveSpace spaceId={space.id} />
      <header className={styles.pageHeader}>
        <div>
          <h1 id="balances-page-title" className={styles.title}>
            Saldos
          </h1>
          <p className={styles.lead}>Deudas netas entre miembros de este espacio.</p>
        </div>
        <div className={styles.headerActions}>
          <Link className={ui.button} href={registerSettlementHref(spaceId)}>
            Registrar pago
          </Link>
        </div>
      </header>
      <SettlementCreditorLinkBanners
        spaceId={spaceId}
        currentUserId={user.id}
        settlements={settlements}
        members={members}
        personalAccounts={personalAccounts}
      />
      <SpaceBalancesPanel
        spaceId={spaceId}
        balances={balances}
        members={members}
        viewerUserId={user.id}
        actorRole={space.role}
      />
    </section>
  );
}
