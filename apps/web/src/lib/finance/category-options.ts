import type { Category } from '@/lib/api/finance-types';

export type CategorySelectEntry =
  | { type: 'header'; id: string; label: string }
  | {
      type: 'item';
      category: Category;
      label: string;
      indented: boolean;
      searchHaystack: string;
    };

export function categoryOptionLabel(category: Category, all: Category[]): string {
  if (!category.parentId) {
    return category.name;
  }
  const parent = all.find((row) => row.id === category.parentId);
  return parent ? `${parent.name} → ${category.name}` : category.name;
}

export function sortCategoriesForSelect(categories: Category[]): Category[] {
  return [...categories].sort((a, b) =>
    categoryOptionLabel(a, categories).localeCompare(categoryOptionLabel(b, categories), 'es'),
  );
}

function sortByName(rows: Category[]): Category[] {
  return [...rows].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** Flat list for combobox: optional group headers and indented subcategories. */
export function buildCategorySelectEntries(categories: Category[]): CategorySelectEntry[] {
  const childrenByParent = new Map<string, Category[]>();
  for (const category of categories) {
    if (!category.parentId) {
      continue;
    }
    const siblings = childrenByParent.get(category.parentId) ?? [];
    siblings.push(category);
    childrenByParent.set(category.parentId, siblings);
  }

  const roots = sortByName(categories.filter((row) => !row.parentId));
  const consumed = new Set<string>();
  const entries: CategorySelectEntry[] = [];

  for (const root of roots) {
    const children = sortByName(childrenByParent.get(root.id) ?? []);
    if (children.length === 0) {
      consumed.add(root.id);
      entries.push({
        type: 'item',
        category: root,
        label: root.name,
        indented: false,
        searchHaystack: root.name.toLocaleLowerCase('es'),
      });
      continue;
    }

    consumed.add(root.id);
    entries.push({ type: 'header', id: `header-${root.id}`, label: root.name });
    for (const child of children) {
      consumed.add(child.id);
      entries.push({
        type: 'item',
        category: child,
        label: child.name,
        indented: true,
        searchHaystack: `${root.name} ${child.name}`.toLocaleLowerCase('es'),
      });
    }
  }

  for (const category of categories) {
    if (consumed.has(category.id)) {
      continue;
    }
    const label = categoryOptionLabel(category, categories);
    entries.push({
      type: 'item',
      category,
      label,
      indented: false,
      searchHaystack: label.toLocaleLowerCase('es'),
    });
  }

  return entries;
}

export function filterCategorySelectEntries(
  entries: CategorySelectEntry[],
  query: string,
): CategorySelectEntry[] {
  const normalized = query.trim().toLocaleLowerCase('es');
  if (normalized.length === 0) {
    return entries;
  }

  const visibleItems = entries.filter(
    (entry) => entry.type === 'item' && entry.searchHaystack.includes(normalized),
  ) as Extract<CategorySelectEntry, { type: 'item' }>[];

  if (visibleItems.length === 0) {
    return [];
  }

  const itemIds = new Set(visibleItems.map((item) => item.category.id));
  const filtered: CategorySelectEntry[] = [];
  let pendingHeader: Extract<CategorySelectEntry, { type: 'header' }> | null = null;

  for (const entry of entries) {
    if (entry.type === 'header') {
      pendingHeader = entry;
      continue;
    }
    if (!itemIds.has(entry.category.id)) {
      continue;
    }
    if (entry.indented && pendingHeader) {
      filtered.push(pendingHeader);
      pendingHeader = null;
    } else {
      pendingHeader = null;
    }
    filtered.push(entry);
  }

  return filtered;
}
