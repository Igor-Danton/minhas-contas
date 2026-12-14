import { addMonths, monthDiff, type YearMonth } from './dates';
import { monthExpenses } from './reports';
import { sumCents, type Cents } from './money';
import type { Goal, GoalMovement, Id, Snapshot } from './types';

export const MAX_OBJECTIVES = 2;
const RESERVE_MONTHS = 3;
const AVERAGE_WINDOW = 3;

export function goalBalance(movements: GoalMovement[], goalId: Id): Cents {
  return sumCents(
    movements.filter((m) => m.goalId === goalId && !m.deletedAt).map((m) => m.amountCents),
  );
}

/** 0 to 100, rounded down. */
export function goalProgress(goal: Goal, balanceCents: Cents): number {
  if (goal.targetCents <= 0 || balanceCents <= 0) return 0;
  return Math.min(100, Math.floor((balanceCents * 100) / goal.targetCents));
}

/** Monthly amount to reach a dated goal, ceiled to whole reais; null without a date, when reached or past due. */
export function monthlyNeeded(goal: Goal, balanceCents: Cents, from: YearMonth): Cents | null {
  if (!goal.dueMonth) return null;
  const missing = goal.targetCents - balanceCents;
  if (missing <= 0 || monthDiff(from, goal.dueMonth) < 0) return null;
  const months = Math.max(1, monthDiff(from, goal.dueMonth));
  return Math.ceil(missing / months / 100) * 100;
}

/** Three times the average monthly spending of the last 3 months with data; 0 without data. */
export function suggestedReserve(snapshot: Snapshot, month: YearMonth): Cents {
  const totals: Cents[] = [];
  for (let i = 1; i <= AVERAGE_WINDOW; i++) {
    const total = sumCents(monthExpenses(snapshot, addMonths(month, -i)).map((t) => t.amountCents));
    if (total > 0) totals.push(total);
  }
  if (totals.length === 0) return 0;
  const average = sumCents(totals) / totals.length;
  return Math.ceil((average * RESERVE_MONTHS) / 100) * 100;
}

/** The reserve is a single record with a fixed id, created on the first "Definir valor". */
export const RESERVE_ID: Id = 'reserve';
export const RESERVE_NAME = 'Reserva de emergência';
