import { upcomingAndOverdue } from '../domain/bills';
import { findCategory } from '../domain/categories';
import { ceilPercent, debtLoad, isHeavy } from '../domain/debts';
import {
  formatDateBR,
  formatMonthBR,
  monthOf,
  relativeDayLabel,
  type ISODate,
} from '../domain/dates';
import { formatBRL, HIDDEN_MONEY, percentOf, type Cents } from '../domain/money';
import {
  categoryAverage,
  monthSummary,
  spendingByCategory,
  type MonthSummary,
} from '../domain/summary';
import type { Snapshot } from '../domain/types';
import { RULES, type RulesConfig } from './rules.config';

export type AlertLevel = 'info' | 'warning' | 'danger';

export interface Alert {
  /** Stable id, e.g. "bill-overdue:<billId>:<month>". */
  id: string;
  rule: keyof RulesConfig;
  level: AlertLevel;
  title: string;
  reason: string;
  suggestion: string;
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`);
}

/** Single place where amounts enter alert text, so "Esconder valores" hides them here too. */
type Money = (cents: Cents) => string;

const moneyFormatter = (snapshot: Snapshot) => (cents: Cents) =>
  snapshot.settings.hideValues ? HIDDEN_MONEY : formatBRL(cents);

const levelOrder: Record<AlertLevel, number> = { danger: 0, warning: 1, info: 2 };

/** Local, deterministic and explainable: same data and date always give the same alerts. */
export function evaluateAlerts(
  snapshot: Snapshot,
  today: ISODate,
  config: RulesConfig = RULES,
  summary: MonthSummary = monthSummary(snapshot, monthOf(today), today),
): Alert[] {
  const money = moneyFormatter(snapshot);
  const alerts: Alert[] = [
    ...billDueAlerts(snapshot, today, config, money),
    ...categoryLimitAlerts(snapshot, today, config, money),
    ...aboveAverageAlerts(snapshot, today, config, money),
    ...invoiceHighAlerts(summary, config, money),
    ...projectedNegativeAlerts(summary, config, money),
    ...debtLoadAlerts(snapshot, today, config, money),
  ];
  return alerts.sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);
}

function billDueAlerts(
  snapshot: Snapshot,
  today: ISODate,
  config: RulesConfig,
  money: Money,
): Alert[] {
  const rule = config.billDue;
  if (!rule.enabled) return [];
  return upcomingAndOverdue(snapshot, today, rule.daysAhead).map((view) => {
    const values = {
      bill: view.bill.name,
      amount: money(view.amountCents),
      date: formatDateBR(view.dueDate),
      when: relativeDayLabel(view.dueDate, today),
    };
    const overdue = view.status === 'overdue';
    const title = overdue
      ? rule.titleOverdue
      : view.status === 'today'
        ? rule.titleToday
        : rule.titleSoon;
    return {
      id: `bill-${overdue ? 'overdue' : 'due'}:${view.bill.id}:${view.month}`,
      rule: 'billDue' as const,
      level: overdue ? 'danger' : 'warning',
      title: fill(title, values),
      reason: fill(overdue ? rule.reasonOverdue : rule.reasonSoon, values),
      suggestion: overdue ? rule.suggestionOverdue : rule.suggestionSoon,
    };
  });
}

function categoryLimitAlerts(
  snapshot: Snapshot,
  today: ISODate,
  config: RulesConfig,
  money: Money,
): Alert[] {
  const rule = config.categoryLimit;
  if (!rule.enabled) return [];
  const month = monthOf(today);
  const spending = spendingByCategory(snapshot, month);
  const alerts: Alert[] = [];
  for (const category of snapshot.categories) {
    const limit = category.monthlyLimitCents;
    if (!limit || limit <= 0) continue;
    const spent = spending.get(category.id) ?? 0;
    const percent = percentOf(spent, limit);
    if (percent < rule.warnAtPercent) continue;
    const level = percent >= 100 ? 'danger' : 'warning';
    const values = {
      category: category.name.toLowerCase(),
      spent: money(spent),
      limit: money(limit),
      percent: String(percent),
    };
    alerts.push({
      id: `category-limit:${category.id}:${month}`,
      rule: 'categoryLimit',
      level,
      title: fill(rule.title[level], { ...values, category: category.name }),
      reason: fill(rule.reason, values),
      suggestion: fill(rule.suggestion[level], values),
    });
  }
  return alerts;
}

function aboveAverageAlerts(
  snapshot: Snapshot,
  today: ISODate,
  config: RulesConfig,
  money: Money,
): Alert[] {
  const rule = config.aboveAverage;
  if (!rule.enabled) return [];
  const month = monthOf(today);
  const alerts: Alert[] = [];
  for (const [categoryId, spent] of spendingByCategory(snapshot, month)) {
    if (spent < rule.minSpentCents) continue;
    const { averageCents, monthsWithData } = categoryAverage(
      snapshot,
      categoryId,
      month,
      rule.lookbackMonths,
    );
    if (monthsWithData < rule.minMonthsWithData || averageCents <= 0) continue;
    if (spent * 100 <= averageCents * rule.factorPercent) continue;
    const category = findCategory(snapshot.categories, categoryId);
    const values = {
      category: category.name.toLowerCase(),
      spent: money(spent),
      average: money(averageCents),
    };
    alerts.push({
      id: `above-average:${categoryId}:${month}`,
      rule: 'aboveAverage',
      level: 'info',
      title: fill(rule.title, { ...values, category: category.name }),
      reason: fill(rule.reason, values),
      suggestion: rule.suggestion,
    });
  }
  return alerts;
}

function invoiceHighAlerts(summary: MonthSummary, config: RulesConfig, money: Money): Alert[] {
  const rule = config.invoiceHigh;
  const income = summary.incomeCents + summary.pendingIncomeCents;
  if (!rule.enabled || income <= 0 || summary.invoiceCents <= 0) return [];
  if (summary.invoiceCents * 100 <= income * rule.maxPercentOfIncome) return [];
  const values = {
    month: formatMonthBR(summary.month),
    invoice: money(summary.invoiceCents),
    percent: String(percentOf(summary.invoiceCents, income)),
    income: money(income),
  };
  return [
    {
      id: `invoice-high:${summary.month}`,
      rule: 'invoiceHigh',
      level: 'warning',
      title: rule.title,
      reason: fill(rule.reason, values),
      suggestion: rule.suggestion,
    },
  ];
}

function debtLoadAlerts(
  snapshot: Snapshot,
  today: ISODate,
  config: RulesConfig,
  money: Money,
): Alert[] {
  const rule = config.debtLoad;
  if (!rule.enabled || !snapshot.settings.features.debts) return [];
  const month = monthOf(today);
  const { committedCents, grossCents } = debtLoad(snapshot, month);
  if (!isHeavy(committedCents, grossCents)) return [];
  const values = {
    committed: money(committedCents),
    percent: String(ceilPercent(committedCents, grossCents)),
    gross: money(grossCents),
  };
  return [
    {
      id: `debt-load:${month}`,
      rule: 'debtLoad',
      level: 'warning',
      title: rule.title,
      reason: fill(rule.reason, values),
      suggestion: rule.suggestion,
    },
  ];
}

function projectedNegativeAlerts(
  summary: MonthSummary,
  config: RulesConfig,
  money: Money,
): Alert[] {
  const rule = config.projectedNegative;
  if (!rule.enabled || summary.projectedCents >= 0) return [];
  const values = {
    remaining: money(summary.bills.remainingCents),
    missing: money(-summary.projectedCents),
  };
  return [
    {
      id: `projected-negative:${summary.month}`,
      rule: 'projectedNegative',
      level: 'danger',
      title: rule.title,
      reason: fill(rule.reason, values),
      suggestion: rule.suggestion,
    },
  ];
}
