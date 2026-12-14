import { batch, computed, signal } from '@preact/signals';
import { initialSnapshot, loadData } from '../data/bootstrap';
import { MemoryRepository } from '../data/memory';
import type { Repository } from '../data/repository';
import type { BillView } from '../domain/bills';
import { diffDays, monthOf, todayISO, type ISODate } from '../domain/dates';
import { goalBalance } from '../domain/goals';
import { dueIncomeTransactions } from '../domain/incomes';
import type { Cents } from '../domain/money';
import { monthSummary } from '../domain/summary';
import type {
  Goal,
  GoalMovement,
  Bill,
  BillOccurrence,
  Card,
  Features,
  Id,
  Income,
  Settings,
  Snapshot,
  Transaction,
} from '../domain/types';
import { evaluateAlerts } from '../rules/engine';
import { RULES } from '../rules/rules.config';

/** Soft-deleted items are removed for good after this many days. */
const PURGE_AFTER_DAYS = 30;

export const snapshot = signal<Snapshot>(initialSnapshot());
export const ready = signal(false);
export const loadError = signal<string | null>(null);
export const today = signal<ISODate>(todayISO());
export const unlocked = signal(false);

/** Support/demo mode: data lives only in memory and nothing is saved on this device. */
export const viewMode = signal<null | { label: string }>(null);

export interface ToastState {
  message: string;
  undo?: () => void;
}
export const toast = signal<ToastState | null>(null);

export const currentMonth = computed(() => monthOf(today.value));
export const settings = computed(() => snapshot.value.settings);
export const summary = computed(() =>
  monthSummary(snapshot.value, currentMonth.value, today.value),
);
export const alerts = computed(() =>
  evaluateAlerts(snapshot.value, today.value, RULES, summary.value),
);

let repo: Repository = new MemoryRepository();
let mainRepo: Repository | null = null;
let mainSnapshot: Snapshot | null = null;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const newId = (): Id => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

export function showToast(message: string, undo?: () => void) {
  clearTimeout(toastTimer);
  toast.value = { message, undo };
  toastTimer = setTimeout(() => (toast.value = null), undo ? 8000 : 4000);
}

function saveFailed(error: unknown) {
  console.error(error);
  showToast('Não consegui guardar a última mudança. Feche e abra o app de novo.');
}

/** Updates the screen at once, then writes to storage in the background. */
function commit(next: Snapshot, write: (r: Repository) => Promise<unknown>) {
  snapshot.value = next;
  write(repo).catch(saveFailed);
}

export async function initStore(repository: Repository) {
  repo = repository;
  mainRepo = repository;
  try {
    const loaded = await loadData(repository);
    batch(() => {
      snapshot.value = loaded;
      unlocked.value = !loaded.settings.pinHash;
    });
    purgeOldDeleted();
    recordDueIncomes();
  } catch (error) {
    console.error(error);
    loadError.value = error instanceof Error ? error.message : 'Não foi possível abrir os dados.';
  } finally {
    ready.value = true;
  }
}

/** Called when the app comes back to the screen: the day may have changed. */
export function refreshToday() {
  const now = todayISO();
  if (now !== today.value) today.value = now;
  recordDueIncomes();
}

export function recordDueIncomes() {
  const s = snapshot.value;
  const created = dueIncomeTransactions(s.incomes, s.transactions, today.value, newId, nowIso());
  if (created.length === 0) return;
  commit({ ...s, transactions: [...s.transactions, ...created] }, (r) =>
    r.putMany('transactions', created),
  );
}

function purgeOldDeleted() {
  const s = snapshot.value;
  const old = (item: { deletedAt?: string }) =>
    !!item.deletedAt && diffDays(item.deletedAt.slice(0, 10), today.value) > PURGE_AFTER_DAYS;
  const doomed = s.transactions.filter(old);
  if (doomed.length === 0) return;
  commit({ ...s, transactions: s.transactions.filter((t) => !old(t)) }, async (r) => {
    for (const t of doomed) await r.remove('transactions', t.id);
  });
}

