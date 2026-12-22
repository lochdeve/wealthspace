'use client';

import { usePathname } from 'next/navigation';
import { NavLink } from '@/components/ui/nav-link';
import type { SpaceListItem } from '@/lib/api/space-types';
import { spaceIdFromPathname } from '@/lib/spaces/space-path';
import { spaceSections } from '@/lib/spaces/space-sections';
import styles from '@/app/(app)/app-shell.module.css';

type SpaceContextNavProps = {
  spaces: Pick<SpaceListItem, 'id' | 'name' | 'type'>[];
  activeSpaceId: string | null;
};

/**
 * Section navigation scoped to the current (or active) space.
 * Derives the space from the URL so it stays correct across client navigation.
 */
export function SpaceContextNav({ spaces, activeSpaceId }: SpaceContextNavProps) {
  const pathname = usePathname();
  const personalId = spaces.find((space) => space.type === 'PERSONAL')?.id ?? null;
  const currentId =
    spaceIdFromPathname(pathname) ?? activeSpaceId ?? personalId ?? spaces[0]?.id ?? null;

  if (!currentId) {
    return null;
  }

  const current = spaces.find((space) => space.id === currentId);
  const sections = spaceSections(currentId, current?.type ?? 'PERSONAL');

  return (
    <nav className={styles.contextNav} aria-label="Secciones del espacio">
      {sections.map((section) => {
        const pathnameBase = pathname.split('?')[0] ?? pathname;
        const href = section.tool
          ? `${pathnameBase}?tool=${section.tool}`
          : section.href;
        return (
          <NavLink
            key={`${section.label}-${section.tool ?? section.href}`}
            href={href}
            exact={section.exact}
            tool={section.tool}
            spaceId={currentId}
          >
            {section.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
