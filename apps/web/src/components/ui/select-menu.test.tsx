import { fireEvent, render, screen } from '@testing-library/react';
import { SelectMenu, flatSelectMenuItems } from './select-menu';

describe('SelectMenu', () => {
  it('selects an option from the menu', () => {
    const onChange = vi.fn();
    render(
      <SelectMenu
        id="demo-select"
        value=""
        onValueChange={onChange}
        items={flatSelectMenuItems(
          [
            { value: 'a', label: 'Alpha' },
            { value: 'b', label: 'Beta' },
          ],
          { label: 'Ninguna' },
        )}
        ariaLabelPrefix="Demo"
        placeholder="Ninguna"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Demo: Ninguna/i }));
    fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});