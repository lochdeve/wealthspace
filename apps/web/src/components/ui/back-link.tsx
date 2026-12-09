import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './ui.module.css';

type BackLinkProps = {
  href: string;
  children: ReactNode;
};

/** Discreet "back" affordance shown above a page title. */
export function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link href={href} className={styles.backLink}>
      <span className={styles.backLinkArrow} aria-hidden="true">
        ←
      </span>
      {children}
    </Link>
  );
}
