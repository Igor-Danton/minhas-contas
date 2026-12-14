/** Money is always an integer number of cents. Never use floats for amounts. */
export type Cents = number;

export const MAX_CENTS: Cents = 99_999_999_99;

export function isCents(value: unknown): value is Cents {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

export function assertCents(value: unknown, label = 'valor'): asserts value is Cents {
  if (!isCents(value)) {
    throw new TypeError(
      `${label} precisa ser um número inteiro de centavos, recebido: ${String(value)}`,
    );
  }
}

export type ParseResult = { ok: true; cents: Cents } | { ok: false; error: string };

export const AMOUNT_HINT = 'Digite o valor, por exemplo 50,00';

/**
 * Parses what a person types into an amount field. Accepts "50", "50,5", "50,50",
 * "1.234,56", "R$ 1.234,56" and, when there is no comma, a single dot followed by
 * one or two digits as decimal separator ("50.5"), since some Android keypads only show ".".
 * Works on the string itself: no parseFloat.
 */
export function parseBRL(input: string): ParseResult {
  const raw = input.replace(/R\$/gi, '').replace(/[\s\u00a0]/g, '');
  if (raw === '') return { ok: false, error: AMOUNT_HINT };
  if (!/^[\d.,]+$/.test(raw)) return { ok: false, error: AMOUNT_HINT };

  let integerPart: string;
  let decimalPart = '';
  const lastComma = raw.lastIndexOf(',');
  if (lastComma >= 0) {
    integerPart = raw.slice(0, lastComma);
    decimalPart = raw.slice(lastComma + 1);
    if (integerPart.includes(',')) return { ok: false, error: AMOUNT_HINT };
    if (!isValidThousands(integerPart)) return { ok: false, error: AMOUNT_HINT };
    integerPart = integerPart.replace(/\./g, '');
  } else {
    const decimalDot = /^(\d+)\.(\d{1,2})$/.exec(raw);
    if (decimalDot) {
      integerPart = decimalDot[1] ?? '';
      decimalPart = decimalDot[2] ?? '';
    } else {
      if (!isValidThousands(raw)) return { ok: false, error: AMOUNT_HINT };
      integerPart = raw.replace(/\./g, '');
    }
  }

  if (decimalPart.length > 2 || /\D/.test(decimalPart)) {
    return { ok: false, error: 'Use no máximo 2 números depois da vírgula, por exemplo 50,00' };
  }
  if (integerPart === '') integerPart = '0';
  const cents = Number(integerPart) * 100 + Number(decimalPart.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents)) return { ok: false, error: AMOUNT_HINT };
  if (cents <= 0) return { ok: false, error: 'O valor precisa ser maior que zero' };
  if (cents > MAX_CENTS)
    return { ok: false, error: 'Esse valor está grande demais. Confira os números' };
  return { ok: true, cents };
}

/** "1.234" or "1234" are fine; "1.23.4" or "1..234" are not. */
function isValidThousands(value: string): boolean {
  if (!value.includes('.')) return /^\d*$/.test(value);
  return /^\d{1,3}(\.\d{3})+$/.test(value);
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Display only: "R$ 1.234,56" (with a regular space). */
/** What every amount shows when "Esconder valores" is on. */
export const HIDDEN_MONEY = 'R$ •••••';

export function formatBRL(cents: Cents): string {
  assertCents(cents);
  // Division happens only at display time; the result never feeds a calculation.
  return brl.format(cents / 100).replace(/\u00a0/g, ' ');
}

/** Value for an edit field, e.g. 123456 -> "1234,56". */
export function centsToInput(cents: Cents): string {
  assertCents(cents);
  const abs = Math.abs(cents);
  const reais = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, '0');
  return `${cents < 0 ? '-' : ''}${reais},${rest}`;
}

/**
 * Splits a total into n installments that add up exactly to the total.
 * The leftover cents go to the first installment: 10000 in 3 -> [3334, 3333, 3333].
 */
export function splitCents(total: Cents, parts: number): Cents[] {
  assertCents(total, 'total');
  if (!Number.isInteger(parts) || parts < 1) throw new RangeError('parcelas precisa ser >= 1');
  const base = Math.floor(total / parts);
  const remainder = total - base * parts;
  return Array.from({ length: parts }, (_, i) => (i === 0 ? base + remainder : base));
}

export function sumCents(values: readonly Cents[]): Cents {
  return values.reduce((acc, v) => acc + v, 0);
}

/** Integer percentage, rounded down: 420 of 500 -> 84. */
export function percentOf(part: Cents, whole: Cents): number {
  if (whole <= 0) return 0;
  return Math.floor((part * 100) / whole);
}

/** R$ 999.999,99: the most the number pad takes, enough for a household expense. */
export const MAX_TYPED_CENTS: Cents = 99_999_999;

/** Number pad entry: each number pushes the others to the left, so 5, 0, 0, 0 is R$ 50,00. */
export function appendDigit(cents: Cents, digit: number): Cents {
  const next = cents * 10 + digit;
  return next > MAX_TYPED_CENTS ? cents : next;
}

export function removeLastDigit(cents: Cents): Cents {
  return Math.floor(cents / 10);
}
