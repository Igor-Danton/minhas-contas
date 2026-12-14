import { describe, expect, it } from 'vitest';
import { comparisonSentence, expensesByCategory, monthComparison } from '../../src/domain/reports';
import { sumCents } from '../../src/domain/money';
import { card, emptySnapshot, tx } from './fixtures';

const cartao = card({ closingDay: 5, dueDay: 15 });

describe('expensesByCategory', () => {
  it('report total equals the Gastos list total', () => {
    const transactions = [
      tx({ amountCents: 5000, date: '2026-12-02', categoryId: 'mercado', method: 'cash' }),
      tx({ amountCents: 7000, date: '2026-12-03', categoryId: 'mercado', method: 'pix' }),
      tx({ amountCents: 11000, date: '2026-12-05', categoryId: 'luz', method: 'debit' }),
      tx({
        amountCents: 90000,
        date: '2026-12-06',
        categoryId: 'casa',
        method: 'card',
        cardId: cartao.id,
        installments: 3,
      }),
      tx({ amountCents: 30000, date: '2026-12-07', type: 'income', categoryId: 'outros' }),
    ];
    const snapshot = emptySnapshot({ transactions, cards: [cartao] });
    const rows = expensesByCategory(snapshot, '2026-12');
    const listTotal = sumCents(
      transactions.filter((t) => t.type === 'expense').map((t) => t.amountCents),
    );
    expect(sumCents(rows.map((r) => r.cents))).toBe(listTotal);
    expect(rows).toEqual([
      { categoryId: 'casa', cents: 90000 },
      { categoryId: 'mercado', cents: 12000 },
      { categoryId: 'luz', cents: 11000 },
    ]);
  });

  it('ignores deleted and other months', () => {
    const snapshot = emptySnapshot({
      transactions: [
        tx({ amountCents: 1000, date: '2026-12-02', categoryId: 'mercado' }),
        tx({
          amountCents: 9999,
          date: '2026-12-03',
          categoryId: 'mercado',
          deletedAt: '2026-12-04T00:00:00.000Z',
        }),
        tx({ amountCents: 5555, date: '2026-11-30', categoryId: 'lazer' }),
        tx({ amountCents: 4444, date: '2027-01-01', categoryId: 'lazer' }),
      ],
    });
    expect(expensesByCategory(snapshot, '2026-12')).toEqual([
      { categoryId: 'mercado', cents: 1000 },
    ]);
  });

  it('returns nothing for a month without expenses', () => {
    expect(expensesByCategory(emptySnapshot(), '2026-12')).toEqual([]);
  });
});

describe('monthComparison', () => {
  const build = (previous: number, current: number) =>
    emptySnapshot({
      transactions: [
        tx({ amountCents: previous, date: '2026-11-10' }),
        tx({ amountCents: current, date: '2026-12-10' }),
      ],
    });

  it('comparison sentences', () => {
    const less = monthComparison(build(20000, 12000), '2026-12');
    expect(less).toEqual({ previous: '2026-11', deltaCents: -8000 });
    expect(comparisonSentence(less!)).toBe('Você gastou R$ 80,00 a menos que em novembro.');

    const more = monthComparison(build(12000, 20000), '2026-12');
    expect(comparisonSentence(more!)).toBe('Você gastou R$ 80,00 a mais que em novembro.');

    const same = monthComparison(build(12000, 12000), '2026-12');
    expect(comparisonSentence(same!)).toBe('Você gastou o mesmo que em novembro.');
  });

  it('no comparison without previous data', () => {
    const snapshot = emptySnapshot({
      transactions: [
        tx({ amountCents: 1000, date: '2026-12-10' }),
        tx({
          amountCents: 500,
          date: '2026-11-10',
          deletedAt: '2026-11-11T00:00:00.000Z',
        }),
        tx({ amountCents: 700, date: '2026-11-12', type: 'income' }),
      ],
    });
    expect(monthComparison(snapshot, '2026-12')).toBeNull();
  });
});
