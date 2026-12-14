import { describe, expect, it } from 'vitest';
import {
  appendDigit,
  centsToInput,
  formatBRL,
  parseBRL,
  removeLastDigit,
  percentOf,
  splitCents,
  sumCents,
} from '../../src/domain/money';

describe('parseBRL', () => {
  it.each([
    ['50', 5000],
    ['50,5', 5050],
    ['50,50', 5050],
    ['0,99', 99],
    [',99', 99],
    ['1.234,56', 123456],
    ['R$ 1.234,56', 123456],
    ['1234,56', 123456],
    ['50.5', 5050],
    ['50.50', 5050],
    ['1.234', 123400],
    ['1.234.567', 123456700],
    [' 300 ', 30000],
  ])('"%s" -> %i centavos', (input, expected) => {
    expect(parseBRL(input)).toEqual({ ok: true, cents: expected });
  });

  it.each(['', 'abc', '-50', '50,555', '1,2,3', '1.23.4', '0', '0,00', '12a'])(
    'rejects "%s" with a helpful message',
    (input) => {
      const result = parseBRL(input);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toMatch(/valor|vírgula|maior|números/);
    },
  );

  it('explains what to type when empty', () => {
    expect(parseBRL('')).toEqual({ ok: false, error: 'Digite o valor, por exemplo 50,00' });
  });

  it('never uses float math (0,1 + 0,2 style cases are exact)', () => {
    const a = parseBRL('0,10');
    const b = parseBRL('0,20');
    expect(a.ok && b.ok && a.cents + b.cents).toBe(30);
  });
});

describe('formatBRL', () => {
  it('formats in Brazilian style', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56');
    expect(formatBRL(5)).toBe('R$ 0,05');
    expect(formatBRL(-4200)).toMatch(/-\s?R\$ 42,00/);
  });

  it('rejects non-integer amounts', () => {
    expect(() => formatBRL(10.5)).toThrow();
  });
});

describe('splitCents', () => {
  it('splits exactly, leftover in the first installment', () => {
    expect(splitCents(10000, 3)).toEqual([3334, 3333, 3333]);
    expect(splitCents(30000, 3)).toEqual([10000, 10000, 10000]);
    expect(splitCents(1, 2)).toEqual([1, 0]);
  });

  it('always sums back to the total', () => {
    for (const total of [1, 99, 10001, 123457]) {
      for (const parts of [1, 2, 3, 7, 12]) {
        expect(sumCents(splitCents(total, parts))).toBe(total);
      }
    }
  });
});

describe('helpers', () => {
  it('centsToInput', () => {
    expect(centsToInput(123456)).toBe('1234,56');
    expect(centsToInput(5)).toBe('0,05');
  });

  it('percentOf rounds down', () => {
    expect(percentOf(42000, 50000)).toBe(84);
    expect(percentOf(1, 0)).toBe(0);
  });
});

describe('number pad', () => {
  it('pushes each number in from the right, like a bank app', () => {
    const typed = [5, 0, 0, 0].reduce(appendDigit, 0);
    expect(typed).toBe(5000);
    expect(formatBRL(typed)).toBe('R$ 50,00');
  });

  it('erases the last number', () => {
    expect(removeLastDigit(5000)).toBe(500);
    expect(removeLastDigit(7)).toBe(0);
    expect(removeLastDigit(0)).toBe(0);
  });

  it('ignores numbers past R$ 999.999,99', () => {
    expect(appendDigit(99_999_999, 1)).toBe(99_999_999);
    expect(appendDigit(9_999_999, 9)).toBe(99_999_999);
  });
});
