'use client';

import { useRouter } from 'next/navigation';
import { useRef, type ChangeEvent } from 'react';
import { consumptionReportHref } from '@/lib/finance/routes';
import {
  monthInputValue,
  monthLabel,
  shiftReportMonth,
} from '@/lib/reports/report-month';
import { Button } from '@/components/ui/button';
import styles from './consumption-report.module.css';

type ConsumptionMonthNavProps = {
  spaceId: string;
  year: number;
  month: number;
};

function parseMonthInput(value: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const year = Number.parseInt(match[1] ?? '', 10);
  const month = Number.parseInt(match[2] ?? '', 10);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return null;
  }
  return { year, month };
}

export function ConsumptionMonthNav({ spaceId, year, month }: ConsumptionMonthNavProps) {
  const router = useRouter();
  const monthInputRef = useRef<HTMLInputElement>(null);
  const label = monthLabel(year, month);

  function navigate(nextYear: number, nextMonth: number) {
    router.push(consumptionReportHref(spaceId, { year: nextYear, month: nextMonth }));
  }

  function handleMonthChange(event: ChangeEvent<HTMLInputElement>) {
    const parsed = parseMonthInput(event.target.value);
    if (parsed) {
      navigate(parsed.year, parsed.month);
    }
  }

  function openMonthPicker() {
    const input = monthInputRef.current;
    if (!input) {
      return;
    }
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        return;
      } catch {
        /* showPicker blocked — fallback below */
      }
    }
    input.click();
  }

  return (
    <div className={styles.monthNav} role="group" aria-label="Mes del informe">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className={styles.monthNavItem}
        onClick={() => {
          const prev = shiftReportMonth(year, month, -1);
          navigate(prev.year, prev.month);
        }}
      >
        ← Anterior
      </Button>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        className={`${styles.monthNavItem} ${styles.monthNavMonth}`}
        onClick={openMonthPicker}
        aria-haspopup="dialog"
        aria-label={`Cambiar mes, actualmente ${label}`}
      >
        {label}
      </Button>
      <input
        ref={monthInputRef}
        type="month"
        className={styles.monthInputHidden}
        value={monthInputValue(year, month)}
        onChange={handleMonthChange}
        tabIndex={-1}
        aria-hidden
      />

      <Button
        type="button"
        variant="secondary"
        size="sm"
        className={styles.monthNavItem}
        onClick={() => {
          const next = shiftReportMonth(year, month, 1);
          navigate(next.year, next.month);
        }}
      >
        Siguiente →
      </Button>
    </div>
  );
}