import type { Snapshot } from '../domain/types';

/**
 * Bump this when the shape of stored data changes, and add the matching function
 * to `migrations` in migrations.ts. Never remove or rename a store without migrating it.
 */
export const CURRENT_SCHEMA_VERSION = 2;

export const DB_NAME = 'minhas-contas';

export const COLLECTIONS = [
  'categories',
  'bills',
  'billOccurrences',
  'incomes',
  'transactions',
  'cards',
  'goals',
  'goalMovements',
] as const;
export type Collection = (typeof COLLECTIONS)[number];

/** Collections that only exist from schema v2 on; older backups legitimately lack them. */
const V2_COLLECTIONS: readonly Collection[] = ['goals', 'goalMovements'];

export type CollectionItem<C extends Collection> = Snapshot[C][number];

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Structural check of a snapshot (used when importing a backup file). */
export function validateSnapshot(value: unknown): string | null {
  if (!isObject(value)) return 'O arquivo não tem dados do Minhas Contas.';
  if (typeof value.schemaVersion !== 'number') return 'O arquivo não informa a versão dos dados.';
  if (!isObject(value.settings)) return 'O arquivo está incompleto (ajustes).';
  const required =
    value.schemaVersion >= 2 ? COLLECTIONS : COLLECTIONS.filter((c) => !V2_COLLECTIONS.includes(c));
  for (const name of required) {
    const list = value[name];
    if (!Array.isArray(list)) return `O arquivo está incompleto (${name}).`;
    if (!list.every((item) => isObject(item) && typeof item.id === 'string')) {
      return `O arquivo tem itens inválidos (${name}).`;
    }
  }
  return null;
}
