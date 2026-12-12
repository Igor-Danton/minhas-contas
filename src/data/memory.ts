import type { Settings, Snapshot } from '../domain/types';
import type { Repository } from './repository';
import { COLLECTIONS, type Collection, type CollectionItem } from './schema';

/** Keeps data only in memory. Used by tests and by the support "view only" mode. */
export class MemoryRepository implements Repository {
  private data: Snapshot | null;

  constructor(initial: Snapshot | null = null) {
    this.data = initial ? structuredClone(initial) : null;
  }

  async load(): Promise<Snapshot | null> {
    return this.data ? structuredClone(this.data) : null;
  }

  async put<C extends Collection>(collection: C, item: CollectionItem<C>): Promise<void> {
    await this.putMany(collection, [item]);
  }

  async putMany<C extends Collection>(collection: C, items: CollectionItem<C>[]): Promise<void> {
    const data = this.require();
    const list = data[collection] as CollectionItem<C>[];
    for (const item of items) {
      const index = list.findIndex((x) => x.id === item.id);
      if (index >= 0) list[index] = structuredClone(item);
      else list.push(structuredClone(item));
    }
  }

  async remove(collection: Collection, id: string): Promise<void> {
    const data = this.require();
    (data[collection] as { id: string }[]) = (data[collection] as { id: string }[]).filter(
      (x) => x.id !== id,
    );
  }

  async saveSettings(settings: Settings): Promise<void> {
    this.require().settings = structuredClone(settings);
  }

  async replaceAll(snapshot: Snapshot): Promise<void> {
    this.data = structuredClone(snapshot);
  }

  private require(): Snapshot {
    if (!this.data) {
      this.data = {
        schemaVersion: 0,
        settings: {} as Settings,
        ...Object.fromEntries(COLLECTIONS.map((c) => [c, []])),
      } as unknown as Snapshot;
    }
    return this.data;
  }
}
