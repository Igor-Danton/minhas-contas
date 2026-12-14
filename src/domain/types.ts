import type { Cents } from './money';
import type { ISODate, YearMonth } from './dates';

export type Id = string;

export type CategoryKind = 'expense' | 'income';

export interface Category {
  id: Id;
  name: string;
  icon: string;
  kind: CategoryKind;
  /** Display order in the category grid. */
  order: number;
  /** Simple monthly limit (edited in Ajustes). */
  monthlyLimitCents?: Cents;
}

export type BillKind = 'fixed' | 'variable';

/** A bill template: "Conta de luz, vence dia 10". Generates one occurrence per month. */
export interface Bill {
  id: Id;
  name: string;
  amountCents: Cents;
  dueDay: number;
  categoryId: Id;
  kind: BillKind;
  active: boolean;
  /** First month the bill exists. */
  startMonth: YearMonth;
  /** Manual debt: `first` is the installment number paid in `startMonth`. */
  installments?: { total: number; first: number };
  creditor?: string;
  interestMonthlyPct?: number;
  deletedAt?: string;
}

export interface BillOccurrence {
  id: Id;
  billId: Id;
  month: YearMonth;
  expectedCents: Cents;
  paidCents?: Cents;
  paidAt?: ISODate;
  transactionId?: Id;
}

export type IncomeType = 'pension' | 'thirteenth' | 'rent' | 'other';

export interface Deduction {
  name: string;
  amountCents: Cents;
  /** Last month the deduction applies (inclusive). Empty = no end. */
  untilMonth?: YearMonth;
  /** With `untilMonth`, gives "Parcela X de Y". */
  totalInstallments?: number;
}

/** Recurring income: aposentadoria/pensão, 13º, aluguel recebido. */
export interface Income {
  id: Id;
  name: string;
  type: IncomeType;
  grossCents: Cents;
  payDay: number;
  /** Months (1-12) when it is paid. Empty = every month. Used for the 13º. */
  months?: number[];
  deductions: Deduction[];
  categoryId: Id;
  startMonth: YearMonth;
  active: boolean;
  deletedAt?: string;
}

export type TransactionType = 'expense' | 'income';
export type PaymentMethod = 'cash' | 'pix' | 'debit' | 'card';

export interface Transaction {
  id: Id;
  type: TransactionType;
  amountCents: Cents;
  description: string;
  categoryId: Id;
  date: ISODate;
  method: PaymentMethod;
  cardId?: Id;
  /** Number of installments for card purchases (1 = à vista). */
  installments?: number;
  billOccurrenceId?: Id;
  incomeId?: Id;
  /** Month of the recurring income this transaction records (avoids duplicates). */
  incomeMonth?: YearMonth;
  /** For recurring income: gross value and total deductions, for display. */
  grossCents?: Cents;
  deductionsCents?: Cents;
  createdAt: string;
  deletedAt?: string;
}

export interface Card {
  id: Id;
  nickname: string;
  closingDay: number;
  dueDay: number;
  limitCents?: Cents;
  deletedAt?: string;
}

export type FontSize = 'normal' | 'large' | 'xlarge';
export type Theme = 'light' | 'dark' | 'system';

/** Optional V2 areas. Off means hidden and silent, never deleted. */
export interface Features {
  debts: boolean;
  reports: boolean;
  goals: boolean;
}

export interface Settings {
  fontSize: FontSize;
  highContrast: boolean;
  theme: Theme;
  hideValues: boolean;
  speech: boolean;
  pinHash?: string;
  pinSalt?: string;
  lastBackupAt?: string;
  tutorialDone: boolean;
  /** Bills fingerprint last exported to the phone calendar. */
  calendarExportHash?: string;
  features: Features;
}

export interface Goal {
  id: Id;
  name: string;
  kind: 'reserve' | 'objective';
  targetCents: Cents;
  dueMonth?: YearMonth;
  deletedAt?: string;
}

export interface GoalMovement {
  id: Id;
  goalId: Id;
  /** Positive = guardei, negative = usei. */
  amountCents: Cents;
  date: ISODate;
  deletedAt?: string;
}

export interface Snapshot {
  schemaVersion: number;
  settings: Settings;
  categories: Category[];
  bills: Bill[];
  billOccurrences: BillOccurrence[];
  incomes: Income[];
  transactions: Transaction[];
  cards: Card[];
  goals: Goal[];
  goalMovements: GoalMovement[];
}

export const DEFAULT_SETTINGS: Settings = {
  fontSize: 'large',
  highContrast: false,
  theme: 'light',
  hideValues: false,
  speech: false,
  tutorialDone: false,
  features: { debts: false, reports: false, goals: false },
};

export const alive = <T extends { deletedAt?: string }>(item: T): boolean => !item.deletedAt;
