import { addMonths, dateInMonth, monthOf, type ISODate } from '../domain/dates';
import { billLastMonth } from '../domain/bills';
import { formatBRL } from '../domain/money';
import type { Bill } from '../domain/types';

const escapeText = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

const compact = (date: ISODate) => date.replace(/-/g, '');

/** Lines longer than 75 octets are folded, as the iCalendar format requires. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  for (const char of line) {
    if (new TextEncoder().encode(current + char).length > (parts.length === 0 ? 75 : 74)) {
      parts.push(current);
      current = char;
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts.join('\r\n ');
}

/** Bills that go to the calendar; with `today`, debts whose last installment is past are left out. */
export function activeBills(bills: readonly Bill[], today?: ISODate): Bill[] {
  return bills.filter((b) => {
    if (!b.active || b.deletedAt) return false;
    const last = billLastMonth(b);
    return !today || !last || last >= monthOf(today);
  });
}

/** Changes whenever a bill that goes to the calendar changes (name, day, value, installments). */
export function billsFingerprint(bills: readonly Bill[]): string {
  return activeBills(bills)
    .map((b) => {
      const base = `${b.id}|${b.name}|${b.dueDay}|${b.amountCents}`;
      // Plain bills keep the V1 format so an update does not flag old exports as outdated.
      if (!b.installments) return base;
      return `${base}|${b.installments.total}/${b.installments.first}/${b.startMonth}`;
    })
    .sort()
    .join(';');
}

/**
 * Calendar file with one monthly all-day event per bill and two alarms:
 * the day before at 9h and on the day at 9h. The phone calendar reminds her,
 * with no server and with the app closed.
 */
export function billsToIcs(bills: readonly Bill[], today: ISODate, now: Date): string {
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Minhas Contas//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];
  for (const bill of activeBills(bills, today)) {
    const thisMonth = dateInMonth(monthOf(today), bill.dueDay);
    const first =
      thisMonth >= today ? thisMonth : dateInMonth(addMonths(monthOf(today), 1), bill.dueDay);
    const endOfMonth = bill.dueDay > 28;
    const byMonthDay = endOfMonth ? '-1' : String(bill.dueDay);
    const lastMonth = billLastMonth(bill);
    // With BYMONTHDAY=-1 the last reminder falls on the month's last day, so UNTIL must reach it.
    const last = lastMonth ? dateInMonth(lastMonth, endOfMonth ? 31 : bill.dueDay) : undefined;
    if (last && first > last) continue;
    const value =
      bill.kind === 'variable'
        ? `cerca de ${formatBRL(bill.amountCents)}`
        : formatBRL(bill.amountCents);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${bill.id}@minhas-contas`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(first)}`,
      `RRULE:FREQ=MONTHLY;BYMONTHDAY=${byMonthDay}${last ? `;UNTIL=${compact(last)}` : ''}`,
      `SUMMARY:${escapeText(`Pagar ${bill.name}`)}`,
      `DESCRIPTION:${escapeText(`Conta de ${bill.name}: ${value}. Depois de pagar, marque no app Minhas Contas.`)}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeText(`${bill.name} vence amanhã`)}`,
      'TRIGGER:-PT15H',
      'END:VALARM',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeText(`${bill.name} vence hoje`)}`,
      'TRIGGER:PT9H',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
