'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { createCategory } from '@/lib/api/categories';
import type { Category, CategoryType } from '@/lib/api/finance-types';
import { notifySpaceCategoriesChanged } from '@/lib/finance/category-sync';
import { financeActionErrorMessage } from '@/lib/finance/finance-messages';
import { Button } from '@/components/ui/button';
import { Field, TextInput } from '@/components/ui/field';
import { SelectField } from '@/components/ui/select-field';
import styles from './finance-forms.module.css';
import ui from '@/components/ui/ui.module.css';

type CreateCategoryFormProps = {
  spaceId: string;
  defaultType?: CategoryType;
  existingCategories?: Category[];
  onSuccess?: () => void;
};

export function CreateCategoryForm({
  spaceId,
  defaultType = 'EXPENSE',
  existingCategories = [],
  onSuccess,
}: CreateCategoryFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(defaultType);
  const [parentId, setParentId] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (!name.trim()) {
      errors.name = 'Introduce un nombre.';
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setPending(true);
    try {
      await createCategory(spaceId, {
        name: name.trim(),
        type,
        parentId: parentId || undefined,
      });
      setName('');
      onSuccess?.();
      notifySpaceCategoriesChanged(spaceId);
      router.refresh();
    } catch (error) {
      setFormError(financeActionErrorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h3 className={styles.sectionTitle}>Nueva categoría</h3>
      {formError ? (
        <p className={ui.alert} role="alert">
          {formError}
        </p>
      ) : null}
      <Field id="category-name" label="Nombre" error={fieldErrors.name}>
        <TextInput
          id="category-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          hasError={Boolean(fieldErrors.name)}
          disabled={pending}
          required
        />
      </Field>
      <SelectField
        id="category-type"
        label="Tipo"
        value={type}
        onChange={(next) => {
          setType(next as CategoryType);
          setParentId('');
        }}
        disabled={pending}
        options={[
          { value: 'INCOME', label: 'Ingreso' },
          { value: 'EXPENSE', label: 'Gasto' },
        ]}
      />
      {existingCategories.filter((row) => row.type === type).length > 0 ? (
        <SelectField
          id="category-parent"
          label="Categoría padre (opcional)"
          value={parentId}
          onChange={setParentId}
          disabled={pending}
          emptyOption={{ label: 'Ninguna' }}
          options={existingCategories
            .filter((row) => row.type === type)
            .map((row) => ({ value: row.id, label: row.name }))}
        />
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? 'Creando…' : 'Crear categoría'}
      </Button>
    </form>
  );
}
