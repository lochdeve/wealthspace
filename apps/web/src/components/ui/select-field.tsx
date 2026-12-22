import type { ReactNode } from 'react';
import { Field } from '@/components/ui/field';
import { SelectMenu, flatSelectMenuItems, type SelectMenuItem } from '@/components/ui/select-menu';

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  emptyOption?: { label: string };
  items?: SelectMenuItem[];
  error?: string;
  hint?: string;
  disabled?: boolean;
  menuOpensAbove?: boolean;
  footer?: ReactNode;
  searchMinItems?: number;
  searchPlaceholder?: string;
};

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  emptyOption,
  items,
  error,
  hint,
  disabled,
  menuOpensAbove,
  footer,
  searchMinItems,
  searchPlaceholder,
}: SelectFieldProps) {
  const menuItems = items ?? flatSelectMenuItems(options, emptyOption);

  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <SelectMenu
        id={id}
        value={value}
        onValueChange={onChange}
        items={menuItems}
        ariaLabelPrefix={label}
        disabled={disabled}
        hasError={Boolean(error)}
        menuOpensAbove={menuOpensAbove}
        footer={footer}
        searchMinItems={searchMinItems}
        searchPlaceholder={searchPlaceholder}
      />
    </Field>
  );
}