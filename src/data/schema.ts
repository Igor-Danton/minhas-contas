import type { Snapshot } from '../domain/types';

/**
 * Bump this when the shape of stored data changes, and add the matching function
 * to `migrations` in migrations.ts. Never remove or rename a store without migrating it.
 */
export const CURRENT_SCHEMA_VERSION = 1;

export const DB_NAME = 'minhas-contas';

export const COLLECTIONS = [
  'categories',
  'bills',
  'billOccurrences',
  'incomes',
  'transactions',
  'cards',
] as const;
export type Collection = (typeof COLLECTIONS)[number];

export type CollectionItem<C extends Collection> = Snapshot[C][number];

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Structural check of a snapshot (used when importing a backup file). */
export function validateSnapshot(value: unknown): string | null {
  if (!isObject(value)) return 'O arquivo não tem dados do Minhas Contas.';
  if (typeof value.schemaVersion !== 'number') return 'O arquivo não informa a versão dos dados.';
  if (!isObject(value.settings)) return 'O arquivo está incompleto (ajustes).';
  for (const name of COLLECTIONS) {
    const list = value[name];
    if (!Array.isArray(list)) return `O arquivo está incompleto (${name}).`;
    if (!list.every((item) => isObject(item) && typeof item.id === 'string')) {
      return `O arquivo tem itens inválidos (${name}).`;
    }
  }
  return null;
}
