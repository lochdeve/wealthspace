import { CreateSpaceForm } from '@/components/spaces/create-space-form';
import { FormModalPage } from '@/components/ui/form-modal-page';
import { requireUser } from '@/lib/auth/session.server';

export default async function NewSpacePage() {
  await requireUser();
  return (
    <FormModalPage title="Nuevo espacio compartido" closeHref="/spaces">
      <CreateSpaceForm hideTitle />
    </FormModalPage>
  );
}
