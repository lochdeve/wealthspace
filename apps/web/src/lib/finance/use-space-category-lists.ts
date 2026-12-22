'use client';

import { useCallback, useEffect, useState } from 'react';
import { listCategories } from '@/lib/api/categories';
import type { Category } from '@/lib/api/finance-types';
import { subscribeSpaceCategoriesChanged } from '@/lib/finance/category-sync';

type SpaceCategoryLists = {
  income: Category[];
  expense: Category[];
};

export function useSpaceCategoryLists(
  spaceId: string,
  initial: SpaceCategoryLists,
): SpaceCategoryLists {
  const [lists, setLists] = useState(initial);

  useEffect(() => {
    setLists(initial);
  }, [initial.income, initial.expense]);

  const refetch = useCallback(async () => {
    const all = await listCategories(spaceId);
    setLists({
      income: all.filter((row) => row.type === 'INCOME'),
      expense: all.filter((row) => row.type === 'EXPENSE'),
    });
  }, [spaceId]);

  useEffect(() => {
    return subscribeSpaceCategoriesChanged((changedSpaceId) => {
      if (changedSpaceId === spaceId) {
        void refetch();
      }
    });
  }, [spaceId, refetch]);

  return lists;
}