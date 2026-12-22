'use client';

import type { SpaceMember } from '@/lib/api/space-types';
import { InviteMemberForm } from '@/components/spaces/invite-member-form';
import { TransferOwnershipForm } from '@/components/spaces/transfer-ownership-form';
import { FormModalButton } from '@/components/ui/form-modal-button';

type InviteMemberActionProps = {
  spaceId: string;
};

export function InviteMemberAction({ spaceId }: InviteMemberActionProps) {
  return (
    <FormModalButton buttonLabel="Invitar por correo" title="Invitar por correo">
      {(close) => <InviteMemberForm spaceId={spaceId} hideTitle onSuccess={close} />}
    </FormModalButton>
  );
}

type TransferOwnershipActionProps = {
  spaceId: string;
  spaceName: string;
  currentUserId: string;
  members: SpaceMember[];
};

export function TransferOwnershipAction({
  spaceId,
  spaceName,
  currentUserId,
  members,
}: TransferOwnershipActionProps) {
  return (
    <FormModalButton
      buttonLabel="Transferir ownership"
      title="Transferir ownership"
      variant="secondary"
    >
      <TransferOwnershipForm
        spaceId={spaceId}
        spaceName={spaceName}
        currentUserId={currentUserId}
        members={members}
        hideTitle
      />
    </FormModalButton>
  );
}
