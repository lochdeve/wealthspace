import type { PropsWithChildren } from 'react';
import styles from './ui.module.css';

type BadgeTone = 'neutral' | 'brand' | 'positive' | 'negative' | 'warning';

const toneClass: Record<BadgeTone, string | undefined> = {
  neutral: styles.badgeNeutral,
  brand: styles.badgeBrand,
  positive: styles.badgePositive,
  negative: styles.badgeNegative,
  warning: styles.badgeWarning,
};

type BadgeProps = PropsWithChildren<{
  tone?: BadgeTone;
  className?: string;
}>;

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  const classes = [styles.badge, toneClass[tone], className].filter(Boolean).join(' ');
  return <span className={classes}>{children}</span>;
}
