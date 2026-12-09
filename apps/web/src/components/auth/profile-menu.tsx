'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/lib/api/auth';
import { useDisclosure } from '@/components/ui/use-disclosure';
import styles from './profile-menu.module.css';

type ProfileMenuProps = {
  displayName: string;
  email: string;
};

export function ProfileMenu({ displayName, email }: ProfileMenuProps) {
  const router = useRouter();
  const { open, setOpen, ref } = useDisclosure<HTMLDivElement>();
  const [pending, setPending] = useState(false);
  const initial = (displayName.trim().charAt(0) || '?').toUpperCase();

  async function handleLogout() {
    setPending(true);
    setOpen(false);
    try {
      await logout();
    } finally {
      router.replace('/');
      router.refresh();
      setPending(false);
    }
  }

  return (
    <div className={styles.root} ref={ref}>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Perfil de ${displayName}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">{initial}</span>
      </button>

      {open ? (
        <div className={styles.menu} role="menu">
          <div className={styles.identity}>
            <p className={styles.name}>{displayName}</p>
            <p className={styles.email}>{email}</p>
          </div>
          <div className={styles.menuDivider} />
          <Link href="/dashboard" className={styles.menuAction} role="menuitem">
            Panel
          </Link>
          <Link href="/invitations" className={styles.menuAction} role="menuitem">
            Invitaciones
          </Link>
          <Link href="/settings" className={styles.menuAction} role="menuitem">
            Ajustes
          </Link>
          <Link href="/spaces" className={styles.menuAction} role="menuitem">
            Gestionar espacios
          </Link>
          <div className={styles.menuDivider} />
          <button
            type="button"
            className={styles.menuDanger}
            role="menuitem"
            disabled={pending}
            onClick={() => void handleLogout()}
          >
            {pending ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
