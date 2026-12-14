import { initialSnapshot } from '../data/bootstrap';
import {
  addMonths,
  dateInMonth,
  monthOf,
  todayISO,
  type ISODate,
  type YearMonth,
} from '../domain/dates';
import { dueIncomeTransactions } from '../domain/incomes';
import type {
  Bill,
  BillOccurrence,
  Card,
  Goal,
  GoalMovement,
  Income,
  Snapshot,
  Transaction,
} from '../domain/types';

/**
 * Demo mode: a fictitious retired person ("Dona Lurdes") with INSS pension, consignado,
 * one card with installments, a crediário, a reserve goal and the usual house bills. Deterministic for a given date.
 */
export function buildDemoSnapshot(now: Date = new Date()): Snapshot {
  let n = 0;
  const id = () => `demo-${++n}`;
  const today = todayISO(now);
  const month = monthOf(today);
  const start = addMonths(month, -3);
  const createdAt = now.toISOString();

  const snapshot = initialSnapshot();
  snapshot.settings.tutorialDone = true;
  snapshot.settings.features = { debts: true, reports: true, goals: true };
  const limit = (categoryId: string, cents: number) => {
    const category = snapshot.categories.find((c) => c.id === categoryId);
    if (category) category.monthlyLimitCents = cents;
  };
  limit('mercado', 60000);
  limit('farmacia', 35000);
  limit('lazer', 15000);

  const incomes: Income[] = [
    {
      id: id(),
      name: 'Aposentadoria INSS',
      type: 'pension',
      grossCents: 280000,
      payDay: 5,
      deductions: [
        {
          name: 'Empréstimo consignado',
          amountCents: 42000,
          untilMonth: addMonths(month, 20),
          totalInstallments: 84,
        },
      ],
      categoryId: 'aposentadoria',
      startMonth: start,
      active: true,
    },
    {
      id: id(),
      name: '13º salário',
      type: 'thirteenth',
      grossCents: 140000,
      payDay: 25,
      months: [8, 11],
      deductions: [],
      categoryId: 'decimo',
      startMonth: start,
      active: true,
    },
  ];

  const card: Card = {
    id: id(),
    nickname: 'Cartão azul',
    closingDay: 3,
    dueDay: 12,
    limitCents: 150000,
  };

  const bills: Bill[] = [
    {
      id: id(),
      name: 'Plano de saúde',
      amountCents: 65000,
      dueDay: 5,
      categoryId: 'saude',
      kind: 'fixed',
      active: true,
      startMonth: start,
    },
    {
      id: id(),
      name: 'Internet',
      amountCents: 9990,
      dueDay: 8,
      categoryId: 'internet',
      kind: 'fixed',
      active: true,
      startMonth: start,
    },
    {
      id: id(),
      name: 'Luz',
      amountCents: 18000,
      dueDay: 10,
      categoryId: 'luz',
      kind: 'variable',
      active: true,
      startMonth: start,
    },
    {
      id: id(),
      name: 'Telefone',
      amountCents: 4990,
      dueDay: 12,
      categoryId: 'telefone',
      kind: 'fixed',
      active: true,
      startMonth: start,
    },
    {
      id: id(),
      name: 'Água',
      amountCents: 9500,
      dueDay: 15,
      categoryId: 'agua',
      kind: 'variable',
      active: true,
      startMonth: start,
    },
    {
      id: id(),
      name: 'Gás',
      amountCents: 12000,
      dueDay: 20,
      categoryId: 'gas',
      kind: 'fixed',
      active: true,
      startMonth: start,
    },
    {
      id: id(),
      name: 'Crediário da sala',
      amountCents: 18000,
      dueDay: 18,
      categoryId: 'casa',
      kind: 'fixed',
      active: true,
      startMonth: month,
      installments: { total: 10, first: 4 },
      creditor: 'Loja Casa Bela',
    },
  ];

  const transactions: Transaction[] = [];
  const occurrences: BillOccurrence[] = [];
  const expense = (
    date: ISODate,
    amountCents: number,
    description: string,
    categoryId: string,
    extra: Partial<Transaction> = {},
  ) => {
    if (date > today) return;
    transactions.push({
      id: id(),
      type: 'expense',
      amountCents,
      description,
      categoryId,
      date,
      method: 'pix',
      createdAt,
      ...extra,
    });
  };
  const pay = (bill: Bill, m: YearMonth, paidCents: number) => {
    const date = dateInMonth(m, bill.dueDay - 1);
    if (date > today) return;
    const txId = id();
    transactions.push({
      id: txId,
      type: 'expense',
      amountCents: paidCents,
      description: bill.name,
      categoryId: bill.categoryId,
      date,
      method: 'pix',
      createdAt,
    });
    occurrences.push({
      id: id(),
      billId: bill.id,
      month: m,
      expectedCents: bill.amountCents,
      paidCents,
      paidAt: date,
      transactionId: txId,
    });
  };

  const variation = [0, 1230, -850];
  for (let i = 0; i <= 3; i++) {
    const m = addMonths(start, i);
    const isCurrent = m === month;
    bills.forEach((bill, index) => {
      if (bill.installments) return; // the crediário starts this month and is still open
      if (isCurrent && index > 2) return; // the rest of this month is still open
      pay(
        bill,
        m,
        bill.kind === 'variable'
          ? bill.amountCents + (variation[(i + index) % 3] ?? 0)
          : bill.amountCents,
      );
    });
    expense(dateInMonth(m, 6), 18740 + i * 1500, 'Mercado do mês', 'mercado');
    expense(dateInMonth(m, 18), 9320, 'Feira e padaria', 'mercado', { method: 'cash' });
    expense(dateInMonth(m, 7), 12890, 'Remédios de uso contínuo', 'farmacia');
    expense(dateInMonth(m, 22), 4590, 'Vitamina e curativo', 'farmacia', { method: 'debit' });
    expense(dateInMonth(m, 14), 20000, 'Ajuda para o neto', 'familia');
  }
  expense(dateInMonth(addMonths(month, -2), 9), 120000, 'Geladeira nova', 'casa', {
    method: 'card',
    cardId: card.id,
    installments: 6,
  });
  expense(dateInMonth(addMonths(month, -1), 20), 8990, 'Farmácia', 'farmacia', {
    method: 'card',
    cardId: card.id,
    installments: 1,
  });
  expense(dateInMonth(month, 1), 15900, 'Presente de aniversário', 'familia', {
    method: 'card',
    cardId: card.id,
    installments: 2,
  });

  transactions.push(...dueIncomeTransactions(incomes, transactions, today, id, createdAt));

  const reserve: Goal = {
    id: 'reserve',
    kind: 'reserve',
    name: 'Reserva de emergência',
    targetCents: 600000,
  };
  const goalMovements: GoalMovement[] = [
    {
      id: id(),
      goalId: reserve.id,
      amountCents: 50000,
      date: dateInMonth(addMonths(month, -2), 10),
    },
    {
      id: id(),
      goalId: reserve.id,
      amountCents: 30000,
      date: dateInMonth(addMonths(month, -1), 10),
    },
  ];

  return {
    ...snapshot,
    incomes,
    cards: [card],
    bills,
    billOccurrences: occurrences,
    transactions,
    goals: [reserve],
    goalMovements,
  };
}
