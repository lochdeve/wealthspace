import type { Category } from '@/lib/api/finance-types';
import type { ConsumptionReport } from '@/lib/api/report-types';
import { ConsumptionMonthNav } from '@/components/reports/consumption-month-nav';
import { Card, CardHeader } from '@/components/ui/card';
import { formatMoneyAmount } from '@/lib/finance/format-money';
import { monthLabel } from '@/lib/reports/report-month';
import styles from '@/app/(app)/app-pages.module.css';
import dash from '@/app/(app)/dashboard/dashboard.module.css';
import reportStyles from './consumption-report.module.css';

type ConsumptionReportSummaryProps = {
  report: ConsumptionReport;
  categories: Category[];
  compact?: boolean;
  /** When set, shows month navigation (full report page only). */
  spaceId?: string;
};

function categoryLabel(categories: Category[], categoryId?: string): string {
  if (categoryId === undefined) {
    return 'Sin categoría';
  }
  return categories.find((category) => category.id === categoryId)?.name ?? 'Categoría desconocida';
}

export function ConsumptionReportSummary({
  report,
  categories,
  compact = false,
  spaceId,
}: ConsumptionReportSummaryProps) {
  const title = monthLabel(report.year, report.month);

  if (compact) {
    return (
      <section>
        <h3 className={styles.sectionHeading}>{title}</h3>
        {report.totalsByCurrency.length === 0 ? (
          <p className={styles.lead}>Sin consumo registrado en este mes.</p>
        ) : (
          <dl className={dash.card}>
            <p className={styles.lead}>Total</p>
            {report.totalsByCurrency.map((row) => (
              <div key={row.currency} className={dash.row}>
                <dt>{row.currency}</dt>
                <dd>{formatMoneyAmount(row.amount, row.currency)}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    );
  }

  return (
    <Card aria-labelledby="consumption-report-title">
      <CardHeader titleId="consumption-report-title" title="Consumo del mes" />
      {spaceId ? <ConsumptionMonthNav spaceId={spaceId} year={report.year} month={report.month} /> : null}
      <p className={reportStyles.periodHint}>
        {title} · del {report.periodStartLocal} al {report.periodEndLocal}. Cuenta lo que consumes tú
        (tu parte en gastos compartidos y gastos propios), no lo que adelantaste por otros ni
        movimientos de dinero entre espacios.
      </p>

      {report.totalsByCurrency.length === 0 ? (
        <p className={styles.lead}>Sin consumo registrado en este mes.</p>
      ) : (
        <dl className={dash.card}>
          <p className={styles.lead}>Total</p>
          {report.totalsByCurrency.map((row) => (
            <div key={row.currency} className={dash.row}>
              <dt>{row.currency}</dt>
              <dd>{formatMoneyAmount(row.amount, row.currency)}</dd>
            </div>
          ))}
        </dl>
      )}

      {report.byCategory.length > 0 ? (
        <div className={reportStyles.reportBlock}>
          <h3 className={styles.sectionHeading}>Por categoría</h3>
          <ul className={styles.spaceGrid}>
            {report.byCategory.map((row) => (
              <li key={`${row.categoryId ?? 'none'}-${row.currency}`} className={styles.spaceCard}>
                <span>{categoryLabel(categories, row.categoryId)}</span>
                <strong>{formatMoneyAmount(row.amount, row.currency)}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
  );
}