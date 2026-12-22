'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { createSpaceInvitation } from '@/lib/api/invitations';
import { invitationActionErrorMessage } from '@/lib/spaces/invitation-messages';
import { Button } from '@/components/ui/button';
import { Field, TextInput } from '@/components/ui/field';
import { SelectField } from '@/components/ui/select-field';
import styles from './spaces-forms.module.css';
import ui from '@/components/ui/ui.module.css';

type InviteMemberFormProps = {
  spaceId: string;
  hideTitle?: boolean;
  onSuccess?: () => void;
};

export function InviteMemberForm({ spaceId, hideTitle = false, onSuccess }: InviteMemberFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'MEMBER' | 'ADMIN'>('MEMBER');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!email.trim()) {
      errors.email = 'Introduce un correo.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!validate()) {
      return;
    }
    setPending(true);
    try {
      await createSpaceInvitation(spaceId, {
        email: email.trim().toLowerCase(),
        role,
      });
      setEmail('');
      router.refresh();
      onSuccess?.();
    } catch (error) {
      setFormError(invitationActionErrorMessage(error, 'No se pudo enviar la invitación.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {hideTitle ? null : <h2 className={styles.sectionTitle}>Invitar por correo</h2>}
      {formError ? (
        <p className={ui.alert} role="alert">
          {formError}
        </p>
      ) : null}
      <Field id="invite-email" label="Correo" error={fieldErrors.email}>
        <TextInput
          id="invite-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          hasError={Boolean(fieldErrors.email)}
          disabled={pending}
          required
        />
      </Field>
      <SelectField
        id="invite-role"
        label="Rol"
        value={role}
        onChange={(next) => setRole(next as 'MEMBER' | 'ADMIN')}
        disabled={pending}
        options={[
          { value: 'MEMBER', label: 'Miembro' },
          { value: 'ADMIN', label: 'Administrador' },
        ]}
      />
      <Button type="submit" disabled={pending}>
        {pending ? 'Enviando…' : 'Enviar invitación'}
      </Button>
    </form>
  );
}
