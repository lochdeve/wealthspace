import { fireEvent, screen } from '@testing-library/react';

export function pickSelectFieldOption(
  fieldLabel: string | RegExp,
  optionName: string | RegExp,
): void {
  fireEvent.click(screen.getByLabelText(fieldLabel));
  fireEvent.click(screen.getByRole('option', { name: optionName }));
}

export function openSelectField(fieldLabel: string | RegExp): void {
  fireEvent.click(screen.getByLabelText(fieldLabel));
}