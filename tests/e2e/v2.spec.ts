import { expect, test, type Page } from '@playwright/test';

async function start(page: Page, now?: string) {
  if (now) await page.clock.setFixedTime(new Date(now));
  await page.goto('./');
  await page.getByRole('button', { name: 'Pular explicação' }).click();
  await expect(page.getByRole('heading', { name: 'Olá!' })).toBeVisible();
}

const quickActions = (page: Page) => page.getByRole('region', { name: 'O que você quer anotar?' });

test('V2 starts hidden', async ({ page }) => {
  await start(page);
  await page.getByRole('link', { name: 'Mais' }).click();
  await expect(page.getByRole('heading', { name: 'Mais opções' })).toBeVisible();
  await expect(page.getByText('Dívidas e prestações')).toHaveCount(0);
  await expect(page.getByText('Relatórios')).toHaveCount(0);
  await expect(page.getByText('Metas')).toHaveCount(0);
});

test('registering a debt midway', async ({ page }) => {
  await start(page, '2026-12-05T15:00:00Z');
  await page.goto('./#/mais/ajustes');
  await expect(page.getByRole('heading', { name: 'Recursos extras' })).toBeVisible();
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();

  await page.getByRole('link', { name: 'Mais' }).click();
  await page.getByRole('button', { name: /Dívidas e prestações/ }).click();
  await expect(page.getByRole('heading', { name: 'Dívidas e prestações' })).toBeVisible();
  await expect(
    page.getByText('Cadastre sua renda para ver quanto das prestações pesa'),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Cadastrar dívida' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Com quem é a dívida?').fill('Crediário Loja');
  await dialog.getByLabel('Valor da parcela').fill('182,00');
  await dialog.getByLabel('Parcela deste mês', { exact: true }).fill('11');
  await dialog.getByLabel('Total de parcelas').fill('10');
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(dialog.getByText('A parcela deste mês não pode passar do total.')).toBeVisible();

  await dialog.getByLabel('Parcela deste mês', { exact: true }).fill('4');
  await dialog.getByLabel('Vence todo dia').selectOption('10');
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('link', { name: 'Contas' }).click();
  await expect(page.locator('.row-title', { hasText: 'Crediário Loja' })).toBeVisible();

  await page.getByRole('link', { name: 'Início' }).click();
  await quickActions(page).getByRole('button', { name: 'Paguei uma conta' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Crediário Loja/ })
    .click();
  await page.getByRole('button', { name: 'Sim, paguei' }).click();

  await page.goto('./#/mais/dividas');
  await expect(page.getByText('Parcela 4 de 10')).toBeVisible();
  await expect(page.getByText('falta R$ 1.092,00')).toBeVisible();
});

async function openDebtForm(page: Page) {
  await start(page);
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();
  await page.goto('./#/mais/dividas');
  await page.getByRole('button', { name: 'Cadastrar dívida' }).click();
  return page.getByRole('dialog');
}

async function expectNoDebtSaved(page: Page) {
  await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click();
  await page.getByRole('link', { name: 'Contas' }).click();
  await expect(page.getByText('Nenhuma conta neste mês.')).toBeVisible();
}

test('an empty debt form shows errors and saves nothing', async ({ page }) => {
  const dialog = await openDebtForm(page);
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(
    dialog.getByRole('alert').filter({ hasText: 'Digite o valor da parcela' }),
  ).toBeVisible();
  await expect(
    dialog.getByRole('alert').filter({ hasText: 'Digite quantas parcelas são, por exemplo 10.' }),
  ).toBeVisible();
  await expect(dialog).toBeVisible();
  await expectNoDebtSaved(page);
});

test('a total of zero is refused and nothing is saved', async ({ page }) => {
  const dialog = await openDebtForm(page);
  await dialog.getByLabel('Com quem é a dívida?').fill('Loja');
  await dialog.getByLabel('Valor da parcela').fill('50,00');
  await dialog.getByLabel('Total de parcelas').fill('0');
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(dialog.getByText('Digite quantas parcelas são, por exemplo 10.')).toBeVisible();
  await expectNoDebtSaved(page);
});

