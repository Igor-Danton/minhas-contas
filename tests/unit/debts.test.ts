import { describe, expect, it } from 'vitest';
import {
  ceilPercent,
  committedByMonth,
  debtLoad,
  debtRows,
  grossIncomeFor,
  isHeavy,
  payoffOrder,
  upcomingDebts,
  worstMonthWith,
} from '../../src/domain/debts';
import { bill, card, emptySnapshot, pension, tx } from './fixtures';

const crediario = bill({
  name: 'Crediário',
  amountCents: 18200,
  dueDay: 10,
  startMonth: '2026-12',
  installments: { total: 10, first: 4 },
});
const cartao = card({ closingDay: 5, dueDay: 15 });
// Bought 2026-12-01 (before closing): first installment in 2026-12, 6 x 150,00.
const compra = tx({
  amountCents: 90000,
  date: '2026-12-01',
  method: 'card',
  cardId: cartao.id,
  installments: 6,
  description: 'Geladeira',
});
const renda = pension({
  grossCents: 200000,
  deductions: [
    {
      name: 'Consignado',
      amountCents: 31000,
      untilMonth: '2027-05',
      totalInstallments: 84,
    },
  ],
});

function fullSnapshot() {
  return emptySnapshot({
    bills: [crediario],
    incomes: [renda],
    cards: [cartao],
    transactions: [compra],
  });
}

