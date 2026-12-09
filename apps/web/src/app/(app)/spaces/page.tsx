import Link from 'next/link';
import { getSessionCookieHeader, getCurrentUser, requireUser } from '@/lib/auth/session.server';
import { listSpacesWithCookie } from '@/lib/api/spaces';
import { membershipRoleLabel, spaceTypeLabel } from '@/lib/spaces/labels';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { getActiveSpaceId } from '@/lib/spaces/active-space.server';
import { resolveActiveSpaceId } from '@/lib/spaces/resolve-active-space';
import { PageHeader } from '@/components/ui/page-header';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import styles from '../app-pages.module.css';

export default async function SpacesPage() {
  await requireUser();
  const user = await getCurrentUser();
  const cookieHeader = await getSessionCookieHeader();
  if (!cookieHeader || !user) {
    return null;
  }

  const spaces = await listSpacesWithCookie(cookieHeader);
  const resolvedActive = await resolveActiveSpaceId(spaces, user.personalSpaceId);
  const storedActive = await getActiveSpaceId();
  const shouldSyncActive =
    resolvedActive !== null && resolvedActive !== storedActive ? resolvedActive : null;

  return (
    <section aria-labelledby="spaces-title">
      {shouldSyncActive ? <SyncActiveSpace spaceId={shouldSyncActive} /> : null}
      <PageHeader
        titleId="spaces-title"
        title="Gestionar espacios"
        lead="Elige un espacio para trabajar, o crea uno nuevo. El cambio de contexto diario se hace desde el selector del navbar."
        actions={<Link href="/spaces/new">Crear espacio compartido</Link>}
      />

      {spaces.length === 0 ? (
        <EmptyState
          icon="🗂️"
          title="Aún no hay espacios"
          description="Regístrate de nuevo si falta el personal."
        />
      ) : (
        <ul className={styles.spaceGrid}>
          {spaces.map((space) => (
            <li key={space.id} className={styles.spaceCard}>
              <Badge tone={space.type === 'SHARED' ? 'brand' : 'neutral'}>
                {spaceTypeLabel(space.type)} · {membershipRoleLabel(space.role)}
              </Badge>
              <Link href={`/spaces/${space.id}`}>{space.name}</Link>
              {space.displayCurrency ? (
                <p className={styles.lead}>Moneda: {space.displayCurrency}</p>
              ) : null}
              {resolvedActive === space.id ? (
                <Badge tone="positive">Espacio activo</Badge>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
