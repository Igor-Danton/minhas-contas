import { DEFAULT_CATEGORIES } from '../../src/domain/categories';
import {
  DEFAULT_SETTINGS,
  type Bill,
  type Card,
  type Income,
  type Snapshot,
  type Transaction,
} from '../../src/domain/types';
import { CURRENT_SCHEMA_VERSION } from '../../src/data/schema';

let counter = 0;
export const nextId = () => `id-${++counter}`;

export function emptySnapshot(overrides: Partial<Snapshot> = {}): Snapshot {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS, features: { ...DEFAULT_SETTINGS.features } },
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    bills: [],
    billOccurrences: [],
    incomes: [],
    transactions: [],
    cards: [],
    goals: [],
    goalMovements: [],
    ...overrides,
  };
}

export function tx(
  partial: Partial<Transaction> & Pick<Transaction, 'amountCents' | 'date'>,
): Transaction {
  return {
    id: nextId(),
    type: 'expense',
    description: 'teste',
    categoryId: 'outros',
    method: 'cash',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...partial,
  };
}

export function bill(partial: Partial<Bill> & Pick<Bill, 'name' | 'amountCents' | 'dueDay'>): Bill {
  return {
    id: nextId(),
    categoryId: 'luz',
    kind: 'fixed',
    active: true,
    startMonth: '2026-01',
    ...partial,
  };
}

export function card(partial: Partial<Card> = {}): Card {
  return { id: nextId(), nickname: 'Cartão azul', closingDay: 5, dueDay: 15, ...partial };
}

export function pension(partial: Partial<Income> = {}): Income {
  return {
    id: nextId(),
    name: 'Aposentadoria INSS',
    type: 'pension',
    grossCents: 300000,
    payDay: 5,
    deductions: [{ name: 'Consignado', amountCents: 45000 }],
    categoryId: 'aposentadoria',
    startMonth: '2026-01',
    active: true,
    ...partial,
  };
}
