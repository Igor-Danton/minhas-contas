import { useState } from 'preact/hooks';
import { sortedCategories } from '../../domain/categories';
import { invoiceMonthFor } from '../../domain/card';
import { formatDateBR, formatMonthBR, isISODate } from '../../domain/dates';
import { isHeavy, worstMonthWith } from '../../domain/debts';
import { formatBRL, splitCents, type Cents } from '../../domain/money';
import type { PaymentMethod, Transaction, TransactionType } from '../../domain/types';
import {
  addTransaction,
  currentMonth,
  deleteTransaction,
  showToast,
  snapshot,
  today,
  updateTransaction,
} from '../../state/store';
import { fill } from '../../rules/engine';
import { RULES } from '../../rules/rules.config';
import { CategoryGrid } from '../components/CategoryGrid';
import { Choices } from '../components/Choices';
import { MoneyInput } from '../components/MoneyInput';
import type { IconName } from '../components/icons';
import { Sheet } from './Sheet';
import { closeSheet, confirmAction } from './state';

interface Props {
  type: TransactionType;
  tx?: Transaction;
}

const METHODS: { value: PaymentMethod; label: string; icon: IconName }[] = [
  { value: 'cash', label: 'Dinheiro', icon: 'cash' },
  { value: 'pix', label: 'Pix', icon: 'phone' },
  { value: 'debit', label: 'Débito', icon: 'bank' },
  { value: 'card', label: 'Cartão de crédito', icon: 'card' },
];

