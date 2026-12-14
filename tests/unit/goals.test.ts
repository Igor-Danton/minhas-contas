import { describe, expect, it } from 'vitest';
import { deleteGoal, moveToGoal, saveGoal, snapshot, today } from '../../src/state/store';
import { goalBalance, goalProgress, monthlyNeeded, suggestedReserve } from '../../src/domain/goals';
import { expensesByCategory } from '../../src/domain/reports';
import { monthSummary } from '../../src/domain/summary';
import type { Goal, GoalMovement } from '../../src/domain/types';
import { emptySnapshot, tx } from './fixtures';

const reserve: Goal = {
  id: 'g1',
  name: 'Reserva de emergência',
  kind: 'reserve',
  targetCents: 120000,
};
const move = (amountCents: number, date: string, goalId = 'g1'): GoalMovement => ({
  id: `m-${date}-${amountCents}`,
  goalId,
  amountCents,
  date,
});

describe('goals', () => {
  it('guardei lowers Sobrou and usei raises it', () => {
    const income = tx({ type: 'income', amountCents: 100000, date: '2026-12-05' });
    const base = emptySnapshot({ goals: [reserve], transactions: [income] });
    expect(monthSummary(base, '2026-12', '2026-12-10').leftCents).toBe(100000);
    const saved = { ...base, goalMovements: [move(10000, '2026-12-06')] };
    const s = monthSummary(saved, '2026-12', '2026-12-10');
    expect(s.savedCents).toBe(10000);
    expect(s.leftCents).toBe(90000);
    const used = { ...saved, goalMovements: [...saved.goalMovements, move(-4000, '2026-12-07')] };
    expect(monthSummary(used, '2026-12', '2026-12-10').leftCents).toBe(94000);
    expect(monthSummary(used, '2026-11', '2026-12-10').savedCents).toBe(0);
  });

  it('balance ignores deleted movements; cannot use more than the balance is checked by the store', () => {
    const movements = [move(5000, '2026-12-01'), { ...move(9000, '2026-12-02'), deletedAt: 'x' }];
    expect(goalBalance(movements, 'g1')).toBe(5000);
    expect(goalBalance(movements, 'other')).toBe(0);
    expect(goalProgress(reserve, 60000)).toBe(50);
    expect(goalProgress(reserve, 999999)).toBe(100);
  });

  it('monthly needed for a dated goal', () => {
    const goal: Goal = { ...reserve, kind: 'objective', dueMonth: '2027-03' };
    expect(monthlyNeeded(goal, 30000, '2026-12')).toBe(30000);
    expect(monthlyNeeded({ ...goal, dueMonth: undefined }, 0, '2026-12')).toBeNull();
    expect(monthlyNeeded(goal, 120000, '2026-12')).toBeNull();
  });

  it('suggested reserve is three months of spending', () => {
    const s = emptySnapshot({
      transactions: [
        tx({ amountCents: 100000, date: '2026-11-03' }),
        tx({ amountCents: 200000, date: '2026-10-03' }),
      ],
    });
    expect(suggestedReserve(s, '2026-12')).toBe(450000);
    expect(suggestedReserve(emptySnapshot(), '2026-12')).toBe(0);
  });

  it('goal movements are not in the report', () => {
    const s = emptySnapshot({
      goals: [reserve],
      goalMovements: [move(50000, '2026-12-03')],
      transactions: [tx({ amountCents: 7000, date: '2026-12-02', categoryId: 'mercado' })],
    });
    expect(expensesByCategory(s, '2026-12')).toEqual([{ categoryId: 'mercado', cents: 7000 }]);
  });

  it('cannot use more than the balance', () => {
    snapshot.value = emptySnapshot();
    today.value = '2026-12-10';
    saveGoal(reserve);
    expect(moveToGoal('g1', 10000)).toBe('ok');
    expect(moveToGoal('g1', -10001)).toBe('not-enough');
    expect(moveToGoal('g1', -10000)).toBe('ok');
    expect(goalBalance(snapshot.value.goalMovements, 'g1')).toBe(0);
  });

  it('deleting an objective returns the balance to this month and keeps past months', () => {
    const objective: Goal = { ...reserve, id: 'g2', kind: 'objective' };
    snapshot.value = emptySnapshot({
      goals: [objective],
      goalMovements: [move(30000, '2026-11-10', 'g2')],
    });
    today.value = '2026-12-10';
    deleteGoal('g2');
    const after = snapshot.value;
    expect(after.goals[0]?.deletedAt).toBeTruthy();
    expect(monthSummary(after, '2026-11', today.value).savedCents).toBe(30000);
    expect(monthSummary(after, '2026-12', today.value).savedCents).toBe(-30000);
  });

  it('a past-due goal has no monthly amount', () => {
    const goal: Goal = { ...reserve, kind: 'objective', dueMonth: '2026-10' };
    expect(monthlyNeeded(goal, 0, '2026-12')).toBeNull();
    expect(monthlyNeeded({ ...goal, dueMonth: '2026-12' }, 0, '2026-12')).toBe(120000);
  });
});