test('current above total and a malformed interest save nothing', async ({ page }) => {
  const dialog = await openDebtForm(page);
  await dialog.getByLabel('Com quem é a dívida?').fill('Loja');
  await dialog.getByLabel('Valor da parcela').fill('50,00');
  await dialog.getByLabel('Parcela deste mês', { exact: true }).fill('11');
  await dialog.getByLabel('Total de parcelas').fill('10');
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(dialog.getByText('A parcela deste mês não pode passar do total.')).toBeVisible();
  await expect(dialog).toBeVisible();

  await dialog.getByLabel('Parcela deste mês', { exact: true }).fill('1');
  await dialog.getByLabel('Juros ao mês (se souber)').fill('1e1');
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(dialog.getByText('Digite os juros como 2,5 (ou deixe em branco).')).toBeVisible();
  await expect(dialog).toBeVisible();
  await expectNoDebtSaved(page);
});

test('the consignado installments field follows the Dívidas switch', async ({ page }) => {
  await start(page);
  const openIncomeForm = async () => {
    await page.goto('./#/mais/renda');
    await page.getByRole('button', { name: 'Cadastrar renda' }).first().click();
    await page.getByRole('radio', { name: 'Sim', exact: true }).click();
  };
  await openIncomeForm();
  await expect(page.getByLabel('Valor descontado por mês')).toBeVisible();
  await expect(page.getByLabel('Total de parcelas do consignado')).toHaveCount(0);
  await page.getByRole('button', { name: 'Fechar' }).click();

  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();
  await openIncomeForm();
  await expect(page.getByLabel('Total de parcelas do consignado')).toBeVisible();
});

test('report matches Gastos', async ({ page }) => {
  await start(page);
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Relatórios/ }).click();
  await page.getByRole('link', { name: 'Início' }).click();

  for (const amount of ['50,00', '30,50']) {
    await quickActions(page).getByRole('button', { name: 'Gastei' }).click();
    await page.getByLabel('Quanto você gastou?').fill(amount);
    await page.getByRole('button', { name: 'Anotar gasto' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }

  await page.getByRole('link', { name: 'Gastos' }).click();
  const spent = page.locator('.total', { hasText: 'Dinheiro que saiu' }).locator('.value');
  await expect(spent).toContainText('R$ 80,50');
  const gastosTotal = (await spent.innerText()).trim();

  await page.getByRole('link', { name: 'Mais' }).click();
  await page.getByRole('button', { name: /Relatórios/ }).click();
  await expect(page.getByRole('heading', { name: 'Relatórios' })).toBeVisible();
  await expect(page.getByTestId('report-total')).toHaveText(gastosTotal);
  await expect(page.locator('.report-row').first()).toBeVisible();
});

