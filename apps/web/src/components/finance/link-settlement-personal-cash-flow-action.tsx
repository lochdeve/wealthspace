'use client';

import type { Account } from '@/lib/api/finance-types';
import type { Settlement } from '@/lib/api/settlement-types';
import { LinkSettlementPersonalCashFlowForm } from '@/components/finance/link-settlement-personal-cash-flow-form';
import { FormModalButton } from '@/components/ui/form-modal-button';

type LinkSettlementPersonalCashFlowActionProps = {
  spaceId: string;
  settlement: Settlement;
  personalAccounts: Account[];
  currentUserId: string;
  counterpartyName: string;
  variant?: 'banner' | 'inline';
};

export function LinkSettlementPersonalCashFlowAction({
  spaceId,
  settlement,
  personalAccounts,
  currentUserId,
  counterpartyName,
  variant = 'inline',
}: LinkSettlementPersonalCashFlowActionProps) {
  return (
    <FormModalButton
      buttonLabel="Anotar en mi cuenta"
      title="Anotar en tu cuenta personal"
      variant="secondary"
      buttonSize={variant === 'inline' ? 'sm' : 'md'}
    >
      {(close) => (
        <LinkSettlementPersonalCashFlowForm
          spaceId={spaceId}
          settlement={settlement}
          personalAccounts={personalAccounts}
          currentUserId={currentUserId}
          counterpartyName={counterpartyName}
          variant={variant}
          onSuccess={close}
        />
      )}
    </FormModalButton>
  );
}
