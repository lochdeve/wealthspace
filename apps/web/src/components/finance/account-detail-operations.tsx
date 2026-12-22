import type { Account } from '@/lib/api/finance-types';
import { ArchiveAccountButton } from '@/components/finance/archive-account-button';
import pageStyles from '@/app/(app)/app-pages.module.css';

type AccountDetailOperationsProps = {
  spaceId: string;
  account: Account;
};

/** Danger-zone actions for an account (archive). Register flows live in modals. */
export function AccountDetailOperations({ spaceId, account }: AccountDetailOperationsProps) {
  if (account.archivedAt) {
    return (
      <aside className={pageStyles.dangerZone} aria-labelledby="account-danger-title">
        <h2 id="account-danger-title" className={pageStyles.dangerZoneTitle}>
          Cuenta archivada
        </h2>
        <p className={pageStyles.dangerZoneLead}>
          Esta cuenta no admite nuevos movimientos. Sigue visible en el listado de archivadas.
        </p>
      </aside>
    );
  }

  return (
    <aside className={pageStyles.dangerZone} aria-labelledby="account-danger-title">
      <h2 id="account-danger-title" className={pageStyles.dangerZoneTitle}>
        Archivar cuenta
      </h2>
      <p className={pageStyles.dangerZoneLead}>
        La cuenta seguirá visible si la incluyes en el listado de archivadas, pero no admitirá
        nuevos movimientos.
      </p>
      <ArchiveAccountButton spaceId={spaceId} accountId={account.id} accountName={account.name} />
    </aside>
  );
}