// ---------- Transactions ----------

export type TransactionInput = Omit<Transaction, 'id' | 'createdAt'>;

export function addTransaction(input: TransactionInput): Transaction {
  const item: Transaction = { ...input, id: newId(), createdAt: nowIso() };
  const s = snapshot.value;
  commit({ ...s, transactions: [...s.transactions, item] }, (r) => r.put('transactions', item));
  return item;
}

/** "Desfazer" right after "Anotar": the entry goes away without a second message to undo. */
export function discardTransaction(id: Id) {
  const current = snapshot.value.transactions.find((t) => t.id === id);
  if (current) updateTransaction({ ...current, deletedAt: nowIso() });
}

export function updateTransaction(item: Transaction) {
  const s = snapshot.value;
  commit({ ...s, transactions: s.transactions.map((t) => (t.id === item.id ? item : t)) }, (r) =>
    r.put('transactions', item),
  );
}

export function deleteTransaction(id: Id) {
  const current = snapshot.value.transactions.find((t) => t.id === id);
  if (!current) return;
  updateTransaction({ ...current, deletedAt: nowIso() });
  // A bill payment that is deleted makes the bill open again.
  const occurrence = snapshot.value.billOccurrences.find((o) => o.transactionId === id);
  if (occurrence)
    saveOccurrence({
      ...occurrence,
      paidAt: undefined,
      paidCents: undefined,
      transactionId: undefined,
    });
  showToast('Lançamento apagado.', () => {
    updateTransaction(current);
    if (occurrence) saveOccurrence(occurrence);
    showToast('Pronto, voltou como estava.');
  });
}

// ---------- Bills ----------

function saveOccurrence(occurrence: BillOccurrence) {
  const s = snapshot.value;
  const exists = s.billOccurrences.some((o) => o.id === occurrence.id);
  commit(
    {
      ...s,
      billOccurrences: exists
        ? s.billOccurrences.map((o) => (o.id === occurrence.id ? occurrence : o))
        : [...s.billOccurrences, occurrence],
    },
    (r) => r.put('billOccurrences', occurrence),
  );
}

export function payBill(view: BillView, paidCents: Cents, date: ISODate = today.value) {
  const payment = addTransaction({
    type: 'expense',
    amountCents: paidCents,
    description: view.bill.name,
    categoryId: view.bill.categoryId,
    date,
    method: 'pix',
  });
  saveOccurrence({
    id: view.occurrence?.id ?? newId(),
    billId: view.bill.id,
    month: view.month,
    expectedCents: view.occurrence?.expectedCents ?? view.bill.amountCents,
    paidCents,
    paidAt: date,
    transactionId: payment.id,
  });
  // Variable bills (luz, água): next month's estimate becomes the last real value.
  if (view.bill.kind === 'variable' && paidCents !== view.bill.amountCents) {
    saveBill({ ...view.bill, amountCents: paidCents });
  }
  showToast(`${view.bill.name} marcada como paga.`, () => unpayBill(view.bill.id, view.month));
}

export function unpayBill(billId: Id, month: string) {
  const s = snapshot.value;
  const occurrence = s.billOccurrences.find((o) => o.billId === billId && o.month === month);
  if (!occurrence) return;
  const payment = s.transactions.find((t) => t.id === occurrence.transactionId);
  if (payment) updateTransaction({ ...payment, deletedAt: nowIso() });
  saveOccurrence({
    ...occurrence,
    paidAt: undefined,
    paidCents: undefined,
    transactionId: undefined,
  });
  showToast('Pagamento desfeito. A conta voltou para "a pagar".');
}

