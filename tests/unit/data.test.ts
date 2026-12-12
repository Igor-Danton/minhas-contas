import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { createBackup, describeSummary, parseBackup, serializeBackup } from '../../src/data/backup';
import { initialSnapshot, loadData } from '../../src/data/bootstrap';
import { transactionsToCsv } from '../../src/data/csv';
import { billsToIcs, billsFingerprint } from '../../src/data/ics';
import { IdbRepository } from '../../src/data/idb';
import { MemoryRepository } from '../../src/data/memory';
import { migrateSnapshot, NewerDataError } from '../../src/data/migrations';
import { buildDemoSnapshot } from '../../src/demo/seed';
import { bill, card, emptySnapshot, tx } from './fixtures';

import { COLLECTIONS } from '../../src/data/schema';
import type { Snapshot } from '../../src/domain/types';

/** IndexedDB returns items ordered by key; identical data means same items, in any order. */
function normalized(snapshot: Snapshot): Snapshot {
  const copy = structuredClone(snapshot);
  for (const c of COLLECTIONS)
    (copy[c] as { id: string }[]).sort((a, b) => a.id.localeCompare(b.id));
  return copy;
}

let dbCounter = 0;
const freshDb = () => new IdbRepository(`test-db-${++dbCounter}`);

describe('IndexedDB repository', () => {
  it('creates initial data on first run and loads it back', async () => {
    const repo = freshDb();
    const first = await loadData(repo);
    expect(first.categories.length).toBeGreaterThan(10);
    expect(normalized(await loadData(repo))).toEqual(normalized(first));
  });

  it('writes single items', async () => {
    const repo = freshDb();
    await loadData(repo);
    const item = tx({ amountCents: 5000, date: '2026-03-10', categoryId: 'farmacia' });
    await repo.put('transactions', item);
    await repo.put('transactions', { ...item, amountCents: 6000 });
    const loaded = await repo.load();
    expect(loaded?.transactions).toEqual([{ ...item, amountCents: 6000 }]);
  });
});

describe('backup ida e volta (critério 3.5)', () => {
  it('a backup from one device restores identical data on another', async () => {
    const phone = freshDb();
    const original = buildDemoSnapshot(new Date('2026-03-15T12:00:00'));
    await phone.replaceAll(original);

    const fromPhone = await loadData(phone);
    const file = serializeBackup(
      createBackup(fromPhone, '1.0.0', new Date('2026-03-15T12:00:00Z')),
    );

    const otherBrowser = freshDb();
    const parsed = parseBackup(file);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    await otherBrowser.replaceAll(parsed.snapshot);
    const restored = await loadData(otherBrowser);

    const originalSettings = { ...original.settings };
    delete originalSettings.pinHash;
    delete originalSettings.pinSalt;
    expect(normalized(restored)).toEqual(normalized({ ...original, settings: originalSettings }));
  });

  it('removes the PIN from the file', () => {
    const snapshot = emptySnapshot();
    snapshot.settings.pinHash = 'hash';
    snapshot.settings.pinSalt = 'salt';
    const backup = createBackup(snapshot, '1.0.0', new Date());
    expect(backup.data.settings.pinHash).toBeUndefined();
    expect(snapshot.settings.pinHash).toBe('hash');
  });

  it('summarizes the copy before restoring', () => {
    const snapshot = emptySnapshot({
      transactions: [
        tx({ amountCents: 100, date: '2026-01-01' }),
        tx({ amountCents: 100, date: '2026-01-02', deletedAt: 'x' }),
      ],
      bills: [bill({ name: 'Luz', amountCents: 100, dueDay: 1 })],
      cards: [card()],
    });
    const parsed = parseBackup(
      serializeBackup(createBackup(snapshot, '1.2.3', new Date('2026-01-03T00:00:00Z'))),
    );
    expect(parsed.ok && describeSummary(parsed.summary)).toBe(
      '1 lançamento, 1 conta, 1 cartão, 0 rendas fixas',
    );
  });

  it('rejects files that are not a backup, with a clear message', () => {
    expect(parseBackup('not json')).toMatchObject({ ok: false });
    expect(parseBackup('{"app":"other"}')).toMatchObject({
      ok: false,
      error: expect.stringContaining('não é uma cópia'),
    });
    expect(
      parseBackup(JSON.stringify({ app: 'minhas-contas', data: { schemaVersion: 1 } })),
    ).toMatchObject({ ok: false });
  });
});

