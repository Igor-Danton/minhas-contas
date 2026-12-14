import { describe, expect, it } from 'vitest';
import {
  billLastMonth,
  billStatus,
  billTotals,
  billViewsForMonth,
  installmentNumber,
  upcomingAndOverdue,
} from '../../src/domain/bills';
import { bill, emptySnapshot } from './fixtures';

describe('bills (critério 3.2)', () => {
  it('a fixed bill reappears by itself in the next month', () => {
    const luz = bill({ name: 'Luz', amountCents: 18000, dueDay: 10, startMonth: '2026-03' });
    const snapshot = emptySnapshot({ bills: [luz] });
    expect(billViewsForMonth(snapshot, '2026-02', '2026-03-01')).toHaveLength(0);
    expect(billViewsForMonth(snapshot, '2026-03', '2026-03-01')).toHaveLength(1);
    const april = billViewsForMonth(snapshot, '2026-04', '2026-03-01');
    expect(april).toHaveLength(1);
    expect(april[0]).toMatchObject({
      dueDate: '2026-04-10',
      amountCents: 18000,
      status: 'pending',
    });
  });

  it('a paid occurrence uses the real value and stays even if the bill is deleted', () => {
    const agua = bill({
      name: 'Água',
      amountCents: 9000,
      dueDay: 15,
      kind: 'variable',
      deletedAt: '2026-04-01',
    });
    const snapshot = emptySnapshot({
      bills: [agua],
      billOccurrences: [
        {
          id: 'o1',
          billId: agua.id,
          month: '2026-03',
          expectedCents: 9000,
          paidCents: 10350,
          paidAt: '2026-03-14',
        },
      ],
    });
    const march = billViewsForMonth(snapshot, '2026-03', '2026-03-20');
    expect(march[0]).toMatchObject({ amountCents: 10350, status: 'paid' });
    expect(billViewsForMonth(snapshot, '2026-04', '2026-04-01')).toHaveLength(0);
  });

  it('computes status', () => {
    expect(billStatus('2026-03-10', false, '2026-03-11')).toBe('overdue');
    expect(billStatus('2026-03-10', false, '2026-03-10')).toBe('today');
    expect(billStatus('2026-03-10', false, '2026-03-07')).toBe('soon');
    expect(billStatus('2026-03-10', false, '2026-03-06')).toBe('pending');
    expect(billStatus('2026-03-10', true, '2026-03-20')).toBe('paid');
  });

  it('totals paid and remaining', () => {
    const a = bill({ name: 'Luz', amountCents: 10000, dueDay: 5 });
    const b = bill({ name: 'Gás', amountCents: 5000, dueDay: 20 });
    const snapshot = emptySnapshot({
      bills: [a, b],
      billOccurrences: [
        {
          id: 'o',
          billId: a.id,
          month: '2026-03',
          expectedCents: 10000,
          paidCents: 10000,
          paidAt: '2026-03-04',
        },
      ],
    });
    expect(billTotals(billViewsForMonth(snapshot, '2026-03', '2026-03-10'))).toEqual({
      totalCents: 15000,
      paidCents: 10000,
      remainingCents: 5000,
      count: 2,
      paidCount: 1,
    });
  });

  it('lists upcoming across the month change and overdue from last month only', () => {
    const early = bill({ name: 'Internet', amountCents: 10000, dueDay: 2, startMonth: '2026-01' });
    const snapshot = emptySnapshot({ bills: [early] });
    const list = upcomingAndOverdue(snapshot, '2026-03-30', 7);
    // February (previous month) overdue, March overdue, April 2 upcoming; January ignored.
    expect(list.map((v) => v.month)).toEqual(['2026-02', '2026-03', '2026-04']);
  });
});

describe('bills with installments', () => {
  const crediario = bill({
    name: 'Crediário',
    amountCents: 18200,
    dueDay: 10,
    startMonth: '2026-12',
    installments: { total: 10, first: 4 },
  });

  it('debt starting at installment 4 of 10 ends 6 months later', () => {
    expect(billLastMonth(crediario)).toBe('2027-06');
    expect(installmentNumber(crediario, '2027-02')).toBe(6);
  });

  it('debt shows in its months only', () => {
    const snapshot = emptySnapshot({ bills: [crediario] });
    expect(billViewsForMonth(snapshot, '2026-11', '2026-12-01')).toHaveLength(0);
    expect(billViewsForMonth(snapshot, '2027-06', '2026-12-01')).toHaveLength(1);
    expect(billViewsForMonth(snapshot, '2027-07', '2026-12-01')).toHaveLength(0);
  });

  it('deleted debt keeps paid occurrences', () => {
    const deleted = { ...crediario, deletedAt: '2027-01-05' };
    const snapshot = emptySnapshot({
      bills: [deleted],
      billOccurrences: [
        {
          id: 'o1',
          billId: crediario.id,
          month: '2026-12',
          expectedCents: 18200,
          paidCents: 18200,
          paidAt: '2026-12-10',
        },
      ],
    });
    const december = billViewsForMonth(snapshot, '2026-12', '2027-01-10');
    expect(december).toHaveLength(1);
    expect(december[0]?.status).toBe('paid');
    expect(billViewsForMonth(snapshot, '2027-01', '2027-01-10')).toHaveLength(0);
  });
});
