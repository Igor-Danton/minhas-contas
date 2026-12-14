import type { Snapshot, Id } from './types';
import { addMonths, monthName, monthOf, type YearMonth } from './dates';
import { formatBRL, sumCents, type Cents } from './money';

export interface CategoryTotal {
  categoryId: Id;
  cents: Cents;
}

export interface MonthComparison {
  previous: YearMonth;
  /** This month minus the previous month: negative means you spent less. */
  deltaCents: Cents;
}

export function monthExpenses(snapshot: Snapshot, month: YearMonth) {
  return snapshot.transactions.filter(
    (t) => !t.deletedAt && t.type === 'expense' && monthOf(t.date) === month,
  );
}

/** Full purchase amount by purchase date, like the Gastos list (never spread by installment). */
export function expensesByCategory(snapshot: Snapshot, month: YearMonth): CategoryTotal[] {
  const totals = new Map<Id, Cents>();
  for (const t of monthExpenses(snapshot, month)) {
    totals.set(t.categoryId, (totals.get(t.categoryId) ?? 0) + t.amountCents);
  }
  return [...totals]
    .map(([categoryId, cents]) => ({ categoryId, cents }))
    .filter((row) => row.cents > 0)
    .sort((a, b) => b.cents - a.cents);
}

export function monthComparison(snapshot: Snapshot, month: YearMonth): MonthComparison | null {
  const previous = addMonths(month, -1);
  const before = monthExpenses(snapshot, previous);
  if (before.length === 0) return null;
  const deltaCents =
    sumCents(monthExpenses(snapshot, month).map((t) => t.amountCents)) -
    sumCents(before.map((t) => t.amountCents));
  return { previous, deltaCents };
}

export interface ComparisonParts {
  before: string;
  /** Absolute difference; null when the months are equal. */
  cents: Cents | null;
  after: string;
}

/** The sentence split around the amount, so the screen can render it through Money. */
export function comparisonParts(comparison: MonthComparison): ComparisonParts {
  const name = monthName(comparison.previous);
  const { deltaCents } = comparison;
  if (deltaCents === 0)
    return { before: `Você gastou o mesmo que em ${name}.`, cents: null, after: '' };
  return {
    before: 'Você gastou ',
    cents: Math.abs(deltaCents),
    after: ` a ${deltaCents < 0 ? 'menos' : 'mais'} que em ${name}.`,
  };
}

export function comparisonSentence(comparison: MonthComparison): string {
  const { before, cents, after } = comparisonParts(comparison);
  return cents === null ? before : `${before}${formatBRL(cents)}${after}`;
}
