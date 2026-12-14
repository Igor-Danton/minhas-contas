import { installmentsOf, isCardPurchase } from './card';
import { billLastMonth, installmentNumber } from './bills';
import { addMonths, monthDiff, type YearMonth } from './dates';
import { deductionActive, isRegularMonthly, paysIn } from './incomes';
import { percentOf, sumCents, type Cents } from './money';
import { RULES } from '../rules/rules.config';
import { alive, type Bill, type Id, type Snapshot } from './types';

export type DebtSource = 'loan' | 'card' | 'manual';

export interface DebtRow {
  key: string;
  source: DebtSource;
  name: string;
  monthlyCents: Cents;
  current?: number;
  total?: number;
  remainingCents?: Cents;
  endMonth?: YearMonth;
  interestMonthlyPct?: number;
  billId?: Id;
}

const WORST_MONTH_WINDOW = 12;

function manualRows(snapshot: Snapshot, month: YearMonth): DebtRow[] {
  const rows: DebtRow[] = [];
  for (const bill of snapshot.bills) {
    const last = billLastMonth(bill);
    const current = installmentNumber(bill, month);
    if (!bill.installments || !last || current === undefined) continue;
    if (!alive(bill) || !bill.active) continue;
    if (monthDiff(bill.startMonth, month) < 0 || monthDiff(month, last) < 0) continue;
    rows.push(manualRow(snapshot, bill, month, current, last));
  }
  return rows;
}

function manualRow(
  snapshot: Snapshot,
  bill: Bill,
  month: YearMonth,
  current: number,
  endMonth: YearMonth,
): DebtRow {
  const total = bill.installments?.total ?? current;
  const paidThisMonth = snapshot.billOccurrences.some(
    (o) => o.billId === bill.id && o.month === month && !!o.paidAt,
  );
  const left = total - current + 1 - (paidThisMonth ? 1 : 0);
  return {
    key: `manual:${bill.id}`,
    source: 'manual',
    name: bill.name,
    monthlyCents: bill.amountCents,
    current,
    total,
    remainingCents: left * bill.amountCents,
    endMonth,
    interestMonthlyPct: bill.interestMonthlyPct,
    billId: bill.id,
  };
}

function loanRows(snapshot: Snapshot, month: YearMonth): DebtRow[] {
  return snapshot.incomes
    .filter((income) => paysIn(income, month))
    .flatMap((income) =>
      income.deductions.flatMap((deduction, index): DebtRow[] => {
        if (!deductionActive(deduction, month)) return [];
        const base: DebtRow = {
          key: `loan:${income.id}:${index}`,
          source: 'loan',
          name: deduction.name,
          monthlyCents: deduction.amountCents,
          endMonth: deduction.untilMonth,
        };
        if (!deduction.untilMonth || !deduction.totalInstallments) return [base];
        const monthsLeft = monthDiff(month, deduction.untilMonth);
        const current = deduction.totalInstallments - monthsLeft;
        const remainingCents = (monthsLeft + 1) * deduction.amountCents;
        // A total that does not fit the end month would give "parcela 0 de N": show no count.
        if (current < 1) return [{ ...base, remainingCents }];
        return [{ ...base, current, total: deduction.totalInstallments, remainingCents }];
      }),
    );
}

function cardRows(snapshot: Snapshot, month: YearMonth): DebtRow[] {
  const rows: DebtRow[] = [];
  for (const card of snapshot.cards.filter(alive)) {
    for (const purchase of snapshot.transactions) {
      if (!isCardPurchase(purchase) || purchase.cardId !== card.id) continue;
      if ((purchase.installments ?? 1) <= 1) continue;
      const installments = installmentsOf(purchase, card);
      const here = installments.find((i) => i.month === month);
      if (!here) continue;
      rows.push({
        key: `card:${purchase.id}`,
        source: 'card',
        name: purchase.description,
        monthlyCents: here.cents,
        current: here.index + 1,
        total: here.total,
        remainingCents: sumCents(installments.slice(here.index).map((i) => i.cents)),
        endMonth: installments[installments.length - 1]?.month,
      });
    }
  }
  return rows;
}

export interface UpcomingDebt {
  billId: Id;
  name: string;
  monthlyCents: Cents;
  month: YearMonth;
  current: number;
  total: number;
}

