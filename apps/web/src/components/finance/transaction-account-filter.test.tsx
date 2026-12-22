import { fireEvent, render, screen } from '@testing-library/react';
import type { Account } from '@/lib/api/finance-types';
import { TransactionAccountFilter } from './transaction-account-filter';

const push = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/spaces/space-1/transactions',
  useSearchParams: () => new URLSearchParams(),
}));

const accounts: Account[] = [
  {
    id: 'acc-a',
    name: 'Ahorros',
    currency: 'EUR',
    balance: '1.0000',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'acc-b',
    name: 'Efectivo',
    currency: 'EUR',
    balance: '0.0000',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
];

describe('TransactionAccountFilter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('navigates when selecting an account', () => {
    render(
      <TransactionAccountFilter spaceId="space-1" accounts={accounts} activeType="INCOME" />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Cuenta: Todas las cuentas/i }));
    fireEvent.click(screen.getByRole('option', { name: 'Efectivo' }));
    expect(push).toHaveBeenCalledTimes(1);
    const href = push.mock.calls[0]?.[0];
    expect(href).toEqual(expect.stringContaining('accountId=acc-b'));
    expect(href).toEqual(expect.stringContaining('type=INCOME'));
  });

  it('filters options with the search field', () => {
    render(<TransactionAccountFilter spaceId="space-1" accounts={accounts} />);
    fireEvent.click(screen.getByRole('button', { name: /Cuenta: Todas las cuentas/i }));
    fireEvent.change(screen.getByLabelText('Buscar cuenta…'), { target: { value: 'aho' } });
    expect(screen.getByRole('option', { name: 'Ahorros' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Efectivo' })).not.toBeInTheDocument();
  });
});