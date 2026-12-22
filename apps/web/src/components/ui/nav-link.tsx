'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import type { PropsWithChildren } from 'react';
import { spaceIdFromPathname } from '@/lib/spaces/space-path';
import styles from './ui.module.css';

type NavLinkProps = PropsWithChildren<{
  href: string;
  /** Match only the exact pathname instead of the section prefix. */
  exact?: boolean;
  /** Active when the `tool` search param matches (drawer tools). */
  tool?: string;
  spaceId?: string | null;
  className?: string;
}>;

function hrefPathname(href: string): string {
  return href.split('?')[0] ?? href;
}

export function NavLink({
  href,
  exact = false,
  tool,
  spaceId = null,
  className,
  children,
}: NavLinkProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const basePath = hrefPathname(href);
  let isActive: boolean;

  if (tool) {
    const inSpace = spaceId !== null && spaceIdFromPathname(pathname) === spaceId;
    isActive = inSpace && searchParams.get('tool') === tool;
  } else if (exact) {
    isActive = pathname === basePath && !searchParams.get('tool');
  } else {
    isActive = pathname === basePath || pathname.startsWith(`${basePath}/`);
  }
  const classes = [styles.navLink, isActive ? styles.navLinkActive : undefined, className]
    .filter(Boolean)
    .join(' ');
  return (
    <Link href={href} className={classes} aria-current={isActive ? 'page' : undefined}>
      {children}
    </Link>
  );
}