/** "Gastei" and "Recebi": at most 3 visible fields; date and payment method under "Mais opções". */
export function TransactionSheet({ type, tx }: Props) {
  const s = snapshot.value;
  const categories = sortedCategories(s.categories, type);
  const cards = s.cards.filter((c) => !c.deletedAt);
  const isExpense = type === 'expense';

  const [cents, setCents] = useState<Cents | null>(tx?.amountCents ?? null);
  const [description, setDescription] = useState(tx?.description ?? '');
  const [categoryId, setCategoryId] = useState(tx?.categoryId ?? categories[0]?.id ?? 'outros');
  const [date, setDate] = useState(tx?.date ?? today.value);
  const [method, setMethod] = useState<PaymentMethod>(tx?.method ?? (isExpense ? 'cash' : 'pix'));
  const [cardId, setCardId] = useState(tx?.cardId ?? cards[0]?.id ?? '');
  const [installments, setInstallments] = useState(tx?.installments ?? 1);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  const usingCard = isExpense && method === 'card';
  const card = cards.find((c) => c.id === cardId);
  const heavy =
    s.settings.features.debts && !tx && usingCard && card && cents && installments > 1
      ? worstMonthWith(s, currentMonth.value, {
          monthlyCents: Math.max(...splitCents(cents, installments)),
          months: installments,
          startMonth: invoiceMonthFor(date, card),
        })
      : null;
  const debtWarning =
    heavy && isHeavy(heavy.committedCents, heavy.grossCents)
      ? fill(RULES.debtLoad.newDebtWarning, {
          month: formatMonthBR(heavy.month),
          percent: String(heavy.percent),
        })
      : null;
  const title = tx
    ? isExpense
      ? 'Mudar gasto'
      : 'Mudar recebimento'
    : isExpense
      ? 'Gastei'
      : 'Recebi';

  const save = (e: Event) => {
    e.preventDefault();
    setTried(true);
    if (cents === null) {
      setError('Digite o valor, por exemplo 50,00');
      document.getElementById('tx-amount')?.focus();
      return;
    }
    if (!isISODate(date)) {
      setError('Escolha a data.');
      return;
    }
    if (usingCard && !cardId) {
      setError('Cadastre um cartão em "Cartão" antes de lançar compras no crédito.');
      return;
    }
    const category = categories.find((c) => c.id === categoryId);
    const data = {
      type,
      amountCents: cents,
      description: description.trim() || category?.name || (isExpense ? 'Gasto' : 'Entrada'),
      categoryId,
      date,
      method: isExpense ? method : 'pix',
      cardId: usingCard ? cardId : undefined,
      installments: usingCard ? installments : undefined,
    } satisfies Partial<Transaction>;
    if (tx) {
      updateTransaction({ ...tx, ...data });
      showToast('Alterações guardadas.');
    } else {
      addTransaction(data);
      const what = isExpense ? 'Gasto' : 'Recebimento';
      showToast(`${what} de ${formatBRL(cents)} anotado.`);
    }
    closeSheet();
  };

  return (
    <Sheet title={title}>
      <form class="stack" onSubmit={save} noValidate>
        <MoneyInput
          id="tx-amount"
          label={isExpense ? 'Quanto você gastou?' : 'Quanto você recebeu?'}
          initialCents={tx?.amountCents}
          onChange={(v) => {
            setCents(v);
            if (tried) setError(v === null ? 'Digite o valor, por exemplo 50,00' : null);
          }}
          error={tried ? error : null}
          autoFocus={!tx}
        />
        <div class="field">
          <label for="tx-desc">{isExpense ? 'Com o quê?' : 'De onde veio?'}</label>
          <input
            id="tx-desc"
            class="input"
            maxLength={60}
            placeholder={isExpense ? 'Ex.: remédio da pressão' : 'Ex.: presente da filha'}
            value={description}
            onInput={(e) => setDescription((e.currentTarget as HTMLInputElement).value)}
          />
        </div>
        <CategoryGrid categories={categories} value={categoryId} onChange={setCategoryId} />

        <details class="more" open={!!tx && (tx.method === 'card' || tx.date !== today.value)}>
          <summary>Mais opções (data{isExpense ? ' e forma de pagamento' : ''})</summary>
          <div class="stack">
            <div class="field">
              <label for="tx-date">Data</label>
              <input
                id="tx-date"
                type="date"
                class="input"
                value={date}
                max="2099-12-31"
                onInput={(e) => setDate((e.currentTarget as HTMLInputElement).value)}
              />
              <span class="hint">{isISODate(date) ? formatDateBR(date) : 'Escolha um dia'}</span>
            </div>
            {isExpense && (
              <Choices
                id="tx-method"
                label="Como pagou?"
                options={METHODS}
                value={method}
                onChange={setMethod}
              />
            )}
            {usingCard && cards.length === 0 && (
              <p class="alert alert-warning">
                Você ainda não tem cartão cadastrado. Cadastre na aba "Cartão".
              </p>
            )}
            {usingCard && cards.length > 1 && (
              <Choices
                id="tx-card"
                label="Qual cartão?"
                options={cards.map((c) => ({ value: c.id, label: c.nickname, icon: 'card' }))}
                value={cardId}
                onChange={setCardId}
              />
            )}
            {usingCard && cards.length > 0 && (
              <div class="field">
                <label for="tx-installments">Em quantas vezes?</label>
                <select
                  id="tx-installments"
                  class="input"
                  value={installments}
                  onChange={(e) =>
                    setInstallments(Number((e.currentTarget as HTMLSelectElement).value))
                  }
                >
                  {Array.from({ length: 24 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n === 1
                        ? 'À vista (1 vez)'
                        : `${n} vezes${cents ? ` de ${formatBRL(splitCents(cents, n)[n - 1] ?? 0)}` : ''}`}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </details>

        {debtWarning && (
          <p class="alert alert-warning" role="status">
            {debtWarning}
          </p>
        )}
        {tried && error && cents !== null && (
          <p class="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" class="btn btn-primary btn-block">
          {tx ? 'Guardar alterações' : isExpense ? 'Anotar gasto' : 'Anotar recebimento'}
        </button>
        {tx && (
          <button
            type="button"
            class="btn btn-danger btn-block"
            onClick={() =>
              confirmAction({
                title: 'Apagar este lançamento?',
                message: `${tx.description}, ${formatBRL(tx.amountCents)}, em ${formatDateBR(tx.date)}. Você poderá desfazer logo depois.`,
                confirmLabel: 'Sim, apagar',
                danger: true,
                onConfirm: () => deleteTransaction(tx.id),
              })
            }
          >
            Apagar lançamento
          </button>
        )}
      </form>
    </Sheet>
  );
}
