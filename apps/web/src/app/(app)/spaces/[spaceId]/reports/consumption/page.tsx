import { BudgetConsumptionPanel } from '@/components/budgets/budget-consumption-panel';
import { ConsumptionReportSummary } from '@/components/reports/consumption-report-summary';
import { SyncActiveSpace } from '@/components/spaces/sync-active-space';
import { listBudgetsWithCookie } from '@/lib/api/budgets';
import { listCategoriesWithCookie } from '@/lib/api/categories';
import { rethrowUnlessSpaceFound } from '@/lib/api/page-errors.server';
import { getConsumptionReportWithCookie } from '@/lib/api/reports';
import { getSpaceWithCookie } from '@/lib/api/spaces';
import { currentYearMonthInTimezone, parseReportMonthQuery } from '@/lib/reports/report-month';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import styles from '@/app/(app)/app-pages.module.css';

type PageProps = {
  params: Promise<{ spaceId: string }>;
  searchParams: Promise<{ year?: string; month?: string }>;
};

export default async function ConsumptionReportPage({ params, searchParams }: PageProps) {
  const user = await requireUser();
  const { spaceId } = await params;
  const query = await searchParams;
  const cookieHeader = await getSessionCookieHeader();
  if (!cookieHeader) {
    return null;
  }

  let space;
  try {
    space = await getSpaceWithCookie(spaceId, cookieHeader);
  } catch (error) {
    rethrowUnlessSpaceFound(error);
  }

  const fallback = currentYearMonthInTimezone(user.timezone);
  const { year, month } = parseReportMonthQuery(query.year, query.month, fallback);

  const [report, categories] = await Promise.all([
    getConsumptionReportWithCookie(spaceId, year, month, cookieHeader),
    listCategoriesWithCookie(spaceId, cookieHeader, 'EXPENSE'),
  ]);

  const budgets = await listBudgetsWithCookie(spaceId, cookieHeader, {
    periodFrom: report.periodStartLocal,
    periodTo: report.periodEndLocal,
  });

  const defaultCurrency = space.displayCurrency ?? 'EUR';

  return (
    <section aria-labelledby="consumption-title">
      <SyncActiveSpace spaceId={space.id} />
      <header className={styles.pageHeader}>
        <div>
          <h1 id="consumption-title" className={styles.title}>
            Consumo y presupuestos
          </h1>
          <p className={styles.lead}>
            El mes se calcula en tu zona horaria ({user.timezone}). Aquí comparas lo que consumiste
            con los presupuestos del espacio.
          </p>
        </div>
      </header>

      <div className={styles.stack}>
        <ConsumptionReportSummary
          report={report}
          categories={categories}
          spaceId={spaceId}
        />

        <BudgetConsumptionPanel
          spaceId={spaceId}
          report={report}
          budgets={budgets}
          categories={categories}
          defaultCurrency={defaultCurrency}
        />
      </div>
    </section>
  );
}