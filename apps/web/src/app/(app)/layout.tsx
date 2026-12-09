import type { ReactNode } from 'react';
import Link from 'next/link';
import { LogoutButton } from '@/components/auth/logout-button';
import { SpaceSwitcher } from '@/components/spaces/space-switcher';
import { NavLink } from '@/components/ui/nav-link';
import { getActiveSpaceId } from '@/lib/spaces/active-space.server';
import { requireUser } from '@/lib/auth/session.server';
import styles from './app-shell.module.css';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const activeSpaceId = await getActiveSpaceId();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.topBar}>
          <Link href="/dashboard" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              W
            </span>
            Wealthspace
          </Link>
          <div className={styles.headerActions}>
            <span className={styles.userLabel} aria-label="Usuario con sesión iniciada">
              {user.displayName}
            </span>
            <SpaceSwitcher activeSpaceId={activeSpaceId} />
            <LogoutButton />
          </div>
        </div>
        <nav className={styles.nav} aria-label="Aplicación">
          <NavLink href="/dashboard">Panel</NavLink>
          <NavLink href="/spaces">Espacios</NavLink>
          <NavLink href="/accounts">Cuentas</NavLink>
          <NavLink href="/invitations">Invitaciones</NavLink>
          <NavLink href="/settings">Ajustes</NavLink>
        </nav>
      </header>
      <main className={styles.main} id="main-content">
        {children}
      </main>
    </div>
  );
}
