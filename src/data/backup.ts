import type { Snapshot } from '../domain/types';
import { withDefaults } from './bootstrap';
import { migrateSnapshot } from './migrations';
import { isObject, validateSnapshot } from './schema';

/** After this many days without a copy, the app asks for a new one. */
export const BACKUP_EVERY_DAYS = 30;

export const BACKUP_APP_ID = 'minhas-contas';

export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  appVersion: string;
  exportedAt: string;
  schemaVersion: number;
  data: Snapshot;
}

export interface BackupSummary {
  transactions: number;
  bills: number;
  cards: number;
  incomes: number;
  goals: number;
  exportedAt: string;
  appVersion: string;
}

export type ParsedBackup =
  { ok: true; snapshot: Snapshot; summary: BackupSummary } | { ok: false; error: string };

/**
 * The PIN is removed from backups: it protects one phone, and restoring it elsewhere
 * would lock out whoever opens the copy (for example the support person).
 */
export function createBackup(snapshot: Snapshot, appVersion: string, now: Date): BackupFile {
  const data = structuredClone(snapshot);
  delete data.settings.pinHash;
  delete data.settings.pinSalt;
  return {
    app: BACKUP_APP_ID,
    appVersion,
    exportedAt: now.toISOString(),
    schemaVersion: snapshot.schemaVersion,
    data,
  };
}

export function serializeBackup(backup: BackupFile): string {
  return JSON.stringify(backup, null, 1);
}

export function backupFileName(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `minhas-contas-copia-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

export function summarize(
  snapshot: Snapshot,
  meta: { exportedAt: string; appVersion: string },
): BackupSummary {
  return {
    transactions: snapshot.transactions.filter((t) => !t.deletedAt).length,
    bills: snapshot.bills.filter((b) => !b.deletedAt).length,
    cards: snapshot.cards.filter((c) => !c.deletedAt).length,
    incomes: snapshot.incomes.filter((i) => !i.deletedAt).length,
    goals: snapshot.goals.filter((g) => !g.deletedAt).length,
    ...meta,
  };
}

/** "142 lançamentos, 18 contas, 1 cartão" */
export function describeSummary(summary: BackupSummary): string {
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const parts = [
    plural(summary.transactions, 'lançamento', 'lançamentos'),
    plural(summary.bills, 'conta', 'contas'),
    plural(summary.cards, 'cartão', 'cartões'),
    plural(summary.incomes, 'renda fixa', 'rendas fixas'),
  ];
  if (summary.goals > 0) parts.push(plural(summary.goals, 'meta', 'metas'));
  return parts.join(', ');
}

export function parseBackup(text: string): ParsedBackup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return {
      ok: false,
      error:
        'Este arquivo não é uma cópia do Minhas Contas. Escolha o arquivo .json que você recebeu.',
    };
  }
  if (!isObject(raw) || raw.app !== BACKUP_APP_ID || !isObject(raw.data)) {
    return {
      ok: false,
      error:
        'Este arquivo não é uma cópia do Minhas Contas. Escolha o arquivo .json que você recebeu.',
    };
  }
  const invalid = validateSnapshot(raw.data);
  if (invalid) return { ok: false, error: invalid };
  try {
    const snapshot = withDefaults(migrateSnapshot(raw.data));
    return {
      ok: true,
      snapshot,
      summary: summarize(snapshot, {
        exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '',
        appVersion: typeof raw.appVersion === 'string' ? raw.appVersion : '?',
      }),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Não foi possível ler a cópia.',
    };
  }
}
