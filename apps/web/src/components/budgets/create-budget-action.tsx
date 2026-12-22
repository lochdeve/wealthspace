'use client';

import type { Category } from '@/lib/api/finance-types';
import { CreateBudgetForm } from '@/components/budgets/create-budget-form';
import { FormModalButton } from '@/components/ui/form-modal-button';

type CreateBudgetActionProps = {
  spaceId: string;
  defaultCurrency?: string;
  defaultPeriodStart?: string;
  defaultPeriodEnd?: string;
  expenseCategories: Category[];
};

export function CreateBudgetAction({
  spaceId,
  defaultCurrency,
  defaultPeriodStart,
  defaultPeriodEnd,
  expenseCategories,
}: CreateBudgetActionProps) {
  return (
    <FormModalButton buttonLabel="Nuevo presupuesto" title="Nuevo presupuesto" size="lg">
      {(close) => (
        <CreateBudgetForm
          spaceId={spaceId}
          defaultCurrency={defaultCurrency}
          defaultPeriodStart={defaultPeriodStart}
          defaultPeriodEnd={defaultPeriodEnd}
          expenseCategories={expenseCategories}
          hideTitle
          onSuccess={close}
        />
      )}
    </FormModalButton>
  );
}
