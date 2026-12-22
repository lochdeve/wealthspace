import { test, expect } from '@playwright/test';
import path from 'node:path';
import { assertE2EApiReady } from './helpers/api';
import { seedPortfolioDemo, type PortfolioDemoSeed } from './helpers/portfolio-seed';
import { loginThroughUi } from './helpers/ui';

const SCREENSHOT_DIR = path.resolve(__dirname, '../../../docs/marketing/screenshots');

async function shot(page: import('@playwright/test').Page, fileName: string): Promise<void> {
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, fileName),
    fullPage: false,
  });
}

test.describe('Portfolio marketing screenshots', () => {
  test.describe.configure({ mode: 'serial' });

  let seed: PortfolioDemoSeed;

  test.beforeAll(async () => {
    await assertE2EApiReady();
    seed = await seedPortfolioDemo();
  });

  test('capture public and app screens', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Wealthspace' })).toBeVisible();
    await shot(page, '01-landing.png');

    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
    await shot(page, '02-login.png');

    await loginThroughUi(page, seed.owner.email, seed.owner.password);

    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Panel' })).toBeVisible();
    await shot(page, '03-dashboard.png');

    await page.goto(`/spaces/${seed.spaceId}`);
    await expect(page.getByRole('heading', { name: 'Piso compartido' })).toBeVisible();
    await shot(page, '04-espacio-compartido-resumen.png');

    await page.goto(`/spaces/${seed.spaceId}/expenses`);
    await expect(page.getByText('Cena del viernes')).toBeVisible({ timeout: 15_000 });
    await shot(page, '05-gastos-compartidos.png');

    await page.goto(`/spaces/${seed.spaceId}/balances`);
    await expect(page.locator('#balances-page-title')).toBeVisible();
    await shot(page, '06-saldos.png');

    const consumptionPath = `/spaces/${seed.owner.personalSpaceId}/reports/consumption?year=${seed.year}&month=${seed.month}`;
    await page.goto(consumptionPath);
    await expect(page.getByRole('heading', { name: 'Consumo y presupuestos', level: 1 })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByRole('heading', { name: 'Consumo del mes' })).toBeInViewport();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Consumo y presupuestos' })).toBeVisible();
    await shot(page, '07-consumo-presupuestos.png');

    const budgetRow = page.locator('article').filter({
      has: page.getByRole('heading', { name: 'Comida del mes', level: 3 }),
    });
    await expect(budgetRow).toBeVisible({ timeout: 15_000 });
    await budgetRow.evaluate((node) => {
      node.scrollIntoView({ block: 'center', inline: 'nearest' });
    });
    const budgetMeter = budgetRow.getByRole('meter');
    await expect(budgetMeter).toBeInViewport();
    await expect(budgetRow.getByText('Disponible')).toBeInViewport();
    await shot(page, '08-consumo-presupuestos-presupuesto.png');

    await page.goto(`/spaces/${seed.owner.personalSpaceId}/accounts`);
    await expect(page.getByRole('heading', { name: /Cuentas/i })).toBeVisible();
    await shot(page, '09-cuentas.png');
  });
});