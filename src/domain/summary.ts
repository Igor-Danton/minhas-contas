import { billTotals, billViewsForMonth, type BillTotals, type BillView } from './bills';
import { invoicesTotal, isCardPurchase, installmentsOf } from './card';
import { addMonths, monthOf, type ISODate, type YearMonth } from './dates';
import { pendingIncomeCents } from './incomes';
import { sumCents, type Cents } from './money';
import type { Id, Snapshot, Transaction } from './types';

export interface MonthSummary {
  month: YearMonth;
  /** Money that came in (recurring income already net of consignado + other receipts). */
  incomeCents: Cents;
  /** Cash, Pix and debit expenses dated in the month, bill payments included. */
  cashExpenseCents: Cents;
  /** Card invoices due in the month. */
  invoiceCents: Cents;
  expenseCents: Cents;
  /** Net goal movements dated in the month (guardei positive, usei negative). */
  savedCents: Cents;
  /** "Sobrou este mês" = income - (cash expenses + invoices due) - saved. */
  leftCents: Cents;
  bills: BillTotals;
  billViews: BillView[];
  /** Recurring income still to arrive this month. */
  pendingIncomeCents: Cents;
  /** Projection: left + income still to arrive - bills not paid yet. */
  projectedCents: Cents;
}

const liveIn = (month: YearMonth) => (t: Transaction) => !t.deletedAt && monthOf(t.date) === month;

export function monthSummary(snapshot: Snapshot, month: YearMonth, today: ISODate): MonthSummary {
  const inMonth = snapshot.transactions.filter(liveIn(month));
  const incomeCents = sumCents(
    inMonth.filter((t) => t.type === 'income').map((t) => t.amountCents),
  );
  const cashExpenseCents = sumCents(
    inMonth.filter((t) => t.type === 'expense' && t.method !== 'card').map((t) => t.amountCents),
  );
  const invoiceCents = invoicesTotal(snapshot.cards, month, snapshot.transactions);
  const expenseCents = cashExpenseCents + invoiceCents;
  const savedCents = sumCents(
    snapshot.goalMovements
      .filter((m) => !m.deletedAt && monthOf(m.date) === month)
      .map((m) => m.amountCents),
  );
  const leftCents = incomeCents - expenseCents - savedCents;
  const billViews = billViewsForMonth(snapshot, month, today);
  const bills = billTotals(billViews);
  const pending = pendingIncomeCents(snapshot.incomes, snapshot.transactions, month);
  return {
    month,
    incomeCents,
    cashExpenseCents,
    invoiceCents,
    expenseCents,
    savedCents,
    leftCents,
    bills,
    billViews,
    pendingIncomeCents: pending,
    projectedCents: leftCents + pending - bills.remainingCents,
  };
}

/**
 * Spending per category in a month, by the month the purchase was made ("o que gastei
 * com mercado este mês"). Card purchases in installments count one installment per month.
 */
export function spendingByCategory(snapshot: Snapshot, month: YearMonth): Map<Id, Cents> {
  const totals = new Map<Id, Cents>();
  const add = (id: Id, cents: Cents) => totals.set(id, (totals.get(id) ?? 0) + cents);
  for (const tx of snapshot.transactions) {
    if (tx.deletedAt || tx.type !== 'expense') continue;
    if (isCardPurchase(tx)) {
      const card = snapshot.cards.find((c) => c.id === tx.cardId);
      if (!card) continue;
      for (const inst of installmentsOf(tx, card)) {
        if (addMonths(monthOf(tx.date), inst.index) === month) add(tx.categoryId, inst.cents);
      }
    } else if (monthOf(tx.date) === month) {
      add(tx.categoryId, tx.amountCents);
    }
  }
  return totals;
}

/** Average spending in a category over the n months before `month`, counting only months with data. */
export function categoryAverage(
  snapshot: Snapshot,
  categoryId: Id,
  month: YearMonth,
  months = 3,
): { averageCents: Cents; monthsWithData: number } {
  const values: Cents[] = [];
  for (let i = 1; i <= months; i++) {
    const value = spendingByCategory(snapshot, addMonths(month, -i)).get(categoryId) ?? 0;
    if (value > 0) values.push(value);
  }
  if (values.length === 0) return { averageCents: 0, monthsWithData: 0 };
  return {
    averageCents: Math.round(sumCents(values) / values.length),
    monthsWithData: values.length,
  };
}
