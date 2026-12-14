import { expect, test, type Page } from '@playwright/test';
import { typeAmount } from './amount';

/** Opens the app on a fresh phone and skips the first-run explanation. */
async function start(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Pular explicação' }).click();
  await expect(page.getByRole('heading', { name: 'Olá!' })).toBeVisible();
}

const balance = (page: Page) => page.getByRole('region', { name: 'Sobrou este mês' });
const quickActions = (page: Page) => page.getByRole('region', { name: 'O que você quer anotar?' });

async function addIncome(page: Page, amount: string, description = '') {
  await quickActions(page).getByRole('button', { name: 'Recebi' }).click();
  await typeAmount(page, amount);
  if (description) {
    await page.getByText('Mais opções').click();
    await page.getByLabel('Descrição (se quiser)').fill(description);
  }
  await page.getByRole('button', { name: 'Anotar recebimento' }).click();
}

test('Gastei, Recebi e Paguei atualizam o saldo na hora, sem recarregar', async ({ page }) => {
  await start(page);
  await expect(balance(page)).toContainText('R$ 0,00');

  await addIncome(page, '1.000,00');
  await expect(balance(page)).toContainText('R$ 1.000,00');

  await quickActions(page).getByRole('button', { name: 'Gastei' }).click();
  await typeAmount(page, '50');
  await page.getByRole('button', { name: 'Anotar gasto' }).click();
  await expect(balance(page)).toContainText('R$ 950,00');

  await page.getByRole('link', { name: 'Contas' }).click();
  await page.getByRole('button', { name: 'Cadastrar a primeira conta' }).click();
  await page.getByLabel('Nome da conta').fill('Luz');
  await page.getByLabel('Valor', { exact: true }).fill('120,00');
  await page.getByRole('button', { name: 'Cadastrar conta' }).click();

  await page.getByRole('link', { name: 'Início' }).click();
  await quickActions(page).getByRole('button', { name: 'Paguei uma conta' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Luz/ }).click();
  await page.getByRole('button', { name: 'Sim, paguei' }).click();
  await expect(page.getByText('Luz marcada como paga.')).toBeVisible();
  await expect(balance(page)).toContainText('R$ 830,00');
});

test('abre sem internet depois da primeira visita', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (registration.active?.state === 'activated') return;
    await new Promise((resolve) => registration.active?.addEventListener('statechange', resolve));
  });

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Boas-vindas ao Minhas Contas' })).toBeVisible();
  await context.setOffline(false);
});

test('a cópia de segurança volta inteira em outro celular', async ({ page, browser }) => {
  // Computers cannot share files: force the download path the app uses there.
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'canShare', { value: undefined }),
  );
  await start(page);
  await addIncome(page, '2.345,67', 'Aposentadoria');
  await expect(balance(page)).toContainText('R$ 2.345,67');

  await page.goto('./#/mais/copia');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Enviar cópia de segurança' }).click();
  const file = await (await downloading).path();
  expect(file).toBeTruthy();

  const otherPhone = await browser.newContext({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  const other = await otherPhone.newPage();
  await start(other);
  await expect(balance(other)).toContainText('R$ 0,00');
  await other.goto('./#/mais/copia');
  await other.getByLabel('Escolher arquivo da cópia').setInputFiles(file);
  await other.getByRole('button', { name: 'Recuperar esta cópia' }).click();
  await other.getByRole('button', { name: 'Sim, trocar' }).click();
  await expect(other.getByText('Cópia recuperada.')).toBeVisible();

  await other.goto('./#/');
  await expect(balance(other)).toContainText('R$ 2.345,67');
  await otherPhone.close();
});
