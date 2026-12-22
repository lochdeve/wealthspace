import { fireEvent, render, screen } from '@testing-library/react';
import type { Category } from '@/lib/api/finance-types';
import { CategorySelectField } from './category-select-field';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/spaces/space-1/accounts/acc-1',
  useSearchParams: () => new URLSearchParams(),
}));

const base = (overrides: Partial<Category>): Category => ({
  id: 'id',
  type: 'INCOME',
  name: 'Name',
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

const categories: Category[] = [
  base({ id: 'pay', name: 'Nómina' }),
  base({ id: 'home', name: 'Hogar' }),
  base({ id: 'rent', name: 'Alquiler', parentId: 'home' }),
];

describe('CategorySelectField', () => {
  it('opens the menu and selects a category', () => {
    const onChange = vi.fn();
    render(
      <CategorySelectField
        id="income-category"
        spaceId="space-1"
        categories={categories}
        categoryType="INCOME"
        value=""
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Categoría: Sin categoría/i }));
    expect(screen.getByText('Hogar')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('option', { name: 'Alquiler' }));
    expect(onChange).toHaveBeenCalledWith('rent');
  });

  it('shows the selector with manage link when there are no categories', () => {
    render(
      <CategorySelectField
        id="income-category"
        spaceId="space-1"
        categories={[]}
        categoryType="INCOME"
        value=""
        onChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Categoría: Sin categoría/i }));
    expect(screen.getByRole('option', { name: 'Sin categoría' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Gestionar categorías' })).toBeInTheDocument();
    expect(screen.queryByText(/vuelve aquí/i)).not.toBeInTheDocument();
  });

  it('filters with search when there are many categories', () => {
    const many = Array.from({ length: 8 }, (_, index) =>
      base({ id: `c-${index}`, name: `Cat ${index}` }),
    );
    render(
      <CategorySelectField
        id="income-category"
        spaceId="space-1"
        categories={many}
        categoryType="INCOME"
        value=""
        onChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Categoría: Sin categoría/i }));
    fireEvent.change(screen.getByLabelText('Buscar categoría…'), { target: { value: 'cat 3' } });
    expect(screen.getByRole('option', { name: 'Cat 3' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Cat 0' })).not.toBeInTheDocument();
  });
});