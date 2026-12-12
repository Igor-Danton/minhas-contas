import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  dateInMonth,
  diffDays,
  formatDateBR,
  formatMonthBR,
  isISODate,
  monthDiff,
  parseDateBR,
  relativeDayLabel,
} from '../../src/domain/dates';

describe('dates', () => {
  it('adds months across years', () => {
    expect(addMonths('2026-11', 3)).toBe('2027-02');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(monthDiff('2026-11', '2027-02')).toBe(3);
  });

  it('clamps days the month does not have', () => {
    expect(dateInMonth('2026-02', 31)).toBe('2026-02-28');
    expect(dateInMonth('2028-02', 30)).toBe('2028-02-29');
    expect(dateInMonth('2026-04', 31)).toBe('2026-04-30');
  });

  it('counts days without timezone surprises', () => {
    expect(diffDays('2026-12-30', '2027-01-02')).toBe(3);
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });

  it('formats and parses dd/mm/aaaa', () => {
    expect(formatDateBR('2026-12-05')).toBe('05/12/2026');
    expect(parseDateBR('5/12/2026')).toBe('2026-12-05');
    expect(parseDateBR('31/02/2026')).toBeNull();
    expect(isISODate('2026-13-01')).toBe(false);
    expect(formatMonthBR('2026-03')).toBe('março de 2026');
  });

  it('gives friendly relative labels', () => {
    expect(relativeDayLabel('2026-03-10', '2026-03-10')).toBe('hoje');
    expect(relativeDayLabel('2026-03-11', '2026-03-10')).toBe('amanhã');
    expect(relativeDayLabel('2026-03-13', '2026-03-10')).toBe('em 3 dias');
    expect(relativeDayLabel('2026-03-08', '2026-03-10')).toBe('há 2 dias');
  });
});
