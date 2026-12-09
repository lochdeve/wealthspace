import type { ReactNode } from 'react';
import styles from './ui.module.css';

type StatProps = {
  label: ReactNode;
  value: ReactNode;
  className?: string;
};

export function Stat({ label, value, className }: StatProps) {
  const classes = [styles.stat, className].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>{value}</span>
    </div>
  );
}
