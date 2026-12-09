import type { ReactNode } from 'react';
import styles from './ui.module.css';

type EmptyStateProps = {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
};

export function EmptyState({ title, description, icon, actions }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      {icon ? (
        <span className={styles.emptyStateIcon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <p className={styles.emptyStateTitle}>{title}</p>
      {description ? <p className={styles.emptyStateText}>{description}</p> : null}
      {actions ? <div className={styles.emptyStateActions}>{actions}</div> : null}
    </div>
  );
}