export function saveBill(bill: Bill) {
  const s = snapshot.value;
  const exists = s.bills.some((b) => b.id === bill.id);
  commit(
    {
      ...s,
      bills: exists ? s.bills.map((b) => (b.id === bill.id ? bill : b)) : [...s.bills, bill],
    },
    (r) => r.put('bills', bill),
  );
}

export function deleteBill(id: Id) {
  const current = snapshot.value.bills.find((b) => b.id === id);
  if (!current) return;
  saveBill({ ...current, deletedAt: nowIso() });
  showToast(`Conta "${current.name}" apagada.`, () => {
    saveBill(current);
    showToast('Pronto, a conta voltou.');
  });
}

// ---------- Cards ----------

export function saveCard(card: Card) {
  const s = snapshot.value;
  const exists = s.cards.some((c) => c.id === card.id);
  commit(
    {
      ...s,
      cards: exists ? s.cards.map((c) => (c.id === card.id ? card : c)) : [...s.cards, card],
    },
    (r) => r.put('cards', card),
  );
}

export function deleteCard(id: Id) {
  const current = snapshot.value.cards.find((c) => c.id === id);
  if (!current) return;
  saveCard({ ...current, deletedAt: nowIso() });
  showToast(`${current.nickname} apagado.`, () => {
    saveCard(current);
    showToast('Pronto, o cartão voltou.');
  });
}

// ---------- Incomes ----------

export function saveIncome(income: Income) {
  const s = snapshot.value;
  const exists = s.incomes.some((i) => i.id === income.id);
  commit(
    {
      ...s,
      incomes: exists
        ? s.incomes.map((i) => (i.id === income.id ? income : i))
        : [...s.incomes, income],
    },
    (r) => r.put('incomes', income),
  );
  recordDueIncomes();
}

export function deleteIncome(id: Id) {
  const current = snapshot.value.incomes.find((i) => i.id === id);
  if (!current) return;
  saveIncome({ ...current, deletedAt: nowIso() });
  showToast(`"${current.name}" apagada.`, () => {
    saveIncome(current);
    showToast('Pronto, voltou.');
  });
}

// ---------- Categories and settings ----------

export function setCategoryLimit(categoryId: Id, cents: Cents | undefined) {
  const s = snapshot.value;
  const category = s.categories.find((c) => c.id === categoryId);
  if (!category) return;
  const updated = { ...category, monthlyLimitCents: cents };
  commit({ ...s, categories: s.categories.map((c) => (c.id === categoryId ? updated : c)) }, (r) =>
    r.put('categories', updated),
  );
}

/** Sets every suggested limit in one write, so a single "Desfazer" restores them all. */
export function applyLimits(limits: Map<Id, Cents>) {
  const s = snapshot.value;
  const before = s.categories.filter((c) => limits.has(c.id));
  if (before.length === 0) return;
  const after = before.map((c) => ({ ...c, monthlyLimitCents: limits.get(c.id) }));
  const replace = (items: typeof before) => {
    const byId = new Map(items.map((c) => [c.id, c]));
    return snapshot.value.categories.map((c) => byId.get(c.id) ?? c);
  };
  commit({ ...s, categories: replace(after) }, (r) => r.putMany('categories', after));
  showToast('Limites atualizados.', () =>
    commit({ ...snapshot.value, categories: replace(before) }, (r) =>
      r.putMany('categories', before),
    ),
  );
}

// ---------- Goals ----------

export function saveGoal(goal: Goal) {
  const s = snapshot.value;
  const exists = s.goals.some((g) => g.id === goal.id);
  commit(
    {
      ...s,
      goals: exists ? s.goals.map((g) => (g.id === goal.id ? goal : g)) : [...s.goals, goal],
    },
    (r) => r.put('goals', goal),
  );
}

