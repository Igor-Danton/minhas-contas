import { describe, expect, it } from 'vitest';
import { invoiceFor, invoiceMonthFor, installmentsOf } from '../../src/domain/card';
import { card, tx } from './fixtures';

describe('invoiceMonthFor', () => {
  const c = { closingDay: 5, dueDay: 15 };

  it('purchase before closing goes to this month invoice', () => {
    expect(invoiceMonthFor('2026-03-04', c)).toBe('2026-03');
  });

  it('purchase on or after closing goes to next invoice', () => {
    expect(invoiceMonthFor('2026-03-05', c)).toBe('2026-04');
    expect(invoiceMonthFor('2026-03-10', c)).toBe('2026-04');
  });

  it('due day before closing day means due the month after closing', () => {
    const late = { closingDay: 25, dueDay: 5 };
    expect(invoiceMonthFor('2026-03-10', late)).toBe('2026-04');
    expect(invoiceMonthFor('2026-03-26', late)).toBe('2026-05');
  });

  it('wraps the year', () => {
    expect(invoiceMonthFor('2026-12-20', c)).toBe('2027-01');
  });

  it('clamps closing day 31 in short months', () => {
    const endOfMonth = { closingDay: 31, dueDay: 10 };
    // February 2026 closes on the 28th; a purchase on the 28th goes to the next closing.
    expect(invoiceMonthFor('2026-02-27', endOfMonth)).toBe('2026-03');
    expect(invoiceMonthFor('2026-02-28', endOfMonth)).toBe('2026-04');
  });
});

describe('installments (critério 3.3)', () => {
  it('R$ 300 em 3x aparece como R$ 100 nas 3 faturas seguintes corretas', () => {
    const blue = card({ closingDay: 5, dueDay: 15 });
    const purchase = tx({
      amountCents: 30000,
      date: '2026-03-10',
      method: 'card',
      cardId: blue.id,
      installments: 3,
    });
    const txs = [purchase];
    expect(invoiceFor(blue, '2026-03', txs).totalCents).toBe(0);
    expect(invoiceFor(blue, '2026-04', txs).totalCents).toBe(10000);
    expect(invoiceFor(blue, '2026-05', txs).totalCents).toBe(10000);
    expect(invoiceFor(blue, '2026-06', txs).totalCents).toBe(10000);
    expect(invoiceFor(blue, '2026-07', txs).totalCents).toBe(0);
    expect(invoiceFor(blue, '2026-05', txs).items[0]).toMatchObject({ index: 1, total: 3 });
  });

  it('crosses the year boundary', () => {
    const blue = card({ closingDay: 5, dueDay: 15 });
    const purchase = tx({
      amountCents: 10000,
      date: '2026-11-20',
      method: 'card',
      cardId: blue.id,
      installments: 3,
    });
    expect(installmentsOf(purchase, blue).map((i) => [i.month, i.cents])).toEqual([
      ['2026-12', 3334],
      ['2027-01', 3333],
      ['2027-02', 3333],
    ]);
  });

  it('ignores deleted purchases and other cards', () => {
    const blue = card();
    const red = card({ nickname: 'Cartão vermelho' });
    const txs = [
      tx({
        amountCents: 5000,
        date: '2026-03-01',
        method: 'card',
        cardId: blue.id,
        deletedAt: '2026-03-02',
      }),
      tx({ amountCents: 7000, date: '2026-03-01', method: 'card', cardId: red.id }),
    ];
    expect(invoiceFor(blue, '2026-03', txs).totalCents).toBe(0);
    expect(invoiceFor(red, '2026-03', txs).totalCents).toBe(7000);
  });
});