describe('migrations', () => {
  it('runs each step in order and stamps the version', () => {
    const steps = {
      1: (d: Record<string, unknown>) => ({
        ...d,
        cards: (d.cards as object[]).map((c) => ({ ...c, color: 'azul' })),
      }),
      2: (d: Record<string, unknown>) => ({ ...d, note: 'v3' }),
    };
    const v1 = { ...initialSnapshot(), cards: [card()] };
    const migrated = migrateSnapshot(v1, steps, 3) as unknown as Record<string, unknown>;
    expect(migrated.schemaVersion).toBe(3);
    expect(migrated.note).toBe('v3');
    expect((migrated.cards as { color: string }[])[0]?.color).toBe('azul');
    expect(v1.schemaVersion).toBe(1); // input untouched
  });

  it('never loses data when a step is missing: it fails loudly instead', () => {
    expect(() => migrateSnapshot({ ...initialSnapshot() }, {}, 2)).toThrow(/Falta a migração/);
  });

  it('refuses data from a newer app version', () => {
    expect(() => migrateSnapshot({ ...initialSnapshot(), schemaVersion: 99 })).toThrow(
      NewerDataError,
    );
  });

  it('migrates stored data on open without losing records', async () => {
    const repo = new MemoryRepository({
      ...initialSnapshot(),
      schemaVersion: 1,
      transactions: [tx({ amountCents: 1, date: '2026-01-01' })],
    });
    const loaded = await loadData(repo);
    expect(loaded.transactions).toHaveLength(1);
  });
});

describe('exports', () => {
  it('CSV uses ; and decimal comma', () => {
    const csv = transactionsToCsv(
      emptySnapshot({
        transactions: [
          tx({
            amountCents: 123456,
            date: '2026-03-10',
            description: 'Remédio; pressão',
            categoryId: 'farmacia',
          }),
        ],
      }),
    );
    expect(csv.startsWith('﻿Data;Tipo;')).toBe(true);
    expect(csv).toContain('10/03/2026;Saída;"Remédio; pressão";Farmácia;1234,56;Dinheiro;;');
  });

  it('calendar file has a monthly event with alarms for each active bill', () => {
    const bills = [
      bill({ name: 'Luz', amountCents: 18000, dueDay: 10 }),
      bill({ name: 'Antiga', amountCents: 1, dueDay: 1, active: false }),
    ];
    const ics = billsToIcs(bills, '2026-03-12', new Date('2026-03-12T10:00:00Z'));
    expect(ics).toContain('DTSTART;VALUE=DATE:20260410');
    expect(ics).toContain('RRULE:FREQ=MONTHLY;BYMONTHDAY=10');
    expect(ics).toContain('SUMMARY:Pagar Luz');
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(2);
    expect(ics).not.toContain('Antiga');
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });

  it('calendar file escapes text as RFC 5545 requires', () => {
    const ics = billsToIcs(
      [bill({ name: 'Luz; água, gás', amountCents: 100, dueDay: 5 })],
      '2026-03-12',
      new Date('2026-03-12T10:00:00Z'),
    );
    expect(ics).toContain('SUMMARY:Pagar Luz\\; água\\, gás');
  });

  it('fingerprint changes when a bill changes', () => {
    const luz = bill({ name: 'Luz', amountCents: 18000, dueDay: 10 });
    expect(billsFingerprint([luz])).not.toBe(billsFingerprint([{ ...luz, dueDay: 11 }]));
  });
});
