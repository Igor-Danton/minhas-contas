import { expect, test, type Page } from '@playwright/test';

async function start(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Pular explicação' }).click();
  await expect(page.getByRole('heading', { name: 'Olá!' })).toBeVisible();
}

const mais = (page: Page) => page.getByRole('heading', { name: 'Mais opções' });

test('extra screens stay closed by address while their switch is off', async ({ page }) => {
  await start(page);
  for (const path of ['dividas', 'relatorios', 'metas']) {
    await page.goto(`./#/mais/${path}`);
    await expect(mais(page)).toBeVisible();
  }

  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Relatórios/ }).click();
  await page.goto('./#/mais/relatorios');
  await expect(page.getByRole('heading', { name: 'Relatórios' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Voltar' })).toBeVisible();

  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Relatórios/ }).click();
  await page.goto('./#/mais/relatorios');
  await expect(mais(page)).toBeVisible();
});
