import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Settings, Snapshot } from '../domain/types';
import type { Repository } from './repository';
import { COLLECTIONS, DB_NAME, type Collection, type CollectionItem } from './schema';

interface MetaRecord {
  key: 'settings' | 'schemaVersion';
  value: unknown;
}

interface AppDB extends DBSchema {
  meta: { key: string; value: MetaRecord };
  categories: { key: string; value: Snapshot['categories'][number] };
  bills: { key: string; value: Snapshot['bills'][number] };
  billOccurrences: { key: string; value: Snapshot['billOccurrences'][number] };
  incomes: { key: string; value: Snapshot['incomes'][number] };
  transactions: { key: string; value: Snapshot['transactions'][number] };
  cards: { key: string; value: Snapshot['cards'][number] };
  goals: { key: string; value: Snapshot['goals'][number] };
  goalMovements: { key: string; value: Snapshot['goalMovements'][number] };
}

/**
 * IndexedDB structure version. Separate from the data schemaVersion: this one only
 * changes when stores or indexes are added. Upgrades only ever add, never delete.
 */
const DB_STRUCTURE_VERSION = 2;

const V1_COLLECTIONS = COLLECTIONS.filter((c) => c !== 'goals' && c !== 'goalMovements');

export class IdbRepository implements Repository {
  private dbPromise: Promise<IDBPDatabase<AppDB>>;

  constructor(name: string = DB_NAME) {
    this.dbPromise = openDB<AppDB>(name, DB_STRUCTURE_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('meta', { keyPath: 'key' });
          for (const collection of V1_COLLECTIONS)
            db.createObjectStore(collection, { keyPath: 'id' });
        }
        if (oldVersion < 2) {
          db.createObjectStore('goals', { keyPath: 'id' });
          db.createObjectStore('goalMovements', { keyPath: 'id' });
        }
      },
    });
  }

  async load(): Promise<Snapshot | null> {
    const db = await this.dbPromise;
    const tx = db.transaction(['meta', ...COLLECTIONS], 'readonly');
    const version = await tx.objectStore('meta').get('schemaVersion');
    if (!version) return null;
    const settings = await tx.objectStore('meta').get('settings');
    const [categories, bills, billOccurrences, incomes, transactions, cards, goals, goalMovements] =
      await Promise.all(COLLECTIONS.map((c) => tx.objectStore(c).getAll()));
    await tx.done;
    return {
      schemaVersion: version.value as number,
      settings: settings?.value as Settings,
      categories: categories as Snapshot['categories'],
      bills: bills as Snapshot['bills'],
      billOccurrences: billOccurrences as Snapshot['billOccurrences'],
      incomes: incomes as Snapshot['incomes'],
      transactions: transactions as Snapshot['transactions'],
      cards: cards as Snapshot['cards'],
      goals: goals as Snapshot['goals'],
      goalMovements: goalMovements as Snapshot['goalMovements'],
    };
  }

  async put<C extends Collection>(collection: C, item: CollectionItem<C>): Promise<void> {
    const db = await this.dbPromise;
    // Generic store names are not narrowed by idb's types; the item shape is checked by CollectionItem<C>.
    await db.put(collection as 'cards', item as AppDB['cards']['value']);
  }

  async putMany<C extends Collection>(collection: C, items: CollectionItem<C>[]): Promise<void> {
    const db = await this.dbPromise;
    const tx = db.transaction(collection as 'cards', 'readwrite');
    await Promise.all([
      ...items.map((item) => tx.store.put(item as AppDB['cards']['value'])),
      tx.done,
    ]);
  }

  async remove(collection: Collection, id: string): Promise<void> {
    const db = await this.dbPromise;
    await db.delete(collection as 'cards', id);
  }

  async saveSettings(settings: Settings): Promise<void> {
    const db = await this.dbPromise;
    await db.put('meta', { key: 'settings', value: settings });
  }

  async replaceAll(snapshot: Snapshot): Promise<void> {
    const db = await this.dbPromise;
    const tx = db.transaction(['meta', ...COLLECTIONS], 'readwrite');
    const writes: Promise<unknown>[] = [];
    for (const collection of COLLECTIONS) {
      const store = tx.objectStore(collection as 'cards');
      writes.push(store.clear());
      for (const item of snapshot[collection])
        writes.push(store.put(item as AppDB['cards']['value']));
    }
    writes.push(tx.objectStore('meta').put({ key: 'settings', value: snapshot.settings }));
    writes.push(
      tx.objectStore('meta').put({ key: 'schemaVersion', value: snapshot.schemaVersion }),
    );
    await Promise.all([...writes, tx.done]);
  }

  async close(): Promise<void> {
    (await this.dbPromise).close();
  }
}
