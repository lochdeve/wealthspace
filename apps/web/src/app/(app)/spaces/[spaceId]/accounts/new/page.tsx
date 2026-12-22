import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { CreateAccountForm } from '@/components/finance/create-account-form';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { BackLink } from '@/components/ui/back-link';
import { FormModalPage } from '@/components/ui/form-modal-page';
import styles from '@/app/(app)/app-pages.module.css';

type PageProps = {
  params: Promise<{ spaceId: string }>;
};

export default async function NewAccountPage({ params }: PageProps) {
  await requireUser();
  const { spaceId } = await params;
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

  return (
    <article className={styles.centeredFormPage} aria-labelledby="new-account-title">
      <SyncActiveSpace spaceId={space.id} />
      <div className={styles.centeredFormBack}>
        <BackLink href={`/spaces/${spaceId}/accounts`}>Cuentas</BackLink>
      </div>
      <div className={styles.centeredFormPanel}>
        <header className={styles.pageHeader}>
          <div>
            <h1 id="new-account-title" className={styles.title}>
              Nueva cuenta
            </h1>
            <p className={styles.lead}>Moneda fija tras la creación.</p>
          </div>
        </header>
        <FormModalPage
          title="Nueva cuenta"
          description="Moneda fija tras la creación."
          closeHref={`/spaces/${spaceId}/accounts`}
        >
          <CreateAccountForm spaceId={spaceId} defaultCurrency={space.displayCurrency ?? 'EUR'} />
        </FormModalPage>
      </div>
    </article>
  );
}
