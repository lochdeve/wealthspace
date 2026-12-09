'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { PropsWithChildren } from 'react';
import styles from './ui.module.css';

type NavLinkProps = PropsWithChildren<{
  href: string;
  /** Match only the exact pathname instead of the section prefix. */
  exact?: boolean;
  className?: string;
}>;

export function NavLink({ href, exact = false, className, children }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
  const classes = [styles.navLink, isActive ? styles.navLinkActive : undefined, className]
    .filter(Boolean)
    .join(' ');
  return (
    <Link href={href} className={classes} aria-current={isActive ? 'page' : undefined}>
      {children}
    </Link>
  );
}
