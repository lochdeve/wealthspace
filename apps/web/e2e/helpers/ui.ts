import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

async function openProfileMenu(page: Page): Promise<void> {
  const trigger = page.getByRole('button', { name: /^Perfil de / });
  await expect(trigger).toBeVisible({ timeout: 15_000 });
  await trigger.click();
}

async function logoutIfNeeded(page: Page): Promise<void> {
  const profile = page.getByRole('button', { name: /^Perfil de / });
  if (!(await profile.isVisible().catch(() => false))) {
    return;
  }
  await profile.click();
  const logout = page.getByRole('button', { name: 'Cerrar sesión' });
  if (await logout.isVisible().catch(() => false)) {
    await logout.click();
    await expect(page).toHaveURL(/\/(login)?$/, { timeout: 15_000 });
  }
}

export async function loginThroughUi(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/spaces');
  await logoutIfNeeded(page);
  await page.goto('/login');
  await expect(page.locator('#email')).toBeVisible({ timeout: 15_000 });
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await openProfileMenu(page);
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible({
    timeout: 15_000,
  });
}
