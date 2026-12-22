import { render, screen } from '@testing-library/react';
import type { Account, FinancialTransaction } from '@/lib/api/finance-types';
import { SpaceTransactionsPanel } from './space-transactions-panel';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/spaces/space-1/transactions',
}));

const accounts: Account[] = [
  {
    id: 'acc-a',
    name: 'Ahorros',
    currency: 'EUR',
    balance: '10.0000',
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

const sampleTx: FinancialTransaction = {
  id: 'tx-1',
  type: 'INCOME',
  amount: '50.0000',
  currency: 'EUR',
  occurredAt: '2025-02-01T12:00:00.000Z',
  createdAt: '2025-02-01T12:00:00.000Z',
  updatedAt: '2025-02-01T12:00:00.000Z',
  spaceId: 'space-1',
  accountId: 'acc-a',
  version: 1,
};

describe('SpaceTransactionsPanel', () => {
  it('renders account combobox with current selection', () => {
    render(
      <SpaceTransactionsPanel
        spaceId="space-1"
        transactions={[sampleTx]}
        activeType="INCOME"
        accountId="acc-a"
        accounts={accounts}
      />,
    );

    expect(
      screen.getByRole('button', { name: /Cuenta: Ahorros/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ingresos' })).toHaveAttribute('aria-current', 'page');
  });

  it('shows empty state with clear filters when filtered list is empty', () => {
    render(
      <SpaceTransactionsPanel
        spaceId="space-1"
        transactions={[]}
        activeType="EXPENSE"
        accounts={accounts}
      />,
    );

    expect(screen.getByText(/No hay movimientos/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Quitar filtros/i })).toHaveAttribute(
      'href',
      '/spaces/space-1/transactions',
    );
  });
});