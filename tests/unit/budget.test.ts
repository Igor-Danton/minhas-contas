import { describe, expect, it } from 'vitest';
import { netIncomeFor, suggestLimits } from '../../src/domain/budget';
import { LIMIT_WEIGHTS } from '../../src/rules/rules.config';
import { emptySnapshot, pension } from './fixtures';

describe('suggestLimits', () => {
  it('accepting fills every weighted category and never exceeds net income', () => {
    const net = 234567;
    const limits = suggestLimits(net, LIMIT_WEIGHTS);
    expect([...limits.keys()].sort()).toEqual(Object.keys(LIMIT_WEIGHTS).sort());
    expect(limits.get('farmacia')).toBe(23400);
    for (const cents of limits.values()) expect(cents % 100).toBe(0);
    const total = [...limits.values()].reduce((a, b) => a + b, 0);
    expect(total).toBeLessThanOrEqual(net);
  });

  it('weights sum to 85', () => {
    expect(Object.values(LIMIT_WEIGHTS).reduce((a, b) => a + b, 0)).toBe(85);
  });

  it('zero net gives empty map', () => {
    expect(suggestLimits(0, LIMIT_WEIGHTS).size).toBe(0);
  });
});

describe('netIncomeFor', () => {
  it('sums net of incomes that pay in the month', () => {
    const s = emptySnapshot({
      incomes: [pension({ grossCents: 300000, deductions: [{ name: 'x', amountCents: 50000 }] })],
    });
    expect(netIncomeFor(s, '2026-12')).toBe(250000);
    expect(netIncomeFor(emptySnapshot(), '2026-12')).toBe(0);
  });

  it('net income for the suggestion ignores the 13th', () => {
    const snapshot = emptySnapshot({
      incomes: [
        pension({ grossCents: 200000, deductions: [] }),
        pension({ type: 'thirteenth', grossCents: 100000, months: [12], deductions: [] }),
      ],
    });
    expect(netIncomeFor(snapshot, '2026-12')).toBe(200000);
  });
});
