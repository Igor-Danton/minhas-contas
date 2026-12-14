import { DEFAULT_CATEGORIES } from '../domain/categories';
import { DEFAULT_SETTINGS, type Snapshot } from '../domain/types';
import { migrateSnapshot } from './migrations';
import type { Repository } from './repository';
import { CURRENT_SCHEMA_VERSION } from './schema';

export function initialSnapshot(): Snapshot {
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
  };
}

/** Loads stored data, creating it on first run and migrating older versions in place. */
export async function loadData(repo: Repository): Promise<Snapshot> {
  const stored = await repo.load();
  if (!stored) {
    const fresh = initialSnapshot();
    await repo.replaceAll(fresh);
    return fresh;
  }
  if (stored.schemaVersion < CURRENT_SCHEMA_VERSION) {
    const migrated = migrateSnapshot(stored);
    await repo.replaceAll(migrated);
    return withDefaults(migrated);
  }
  return withDefaults(stored);
}

/** Settings added in newer versions get their default value. */
export function withDefaults(snapshot: Snapshot): Snapshot {
  return {
    ...snapshot,
    settings: {
      ...DEFAULT_SETTINGS,
      ...snapshot.settings,
      features: { ...DEFAULT_SETTINGS.features, ...snapshot.settings?.features },
    },
  };
}
