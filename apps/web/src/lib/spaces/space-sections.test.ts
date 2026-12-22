import { spaceSections } from './space-sections';

describe('spaceSections', () => {
  it('lists the base sections for a personal space', () => {
    expect(spaceSections('s1', 'PERSONAL')).toEqual([
      { label: 'Resumen', href: '/spaces/s1', exact: true },
      { label: 'Cuentas', href: '/spaces/s1/accounts' },
      { label: 'Movimientos', href: '/spaces/s1/transactions' },
      { label: 'Consumo y presupuestos', href: '/spaces/s1/reports/consumption' },
    ]);
  });

  it('adds shared sections for a shared space', () => {
    const labels = spaceSections('s1', 'SHARED').map((section) => section.label);
    expect(labels).toEqual([
      'Resumen',
      'Cuentas',
      'Movimientos',
      'Consumo y presupuestos',
      'Gastos',
      'Saldos',
      'Liquidaciones',
    ]);
  });
});
