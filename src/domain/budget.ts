import type { YearMonth } from './dates';
import { isRegularMonthly, netFor, paysIn } from './incomes';
import { sumCents, type Cents } from './money';
import type { Id, Snapshot } from './types';

/** Net value of the regular monthly incomes (13º and seasonal ones do not count). */
export function netIncomeFor(snapshot: Snapshot, month: YearMonth): Cents {
  return sumCents(
    snapshot.incomes
      .filter((income) => isRegularMonthly(income) && paysIn(income, month))
      .map((income) => netFor(income, month)),
  );
}

/** Suggested monthly limit per category, each rounded down to whole reais. */
export function suggestLimits(
  netCents: Cents,
  weights: Readonly<Record<Id, number>>,
): Map<Id, Cents> {
  const limits = new Map<Id, Cents>();
  if (netCents <= 0) return limits;
  for (const [id, weight] of Object.entries(weights)) {
    limits.set(id, Math.floor((netCents * weight) / 100 / 100) * 100);
  }
  return limits;
}
