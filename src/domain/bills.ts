import {
  addDays,
  addMonths,
  dateInMonth,
  diffDays,
  monthDiff,
  monthOf,
  type ISODate,
  type YearMonth,
} from './dates';
import { sumCents, type Cents } from './money';
import type { Bill, BillOccurrence, Snapshot } from './types';

export type BillStatus = 'paid' | 'overdue' | 'today' | 'soon' | 'pending';

/** Days ahead that count as "vence logo". */
export const DUE_SOON_DAYS = 3;

export interface BillView {
  bill: Bill;
  month: YearMonth;
  /** Persisted occurrence. Absent until the bill is paid in that month. */
  occurrence?: BillOccurrence;
  dueDate: ISODate;
  /** Paid value when paid, otherwise the expected value. */
  amountCents: Cents;
  status: BillStatus;
}

export const virtualOccurrenceKey = (billId: string, month: YearMonth) => `${billId}:${month}`;

export function billStatus(dueDate: ISODate, paid: boolean, today: ISODate): BillStatus {
  if (paid) return 'paid';
  const days = diffDays(today, dueDate);
  if (days < 0) return 'overdue';
  if (days === 0) return 'today';
  if (days <= DUE_SOON_DAYS) return 'soon';
  return 'pending';
}

/** Last month of a manual debt, or undefined for bills without installments. */
export function billLastMonth(bill: Bill): YearMonth | undefined {
  if (!bill.installments) return undefined;
  const { total, first } = bill.installments;
  return addMonths(bill.startMonth, total - first);
}

/** Installment number the bill pays in `month`, or undefined when it has no installments. */
export function installmentNumber(bill: Bill, month: YearMonth): number | undefined {
  if (!bill.installments) return undefined;
  return bill.installments.first + monthDiff(bill.startMonth, month);
}

function billExistsIn(bill: Bill, month: YearMonth): boolean {
  const last = billLastMonth(bill);
  return monthDiff(bill.startMonth, month) >= 0 && (!last || monthDiff(month, last) >= 0);
}

/**
 * Bills of a month. Every bill appears in each month from its start month on, without
 * any generation step: the occurrence is only stored once it is paid. So fixed bills
 * "reappear by themselves" in every new month.
 */
export function billViewsForMonth(
  snapshot: Pick<Snapshot, 'bills' | 'billOccurrences'>,
  month: YearMonth,
  today: ISODate,
): BillView[] {
  const views: BillView[] = [];
  for (const bill of snapshot.bills) {
    const occurrence = snapshot.billOccurrences.find(
      (o) => o.billId === bill.id && o.month === month,
    );
    if (!occurrence && (bill.deletedAt || !bill.active || !billExistsIn(bill, month))) continue;
    if (bill.deletedAt && !occurrence?.paidAt) continue;
    const dueDate = dateInMonth(month, bill.dueDay);
    const paid = !!occurrence?.paidAt;
    views.push({
      bill,
      month,
      occurrence,
      dueDate,
      amountCents: paid
        ? (occurrence?.paidCents ?? occurrence?.expectedCents ?? bill.amountCents)
        : (occurrence?.expectedCents ?? bill.amountCents),
      status: billStatus(dueDate, paid, today),
    });
  }
  return views.sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate) || a.bill.name.localeCompare(b.bill.name),
  );
}

export interface BillTotals {
  totalCents: Cents;
  paidCents: Cents;
  remainingCents: Cents;
  count: number;
  paidCount: number;
}

export function billTotals(views: readonly BillView[]): BillTotals {
  const paid = views.filter((v) => v.status === 'paid');
  const totalCents = sumCents(views.map((v) => v.amountCents));
  const paidCents = sumCents(paid.map((v) => v.amountCents));
  return {
    totalCents,
    paidCents,
    remainingCents: totalCents - paidCents,
    count: views.length,
    paidCount: paid.length,
  };
}

/**
 * Unpaid bills due from (today - lookbackDays) to (today + days), across the months involved.
 * Overdue bills are only looked for in the current and previous month, so months when the
 * app was not used do not pile up as "atrasadas".
 */
export function upcomingAndOverdue(
  snapshot: Pick<Snapshot, 'bills' | 'billOccurrences'>,
  today: ISODate,
  days: number,
): BillView[] {
  const current = monthOf(today);
  const last = monthOf(addDays(today, days));
  const months: YearMonth[] = [];
  for (let m = addMonths(current, -1); monthDiff(m, last) >= 0; m = addMonths(m, 1)) months.push(m);
  return months
    .flatMap((m) => billViewsForMonth(snapshot, m, today))
    .filter((v) => v.status !== 'paid' && diffDays(today, v.dueDate) <= days)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
