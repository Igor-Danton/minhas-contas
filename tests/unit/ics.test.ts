import { describe, expect, it } from 'vitest';
import { activeBills, billsFingerprint, billsToIcs } from '../../src/data/ics';
import { bill } from './fixtures';

const now = new Date('2026-12-13T12:00:00Z');
const debt = bill({
  name: 'Crediário',
  amountCents: 18200,
  dueDay: 10,
  startMonth: '2026-12',
  installments: { total: 10, first: 4 },
});

describe('calendar export of debts', () => {
  it('ends the recurrence on the due day of the last installment', () => {
    // 7 installments from 2026-12: the last one is 2027-06.
    const ics = billsToIcs([debt], '2026-12-13', now);
    expect(ics).toContain('RRULE:FREQ=MONTHLY;BYMONTHDAY=10;UNTIL=20270610');
  });

  it('leaves a plain bill without an end', () => {
    const ics = billsToIcs([bill({ name: 'Luz', amountCents: 100, dueDay: 5 })], '2026-12-13', now);
    expect(ics).toContain('RRULE:FREQ=MONTHLY;BYMONTHDAY=5\r\n');
    expect(ics).not.toContain('UNTIL');
  });

  it('skips debts whose last installment is before this month', () => {
    const finished = bill({
      name: 'Velha',
      amountCents: 100,
      dueDay: 10,
      startMonth: '2026-01',
      installments: { total: 3, first: 1 },
    });
    expect(activeBills([finished, debt], '2026-12-13')).toEqual([debt]);
    expect(billsToIcs([finished], '2026-12-13', now)).not.toContain('Velha');
  });

  it('skips a debt whose last due date already passed this month', () => {
    const lastOne = { ...debt, installments: { total: 10, first: 10 } };
    expect(billsToIcs([lastOne], '2026-12-13', now)).not.toContain('BEGIN:VEVENT');
  });

  it('keeps the last reminder when the due day becomes the last day of the month', () => {
    // Due day 30 uses BYMONTHDAY=-1; the last installment (2027-03) falls on 03-31.
    const late = {
      ...debt,
      dueDay: 30,
      startMonth: '2026-12',
      installments: { total: 4, first: 1 },
    };
    const ics = billsToIcs([late], '2026-12-13', now);
    expect(ics).toContain('RRULE:FREQ=MONTHLY;BYMONTHDAY=-1;UNTIL=20270331');
  });

  it('keeps the fingerprint of plain bills as it was before V2', () => {
    const plain = bill({ id: 'luz', name: 'Luz', amountCents: 100, dueDay: 5 });
    expect(billsFingerprint([plain])).toBe('luz|Luz|5|100');
  });

  it('fingerprint changes with the installments', () => {
    const changed = { ...debt, installments: { total: 12, first: 4 } };
    expect(billsFingerprint([changed])).not.toBe(billsFingerprint([debt]));
  });
});
