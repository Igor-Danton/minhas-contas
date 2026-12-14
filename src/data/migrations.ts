import type { Snapshot } from '../domain/types';
import { CURRENT_SCHEMA_VERSION, isObject } from './schema';

/**
 * migrations[n] turns data of version n into version n + 1. Pure functions over plain data,
 * used both when IndexedDB opens with older data and when an old backup is restored.
 */
export type Migration = (data: Record<string, unknown>) => Record<string, unknown>;

export const migrations: Record<number, Migration> = {
  // v1 -> v2: goals, and the V2 feature switches (all off).
  1: (data) => ({
    ...data,
    goals: [],
    goalMovements: [],
    settings: {
      ...(data.settings as Record<string, unknown>),
      features: { debts: false, reports: false, goals: false },
    },
  }),
};

export class NewerDataError extends Error {
  constructor(version: number) {
    super(
      `Esta cópia foi feita numa versão mais nova do app (dados v${version}). Atualize o app e tente de novo.`,
    );
  }
}

export function migrateSnapshot(
  raw: unknown,
  steps: Record<number, Migration> = migrations,
  target: number = CURRENT_SCHEMA_VERSION,
): Snapshot {
  if (!isObject(raw) || typeof raw.schemaVersion !== 'number') {
    throw new Error('Dados sem versão: não é possível atualizar.');
  }
  if (raw.schemaVersion > target) throw new NewerDataError(raw.schemaVersion);
  let data: Record<string, unknown> = structuredClone(raw);
  for (let version = raw.schemaVersion; version < target; version++) {
    const step = steps[version];
    if (!step) throw new Error(`Falta a migração dos dados v${version} para v${version + 1}.`);
    data = { ...step(data), schemaVersion: version + 1 };
  }
  return data as unknown as Snapshot;
}
