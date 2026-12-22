'use client';

import type { Account, Category } from '@/lib/api/finance-types';
import type { SharedExpenseDetail } from '@/lib/api/shared-expense-types';
import type { MembershipRole } from '@/lib/api/space-types';
import { CreateSharedExpenseForm } from '@/components/finance/create-shared-expense-form';
import { LinkSharedExpensePersonalPaymentForm } from '@/components/finance/link-shared-expense-personal-payment-form';
import { VoidSharedExpenseForm } from '@/components/finance/void-shared-expense-form';
import { FormModalButton } from '@/components/ui/form-modal-button';

type MemberOption = {
  userId: string;
  displayName: string;
  email: string;
  role: MembershipRole;
};

type SharedExpenseDetailActionsProps = {
  spaceId: string;
  expenseId: string;
  expense: SharedExpenseDetail;
  currentUserId: string;
  actorRole: MembershipRole;
  members: MemberOption[];
  accounts: Account[];
  personalAccounts: Account[];
  categories: Category[];
  displayCurrency: string | null;
  canMutate: boolean;
  showLinkPersonalPayment: boolean;
};

export function SharedExpenseDetailActions({
  spaceId,
  expenseId,
  expense,
  currentUserId,
  actorRole,
  members,
  accounts,
  personalAccounts,
  categories,
  displayCurrency,
  canMutate,
  showLinkPersonalPayment,
}: SharedExpenseDetailActionsProps) {
  return (
    <>
      {showLinkPersonalPayment ? (
        <FormModalButton
          buttonLabel="Vincular pago personal"
          title="Vincular pago personal"
          variant="secondary"
        >
          {(close) => (
            <LinkSharedExpensePersonalPaymentForm
              spaceId={spaceId}
              expense={expense}
              personalAccounts={personalAccounts}
              hideTitle
              onSuccess={close}
            />
          )}
        </FormModalButton>
      ) : null}
      {canMutate && !expense.voidedAt ? (
        <>
          <FormModalButton buttonLabel="Editar" title="Editar gasto compartido" size="lg">
            {(close) => (
              <CreateSharedExpenseForm
                spaceId={spaceId}
                currentUserId={currentUserId}
                actorRole={actorRole}
                members={members}
                accounts={accounts}
                personalAccounts={personalAccounts}
                categories={categories}
                displayCurrency={displayCurrency}
                edit={{ expenseId, expense }}
                onSuccess={close}
              />
            )}
          </FormModalButton>
          <FormModalButton
            buttonLabel="Anular gasto"
            title="Anular gasto"
            variant="secondary"
          >
            {(close) => (
              <VoidSharedExpenseForm
                spaceId={spaceId}
                expenseId={expenseId}
                expectedVersion={expense.version}
                hideTitle
                onSuccess={close}
              />
            )}
          </FormModalButton>
        </>
      ) : null}
    </>
  );
}
