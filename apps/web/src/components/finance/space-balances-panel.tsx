import type { SpaceBalances } from '@/lib/api/balance-types';
import type { SpaceMember } from '@/lib/api/space-types';
import { debtLine, memberNetSummary, viewerAffectedByDebt } from '@/lib/finance/balance-view';
import { Amount } from '@/components/ui/amount';
import styles from './finance-forms.module.css';

function netTone(net: string): 'positive' | 'negative' | 'muted' {
  const value = Number.parseFloat(net);
  if (Number.isNaN(value) || value === 0) {
    return 'muted';
  }
  return value > 0 ? 'positive' : 'negative';
}

const PAYMENT_DISCLAIMER =
  'Wealthspace no realiza ni verifica pagos. Una liquidación es una anotación de buena fe.';

type SpaceBalancesPanelProps = {
  balances: SpaceBalances;
  members: SpaceMember[];
  viewerUserId: string;
};

function memberName(members: SpaceMember[], userId: string): string {
  return members.find((row) => row.userId === userId)?.displayName ?? userId;
}

export function SpaceBalancesPanel({
  balances,
  members,
  viewerUserId,
}: SpaceBalancesPanelProps) {
  if (balances.currencies.length === 0) {
    return (
      <section aria-labelledby="space-balances-title">
        <h2 id="space-balances-title" className={styles.sectionTitle}>
          Saldos entre miembros
        </h2>
        <p className={styles.meta}>No hay deudas pendientes en este espacio.</p>
        <p className={styles.meta}>{PAYMENT_DISCLAIMER}</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="space-balances-title">
      <h2 id="space-balances-title" className={styles.sectionTitle}>
        Saldos entre miembros
      </h2>
      <p className={styles.meta}>{PAYMENT_DISCLAIMER}</p>
      {balances.currencies.map((bucket) => (
        <div key={bucket.currency} className={styles.metaBox}>
          <h3 className={styles.balanceCurrencyHeading}>Moneda {bucket.currency}</h3>
          {bucket.debts.length === 0 ? (
            <p className={styles.meta}>Sin deudas directas en esta moneda.</p>
          ) : (
            <ul className={`${styles.list} ${styles.balanceDebtsList}`}>
              {bucket.debts.map((debt) => {
                const highlight = viewerAffectedByDebt(
                  viewerUserId,
                  debt.fromUserId,
                  debt.toUserId,
                );
                const fromName = memberName(members, debt.fromUserId);
                const toName = memberName(members, debt.toUserId);
                return (
                  <li
                    key={`${debt.fromUserId}-${debt.toUserId}`}
                    className={styles.listItem}
                    style={highlight ? { fontWeight: 600 } : undefined}
                    aria-current={highlight ? 'true' : undefined}
                  >
                    <div className={styles.listItemHeader}>
                      <span>{debtLine(fromName, toName, debt.amount, bucket.currency)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {bucket.members.length > 0 ? (
            <div className={styles.balanceMemberNetsBlock}>
              <h4 className={styles.balanceSubsectionTitle}>Saldo neto por miembro</h4>
              <ul className={styles.list}>
                {bucket.members.map((row) => {
                  const highlight = row.userId === viewerUserId;
                  return (
                    <li
                      key={row.userId}
                      className={styles.listItem}
                      style={highlight ? { fontWeight: 600 } : undefined}
                    >
                      <div className={styles.listItemHeader}>
                        <span>{memberName(members, row.userId)}</span>
                        <Amount tone={netTone(row.net)}>
                          {memberNetSummary(row.net, bucket.currency)}
                        </Amount>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      ))}
    </section>
  );
}
