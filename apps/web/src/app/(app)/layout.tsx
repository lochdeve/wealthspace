import type { ReactNode } from 'react';
import Link from 'next/link';
import { ProfileMenu } from '@/components/auth/profile-menu';
import { SpaceSwitcher } from '@/components/spaces/space-switcher';
import { SpaceContextNav } from '@/components/spaces/space-context-nav';
import { listSpacesWithCookie } from '@/lib/api/spaces';
import { getActiveSpaceId } from '@/lib/spaces/active-space.server';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import styles from './app-shell.module.css';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const cookieHeader = await getSessionCookieHeader();
  const [spaces, activeSpaceId] = await Promise.all([
    cookieHeader ? listSpacesWithCookie(cookieHeader) : Promise.resolve([]),
    getActiveSpaceId(),
  ]);
  const navSpaces = spaces.map((space) => ({
    id: space.id,
    name: space.name,
    type: space.type,
  }));

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <Link href="/dashboard" className={styles.brand}>
              <span className={styles.brandMark} aria-hidden="true">
                W
              </span>
              <span className={styles.brandName}>Wealthspace</span>
            </Link>
            <SpaceSwitcher spaces={navSpaces} activeSpaceId={activeSpaceId} />
          </div>
          <div className={styles.topBarRight}>
            <ProfileMenu displayName={user.displayName} email={user.email} />
          </div>
        </div>
        <SpaceContextNav spaces={navSpaces} activeSpaceId={activeSpaceId} />
      </header>
      <main className={styles.main} id="main-content">
        {children}
      </main>
    </div>
  );
}
