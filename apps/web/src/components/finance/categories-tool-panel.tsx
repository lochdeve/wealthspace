'use client';

import { useCallback, useEffect, useState } from 'react';
import { listCategories } from '@/lib/api/categories';
import type { Category, CategoryType } from '@/lib/api/finance-types';
import { CategoryList } from '@/components/finance/category-list';
import { CreateCategoryForm } from '@/components/finance/create-category-form';
import financeStyles from '@/components/finance/finance-forms.module.css';

type CategoriesToolPanelProps = {
  spaceId: string;
  defaultCategoryType?: CategoryType;
};

export function CategoriesToolPanel({
  spaceId,
  defaultCategoryType = 'EXPENSE',
}: CategoriesToolPanelProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const next = await listCategories(spaceId);
      setCategories(next);
    } catch {
      setError('No se pudieron cargar las categorías.');
    } finally {
      setPending(false);
    }
  }, [spaceId]);

  useEffect(() => {
    // Load when the categories modal mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch for modal content
    void reload();
  }, [reload]);

  if (pending) {
    return <p className={financeStyles.meta}>Cargando categorías…</p>;
  }

  return (
    <div className={financeStyles.toolPanelStack}>
      {error ? (
        <p className={financeStyles.meta} role="alert">
          {error}
        </p>
      ) : null}
      <CreateCategoryForm
        key={defaultCategoryType}
        spaceId={spaceId}
        defaultType={defaultCategoryType}
        existingCategories={categories}
        onSuccess={() => void reload()}
      />
      <div>
        <h3 className={financeStyles.toolPanelHeading}>Listado</h3>
        <CategoryList categories={categories} />
      </div>
    </div>
  );
}