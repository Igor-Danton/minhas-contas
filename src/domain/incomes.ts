import { addMonths, dateInMonth, monthDiff, monthOf, type ISODate, type YearMonth } from './dates';
import { sumCents, type Cents } from './money';
import type { Deduction, Id, Income, Transaction } from './types';

/** How far back missed recurring incomes are recorded when the app is opened. */
export const MAX_CATCH_UP_MONTHS = 12;

export function deductionActive(deduction: Deduction, month: YearMonth): boolean {
  return !deduction.untilMonth || monthDiff(month, deduction.untilMonth) >= 0;
}

export function deductionsFor(income: Income, month: YearMonth): Cents {
  return sumCents(
    income.deductions.filter((d) => deductionActive(d, month)).map((d) => d.amountCents),
  );
}

/** Net income (gross minus consignado and other deductions), never below zero. */
export function netFor(income: Income, month: YearMonth): Cents {
  return Math.max(0, income.grossCents - deductionsFor(income, month));
}

export function paysIn(income: Income, month: YearMonth): boolean {
  if (income.deletedAt || !income.active) return false;
  if (monthDiff(income.startMonth, month) < 0) return false;
  if (!income.months || income.months.length === 0) return true;
  return income.months.includes(Number(month.slice(5, 7)));
}

/** Regular monthly income: paid every month, unlike the 13º or other seasonal ones. */
export function isRegularMonthly(income: Income): boolean {
  return !income.months || income.months.length === 0;
}

export function payDateFor(income: Income, month: YearMonth): ISODate {
  return dateInMonth(month, income.payDay);
}

function alreadyRecorded(
  transactions: readonly Transaction[],
  incomeId: Id,
  month: YearMonth,
): boolean {
  // Deleted ones count too: if she removed it, it must not come back.
  return transactions.some((t) => t.incomeId === incomeId && t.incomeMonth === month);
}

export function describeIncome(income: Income, month: YearMonth): string {
  const deductions = deductionsFor(income, month);
  return deductions > 0 ? `${income.name} (já com descontos)` : income.name;
}

/**
 * Recurring incomes whose pay day has arrived and that are not recorded yet.
 * They enter by themselves as received (decision: automatic on pay day, editable).
 */
export function dueIncomeTransactions(
  incomes: readonly Income[],
  transactions: readonly Transaction[],
  today: ISODate,
  newId: () => Id,
  nowIso: string,
): Transaction[] {
  const current = monthOf(today);
  const created: Transaction[] = [];
  for (const income of incomes) {
    const firstMonth =
      monthDiff(income.startMonth, addMonths(current, -MAX_CATCH_UP_MONTHS)) > 0
        ? addMonths(current, -MAX_CATCH_UP_MONTHS)
        : income.startMonth;
    for (let m = firstMonth; monthDiff(m, current) >= 0; m = addMonths(m, 1)) {
      if (!paysIn(income, m)) continue;
      const date = payDateFor(income, m);
      if (date > today) continue;
      if (alreadyRecorded(transactions, income.id, m)) continue;
      const deductionsCents = deductionsFor(income, m);
      created.push({
        id: newId(),
        type: 'income',
        amountCents: netFor(income, m),
        description: describeIncome(income, m),
        categoryId: income.categoryId,
        date,
        method: 'pix',
        incomeId: income.id,
        incomeMonth: m,
        grossCents: income.grossCents,
        deductionsCents,
        createdAt: nowIso,
      });
    }
  }
  return created;
}

/** Recurring incomes expected later this month (pay day not reached yet). */
export function pendingIncomeCents(
  incomes: readonly Income[],
  transactions: readonly Transaction[],
  month: YearMonth,
): Cents {
  return sumCents(
    incomes
      .filter((i) => paysIn(i, month) && !alreadyRecorded(transactions, i.id, month))
      .map((i) => netFor(i, month)),
  );
}

/** Monthly view of the main income for the "Minha renda" screen. */
export function incomeBreakdown(income: Income, month: YearMonth) {
  const active = income.deductions.filter((d) => deductionActive(d, month));
  return {
    grossCents: income.grossCents,
    deductions: active,
    deductionsCents: sumCents(active.map((d) => d.amountCents)),
    netCents: netFor(income, month),
  };
}
