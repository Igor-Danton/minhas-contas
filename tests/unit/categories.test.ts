import { describe, expect, it } from 'vitest';
import { categoriesByUse, DEFAULT_CATEGORIES } from '../../src/domain/categories';
import { tx } from './fixtures';

describe('categoriesByUse', () => {
  it('keeps the usual order when nothing was written down yet', () => {
    const ids = categoriesByUse(DEFAULT_CATEGORIES, [], 'expense', '2026-12-14').map((c) => c.id);
    expect(ids.slice(0, 3)).toEqual(['farmacia', 'mercado', 'saude']);
  });

  it('brings the most used categories of the last 90 days to the front', () => {
    const transactions = [
      tx({ amountCents: 100, date: '2026-12-01', categoryId: 'transporte' }),
      tx({ amountCents: 100, date: '2026-12-02', categoryId: 'transporte' }),
      tx({ amountCents: 100, date: '2026-11-20', categoryId: 'casa' }),
      // too old, deleted, or an income: not counted
      tx({ amountCents: 100, date: '2026-08-01', categoryId: 'lazer' }),
      tx({ amountCents: 100, date: '2026-12-03', categoryId: 'roupas', deletedAt: '2026-12-03' }),
      tx({ amountCents: 100, date: '2026-12-03', categoryId: 'familia', type: 'income' }),
    ];
    const ids = categoriesByUse(DEFAULT_CATEGORIES, transactions, 'expense', '2026-12-14').map(
      (c) => c.id,
    );
    expect(ids.slice(0, 4)).toEqual(['transporte', 'casa', 'farmacia', 'mercado']);
    expect(ids).toHaveLength(14);
  });
});
