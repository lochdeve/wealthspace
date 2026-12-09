import Link from 'next/link';
import { ConsumptionReportSummary } from '@/components/reports/consumption-report-summary';
import { listCategoriesWithCookie } from '@/lib/api/categories';
import { getConsumptionReportWithCookie } from '@/lib/api/reports';
import { listSpacesWithCookie } from '@/lib/api/spaces';
import { consumptionReportHref, spaceBudgetsHref } from '@/lib/finance/routes';
import { spaceTypeLabel } from '@/lib/spaces/labels';
import { currentYearMonthInTimezone } from '@/lib/reports/report-month';
import { getSessionCookieHeader, requireUser } from '@/lib/auth/session.server';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import styles from '@/app/(app)/app-pages.module.css';
import dash from './dashboard.module.css';

export default async function DashboardPage() {
  const user = await requireUser('/dashboard');
  const cookieHeader = await getSessionCookieHeader();
  if (!cookieHeader) {
    return null;
  }

  const { year, month } = currentYearMonthInTimezone(user.timezone);

  const [spaces, personalReport, personalCategories] = await Promise.all([
    listSpacesWithCookie(cookieHeader),
    getConsumptionReportWithCookie(user.personalSpaceId, year, month, cookieHeader),
    listCategoriesWithCookie(user.personalSpaceId, cookieHeader, 'EXPENSE'),
  ]);

  return (
    <section aria-labelledby="dashboard-title">
      <PageHeader
        titleId="dashboard-title"
        title="Panel"
        lead={`Hola, ${user.displayName}. Resumen del mes en ${user.timezone}.`}
        actions={<Link href="/settings">Ajustes</Link>}
      />

      <div className={styles.stack}>
        <Card aria-labelledby="personal-consumption">
          <CardHeader titleId="personal-consumption" title="Consumo personal (este mes)" />
          <ConsumptionReportSummary
            report={personalReport}
            categories={personalCategories}
            compact
          />
          <p className={dash.cardLinks}>
            <Link
              className={styles.inlineLink}
              href={consumptionReportHref(user.personalSpaceId, { year, month })}
            >
              Ver informe completo
            </Link>
            <Link className={styles.inlineLink} href={spaceBudgetsHref(user.personalSpaceId)}>
              Presupuestos personales
            </Link>
          </p>
        </Card>

        <section aria-labelledby="spaces-reports">
          <h2 id="spaces-reports" className={styles.sectionHeading}>
            Por espacio
          </h2>
          {spaces.length === 0 ? (
            <EmptyState
              icon="🗂️"
              title="Todavía no participas en ningún espacio"
              description="Cuando crees o te unas a un espacio aparecerá aquí su resumen."
            />
          ) : (
            <ul className={styles.spaceGrid}>
              {spaces.map((space) => (
                <li key={space.id} className={styles.spaceCard}>
                  <Link href={`/spaces/${space.id}`}>{space.name}</Link>
                  <Badge tone={space.type === 'SHARED' ? 'brand' : 'neutral'}>
                    {spaceTypeLabel(space.type)}
                  </Badge>
                  <p className={dash.cardLinks}>
                    <Link
                      className={styles.inlineLink}
                      href={consumptionReportHref(space.id, { year, month })}
                    >
                      Informe de consumo
                    </Link>
                    <Link className={styles.inlineLink} href={spaceBudgetsHref(space.id)}>
                      Presupuestos
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <dl className={dash.card} aria-label="Perfil">
          <div className={dash.row}>
            <dt>Correo</dt>
            <dd>{user.email}</dd>
          </div>
          <div className={dash.row}>
            <dt>Zona horaria</dt>
            <dd className={dash.code}>{user.timezone}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
