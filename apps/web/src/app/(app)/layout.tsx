import type { ReactNode } from 'react';
import Link from 'next/link';
import { ProfileMenu } from '@/components/auth/profile-menu';
import { SpaceSwitcher } from '@/components/spaces/space-switcher';
import { SpaceContextNav } from '@/components/spaces/space-context-nav';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { listSpacesWithCookie } from '@/lib/api/spaces';
import { getActiveSpaceId } from '@/lib/spaces/active-space.server';
import { resolveActiveSpaceId } from '@/lib/spaces/resolve-active-space';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import styles from './app-shell.module.css';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const cookieHeader = await getSessionCookieHeader();
  const [spaces, storedActiveSpaceId] = await Promise.all([
    cookieHeader ? listSpacesWithCookie(cookieHeader) : Promise.resolve([]),
    getActiveSpaceId(),
  ]);
  const activeSpaceId = await resolveActiveSpaceId(spaces, user.personalSpaceId);
  const shouldSyncActive =
    activeSpaceId !== null && activeSpaceId !== storedActiveSpaceId ? activeSpaceId : null;
  const navSpaces = spaces.map((space) => ({
    id: space.id,
    name: space.name,
    type: space.type,
  }));

  return (
    <div className={styles.shell}>
      {shouldSyncActive ? <SyncActiveSpace spaceId={shouldSyncActive} /> : null}
      <header className={styles.header}>
        <div className={styles.topBar}>
          <Link href="/dashboard" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              W
            </span>
            <span className={styles.brandName}>Wealthspace</span>
          </Link>
          <div className={styles.topBarNav}>
            <SpaceContextNav spaces={navSpaces} activeSpaceId={activeSpaceId} />
          </div>
          <div className={styles.topBarRight}>
            <SpaceSwitcher spaces={navSpaces} activeSpaceId={activeSpaceId} />
            <ProfileMenu displayName={user.displayName} email={user.email} />
          </div>
        </div>
      </header>
      <main className={styles.main} id="main-content">
        {children}
      </main>
    </div>
  );
}
