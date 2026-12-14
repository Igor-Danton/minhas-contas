import { describe, expect, it } from 'vitest';
import { evaluateAlerts, fill } from '../../src/rules/engine';
import { RULES } from '../../src/rules/rules.config';
import { bill, card, emptySnapshot, pension, tx } from './fixtures';

const byRule = (alerts: ReturnType<typeof evaluateAlerts>, rule: string) =>
  alerts.filter((a) => a.rule === rule);

describe('rules engine (critério 3.4)', () => {
  it('category at 80%+ of the limit', () => {
    const snapshot = emptySnapshot({
      transactions: [tx({ amountCents: 42000, date: '2026-03-05', categoryId: 'mercado' })],
    });
    snapshot.categories.find((c) => c.id === 'mercado')!.monthlyLimitCents = 50000;
    const [alert] = byRule(evaluateAlerts(snapshot, '2026-03-10'), 'categoryLimit');
    expect(alert).toEqual({
      id: 'category-limit:mercado:2026-03',
      rule: 'categoryLimit',
      level: 'warning',
      title: 'Atenção com Mercado',
      reason: 'Você já gastou R$ 420,00 de R$ 500,00 com mercado este mês (84%).',
      suggestion: 'Que tal deixar as próximas compras de mercado para depois do dia do pagamento?',
    });
  });

  it('category at 100%+ of the limit', () => {
    const snapshot = emptySnapshot({
      transactions: [tx({ amountCents: 51000, date: '2026-03-05', categoryId: 'mercado' })],
    });
    snapshot.categories.find((c) => c.id === 'mercado')!.monthlyLimitCents = 50000;
    const [alert] = byRule(evaluateAlerts(snapshot, '2026-03-10'), 'categoryLimit');
    expect(alert?.level).toBe('danger');
    expect(alert?.title).toBe('O limite de Mercado acabou');
    expect(alert?.reason).toBe(
      'Você já gastou R$ 510,00 de R$ 500,00 com mercado este mês (102%).',
    );
    expect(alert?.suggestion).toBe('Se der, segure novos gastos com mercado até o mês que vem.');
  });

  it('category below 80% gives no alert', () => {
    const snapshot = emptySnapshot({
      transactions: [tx({ amountCents: 39900, date: '2026-03-05', categoryId: 'mercado' })],
    });
    snapshot.categories.find((c) => c.id === 'mercado')!.monthlyLimitCents = 50000;
    expect(byRule(evaluateAlerts(snapshot, '2026-03-10'), 'categoryLimit')).toHaveLength(0);
  });

  it('bill due in 3 days', () => {
    const snapshot = emptySnapshot({
      bills: [bill({ name: 'Luz', amountCents: 18000, dueDay: 12, startMonth: '2026-03' })],
    });
    const [alert] = byRule(evaluateAlerts(snapshot, '2026-03-10'), 'billDue');
    expect(alert).toMatchObject({
      level: 'warning',
      title: 'Luz vence em 2 dias',
      reason: 'A conta de R$ 180,00 vence em 12/03/2026.',
      suggestion: 'Separe o dinheiro e, quando pagar, toque em "Paguei".',
    });
  });

  it('bill due today', () => {
    const snapshot = emptySnapshot({
      bills: [bill({ name: 'Luz', amountCents: 18000, dueDay: 10, startMonth: '2026-03' })],
    });
    expect(byRule(evaluateAlerts(snapshot, '2026-03-10'), 'billDue')[0]?.title).toBe(
      'Luz vence hoje',
    );
  });

  it('bill overdue', () => {
    const snapshot = emptySnapshot({
      bills: [bill({ name: 'Luz', amountCents: 18000, dueDay: 8, startMonth: '2026-03' })],
    });
    const [alert] = byRule(evaluateAlerts(snapshot, '2026-03-10'), 'billDue');
    expect(alert).toMatchObject({
      level: 'danger',
      title: 'Luz está atrasada',
      reason: 'A conta de R$ 180,00 venceu em 08/03/2026.',
      suggestion: 'Pague assim que puder para evitar multa. Depois, toque em "Paguei".',
    });
  });

  it('card invoice above 30% of income', () => {
    const blue = card({ closingDay: 5, dueDay: 15 });
    const snapshot = emptySnapshot({
      cards: [blue],
      transactions: [
        tx({
          type: 'income',
          amountCents: 200000,
          date: '2026-03-05',
          categoryId: 'aposentadoria',
        }),
        tx({ amountCents: 80000, date: '2026-02-20', method: 'card', cardId: blue.id }),
      ],
    });
    const [alert] = byRule(evaluateAlerts(snapshot, '2026-03-10'), 'invoiceHigh');
    expect(alert).toMatchObject({
      level: 'warning',
      title: 'A fatura do cartão está alta',
      reason: 'A fatura de março de 2026 está em R$ 800,00, 40% do que você recebe (R$ 2.000,00).',
      suggestion: 'Evite novas compras no cartão este mês, principalmente parceladas.',
    });
  });

  describe('debtLoad', () => {
    const withLoan = (amountCents: number, debts: boolean, income = true) => {
      const snapshot = emptySnapshot({
        incomes: income ? [pension({ deductions: [{ name: 'Consignado', amountCents }] })] : [],
      });
      snapshot.settings.features.debts = debts;
      return byRule(evaluateAlerts(snapshot, '2026-03-10'), 'debtLoad');
    };

    it('warns above 30% of gross when debts feature is on', () => {
      const [alert] = withLoan(90100, true);
      expect(alert).toMatchObject({
        id: 'debt-load:2026-03',
        level: 'warning',
        title: 'As prestações estão pesando',
        reason: 'Este mês são R$ 901,00 em prestações, 31% da sua aposentadoria (R$ 3.000,00).',
        suggestion:
          'Antes de fazer uma compra parcelada ou um empréstimo novo, converse com alguém de confiança.',
      });
    });

    it('silent when feature is off', () => {
      expect(withLoan(150000, false)).toEqual([]);
    });

    it('silent at exactly 30%', () => {
      expect(withLoan(90000, true)).toEqual([]);
    });

    it('silent without income', () => {
      expect(withLoan(150000, true, false)).toEqual([]);
    });
  });

  it('spending well above the 3-month average', () => {
    const snapshot = emptySnapshot({
      transactions: [
        tx({ type: 'income', amountCents: 500000, date: '2026-03-01' }),
        tx({ amountCents: 10000, date: '2026-01-10', categoryId: 'farmacia' }),
        tx({ amountCents: 10000, date: '2026-02-10', categoryId: 'farmacia' }),
        tx({ amountCents: 20000, date: '2026-03-10', categoryId: 'farmacia' }),
      ],
    });
    const [alert] = byRule(evaluateAlerts(snapshot, '2026-03-12'), 'aboveAverage');
    expect(alert).toMatchObject({
      level: 'info',
      title: 'Gasto com Farmácia acima do normal',
      reason:
        'Este mês você gastou R$ 200,00 com farmácia. Nos meses anteriores, a média foi R$ 100,00.',
      suggestion: 'Vale conferir se teve alguma compra fora do comum.',
    });
  });

  it('projected balance turns negative', () => {
    const snapshot = emptySnapshot({
      transactions: [tx({ type: 'income', amountCents: 100000, date: '2026-03-05' })],
      bills: [
        bill({
          name: 'Aluguel',
          amountCents: 150000,
          dueDay: 28,
          startMonth: '2026-03',
          categoryId: 'casa',
        }),
      ],
    });
    const [alert] = byRule(evaluateAlerts(snapshot, '2026-03-10'), 'projectedNegative');
    expect(alert).toMatchObject({
      level: 'danger',
      title: 'O dinheiro pode não dar até o fim do mês',
      reason: 'Somando as contas que faltam (R$ 1.500,00), devem faltar R$ 500,00 este mês.',
      suggestion: 'Veja se alguma conta pode esperar ou converse com alguém de confiança.',
    });
  });

  it('is deterministic and sorts danger first', () => {
    const snapshot = emptySnapshot({
      transactions: [tx({ type: 'income', amountCents: 100000, date: '2026-03-05' })],
      bills: [
        bill({ name: 'Aluguel', amountCents: 150000, dueDay: 28, startMonth: '2026-03' }),
        bill({ name: 'Luz', amountCents: 1000, dueDay: 12, startMonth: '2026-03' }),
      ],
    });
    const first = evaluateAlerts(snapshot, '2026-03-10');
    expect(evaluateAlerts(snapshot, '2026-03-10')).toEqual(first);
    expect(first[0]?.level).toBe('danger');
  });

  it('every rule can be turned off in the config', () => {
    const off = Object.fromEntries(
      Object.entries(RULES).map(([k, v]) => [k, { ...v, enabled: false }]),
    ) as unknown as typeof RULES;
    const snapshot = emptySnapshot({
      bills: [bill({ name: 'Luz', amountCents: 1000, dueDay: 8, startMonth: '2026-03' })],
    });
    expect(evaluateAlerts(snapshot, '2026-03-10', off)).toEqual([]);
  });

  it('fill keeps unknown placeholders visible', () => {
    expect(fill('{a} e {b}', { a: '1' })).toBe('1 e {b}');
  });

  it('hidden values never show an amount in any alert text', () => {
    const snapshot = emptySnapshot({
      bills: [bill({ name: 'Luz', amountCents: 12000, dueDay: 5 })],
      incomes: [pension({ deductions: [{ name: 'Consignado', amountCents: 150000 }] })],
      transactions: [
        tx({ type: 'income', amountCents: 100000, date: '2026-03-01' }),
        tx({ amountCents: 42000, date: '2026-03-05', categoryId: 'mercado' }),
      ],
    });
    snapshot.settings.features.debts = true;
    snapshot.settings.hideValues = true;
    snapshot.categories.find((c) => c.id === 'mercado')!.monthlyLimitCents = 50000;
    const alerts = evaluateAlerts(snapshot, '2026-03-10');
    expect(alerts.length).toBeGreaterThanOrEqual(3);
    for (const a of alerts) {
      expect(`${a.title} ${a.reason} ${a.suggestion}`).not.toMatch(/R\$\s?[\d.]+,\d{2}/);
    }
    expect(alerts.some((a) => a.reason.includes('R$ •••••'))).toBe(true);
  });
});