test('hidden values stay hidden in the comparison sentence', async ({ page }) => {
  await start(page);
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Relatórios/ }).click();
  await page.getByRole('switch', { name: /Esconder valores/ }).click();
  await page.getByRole('link', { name: 'Início' }).click();

  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 10);
  const previousDate = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-10`;
  const expenses: [string, string][] = [
    ['120,00', previousDate],
    ['40,00', ''],
  ];
  for (const [amount, date] of expenses) {
    await quickActions(page).getByRole('button', { name: 'Gastei' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Quanto você gastou?').fill(amount);
    if (date) {
      await dialog.getByText('Mais opções').click();
      await dialog.getByLabel('Data').fill(date);
    }
    await dialog.getByRole('button', { name: 'Anotar gasto' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }

  await page.goto('./#/mais/relatorios');
  const sentence = page.locator('.report-compare');
  await expect(sentence).toContainText('a menos que em');
  await expect(sentence).not.toContainText('R$ 80,00');
  await expect(sentence).toContainText('•••');
});

test('suggested limits can be applied and undone', async ({ page }) => {
  await start(page);
  await page.goto('./#/mais/limites');
  await expect(
    page.getByText('Cadastre sua renda em Mais → Minha renda para ver uma sugestão.'),
  ).toBeVisible();

  await page.goto('./#/mais/renda');
  await page.getByRole('button', { name: 'Cadastrar renda' }).first().click();
  await page.getByLabel('Valor bruto (antes dos descontos)').fill('2.000,00');
  await page.getByRole('button', { name: 'Cadastrar renda' }).last().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.goto('./#/mais/limites');
  await page.getByRole('button', { name: 'Usar sugestão' }).click();
  await expect(page.getByText('sem limite → R$ 200,00').first()).toBeVisible();
  await page.getByRole('button', { name: 'Sim, usar sugestão' }).click();
  await expect(page.getByText('Limites atualizados.')).toBeVisible();
  await expect(page.getByLabel('Limite por mês').first()).not.toHaveValue('');

  await page.getByRole('button', { name: 'Desfazer' }).click();
  await expect(page.getByLabel('Limite por mês').first()).toHaveValue('');
});

test('guardei lowers the balance', async ({ page }) => {
  await start(page);
  await quickActions(page).getByRole('button', { name: 'Recebi' }).click();
  await page.getByLabel('Quanto você recebeu?').fill('1.000,00');
  await page.getByRole('button', { name: 'Anotar recebimento' }).click();
  const balance = page.getByRole('region', { name: 'Sobrou este mês' });
  await expect(balance).toContainText('R$ 1.000,00');

  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Metas/ }).click();
  await page.getByRole('link', { name: 'Mais' }).click();
  await page.getByRole('button', { name: /Metas/ }).click();
  await expect(page.getByRole('heading', { name: 'Reserva de emergência' })).toBeVisible();

  await page.getByRole('button', { name: 'Definir valor' }).click();
  await page.getByRole('dialog').getByLabel('Quanto quer ter na reserva?').fill('3.000,00');
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar valor' }).click();

  await page.getByRole('button', { name: 'Guardei dinheiro' }).click();
  await page.getByRole('dialog').getByLabel('Quanto você guardou?').fill('100,00');
  await page.getByRole('dialog').getByRole('button', { name: 'Anotar o que guardei' }).click();
  await expect(page.getByText('3%')).toBeVisible();

  await page.getByRole('button', { name: 'Usei da reserva' }).click();
  await page.getByRole('dialog').getByLabel('Quanto você usou?').fill('150,00');
  await page.getByRole('dialog').getByRole('button', { name: 'Anotar retirada' }).click();
  await expect(page.getByText('Você tem R$ 100,00 guardado nesta meta')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click();

  await page.getByRole('link', { name: 'Início' }).click();
  await expect(balance).toContainText('R$ 900,00');
  await expect(balance).toContainText('guardou');
});

test('editing a debt from Contas keeps its installments', async ({ page }) => {
  await start(page, '2026-12-05T15:00:00Z');
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();
  await page.getByRole('link', { name: 'Mais' }).click();
  await page.getByRole('button', { name: /Dívidas e prestações/ }).click();
  await page.getByRole('button', { name: 'Cadastrar dívida' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Com quem é a dívida?').fill('Crediário Loja');
  await dialog.getByLabel('Valor da parcela').fill('182,00');
  await dialog.getByLabel('Parcela deste mês', { exact: true }).fill('4');
  await dialog.getByLabel('Total de parcelas').fill('10');
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('link', { name: 'Contas' }).click();
  await page.getByRole('button', { name: 'Mudar ou apagar' }).click();
  await expect(page.getByRole('heading', { name: 'Mudar dívida' })).toBeVisible();
  await page.getByRole('dialog').getByLabel('Vence todo dia').selectOption('15');
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar alterações' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.evaluate(() => {
    location.hash = '#/mais/dividas';
  });
  await expect(page.getByText('Parcela 4 de 10')).toBeVisible();
});

test('a debt registered after its due day, already paid, starts next month', async ({ page }) => {
  await start(page, '2026-12-13T15:00:00Z');
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();
  await page.goto('./#/mais/dividas');
  await page.getByRole('button', { name: 'Cadastrar dívida' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Com quem é a dívida?').fill('Crediário Loja');
  await dialog.getByLabel('Valor da parcela').fill('182,00');
  await dialog.getByLabel('Parcela deste mês', { exact: true }).fill('4');
  await dialog.getByLabel('Total de parcelas').fill('10');
  await dialog.getByLabel('Vence todo dia').selectOption('10');
  await expect(dialog.getByText('Já pagou a parcela deste mês?')).toBeVisible();

  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(
    dialog.getByRole('alert').filter({ hasText: 'Escolha uma das opções.' }),
  ).toBeVisible();

  await dialog.getByRole('radio', { name: 'Sim, já paguei' }).click();
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('link', { name: 'Início' }).click();
  await expect(page.getByText('atrasada')).toHaveCount(0);

  await page.evaluate(() => {
    location.hash = '#/mais/dividas';
  });
  await expect(page.getByRole('heading', { name: 'Começam depois' })).toBeVisible();
  await expect(page.getByText('Parcela 5 de 10 em janeiro de 2027')).toBeVisible();
  await expect(page.getByText('Nenhuma prestação neste mês.')).toHaveCount(0);

  await page.clock.setFixedTime(new Date('2027-01-05T15:00:00Z'));
  await page.reload();
  await expect(page.getByText('Parcela 5 de 10')).toBeVisible();
});

test('the last installment already paid is not registered', async ({ page }) => {
  await start(page, '2026-12-13T15:00:00Z');
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();
  await page.goto('./#/mais/dividas');
  await page.getByRole('button', { name: 'Cadastrar dívida' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Com quem é a dívida?').fill('Loja');
  await dialog.getByLabel('Valor da parcela').fill('50,00');
  await dialog.getByLabel('Parcela deste mês', { exact: true }).fill('10');
  await dialog.getByLabel('Total de parcelas').fill('10');
  await dialog.getByLabel('Vence todo dia').selectOption('10');
  await dialog.getByRole('radio', { name: 'Sim, já paguei' }).click();
  await dialog.getByRole('button', { name: 'Cadastrar dívida' }).click();
  await expect(
    dialog
      .getByRole('alert')
      .filter({ hasText: 'Essa dívida já foi paga. Não precisa cadastrar.' }),
  ).toBeVisible();
  await expectNoDebtSaved(page);
});

test('a new 3x card purchase that crosses 30% shows the warning', async ({ page }) => {
  await start(page, '2026-12-05T15:00:00Z');
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();

  await page.goto('./#/mais/renda');
  await page.getByRole('button', { name: 'Cadastrar renda' }).first().click();
  await page.getByLabel('Valor bruto (antes dos descontos)').fill('2.000,00');
  await page.getByRole('button', { name: 'Cadastrar renda' }).last().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.goto('./#/cartao');
  await page.getByRole('button', { name: 'Cadastrar cartão' }).first().click();
  await page.getByLabel('Apelido do cartão').fill('Cartão azul');
  await page.getByRole('dialog').getByRole('button', { name: 'Cadastrar cartão' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('link', { name: 'Início' }).click();
  await quickActions(page).getByRole('button', { name: 'Gastei' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Quanto você gastou?').fill('2.000,00');
  await dialog.getByText('Mais opções').click();
  await dialog.getByRole('radio', { name: 'Cartão de crédito' }).click();
  await dialog.getByLabel('Em quantas vezes?').selectOption('3');
  await expect(dialog.getByRole('status')).toContainText(
    /Com essa compra, em .* suas prestações chegam a 34% da aposentadoria\./,
  );
});

test('a consignado total that misses the end month is refused', async ({ page }) => {
  await start(page);
  await page.goto('./#/mais/ajustes');
  await page.getByRole('switch', { name: /Dívidas e prestações/ }).click();
  await page.goto('./#/mais/renda');
  await page.getByRole('button', { name: 'Cadastrar renda' }).first().click();
  await page.getByLabel('Valor bruto (antes dos descontos)').fill('2.000,00');
  await page.getByRole('radio', { name: 'Sim', exact: true }).click();
  await page.getByLabel('Valor descontado por mês').fill('300,00');
  await page.getByLabel('Último mês do desconto (se souber)').selectOption({ index: 6 });
  await page.getByLabel('Total de parcelas do consignado').fill('3');
  await page.getByRole('button', { name: 'Cadastrar renda' }).last().click();
  await expect(
    page
      .getByRole('alert')
      .filter({ hasText: 'O total de parcelas não bate com o último mês do desconto.' }),
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toBeVisible();
});
