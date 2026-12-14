/**
 * Every threshold and every sentence of the warnings lives here, so they can be adjusted
 * without touching the engine. Tone: warm, practical, no blame.
 * Placeholders in {braces} are filled by the engine with already-formatted values.
 */
export const RULES = {
  categoryLimit: {
    enabled: true,
    warnAtPercent: 80,
    title: {
      warning: 'Atenção com {category}',
      danger: 'O limite de {category} acabou',
    },
    reason: 'Você já gastou {spent} de {limit} com {category} este mês ({percent}%).',
    suggestion: {
      warning: 'Que tal deixar as próximas compras de {category} para depois do dia do pagamento?',
      danger: 'Se der, segure novos gastos com {category} até o mês que vem.',
    },
  },
  billDue: {
    enabled: true,
    daysAhead: 3,
    titleSoon: '{bill} vence {when}',
    titleToday: '{bill} vence hoje',
    titleOverdue: '{bill} está atrasada',
    reasonSoon: 'A conta de {amount} vence em {date}.',
    reasonOverdue: 'A conta de {amount} venceu em {date}.',
    suggestionSoon: 'Separe o dinheiro e, quando pagar, toque em "Paguei".',
    suggestionOverdue: 'Pague assim que puder para evitar multa. Depois, toque em "Paguei".',
  },
  invoiceHigh: {
    enabled: true,
    maxPercentOfIncome: 30,
    title: 'A fatura do cartão está alta',
    reason: 'A fatura de {month} está em {invoice}, {percent}% do que você recebe ({income}).',
    suggestion: 'Evite novas compras no cartão este mês, principalmente parceladas.',
  },
  debtLoad: {
    enabled: true,
    maxPercentOfGross: 30,
    title: 'As prestações estão pesando',
    reason: 'Este mês são {committed} em prestações, {percent}% da sua aposentadoria ({gross}).',
    suggestion:
      'Antes de fazer uma compra parcelada ou um empréstimo novo, converse com alguém de confiança.',
    newDebtWarning:
      'Com essa compra, em {month} suas prestações chegam a {percent}% da aposentadoria.',
    newDebtWarningDebt:
      'Com essa dívida, em {month} suas prestações chegam a {percent}% da aposentadoria.',
  },
  aboveAverage: {
    enabled: true,
    /** Spending this month must exceed the average by this factor (150 = 50% above). */
    factorPercent: 150,
    lookbackMonths: 3,
    minMonthsWithData: 2,
    /** Ignore small amounts. */
    minSpentCents: 5000,
    title: 'Gasto com {category} acima do normal',
    reason:
      'Este mês você gastou {spent} com {category}. Nos meses anteriores, a média foi {average}.',
    suggestion: 'Vale conferir se teve alguma compra fora do comum.',
  },
  projectedNegative: {
    enabled: true,
    title: 'O dinheiro pode não dar até o fim do mês',
    reason: 'Somando as contas que faltam ({remaining}), devem faltar {missing} este mês.',
    suggestion: 'Veja se alguma conta pode esperar ou converse com alguém de confiança.',
  },
} as const;

/** Suggested monthly limit per category, as a percent of net income. Total 85; 15% stays free. */
export const LIMIT_WEIGHTS: Readonly<Record<string, number>> = {
  farmacia: 10,
  saude: 8,
  luz: 6,
  agua: 3,
  gas: 2,
  internet: 4,
  telefone: 3,
  casa: 4,
  mercado: 25,
  familia: 8,
  transporte: 5,
  lazer: 3,
  roupas: 2,
  outros: 2,
};

export type RulesConfig = typeof RULES;
