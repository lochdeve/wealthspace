import { redirect } from 'next/navigation';
import { consumptionReportHref } from '@/lib/finance/routes';

type PageProps = {
  params: Promise<{ spaceId: string }>;
};

/** @deprecated Use `/spaces/:id/reports/consumption` (presupuestos integrados en el informe). */
export default async function SpaceBudgetsPage({ params }: PageProps) {
  const { spaceId } = await params;
  redirect(consumptionReportHref(spaceId));
}