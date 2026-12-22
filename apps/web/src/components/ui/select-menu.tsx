'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { TextInput } from '@/components/ui/field';
import { useDisclosure } from '@/components/ui/use-disclosure';
import styles from './ui.module.css';

export type SelectMenuItem =
  | { kind: 'header'; id: string; label: string }
  | {
      kind: 'option';
      value: string;
      label: string;
      indented?: boolean;
      searchHaystack?: string;
    };

export function flatSelectMenuItems(
  options: readonly { value: string; label: string }[],
  emptyOption?: { label: string },
): SelectMenuItem[] {
  const items: SelectMenuItem[] = [];
  if (emptyOption) {
    items.push({
      kind: 'option',
      value: '',
      label: emptyOption.label,
      searchHaystack: emptyOption.label.toLocaleLowerCase('es'),
    });
  }
  for (const option of options) {
    items.push({
      kind: 'option',
      value: option.value,
      label: option.label,
      searchHaystack: option.label.toLocaleLowerCase('es'),
    });
  }
  return items;
}

function filterSelectMenuItems(items: SelectMenuItem[], query: string): SelectMenuItem[] {
  const normalized = query.trim().toLocaleLowerCase('es');
  if (normalized.length === 0) {
    return items;
  }

  const visibleValues = new Set(
    items
      .filter(
        (entry) =>
          entry.kind === 'option' &&
          (entry.searchHaystack ?? entry.label.toLocaleLowerCase('es')).includes(normalized),
      )
      .map((entry) => (entry.kind === 'option' ? entry.value : '')),
  );

  if (visibleValues.size === 0) {
    return [];
  }

  const filtered: SelectMenuItem[] = [];
  let pendingHeader: Extract<SelectMenuItem, { kind: 'header' }> | null = null;

  for (const entry of items) {
    if (entry.kind === 'header') {
      pendingHeader = entry;
      continue;
    }
    if (!visibleValues.has(entry.value)) {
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

function labelForValue(items: SelectMenuItem[], value: string, placeholder: string): string {
  const match = items.find((entry) => entry.kind === 'option' && entry.value === value);
  return match?.kind === 'option' ? match.label : placeholder;
}

export type SelectMenuProps = {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  items: SelectMenuItem[];
  /** Accessible prefix, e.g. "Categoría" → "Categoría: Sin categoría. Abrir selector" */
  ariaLabelPrefix: string;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  menuOpensAbove?: boolean;
  searchMinItems?: number;
  searchPlaceholder?: string;
  noResultsMessage?: string;
  footer?: ReactNode;
};

export function SelectMenu({
  id,
  value,
  onValueChange,
  items,
  ariaLabelPrefix,
  placeholder = 'Seleccionar…',
  disabled = false,
  hasError = false,
  menuOpensAbove = false,
  searchMinItems = 7,
  searchPlaceholder = 'Buscar…',
  noResultsMessage = 'Ninguna opción coincide.',
  footer,
}: SelectMenuProps) {
  const { open, setOpen, ref } = useDisclosure<HTMLDivElement>();
  const [query, setQuery] = useState('');
  const optionCount = items.filter((entry) => entry.kind === 'option').length;
  const showSearch = optionCount >= searchMinItems;
  const visibleItems = useMemo(() => filterSelectMenuItems(items, query), [items, query]);
  const selectedLabel = labelForValue(items, value, placeholder);

  function pick(next: string) {
    onValueChange(next);
    setQuery('');
    setOpen(false);
  }

  const triggerClass = [styles.selectMenuTrigger, hasError ? styles.selectMenuTriggerInvalid : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.selectMenu} ref={ref}>
      <button
        type="button"
        id={id}
        className={triggerClass}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={hasError || undefined}
        aria-label={`${ariaLabelPrefix}: ${selectedLabel}. Abrir selector`}
        disabled={disabled}
        onClick={() => {
          if (disabled) {
            return;
          }
          if (open) {
            setQuery('');
          }
          setOpen((next) => !next);
        }}
      >
        <span className={styles.selectMenuValue}>{selectedLabel}</span>
        <span className={styles.selectMenuChevron} aria-hidden="true">
          ▾
        </span>
      </button>

      {open ? (
        <div
          className={menuOpensAbove ? styles.selectMenuPanelAbove : styles.selectMenuPanel}
          role="presentation"
        >
          {showSearch ? (
            <TextInput
              id={`${id}-search`}
              className={styles.selectMenuSearch}
              placeholder={searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
              aria-label={searchPlaceholder}
            />
          ) : null}
          <ul className={styles.selectMenuList} role="listbox" aria-label={ariaLabelPrefix}>
            {visibleItems.map((entry) => {
              if (entry.kind === 'header') {
                return (
                  <li key={entry.id} role="presentation" className={styles.selectMenuHeader}>
                    {entry.label}
                  </li>
                );
              }
              const isActive = entry.value === value;
              const optionClass = [
                isActive ? styles.selectMenuOptionActive : styles.selectMenuOption,
                entry.indented ? styles.selectMenuOptionIndented : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <li key={`${entry.value}-${entry.label}`} role="presentation">
                  <button
                    type="button"
                    role="option"
                    className={optionClass}
                    aria-selected={isActive}
                    onClick={() => pick(entry.value)}
                  >
                    {entry.label}
                  </button>
                </li>
              );
            })}
          </ul>
          {visibleItems.length === 0 && query.trim().length > 0 ? (
            <p className={styles.selectMenuEmpty}>{noResultsMessage}</p>
          ) : null}
          {footer ? <div className={styles.selectMenuFooter}>{footer}</div> : null}
        </div>
      ) : null}
    </div>
  );
}