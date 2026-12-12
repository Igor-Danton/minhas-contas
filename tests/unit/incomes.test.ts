import { describe, expect, it } from 'vitest';
import { dueIncomeTransactions, netFor, pendingIncomeCents } from '../../src/domain/incomes';
import { monthSummary } from '../../src/domain/summary';
import { emptySnapshot, nextId, pension } from './fixtures';

describe('consignado e renda recorrente (critério 3.3)', () => {
  it('consignado reduces the monthly income automatically', () => {
    const inss = pension({
      grossCents: 300000,
      deductions: [{ name: 'Consignado', amountCents: 45000 }],
    });
    expect(netFor(inss, '2026-03')).toBe(255000);
    const created = dueIncomeTransactions([inss], [], '2026-03-05', nextId, 'now');
    expect(created).toHaveLength(3); // jan, feb, mar (start 2026-01)
    const march = created.find((t) => t.incomeMonth === '2026-03');
    expect(march).toMatchObject({
      amountCents: 255000,
      grossCents: 300000,
      deductionsCents: 45000,
      date: '2026-03-05',
    });

    const snapshot = emptySnapshot({ incomes: [inss], transactions: created });
    expect(monthSummary(snapshot, '2026-03', '2026-03-05').incomeCents).toBe(255000);
  });

  it('waits for the pay day and never duplicates', () => {
    const inss = pension({ startMonth: '2026-03', payDay: 25 });
    expect(dueIncomeTransactions([inss], [], '2026-03-24', nextId, 'now')).toHaveLength(0);
    const created = dueIncomeTransactions([inss], [], '2026-03-25', nextId, 'now');
    expect(created).toHaveLength(1);
    expect(dueIncomeTransactions([inss], created, '2026-03-26', nextId, 'now')).toHaveLength(0);
  });

  it('does not bring back an income she deleted', () => {
    const inss = pension({ startMonth: '2026-03' });
    const [created] = dueIncomeTransactions([inss], [], '2026-03-10', nextId, 'now');
    const deleted = { ...created!, deletedAt: '2026-03-11' };
    expect(dueIncomeTransactions([inss], [deleted], '2026-03-12', nextId, 'now')).toHaveLength(0);
  });

  it('a deduction stops after its last month', () => {
    const inss = pension({
      deductions: [{ name: 'Consignado', amountCents: 45000, untilMonth: '2026-04' }],
    });
    expect(netFor(inss, '2026-04')).toBe(255000);
    expect(netFor(inss, '2026-05')).toBe(300000);
  });

  it('13º only in its months', () => {
    const decimo = pension({
      type: 'thirteenth',
      name: '13º',
      months: [8, 11],
      grossCents: 150000,
      deductions: [],
      startMonth: '2026-01',
    });
    const created = dueIncomeTransactions([decimo], [], '2026-12-01', nextId, 'now');
    expect(created.map((t) => t.incomeMonth)).toEqual(['2026-08', '2026-11']);
  });

  it('counts income still to arrive this month', () => {
    const inss = pension({ startMonth: '2026-03', payDay: 25 });
    expect(pendingIncomeCents([inss], [], '2026-03')).toBe(255000);
  });
});
