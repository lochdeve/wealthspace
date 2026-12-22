'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { Account, Category } from '@/lib/api/finance-types';
import { useSpaceCategoryLists } from '@/lib/finance/use-space-category-lists';
import type { SpaceType } from '@/lib/api/space-types';
import { contributeToAccountHref, individualExpenseHref } from '@/lib/finance/routes';
import { OpeningBalanceForm } from '@/components/finance/opening-balance-form';
import { RecordCashflowForm } from '@/components/finance/record-cashflow-form';
import { RecordTransferForm } from '@/components/finance/record-transfer-form';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import ui from '@/components/ui/ui.module.css';

type AccountAction = 'opening' | 'income' | 'expense' | 'transfer' | null;

function openingAutoPromptKey(accountId: string) {
  return `ws-account-opening-auto-${accountId}`;
}

type AccountDetailActionsProps = {
  spaceId: string;
  spaceType: SpaceType;
  account: Account;
  hasOpeningBalance: boolean;
  incomeCategories: Category[];
  expenseCategories: Category[];
  transferTargets: Account[];
};

export function AccountDetailActions({
  spaceId,
  spaceType,
  account,
  hasOpeningBalance,
  incomeCategories,
  expenseCategories,
  transferTargets,
}: AccountDetailActionsProps) {
  const [action, setAction] = useState<AccountAction>(null);
  const [optimisticHasOpeningBalance, setOptimisticHasOpeningBalance] = useState(false);
  const hasOpening = hasOpeningBalance || optimisticHasOpeningBalance;
  const close = useCallback(() => setAction(null), []);
  const { income: syncedIncomeCategories, expense: syncedExpenseCategories } = useSpaceCategoryLists(
    spaceId,
    { income: incomeCategories, expense: expenseCategories },
  );
  const handleOpeningSuccess = useCallback(() => {
    setOptimisticHasOpeningBalance(true);
    setAction(null);
  }, []);
  const isShared = spaceType === 'SHARED';

  useEffect(() => {
    if (hasOpening || account.archivedAt) {
      return;
    }
    try {
      if (sessionStorage.getItem(openingAutoPromptKey(account.id))) {
        return;
      }
      sessionStorage.setItem(openingAutoPromptKey(account.id), '1');
    } catch {
      // sessionStorage unavailable (e.g. private mode)
    }
    // Client-only auto-prompt once per account per browser session (after hydration).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional modal open on mount
    setAction('opening');
  }, [hasOpening, account.archivedAt, account.id]);

  if (account.archivedAt) {
    return null;
  }

  return (
    <>
      {!hasOpening ? (
        <Button type="button" size="sm" variant="secondary" onClick={() => setAction('opening')}>
          Saldo inicial
        </Button>
      ) : null}
      {isShared ? (
        <>
          <Link
            className={`${ui.button} ${ui.buttonSm}`}
            href={contributeToAccountHref(spaceId, account.id)}
          >
            Aportar
          </Link>
          <Link
            className={`${ui.buttonSecondary} ${ui.buttonSm}`}
            href={individualExpenseHref(spaceId, account.id)}
          >
            Gasto individual
          </Link>
        </>
      ) : (
        <>
          <Button type="button" size="sm" onClick={() => setAction('income')}>
            Ingreso
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => setAction('expense')}>
            Gasto
          </Button>
        </>
      )}
      <Button type="button" size="sm" variant="ghost" onClick={() => setAction('transfer')}>
        Transferencia
      </Button>

      <Modal open={action === 'opening'} title="Saldo inicial" onClose={close}>
        <OpeningBalanceForm
          spaceId={spaceId}
          accountId={account.id}
          currency={account.currency}
          hideTitle
          onSuccess={handleOpeningSuccess}
        />
      </Modal>

      {!isShared ? (
        <>
          <Modal open={action === 'income'} title="Registrar ingreso" onClose={close}>
            <RecordCashflowForm
              spaceId={spaceId}
              accountId={account.id}
              kind="INCOME"
              categories={syncedIncomeCategories}
              hideTitle
              onSuccess={close}
            />
          </Modal>
          <Modal open={action === 'expense'} title="Registrar gasto" onClose={close}>
            <RecordCashflowForm
              spaceId={spaceId}
              accountId={account.id}
              kind="EXPENSE"
              categories={syncedExpenseCategories}
              hideTitle
              onSuccess={close}
            />
          </Modal>
        </>
      ) : null}

      <Modal open={action === 'transfer'} title="Transferencia" onClose={close}>
        <RecordTransferForm
          spaceId={spaceId}
          sourceAccount={account}
          destinationAccounts={transferTargets}
          hideTitle
          onSuccess={close}
        />
      </Modal>
    </>
  );
}
