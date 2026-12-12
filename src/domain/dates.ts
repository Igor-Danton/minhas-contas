/**
 * Dates are local calendar strings: ISODate "YYYY-MM-DD" and YearMonth "YYYY-MM".
 * Avoids timezone shifts that Date objects cause around midnight.
 */
export type ISODate = string;
export type YearMonth = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function toISODate(date: Date): ISODate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(now);
}

export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const { year, month, day } = parseISODate(value);
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

export function isYearMonth(value: unknown): value is YearMonth {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}$/.test(value)) return false;
  const month = Number(value.slice(5, 7));
  return month >= 1 && month <= 12;
}

export function parseISODate(date: ISODate): { year: number; month: number; day: number } {
  return {
    year: Number(date.slice(0, 4)),
    month: Number(date.slice(5, 7)),
    day: Number(date.slice(8, 10)),
  };
}

export function monthOf(date: ISODate): YearMonth {
  return date.slice(0, 7);
}

export function dayOf(date: ISODate): number {
  return Number(date.slice(8, 10));
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function makeYearMonth(year: number, month: number): YearMonth {
  return `${year}-${pad(month)}`;
}

export function addMonths(month: YearMonth, delta: number): YearMonth {
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7)) - 1 + delta;
  const y = year + Math.floor(m / 12);
  const mm = ((m % 12) + 12) % 12;
  return makeYearMonth(y, mm + 1);
}

/** Months from a to b (b - a). */
export function monthDiff(a: YearMonth, b: YearMonth): number {
  const ya = Number(a.slice(0, 4));
  const yb = Number(b.slice(0, 4));
  return (yb - ya) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7));
}

/** The given day in the month, clamped to the month's last day (31 in February -> 28/29). */
export function dateInMonth(month: YearMonth, day: number): ISODate {
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  const d = Math.min(Math.max(1, day), daysInMonth(year, m));
  return `${month}-${pad(d)}`;
}

/** Whole days from a to b (positive when b is later). */
export function diffDays(a: ISODate, b: ISODate): number {
  const pa = parseISODate(a);
  const pb = parseISODate(b);
  const ta = Date.UTC(pa.year, pa.month - 1, pa.day);
  const tb = Date.UTC(pb.year, pb.month - 1, pb.day);
  return Math.round((tb - ta) / 86_400_000);
}

export function addDays(date: ISODate, days: number): ISODate {
  const p = parseISODate(date);
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + days));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** "25/12/2026" */
export function formatDateBR(date: ISODate): string {
  const { year, month, day } = parseISODate(date);
  return `${pad(day)}/${pad(month)}/${year}`;
}

/** "dd/mm/aaaa" -> ISODate, or null when invalid. */
export function parseDateBR(value: string): ISODate | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const iso = `${match[3]}-${pad(Number(match[2]))}-${pad(Number(match[1]))}`;
  return isISODate(iso) ? iso : null;
}

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const WEEKDAYS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

export function monthName(month: YearMonth): string {
  return MONTHS[Number(month.slice(5, 7)) - 1] ?? '';
}

/** "dezembro de 2026" */
export function formatMonthBR(month: YearMonth): string {
  return `${monthName(month)} de ${month.slice(0, 4)}`;
}

/** "sexta-feira, 25/12/2026" */
export function formatWeekdayDateBR(date: ISODate): string {
  const { year, month, day } = parseISODate(date);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${formatDateBR(date)}`;
}

/** Friendly relative label: "hoje", "amanhã", "em 3 dias", "ontem", "há 2 dias". */
export function relativeDayLabel(date: ISODate, today: ISODate): string {
  const diff = diffDays(today, date);
  if (diff === 0) return 'hoje';
  if (diff === 1) return 'amanhã';
  if (diff === -1) return 'ontem';
  if (diff > 1) return `em ${diff} dias`;
  return `há ${-diff} dias`;
}
