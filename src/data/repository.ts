import type { Settings, Snapshot } from '../domain/types';
import type { Collection, CollectionItem } from './schema';

/**
 * Storage port. The app keeps the whole snapshot in memory (it is small) and writes
 * each change through this interface. Two implementations: IndexedDB (normal use)
 * and memory (tests and support/view mode).
 */
export interface Repository {
  /** Null when nothing was ever saved (first run). */
  load(): Promise<Snapshot | null>;
  put<C extends Collection>(collection: C, item: CollectionItem<C>): Promise<void>;
  putMany<C extends Collection>(collection: C, items: CollectionItem<C>[]): Promise<void>;
  remove(collection: Collection, id: string): Promise<void>;
  saveSettings(settings: Settings): Promise<void>;
  /** Replaces everything atomically (first run, restore, migration). */
  replaceAll(snapshot: Snapshot): Promise<void>;
}
