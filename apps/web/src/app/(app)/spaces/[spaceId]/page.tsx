import Link from 'next/link';
import { InviteMemberForm } from '@/components/spaces/invite-member-form';
import { LeaveSpaceButton } from '@/components/spaces/leave-space-button';
import { TransferOwnershipForm } from '@/components/spaces/transfer-ownership-form';
import { SpaceInvitationsPanel } from '@/components/spaces/space-invitations-panel';
import { SpaceMembersPanel } from '@/components/spaces/space-members-panel';
import { ConsumptionReportSummary } from '@/components/reports/consumption-report-summary';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { listAccountsWithCookie } from '@/lib/api/accounts';
import { listCategoriesWithCookie } from '@/lib/api/categories';
import { listSpaceMembersWithCookie } from '@/lib/api/memberships';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { listSpaceInvitationsWithCookie } from '@/lib/api/invitations';
import { getConsumptionReportWithCookie } from '@/lib/api/reports';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import {
  consumptionReportHref,
  individualExpenseHref,
  sharedExpenseHref,
  spaceBudgetsHref,
} from '@/lib/finance/routes';
import { canManageInvitations, membershipRoleLabel, spaceTypeLabel } from '@/lib/spaces/labels';
import { currentYearMonthInTimezone } from '@/lib/reports/report-month';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { Amount } from '@/components/ui/amount';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import styles from '@/app/(app)/app-pages.module.css';
import ui from '@/components/ui/ui.module.css';
import dash from '@/app/(app)/dashboard/dashboard.module.css';

type PageProps = {
  params: Promise<{ spaceId: string }>;
};

export default async function SpaceDetailPage({ params }: PageProps) {
  const user = await requireUser();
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

  const isShared = space.type === 'SHARED';
  const showInvites = canManageInvitations(space.role, space.type);
  const { year, month } = currentYearMonthInTimezone(user.timezone);

  const [accounts, report, categories, members, invitations] = await Promise.all([
    listAccountsWithCookie(spaceId, cookieHeader),
    getConsumptionReportWithCookie(spaceId, year, month, cookieHeader),
    listCategoriesWithCookie(spaceId, cookieHeader, 'EXPENSE'),
    isShared ? listSpaceMembersWithCookie(spaceId, cookieHeader) : Promise.resolve([]),
    showInvites ? listSpaceInvitationsWithCookie(spaceId, cookieHeader) : Promise.resolve([]),
  ]);

  const activeAccounts = accounts.filter((account) => !account.archivedAt);

  return (
    <article aria-labelledby="space-detail-title">
      <SyncActiveSpace spaceId={space.id} />
      <header className={styles.pageHeader}>
        <div>
          <Badge tone={isShared ? 'brand' : 'neutral'}>
            {spaceTypeLabel(space.type)} · {membershipRoleLabel(space.role)}
          </Badge>
          <h1 id="space-detail-title" className={styles.title}>
            {space.name}
          </h1>
          <p className={styles.lead}>
            Resumen del espacio
            {space.displayCurrency ? ` · moneda de informes ${space.displayCurrency}` : ''}
            {isShared
              ? ` · ${members.length === 1 ? '1 persona' : `${members.length} personas`}`
              : ''}
            .
          </p>
        </div>
        <div className={styles.headerActions}>
          {isShared ? (
            <>
              <Link className={ui.button} href={sharedExpenseHref(spaceId)}>
                Registrar gasto
              </Link>
              <Link className={ui.buttonSecondary} href={individualExpenseHref(spaceId)}>
                Gasto individual
              </Link>
            </>
          ) : (
            <Link className={ui.button} href={`/spaces/${spaceId}/accounts/new`}>
              Nueva cuenta
            </Link>
          )}
        </div>
      </header>

      <div className={styles.stack}>
        <Card aria-labelledby="space-accounts-preview">
          <CardHeader
            titleId="space-accounts-preview"
            title="Cuentas"
            actions={
              <Link className={styles.inlineLink} href={`/spaces/${spaceId}/accounts`}>
                Ver todas
              </Link>
            }
          />
          {activeAccounts.length === 0 ? (
            <EmptyState
              title="Todavía no hay cuentas"
              description="Crea la primera para empezar a registrar movimientos."
              actions={
                <Link className={styles.inlineLink} href={`/spaces/${spaceId}/accounts/new`}>
                  Nueva cuenta
                </Link>
              }
            />
          ) : (
            <ul className={styles.spaceGrid}>
              {activeAccounts.slice(0, 4).map((account) => (
                <li key={account.id} className={styles.spaceCard}>
                  <Link href={`/spaces/${spaceId}/accounts/${account.id}`}>{account.name}</Link>
                  <Amount tone={account.balance.trim().startsWith('-') ? 'negative' : 'neutral'}>
                    {formatMoneyAmount(account.balance, account.currency)}
                  </Amount>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card aria-labelledby="space-consumption">
          <CardHeader titleId="space-consumption" title="Consumo de este mes" />
          <ConsumptionReportSummary report={report} categories={categories} compact />
          <p className={dash.cardLinks}>
            <Link
              className={styles.inlineLink}
              href={consumptionReportHref(spaceId, { year, month })}
            >
              Ver informe completo
            </Link>
            <Link className={styles.inlineLink} href={spaceBudgetsHref(spaceId)}>
              Presupuestos
            </Link>
          </p>
        </Card>

        {isShared ? (
          <>
            <section className={styles.section} aria-labelledby="space-people">
              <h2 id="space-people" className={styles.sectionHeading}>
                Personas
              </h2>
              <SpaceMembersPanel
                spaceId={spaceId}
                members={members}
                currentUserId={user.id}
                actorRole={space.role}
              />
            </section>

            {showInvites ? (
              <section className={styles.section} aria-labelledby="space-access">
                <h2 id="space-access" className={styles.sectionHeading}>
                  Acceso e invitaciones
                </h2>
                <div className={styles.stack}>
                  <InviteMemberForm spaceId={spaceId} />
                  <SpaceInvitationsPanel spaceId={spaceId} invitations={invitations} />
                </div>
              </section>
            ) : null}

            {space.role === 'OWNER' ? (
              <TransferOwnershipForm
                spaceId={spaceId}
                spaceName={space.name}
                currentUserId={user.id}
                members={members}
              />
            ) : null}

            <LeaveSpaceButton
              spaceId={spaceId}
              spaceName={space.name}
              currentUserId={user.id}
              activeMemberCount={members.length}
            />
          </>
        ) : null}
      </div>
    </article>
  );
}
