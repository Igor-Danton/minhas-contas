import { useState } from 'preact/hooks';
import { categoriesByUse } from '../../domain/categories';
import { invoiceMonthFor } from '../../domain/card';
import { formatDateBR, formatMonthBR, isISODate } from '../../domain/dates';
import { isHeavy, worstMonthWith } from '../../domain/debts';
import { formatBRL, splitCents, type Cents } from '../../domain/money';
import type { Id, PaymentMethod, Transaction, TransactionType } from '../../domain/types';
import {
  addTransaction,
  currentMonth,
  deleteTransaction,
  discardTransaction,
  showToast,
  snapshot,
  today,
  updateTransaction,
} from '../../state/store';
import { fill } from '../../rules/engine';
import { RULES } from '../../rules/rules.config';
import { AmountPad } from '../components/AmountPad';
import { CategoryGrid } from '../components/CategoryGrid';
import { Choices } from '../components/Choices';
import type { IconName } from '../components/icons';
import { Sheet } from './Sheet';
import { closeSheet, confirmAction } from './state';

interface Props {
  type: TransactionType;
  tx?: Transaction;
  /** "Anotar compra no cartão" opens the sheet with the card already chosen. */
  card?: Id;
}

const METHODS: { value: PaymentMethod; label: string; icon: IconName }[] = [
  { value: 'cash', label: 'Dinheiro', icon: 'cash' },
  { value: 'pix', label: 'Pix', icon: 'phone' },
  { value: 'debit', label: 'Débito', icon: 'bank' },
  { value: 'card', label: 'Cartão de crédito', icon: 'card' },
];

const AMOUNT_MISSING = 'Toque nos números para digitar o valor.';

/**
 * "Gastei" and "Recebi": the amount on a number pad, the category, and the button. Description,
 * date and payment method wait under "Mais opções".
 */
export function TransactionSheet({ type, tx, card: presetCard }: Props) {
  const s = snapshot.value;
  const [categories] = useState(() =>
    categoriesByUse(s.categories, s.transactions, type, today.value),
  );
  const cards = s.cards.filter((c) => !c.deletedAt);
  const isExpense = type === 'expense';

  const [cents, setCents] = useState<Cents>(tx?.amountCents ?? 0);
  const [description, setDescription] = useState(tx?.description ?? '');
  const [categoryId, setCategoryId] = useState(tx?.categoryId ?? categories[0]?.id ?? 'outros');
  const [date, setDate] = useState(tx?.date ?? today.value);
  const [method, setMethod] = useState<PaymentMethod>(
    tx?.method ?? (presetCard ? 'card' : isExpense ? 'cash' : 'pix'),
  );
  const [cardId, setCardId] = useState(tx?.cardId ?? presetCard ?? cards[0]?.id ?? '');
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
    if (cents <= 0) {
      setError(AMOUNT_MISSING);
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
      const item = addTransaction(data);
      const what = isExpense ? 'Gasto anotado' : 'Recebimento anotado';
      showToast(`${what}: ${formatBRL(cents)} em ${category?.name ?? 'Outros'}.`, () => {
        discardTransaction(item.id);
        showToast(
          isExpense ? 'Pronto, o gasto foi desfeito.' : 'Pronto, o recebimento foi desfeito.',
        );
      });
    }
    closeSheet();
  };

  return (
    <Sheet title={title}>
      <form class="stack" onSubmit={save} noValidate>
        <AmountPad
          id="tx-amount"
          label={isExpense ? 'Quanto você gastou?' : 'Quanto você recebeu?'}
          cents={cents}
          onChange={(v) => {
            setCents(v);
            if (tried) setError(v > 0 ? null : AMOUNT_MISSING);
          }}
          error={tried && cents <= 0 ? error : null}
        />
        <CategoryGrid
          categories={categories}
          value={categoryId}
          onChange={setCategoryId}
          label={isExpense ? 'Com o quê?' : 'De onde veio?'}
          firstCount={6}
        />

        <details
          class="more"
          open={!!presetCard || (!!tx && (tx.method === 'card' || tx.date !== today.value))}
        >
          <summary>Mais opções (descrição, data{isExpense ? ' e forma de pagamento' : ''})</summary>
          <div class="stack">
            <div class="field">
              <label for="tx-desc">Descrição (se quiser)</label>
              <input
                id="tx-desc"
                class="input"
                maxLength={60}
                placeholder={isExpense ? 'Ex.: remédio da pressão' : 'Ex.: presente da filha'}
                value={description}
                onInput={(e) => setDescription((e.currentTarget as HTMLInputElement).value)}
              />
            </div>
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
        {tried && error && cents > 0 && (
          <p class="error" role="alert">
            {error}
          </p>
        )}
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
        <div class="sheet-footer">
          <button type="submit" class="btn btn-primary btn-block btn-lg">
            {tx ? 'Guardar alterações' : isExpense ? 'Anotar gasto' : 'Anotar recebimento'}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
