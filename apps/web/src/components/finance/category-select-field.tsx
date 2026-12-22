'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import type { Category, CategoryType } from '@/lib/api/finance-types';
import {
  buildCategorySelectEntries,
  type CategorySelectEntry,
} from '@/lib/finance/category-options';
import { spaceCategoriesToolHref } from '@/lib/finance/routes';
import { Field } from '@/components/ui/field';
import { SelectMenu, type SelectMenuItem } from '@/components/ui/select-menu';
import ui from '@/components/ui/ui.module.css';

type CategorySelectFieldProps = {
  id: string;
  spaceId: string;
  categories: Category[];
  categoryType: CategoryType;
  value: string;
  onChange: (categoryId: string) => void;
  disabled?: boolean;
  menuOpensAbove?: boolean;
};

function entriesToMenuItems(entries: CategorySelectEntry[]): SelectMenuItem[] {
  const items: SelectMenuItem[] = [
    {
      kind: 'option',
      value: '',
      label: 'Sin categoría',
      searchHaystack: 'sin categoría',
    },
  ];
  for (const entry of entries) {
    if (entry.type === 'header') {
      items.push({ kind: 'header', id: entry.id, label: entry.label });
      continue;
    }
    items.push({
      kind: 'option',
      value: entry.category.id,
      label: entry.label,
      indented: entry.indented,
      searchHaystack: entry.searchHaystack,
    });
  }
  return items;
}

export function CategorySelectField({
  id,
  spaceId,
  categories,
  categoryType,
  value,
  onChange,
  disabled = false,
  menuOpensAbove = true,
}: CategorySelectFieldProps) {
  const pathname = usePathname();
  const categoriesHref = spaceCategoriesToolHref(spaceId, pathname, { categoryType });
  const entries = useMemo(() => buildCategorySelectEntries(categories), [categories]);
  const menuItems = useMemo(() => entriesToMenuItems(entries), [entries]);
  const categoriesFooter = (
    <Link className={ui.textLink} href={categoriesHref} scroll={false}>
      Gestionar categorías
    </Link>
  );

  return (
    <Field id={id} label="Categoría (opcional)">
      <SelectMenu
        id={id}
        value={value}
        onValueChange={onChange}
        items={menuItems}
        ariaLabelPrefix="Categoría"
        placeholder="Sin categoría"
        disabled={disabled}
        menuOpensAbove={menuOpensAbove}
        searchMinItems={7}
        searchPlaceholder="Buscar categoría…"
        noResultsMessage="Ninguna categoría coincide."
        footer={categoriesFooter}
      />
    </Field>
  );
}