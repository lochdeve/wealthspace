import type { ElementType, ReactNode } from 'react';
import styles from './ui.module.css';

type AmountTone = 'neutral' | 'positive' | 'negative' | 'muted';

const toneClass: Record<AmountTone, string | undefined> = {
  neutral: undefined,
  positive: styles.amountPositive,
  negative: styles.amountNegative,
  muted: styles.amountMuted,
};

type AmountProps = {
  /** Pre-formatted money string from the API/formatters (no calculation here). */
  children: ReactNode;
  tone?: AmountTone;
  size?: 'md' | 'lg';
  as?: ElementType;
  className?: string;
};

export function Amount({
  children,
  tone = 'neutral',
  size = 'md',
  as: Tag = 'span',
  className,
}: AmountProps) {
  const classes = [
    styles.amount,
    toneClass[tone],
    size === 'lg' ? styles.amountLg : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return <Tag className={classes}>{children}</Tag>;
}
