import { describe, expect, it } from 'vitest';
import { monthSummary, spendingByCategory } from '../../src/domain/summary';
import { bill, card, emptySnapshot, pension, tx } from './fixtures';

describe('monthSummary — "Sobrou este mês"', () => {
  it('income - cash expenses - invoices due this month', () => {
    const blue = card({ closingDay: 5, dueDay: 15 });
    const snapshot = emptySnapshot({
      cards: [blue],
      transactions: [
        tx({
          type: 'income',
          amountCents: 255000,
          date: '2026-04-05',
          categoryId: 'aposentadoria',
        }),
        tx({ amountCents: 5000, date: '2026-04-06', categoryId: 'farmacia', method: 'pix' }),
        // card purchase in March -> April invoice
        tx({
          amountCents: 30000,
          date: '2026-03-10',
          method: 'card',
          cardId: blue.id,
          installments: 3,
        }),
        // card purchase in April after closing -> May invoice, not April
        tx({ amountCents: 9900, date: '2026-04-08', method: 'card', cardId: blue.id }),
      ],
    });
    const s = monthSummary(snapshot, '2026-04', '2026-04-10');
    expect(s.incomeCents).toBe(255000);
    expect(s.cashExpenseCents).toBe(5000);
    expect(s.invoiceCents).toBe(10000);
    expect(s.leftCents).toBe(240000);
  });

  it('projection subtracts unpaid bills and adds income still to come', () => {
    const snapshot = emptySnapshot({
      incomes: [pension({ startMonth: '2026-04', payDay: 25 })],
      bills: [bill({ name: 'Luz', amountCents: 20000, dueDay: 28, startMonth: '2026-04' })],
    });
    const s = monthSummary(snapshot, '2026-04', '2026-04-10');
    expect(s.leftCents).toBe(0);
    expect(s.pendingIncomeCents).toBe(255000);
    expect(s.projectedCents).toBe(235000);
  });

  it('updates immediately when a bill is paid (critério 3.1/3.2)', () => {
    const luz = bill({ name: 'Luz', amountCents: 20000, dueDay: 10, startMonth: '2026-04' });
    const payment = tx({
      amountCents: 20000,
      date: '2026-04-09',
      categoryId: 'luz',
      billOccurrenceId: 'o1',
    });
    const before = monthSummary(emptySnapshot({ bills: [luz] }), '2026-04', '2026-04-09');
    const after = monthSummary(
      emptySnapshot({
        bills: [luz],
        transactions: [payment],
        billOccurrences: [
          {
            id: 'o1',
            billId: luz.id,
            month: '2026-04',
            expectedCents: 20000,
            paidCents: 20000,
            paidAt: '2026-04-09',
            transactionId: payment.id,
          },
        ],
      }),
      '2026-04',
      '2026-04-09',
    );
    expect(before.bills.remainingCents).toBe(20000);
    expect(after.bills.remainingCents).toBe(0);
    expect(after.leftCents).toBe(before.leftCents - 20000);
    expect(after.projectedCents).toBe(before.projectedCents);
  });
});

describe('spendingByCategory', () => {
  it('counts card installments one per month from the purchase month', () => {
    const blue = card();
    const snapshot = emptySnapshot({
      cards: [blue],
      transactions: [
        tx({
          amountCents: 30000,
          date: '2026-03-10',
          method: 'card',
          cardId: blue.id,
          installments: 3,
          categoryId: 'casa',
        }),
      ],
    });
    expect(spendingByCategory(snapshot, '2026-03').get('casa')).toBe(10000);
    expect(spendingByCategory(snapshot, '2026-05').get('casa')).toBe(10000);
    expect(spendingByCategory(snapshot, '2026-06').get('casa')).toBeUndefined();
  });
});
