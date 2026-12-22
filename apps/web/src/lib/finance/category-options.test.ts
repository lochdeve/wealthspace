import { describe, expect, it } from 'vitest';
import type { Category } from '@/lib/api/finance-types';
import {
  buildCategorySelectEntries,
  categoryOptionLabel,
  filterCategorySelectEntries,
  sortCategoriesForSelect,
} from '@/lib/finance/category-options';

const base = (overrides: Partial<Category>): Category => ({
  id: 'id',
  type: 'EXPENSE',
  name: 'Name',
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

describe('category-options', () => {
  it('formats nested labels', () => {
    const child = base({ id: 'c', name: 'Luz', parentId: 'p' });
    const all: Category[] = [base({ id: 'p', name: 'Hogar' }), child];
    expect(categoryOptionLabel(child, all)).toBe('Hogar → Luz');
  });

  it('sorts by display label', () => {
    const all: Category[] = [base({ id: 'b', name: 'Zzz' }), base({ id: 'a', name: 'Aaa' })];
    expect(sortCategoriesForSelect(all).map((c) => c.id)).toEqual(['a', 'b']);
  });

  it('groups subcategories under headers', () => {
    const all: Category[] = [
      base({ id: 'p', name: 'Hogar', type: 'INCOME' }),
      base({ id: 'c', name: 'Alquiler', parentId: 'p', type: 'INCOME' }),
      base({ id: 'solo', name: 'Nómina', type: 'INCOME' }),
    ];
    const entries = buildCategorySelectEntries(all);
    expect(entries).toEqual([
      expect.objectContaining({ type: 'header', label: 'Hogar' }),
      expect.objectContaining({ type: 'item', label: 'Alquiler', indented: true }),
      expect.objectContaining({ type: 'item', label: 'Nómina', indented: false }),
    ]);
  });

  it('filters entries by search and keeps group header', () => {
    const all: Category[] = [
      base({ id: 'p', name: 'Hogar' }),
      base({ id: 'c', name: 'Luz', parentId: 'p' }),
      base({ id: 'n', name: 'Nómina' }),
    ];
    const entries = buildCategorySelectEntries(all);
    const filtered = filterCategorySelectEntries(entries, 'luz');
    expect(filtered.some((row) => row.type === 'header' && row.label === 'Hogar')).toBe(true);
    expect(
      filtered.filter((row) => row.type === 'item').map((row) => (row.type === 'item' ? row.label : '')),
    ).toEqual(['Luz']);
  });
});