describe('debts domain', () => {
  it('committed total of each of the next 12 months matches the manual sum', () => {
    const result = committedByMonth(fullSnapshot(), '2026-12', 12).map((e) => e.cents);
    // Consignado 310 until 2027-05; crediário 182 until 2027-06; card 150 for 6 months.
    expect(result).toEqual([64200, 64200, 64200, 64200, 64200, 64200, 18200, 0, 0, 0, 0, 0]);
    expect(result[0]).toBe(31000 + 18200 + 15000);
  });

  it('shows "Parcela X de Y" for each source', () => {
    const rows = debtRows(fullSnapshot(), '2027-02');
    const manual = rows.find((r) => r.source === 'manual');
    const loan = rows.find((r) => r.source === 'loan');
    const cardRow = rows.find((r) => r.source === 'card');
    expect(manual).toMatchObject({ current: 6, total: 10, remainingCents: 5 * 18200 });
    expect(loan).toMatchObject({ current: 81, total: 84, endMonth: '2027-05' });
    expect(loan?.remainingCents).toBe(4 * 31000);
    expect(cardRow).toMatchObject({ current: 3, total: 6, remainingCents: 4 * 15000 });
    expect(cardRow?.endMonth).toBe('2027-05');
  });

  it('remaining of a manual debt drops after its installment is paid', () => {
    const snapshot = fullSnapshot();
    expect(debtRows(snapshot, '2026-12').find((r) => r.billId)?.remainingCents).toBe(127400);
    snapshot.billOccurrences.push({
      id: 'o1',
      billId: crediario.id,
      month: '2026-12',
      expectedCents: 18200,
      paidAt: '2026-12-10',
    });
    expect(debtRows(snapshot, '2026-12').find((r) => r.billId)?.remainingCents).toBe(109200);
  });

  it('a loan without total or end month has no current or total', () => {
    const snapshot = emptySnapshot({
      incomes: [pension({ deductions: [{ name: 'Sindicato', amountCents: 5000 }] })],
    });
    const [row] = debtRows(snapshot, '2026-12');
    expect(row).toMatchObject({ source: 'loan', monthlyCents: 5000 });
    expect(row?.current).toBeUndefined();
    expect(row?.remainingCents).toBeUndefined();
  });

  it('debt load uses gross income', () => {
    const snapshot = emptySnapshot({
      incomes: [pension({ grossCents: 200000, deductions: [] })],
      bills: [
        bill({
          name: 'Dívida',
          amountCents: 64200,
          dueDay: 5,
          startMonth: '2026-12',
          installments: { total: 3, first: 1 },
        }),
      ],
    });
    expect(debtLoad(snapshot, '2026-12')).toEqual({
      committedCents: 64200,
      grossCents: 200000,
      percent: 32,
    });
  });

  it('no income gives null percent', () => {
    expect(debtLoad(emptySnapshot({ bills: [crediario] }), '2026-12').percent).toBeNull();
  });

  describe('payoff order', () => {
    const make = (name: string, amountCents: number, interest?: number) =>
      bill({
        name,
        amountCents,
        dueDay: 5,
        startMonth: '2026-12',
        installments: { total: 10, first: 1 },
        interestMonthlyPct: interest,
      });

    it('payoff by interest when all have interest', () => {
      const snapshot = emptySnapshot({ bills: [make('A', 10000, 2), make('B', 5000, 8)] });
      const result = payoffOrder(debtRows(snapshot, '2026-12'));
      expect(result?.strategy).toBe('interest');
      expect(result?.rows.map((r) => r.name)).toEqual(['B', 'A']);
    });

    it('payoff by balance when one lacks interest', () => {
      const snapshot = emptySnapshot({ bills: [make('A', 10000, 2), make('B', 5000)] });
      const result = payoffOrder(debtRows(snapshot, '2026-12'));
      expect(result?.strategy).toBe('balance');
      expect(result?.rows.map((r) => r.name)).toEqual(['B', 'A']);
    });

    it('no payoff with one manual debt', () => {
      expect(payoffOrder(debtRows(fullSnapshot(), '2026-12'))).toBeNull();
    });

    it('consignado and card never in payoff', () => {
      const snapshot = fullSnapshot();
      snapshot.bills.push(make('Outra', 5000));
      const result = payoffOrder(debtRows(snapshot, '2026-12'));
      expect(result?.rows.every((r) => r.source === 'manual')).toBe(true);
      expect(result?.rows).toHaveLength(2);
    });
  });

  it('worst month with a new debt', () => {
    const snapshot = fullSnapshot();
    const worst = worstMonthWith(snapshot, '2026-12', {
      monthlyCents: 30000,
      months: 3,
      startMonth: '2027-01',
    });
    // 2027-01 is the first month with 642 + 300 = 942 of 2000 gross; ties keep the first.
    expect(worst).toEqual({
      month: '2027-01',
      committedCents: 94200,
      grossCents: 200000,
      percent: 48,
    });
  });

  it('worst month is null without income', () => {
    expect(
      worstMonthWith(emptySnapshot(), '2026-12', {
        monthlyCents: 100,
        months: 1,
        startMonth: '2026-12',
      }),
    ).toBeNull();
  });

  it('worst month ignores months the new debt does not touch', () => {
    // 2026-12 is the busiest month (642 of 2000) but the new debt only starts in 2027-04.
    const snapshot = fullSnapshot();
    const worst = worstMonthWith(snapshot, '2026-12', {
      monthlyCents: 100,
      months: 1,
      startMonth: '2027-04',
    });
    expect(worst?.month).toBe('2027-04');
  });

  it('isHeavy is an exact integer comparison', () => {
    expect(isHeavy(90000, 300000)).toBe(false);
    expect(isHeavy(90001, 300000)).toBe(true);
    expect(isHeavy(100, 0)).toBe(false);
    expect(ceilPercent(90100, 300000)).toBe(31);
    expect(ceilPercent(90000, 300000)).toBe(30);
  });

  it('gross income ignores the 13th', () => {
    const snapshot = emptySnapshot({
      incomes: [
        pension({ grossCents: 200000, deductions: [] }),
        pension({
          type: 'thirteenth',
          grossCents: 100000,
          months: [11, 12],
          deductions: [],
        }),
      ],
    });
    expect(grossIncomeFor(snapshot, '2026-12')).toBe(200000);
    expect(debtLoad(snapshot, '2026-12').grossCents).toBe(200000);
  });

  it('consignado total that does not reach the end month shows no installment count', () => {
    const snapshot = emptySnapshot({
      incomes: [
        pension({
          deductions: [
            { name: 'Consignado', amountCents: 10000, untilMonth: '2027-05', totalInstallments: 3 },
          ],
        }),
      ],
    });
    const [row] = debtRows(snapshot, '2026-12');
    expect(row?.source).toBe('loan');
    expect(row?.current).toBeUndefined();
    expect(row?.total).toBeUndefined();
    expect(row?.remainingCents).toBe(60000);
  });
});

describe('upcoming debts', () => {
  it('lists a debt whose next installment is in a later month', () => {
    const snapshot = emptySnapshot();
    const later = bill({
      name: 'Crediário Loja',
      amountCents: 25000,
      dueDay: 10,
      startMonth: '2027-01',
      installments: { total: 10, first: 5 },
    });
    const now = bill({
      name: 'Carnê',
      amountCents: 9000,
      dueDay: 10,
      startMonth: '2026-12',
      installments: { total: 3, first: 1 },
    });
    const gone = { ...later, id: 'gone', deletedAt: '2026-12-01T00:00:00.000Z' };
    snapshot.bills.push(later, now, gone);
    expect(upcomingDebts(snapshot, '2026-12')).toEqual([
      {
        billId: later.id,
        name: 'Crediário Loja',
        monthlyCents: 25000,
        month: '2027-01',
        current: 5,
        total: 10,
      },
    ]);
    expect(debtRows(snapshot, '2026-12').map((row) => row.name)).toEqual(['Carnê']);
  });
});
