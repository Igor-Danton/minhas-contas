import { describe, expect, it } from 'vitest';
import { buildDemoSnapshot } from '../../src/demo/seed';

describe('demo snapshot', () => {
  const demo = buildDemoSnapshot(new Date('2026-03-15T12:00:00'));

  it('turns every extra feature on', () => {
    expect(demo.settings.features).toEqual({ debts: true, reports: true, goals: true });
  });

  it('has a crediário at installment 4 of 10 starting this month', () => {
    const debt = demo.bills.find((b) => b.installments);
    expect(debt?.installments).toEqual({ total: 10, first: 4 });
    expect(debt?.creditor).toBeTruthy();
    expect(debt?.startMonth).toBe('2026-03');
  });

  it('has a consignado with 84 installments', () => {
    const deduction = demo.incomes.flatMap((i) => i.deductions)[0];
    expect(deduction?.totalInstallments).toBe(84);
    expect(deduction?.untilMonth).toBeTruthy();
  });

  it('has the reserve with two positive movements', () => {
    expect(demo.goals).toEqual([expect.objectContaining({ id: 'reserve', kind: 'reserve' })]);
    expect(demo.goalMovements).toHaveLength(2);
    expect(demo.goalMovements.every((m) => m.goalId === 'reserve' && m.amountCents > 0)).toBe(true);
  });
});
