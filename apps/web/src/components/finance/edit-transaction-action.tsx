'use client';

import type { Category, FinancialTransaction } from '@/lib/api/finance-types';
import { EditTransactionForm } from '@/components/finance/edit-transaction-form';
import { FormModalButton } from '@/components/ui/form-modal-button';

type EditTransactionActionProps = {
  spaceId: string;
  transaction: FinancialTransaction;
  categories: Category[];
};

export function EditTransactionAction({
  spaceId,
  transaction,
  categories,
}: EditTransactionActionProps) {
  return (
    <FormModalButton buttonLabel="Editar movimiento" title="Editar movimiento" size="lg">
      {(close) => (
        <EditTransactionForm
          spaceId={spaceId}
          transaction={transaction}
          categories={categories}
          hideTitle
          onSuccess={close}
        />
      )}
    </FormModalButton>
  );
}
