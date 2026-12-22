'use client';

import type { UserProfile } from '@/lib/api/types';
import { EditProfileForm } from '@/components/settings/edit-profile-form';
import { FormModalButton } from '@/components/ui/form-modal-button';

type EditProfileActionProps = {
  initial: Pick<UserProfile, 'displayName' | 'timezone' | 'email'>;
};

export function EditProfileAction({ initial }: EditProfileActionProps) {
  return (
    <FormModalButton buttonLabel="Editar perfil" title="Editar perfil">
      {(close) => <EditProfileForm initial={initial} onSuccess={close} />}
    </FormModalButton>
  );
}