/** Positive = "guardei", negative = "usei". Refuses to take out more than the balance. */
export function moveToGoal(goalId: Id, cents: Cents): 'ok' | 'not-enough' {
  const s = snapshot.value;
  if (cents === 0 || !s.goals.some((g) => g.id === goalId && !g.deletedAt)) return 'not-enough';
  if (goalBalance(s.goalMovements, goalId) + cents < 0) return 'not-enough';
  const movement: GoalMovement = { id: newId(), goalId, amountCents: cents, date: today.value };
  commit({ ...s, goalMovements: [...s.goalMovements, movement] }, (r) =>
    r.put('goalMovements', movement),
  );
  showToast(cents > 0 ? 'Guardado na meta.' : 'Retirado da meta.', () => {
    const now = snapshot.value;
    commit({ ...now, goalMovements: now.goalMovements.filter((m) => m.id !== movement.id) }, (r) =>
      r.remove('goalMovements', movement.id),
    );
  });
  return 'ok';
}

/**
 * Objectives only. Money still saved goes back to this month's Sobrou through a negative
 * movement dated today, so past months never change. One write, one undo.
 */
export function deleteGoal(id: Id) {
  const s = snapshot.value;
  const goal = s.goals.find((g) => g.id === id);
  if (!goal || goal.kind === 'reserve') return;
  const balance = goalBalance(s.goalMovements, id);
  const movement: GoalMovement | null =
    balance > 0 ? { id: newId(), goalId: id, amountCents: -balance, date: today.value } : null;
  const deleted: Goal = { ...goal, deletedAt: nowIso() };
  commit(
    {
      ...s,
      goals: s.goals.map((g) => (g.id === id ? deleted : g)),
      goalMovements: movement ? [...s.goalMovements, movement] : s.goalMovements,
    },
    async (r) => {
      await r.put('goals', deleted);
      if (movement) await r.put('goalMovements', movement);
    },
  );
  showToast(`Meta "${goal.name}" apagada.`, () => {
    const now = snapshot.value;
    commit(
      {
        ...now,
        goals: now.goals.map((g) => (g.id === id ? goal : g)),
        goalMovements: movement
          ? now.goalMovements.filter((m) => m.id !== movement.id)
          : now.goalMovements,
      },
      async (r) => {
        await r.put('goals', goal);
        if (movement) await r.remove('goalMovements', movement.id);
      },
    );
  });
}

export function updateSettings(patch: Partial<Settings>) {
  const s = snapshot.value;
  const next = { ...s.settings, ...patch };
  for (const key of Object.keys(patch) as (keyof Settings)[]) {
    if (patch[key] === undefined) delete next[key];
  }
  commit({ ...s, settings: next }, (r) => r.saveSettings(next));
}

export function setFeature(key: keyof Features, on: boolean) {
  updateSettings({ features: { ...snapshot.value.settings.features, [key]: on } });
}

// ---------- Backup, restore and view mode ----------

export async function restoreSnapshot(restored: Snapshot) {
  const keep = snapshot.value.settings;
  const next: Snapshot = {
    ...restored,
    // The PIN and backup date belong to this phone, not to the copy.
    settings: {
      ...restored.settings,
      pinHash: keep.pinHash,
      pinSalt: keep.pinSalt,
      lastBackupAt: keep.lastBackupAt,
      tutorialDone: true,
    },
  };
  snapshot.value = next;
  await repo.replaceAll(next);
  recordDueIncomes();
}

export function enterViewMode(data: Snapshot, label: string) {
  if (!viewMode.value) {
    mainSnapshot = snapshot.value;
  }
  repo = new MemoryRepository(data);
  batch(() => {
    snapshot.value = {
      ...data,
      settings: { ...data.settings, tutorialDone: true, pinHash: undefined, pinSalt: undefined },
    };
    viewMode.value = { label };
  });
}

export function exitViewMode() {
  if (!viewMode.value || !mainRepo || !mainSnapshot) return;
  repo = mainRepo;
  batch(() => {
    snapshot.value = mainSnapshot as Snapshot;
    viewMode.value = null;
  });
  mainSnapshot = null;
}
