import { addMonths, dateInMonth, dayOf, monthOf, type ISODate, type YearMonth } from './dates';
import { splitCents, sumCents, type Cents } from './money';
import type { Card, Transaction } from './types';

/**
 * Credit card rule (see docs/ARQUITETURA.md):
 * 1. A purchase made before the closing day goes to the invoice that closes this month;
 *    on or after the closing day, to the one that closes next month.
 * 2. If dueDay > closingDay the invoice is due in the closing month; otherwise the month after.
 * 3. The invoice month is the month of its due date. That is when it counts as money leaving.
 * 4. Installment i (0-based) falls in invoiceMonth + i.
 * 5. Days a month does not have are clamped to its last day.
 */
export function invoiceMonthFor(
  purchaseDate: ISODate,
  card: Pick<Card, 'closingDay' | 'dueDay'>,
): YearMonth {
  const purchaseMonth = monthOf(purchaseDate);
  const closingThisMonth = dayOf(dateInMonth(purchaseMonth, card.closingDay));
  const closingMonth =
    dayOf(purchaseDate) < closingThisMonth ? purchaseMonth : addMonths(purchaseMonth, 1);
  return card.dueDay > card.closingDay ? closingMonth : addMonths(closingMonth, 1);
}

export function invoiceDueDate(month: YearMonth, card: Pick<Card, 'dueDay'>): ISODate {
  return dateInMonth(month, card.dueDay);
}

/** Closing date of the invoice that is due in `month`. */
export function invoiceClosingDate(
  month: YearMonth,
  card: Pick<Card, 'closingDay' | 'dueDay'>,
): ISODate {
  const closingMonth = card.dueDay > card.closingDay ? month : addMonths(month, -1);
  return dateInMonth(closingMonth, card.closingDay);
}

export interface Installment {
  transaction: Transaction;
  month: YearMonth;
  index: number;
  total: number;
  cents: Cents;
}

export function installmentsOf(
  tx: Transaction,
  card: Pick<Card, 'closingDay' | 'dueDay'>,
): Installment[] {
  const total = Math.max(1, tx.installments ?? 1);
  const first = invoiceMonthFor(tx.date, card);
  return splitCents(tx.amountCents, total).map((cents, index) => ({
    transaction: tx,
    month: addMonths(first, index),
    index,
    total,
    cents,
  }));
}

export interface Invoice {
  card: Card;
  month: YearMonth;
  dueDate: ISODate;
  closingDate: ISODate;
  items: Installment[];
  totalCents: Cents;
}

export function isCardPurchase(tx: Transaction): boolean {
  return tx.type === 'expense' && tx.method === 'card' && !!tx.cardId && !tx.deletedAt;
}

export function invoiceFor(
  card: Card,
  month: YearMonth,
  transactions: readonly Transaction[],
): Invoice {
  const items = transactions
    .filter((tx) => isCardPurchase(tx) && tx.cardId === card.id)
    .flatMap((tx) => installmentsOf(tx, card))
    .filter((inst) => inst.month === month)
    .sort((a, b) => a.transaction.date.localeCompare(b.transaction.date));
  return {
    card,
    month,
    dueDate: invoiceDueDate(month, card),
    closingDate: invoiceClosingDate(month, card),
    items,
    totalCents: sumCents(items.map((i) => i.cents)),
  };
}

export function invoicesTotal(
  cards: readonly Card[],
  month: YearMonth,
  transactions: readonly Transaction[],
): Cents {
  return sumCents(
    cards.filter((c) => !c.deletedAt).map((c) => invoiceFor(c, month, transactions).totalCents),
  );
}
