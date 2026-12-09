import type { HTMLAttributes, PropsWithChildren, ReactNode } from 'react';
import styles from './ui.module.css';

type CardProps = PropsWithChildren<
  HTMLAttributes<HTMLDivElement> & {
    interactive?: boolean;
  }
>;

export function Card({ interactive = false, className, children, ...props }: CardProps) {
  const classes = [styles.card, interactive ? styles.cardInteractive : undefined, className]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}

type CardHeaderProps = {
  title: ReactNode;
  actions?: ReactNode;
  titleId?: string;
};

export function CardHeader({ title, actions, titleId }: CardHeaderProps) {
  return (
    <div className={styles.cardHeader}>
      <h2 className={styles.cardTitle} id={titleId}>
        {title}
      </h2>
      {actions ? <div className={styles.pageHeaderActions}>{actions}</div> : null}
    </div>
  );
}

export function CardFooter({ children }: PropsWithChildren) {
  return <div className={styles.cardFooter}>{children}</div>;
}