/** Manual debts whose first installment still to pay falls after `month` (e.g. "já paguei a deste mês"). */
export function upcomingDebts(snapshot: Snapshot, month: YearMonth): UpcomingDebt[] {
  return snapshot.bills
    .filter((bill) => bill.installments && alive(bill) && bill.active)
    .filter((bill) => monthDiff(month, bill.startMonth) > 0)
    .map((bill) => ({
      billId: bill.id,
      name: bill.name,
      monthlyCents: bill.amountCents,
      month: bill.startMonth,
      current: bill.installments?.first ?? 1,
      total: bill.installments?.total ?? 1,
    }));
}

/** Every installment owed in `month`: manual debts, consignado and card purchases. */
export function debtRows(snapshot: Snapshot, month: YearMonth): DebtRow[] {
  return [
    ...manualRows(snapshot, month),
    ...loanRows(snapshot, month),
    ...cardRows(snapshot, month),
  ];
}

function committedIn(snapshot: Snapshot, month: YearMonth): Cents {
  return sumCents(debtRows(snapshot, month).map((row) => row.monthlyCents));
}

export function committedByMonth(
  snapshot: Snapshot,
  from: YearMonth,
  count: number,
): { month: YearMonth; cents: Cents }[] {
  return Array.from({ length: count }, (_, i) => {
    const month = addMonths(from, i);
    return { month, cents: committedIn(snapshot, month) };
  });
}

/** Gross value of the regular monthly incomes (13º and seasonal ones do not count). */
export function grossIncomeFor(snapshot: Snapshot, month: YearMonth): Cents {
  return sumCents(
    snapshot.incomes
      .filter((income) => isRegularMonthly(income) && paysIn(income, month))
      .map((income) => income.grossCents),
  );
}

/** Exact test: debts take more than the allowed share of the gross income. */
export function isHeavy(committedCents: Cents, grossCents: Cents): boolean {
  return grossCents > 0 && committedCents * 100 > grossCents * RULES.debtLoad.maxPercentOfGross;
}

/** Percent shown in warnings, rounded up so a load above the limit never reads as the limit. */
export function ceilPercent(committedCents: Cents, grossCents: Cents): number {
  return grossCents > 0 ? Math.ceil((committedCents * 100) / grossCents) : 0;
}

export function debtLoad(
  snapshot: Snapshot,
  month: YearMonth,
): { committedCents: Cents; grossCents: Cents; percent: number | null } {
  const committedCents = committedIn(snapshot, month);
  const grossCents = grossIncomeFor(snapshot, month);
  return {
    committedCents,
    grossCents,
    percent: grossCents > 0 ? percentOf(committedCents, grossCents) : null,
  };
}

/** Suggested payoff order for manual debts: highest interest first, else smallest balance. */
export function payoffOrder(
  rows: readonly DebtRow[],
): { strategy: 'interest' | 'balance'; rows: DebtRow[] } | null {
  const manual = rows.filter((row) => row.source === 'manual');
  if (manual.length < 2) return null;
  const allHaveInterest = manual.every((row) => row.interestMonthlyPct !== undefined);
  if (allHaveInterest) {
    const byInterest = [...manual].sort(
      (a, b) => (b.interestMonthlyPct ?? 0) - (a.interestMonthlyPct ?? 0),
    );
    return { strategy: 'interest', rows: byInterest };
  }
  const byBalance = [...manual].sort((a, b) => (a.remainingCents ?? 0) - (b.remainingCents ?? 0));
  return { strategy: 'balance', rows: byBalance };
}

/** Month with the highest debt load over the next 12 if a new debt is taken. */
export function worstMonthWith(
  snapshot: Snapshot,
  from: YearMonth,
  extra: { monthlyCents: Cents; months: number; startMonth: YearMonth },
): { month: YearMonth; committedCents: Cents; grossCents: Cents; percent: number } | null {
  let worst: { month: YearMonth; committedCents: Cents; grossCents: Cents } | null = null;
  for (let i = 0; i < WORST_MONTH_WINDOW; i++) {
    const month = addMonths(from, i);
    const offset = monthDiff(extra.startMonth, month);
    if (offset < 0 || offset >= extra.months) continue;
    const grossCents = grossIncomeFor(snapshot, month);
    if (grossCents <= 0) continue;
    const committedCents = committedIn(snapshot, month) + extra.monthlyCents;
    if (!worst || committedCents * worst.grossCents > worst.committedCents * grossCents) {
      worst = { month, committedCents, grossCents };
    }
  }
  return worst && { ...worst, percent: ceilPercent(worst.committedCents, worst.grossCents) };
}
