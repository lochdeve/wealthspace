'use client';

import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import type { Account, TransactionType } from '@/lib/api/finance-types';
import { spaceTransactionsHref } from '@/lib/finance/routes';
import { SelectMenu, flatSelectMenuItems } from '@/components/ui/select-menu';
import ui from '@/components/ui/ui.module.css';

type TransactionAccountFilterProps = {
  spaceId: string;
  accounts: Account[];
  activeType?: TransactionType;
  accountId?: string;
};

export function TransactionAccountFilter({
  spaceId,
  accounts,
  activeType,
  accountId,
}: TransactionAccountFilterProps) {
  const router = useRouter();
  const filterableAccounts = useMemo(
    () =>
      [...accounts]
        .filter((row) => !row.archivedAt)
        .sort((a, b) => a.name.localeCompare(b.name, 'es')),
    [accounts],
  );
  const menuItems = useMemo(
    () =>
      flatSelectMenuItems(
        filterableAccounts.map((account) => ({
          value: account.id,
          label: account.name,
        })),
        { label: 'Todas las cuentas' },
      ),
    [filterableAccounts],
  );

  if (filterableAccounts.length === 0) {
    return null;
  }

  return (
    <div className={`${ui.selectMenu} ${ui.selectMenuInline}`}>
      <SelectMenu
        id="tx-account-filter"
        value={accountId ?? ''}
        onValueChange={(next) => {
          router.push(
            spaceTransactionsHref(spaceId, {
              type: activeType,
              accountId: next || undefined,
            }),
          );
        }}
        items={menuItems}
        ariaLabelPrefix="Cuenta"
        placeholder="Todas las cuentas"
        searchMinItems={0}
        searchPlaceholder="Buscar cuenta…"
        noResultsMessage="Ninguna cuenta coincide."
      />
    </div>
  );
}