import type { SpaceType } from '@/lib/api/space-types';
import {
  consumptionReportHref,
  settlementsHref,
  sharedExpensesHref,
  spaceBalancesHref,
  spaceBudgetsHref,
} from '@/lib/finance/routes';

export type SpaceSection = {
  label: string;
  href: string;
  /** Match the pathname exactly (used for the space root "Resumen"). */
  exact?: boolean;
};

/**
 * Section navigation for a space, scoped to its id and type.
 * Shared-only sections appear only for SHARED spaces.
 */
export function spaceSections(spaceId: string, type: SpaceType): SpaceSection[] {
  const sections: SpaceSection[] = [
    { label: 'Resumen', href: `/spaces/${spaceId}`, exact: true },
    { label: 'Cuentas', href: `/spaces/${spaceId}/accounts` },
    { label: 'Movimientos', href: `/spaces/${spaceId}/transactions` },
    { label: 'Categorías', href: `/spaces/${spaceId}/categories` },
    { label: 'Presupuestos', href: spaceBudgetsHref(spaceId) },
    { label: 'Consumo', href: consumptionReportHref(spaceId) },
  ];

  if (type === 'SHARED') {
    sections.push(
      { label: 'Gastos', href: sharedExpensesHref(spaceId) },
      { label: 'Saldos', href: spaceBalancesHref(spaceId) },
      { label: 'Liquidaciones', href: settlementsHref(spaceId) },
    );
  }

  return sections;
}
