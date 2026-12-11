'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback } from 'react';
import type { SpaceListItem } from '@/lib/api/space-types';
import { setActiveSpaceId } from '@/lib/spaces/active-space.server';
import { spaceHrefAfterSwitch, spaceIdFromPathname } from '@/lib/spaces/space-path';
import { spaceTypeLabel } from '@/lib/spaces/labels';
import { useDisclosure } from '@/components/ui/use-disclosure';
import styles from './space-switcher.module.css';

type SpaceSwitcherProps = {
  spaces: Pick<SpaceListItem, 'id' | 'name' | 'type'>[];
  activeSpaceId: string | null;
};

export function SpaceSwitcher({ spaces, activeSpaceId }: SpaceSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { open, setOpen, ref } = useDisclosure<HTMLDivElement>();

  const personalId = spaces.find((space) => space.type === 'PERSONAL')?.id ?? null;
  const currentId =
    spaceIdFromPathname(pathname) ?? activeSpaceId ?? personalId ?? spaces[0]?.id ?? null;
  const current = spaces.find((space) => space.id === currentId) ?? null;

  const selectSpace = useCallback(
    async (nextId: string) => {
      setOpen(false);
      if (nextId === currentId) {
        return;
      }
      await setActiveSpaceId(nextId);
      router.push(spaceHrefAfterSwitch(pathname, nextId));
      router.refresh();
    },
    [currentId, pathname, router, setOpen],
  );

  if (spaces.length === 0) {
    return null;
  }

  return (
    <div className={styles.root} ref={ref}>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Espacio activo"
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.triggerMark} aria-hidden="true">
          {(current?.name ?? '?').charAt(0).toUpperCase()}
        </span>
        <span className={styles.triggerText}>
          <span className={styles.triggerName}>{current?.name ?? 'Selecciona un espacio'}</span>
          {current ? (
            <span className={styles.triggerType}>{spaceTypeLabel(current.type)}</span>
          ) : null}
        </span>
        <span className={styles.chevron} aria-hidden="true">
          ▾
        </span>
      </button>

      {open ? (
        <div className={styles.menu} role="menu">
          <p className={styles.menuLabel}>Cambiar de espacio</p>
          <ul className={styles.menuList}>
            {spaces.map((space) => {
              const isCurrent = space.id === currentId;
              return (
                <li key={space.id}>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={isCurrent}
                    className={isCurrent ? styles.menuItemCurrent : styles.menuItem}
                    onClick={() => void selectSpace(space.id)}
                  >
                    <span className={styles.menuItemName}>{space.name}</span>
                    <span className={styles.menuItemType}>{spaceTypeLabel(space.type)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={styles.menuDivider} />
          <Link href="/spaces" className={styles.menuAction} role="menuitem">
            Gestionar espacios
          </Link>
          <Link href="/spaces/new" className={styles.menuAction} role="menuitem">
            Crear espacio compartido
          </Link>
        </div>
      ) : null}
    </div>
  );
}
