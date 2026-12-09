import type { PropsWithChildren } from 'react';
import styles from './ui.module.css';

type AlertTone = 'danger' | 'success' | 'info' | 'warning';

const toneClass: Record<AlertTone, string | undefined> = {
  danger: styles.alert,
  success: styles.alertSuccess,
  info: styles.alertInfo,
  warning: styles.alertWarning,
};

type AlertProps = PropsWithChildren<{
  tone?: AlertTone;
  /** Defaults to "alert" for danger, "status" otherwise. */
  role?: 'alert' | 'status';
  className?: string;
  id?: string;
}>;

export function Alert({ tone = 'info', role, className, id, children }: AlertProps) {
  const resolvedRole = role ?? (tone === 'danger' ? 'alert' : 'status');
  const classes = [toneClass[tone], className].filter(Boolean).join(' ');
  return (
    <p className={classes} role={resolvedRole} id={id}>
      {children}
    </p>
  );
}
