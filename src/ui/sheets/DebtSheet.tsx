import { useState } from 'preact/hooks';
import { installmentNumber } from '../../domain/bills';
import { isHeavy, worstMonthWith } from '../../domain/debts';
import { addMonths, dayOf, formatMonthBR } from '../../domain/dates';
import type { Cents } from '../../domain/money';
import type { Id } from '../../domain/types';
import {
  currentMonth,
  deleteBill,
  newId,
  saveBill,
  showToast,
  snapshot,
  today,
} from '../../state/store';
import { fill } from '../../rules/engine';
import { RULES } from '../../rules/rules.config';
import { Choices } from '../components/Choices';
import { MoneyInput } from '../components/MoneyInput';
import { Sheet } from './Sheet';
import { closeSheet, confirmAction } from './state';

interface Errors {
  creditor?: string;
  amount?: string;
  current?: string;
  total?: string;
  interest?: string;
  paid?: string;
}

/** Whole number from a text field, or null when empty or not a whole number. */
function parseCount(text: string): number | null {
  const value = text.trim();
  return /^\d{1,3}$/.test(value) ? Number(value) : null;
}

/** "2,5" -> 2.5; empty is fine (optional field); anything else is an error. */
function parseInterest(text: string): { ok: true; value?: number } | { ok: false } {
  const value = text.trim();
  if (value === '') return { ok: true };
  if (!/^\d+([.,]\d{1,2})?$/.test(value)) return { ok: false };
  const parsed = Number(value.replace(',', '.'));
  return parsed <= 100 ? { ok: true, value: parsed } : { ok: false };
}

export function DebtSheet({ billId }: { billId?: Id }) {
  const s = snapshot.value;
  const bill = billId ? s.bills.find((b) => b.id === billId) : undefined;
  const month = currentMonth.value;
  const currentInstallment = bill ? installmentNumber(bill, month) : undefined;

  const [creditor, setCreditor] = useState(bill?.creditor ?? bill?.name ?? '');
  const [cents, setCents] = useState<Cents | null>(bill?.amountCents ?? null);
  const [current, setCurrent] = useState(currentInstallment ? String(currentInstallment) : '1');
  const [total, setTotal] = useState(bill?.installments ? String(bill.installments.total) : '');
  const [dueDay, setDueDay] = useState(bill?.dueDay ?? 10);
  const [interest, setInterest] = useState(
    bill?.interestMonthlyPct !== undefined ? String(bill.interestMonthlyPct).replace('.', ',') : '',
  );
  const [paidThisMonth, setPaidThisMonth] = useState<'yes' | 'no' | ''>('');
  const [errors, setErrors] = useState<Errors>({});

  const currentNumber = parseCount(current);
  const totalNumber = parseCount(total);
  const formValid =
    cents !== null &&
    currentNumber !== null &&
    totalNumber !== null &&
    currentNumber >= 1 &&
    totalNumber >= 1 &&
    currentNumber <= totalNumber;
  // Registered after this month's due day: she must say whether this month's installment is paid.
  const askPaid = !bill && dayOf(today.value) > dueDay;
  const alreadyPaid = askPaid && paidThisMonth === 'yes';
  const warning =
    formValid && !bill && !(alreadyPaid && currentNumber === totalNumber)
      ? worstMonthWith(s, month, {
          monthlyCents: cents,
          months: totalNumber - currentNumber + 1 - (alreadyPaid ? 1 : 0),
          startMonth: alreadyPaid ? addMonths(month, 1) : month,
        })
      : null;
  const heavy = warning && isHeavy(warning.committedCents, warning.grossCents) ? warning : null;

  const save = (e: Event) => {
    e.preventDefault();
    const interestResult = parseInterest(interest);
    const next: Errors = {
      creditor: creditor.trim() ? undefined : 'Escreva com quem é a dívida, por exemplo Loja Silva',
      amount: cents === null ? 'Digite o valor da parcela, por exemplo 182,00' : undefined,
      total:
        totalNumber === null || totalNumber < 1
          ? 'Digite quantas parcelas são, por exemplo 10.'
          : undefined,
      interest: interestResult.ok ? undefined : 'Digite os juros como 2,5 (ou deixe em branco).',
    };
    if (!next.total && (currentNumber === null || currentNumber < 1)) {
      next.current = 'Digite qual parcela é a deste mês, por exemplo 1.';
    } else if (!next.total && currentNumber! > totalNumber!) {
      next.current = 'A parcela deste mês não pode passar do total.';
    }
    if (askPaid && !next.total && !next.current) {
      if (paidThisMonth === '') next.paid = 'Escolha uma das opções.';
      else if (paidThisMonth === 'yes' && currentNumber === totalNumber) {
        next.paid = 'Essa dívida já foi paga. Não precisa cadastrar.';
      }
    }
    setErrors(next);
    if (Object.values(next).some(Boolean) || cents === null || !interestResult.ok) return;
    if (currentNumber === null || totalNumber === null) return;

    const unchanged = bill && currentNumber === currentInstallment;
    const paidAlready = askPaid && paidThisMonth === 'yes';
    const name = creditor.trim();
    saveBill({
      id: bill?.id ?? newId(),
      name,
      creditor: name,
      amountCents: cents,
      dueDay,
      kind: 'fixed',
      categoryId: bill?.categoryId ?? 'outros',
      active: true,
      startMonth: unchanged ? bill.startMonth : paidAlready ? addMonths(month, 1) : month,
      installments: {
        total: totalNumber,
        first: unchanged
          ? (bill.installments?.first ?? currentNumber)
          : paidAlready
            ? currentNumber + 1
            : currentNumber,
      },
      interestMonthlyPct: interestResult.value,
    });
    showToast(
      bill
        ? 'Dívida alterada.'
        : `Dívida "${name}" cadastrada. Ela aparece em Contas até a última parcela.`,
    );
    closeSheet();
  };

  return (
    <Sheet title={bill ? 'Mudar dívida' : 'Nova dívida'}>
      <form class="stack" onSubmit={save} noValidate>
        <div class="field">
          <label for="debt-creditor">Com quem é a dívida?</label>
          <input
            id="debt-creditor"
            class="input"
            maxLength={40}
            placeholder="Ex.: Crediário Loja Silva"
            value={creditor}
            autoFocus={!bill}
            aria-invalid={errors.creditor ? 'true' : undefined}
            onInput={(e) => setCreditor((e.currentTarget as HTMLInputElement).value)}
          />
          {errors.creditor && (
            <span class="error" role="alert">
              {errors.creditor}
            </span>
          )}
        </div>
        <MoneyInput
          id="debt-amount"
          label="Valor da parcela"
          initialCents={bill?.amountCents}
          onChange={setCents}
          error={errors.amount}
        />
        <div class="field">
          <label for="debt-current">Parcela deste mês</label>
          <input
            id="debt-current"
            class="input num"
            inputMode="numeric"
            maxLength={3}
            value={current}
            aria-invalid={errors.current ? 'true' : undefined}
            onInput={(e) => setCurrent((e.currentTarget as HTMLInputElement).value)}
          />
          {errors.current && (
            <span class="error" role="alert">
              {errors.current}
            </span>
          )}
        </div>
        <div class="field">
          <label for="debt-total">Total de parcelas</label>
          <input
            id="debt-total"
            class="input num"
            inputMode="numeric"
            maxLength={3}
            placeholder="Ex.: 10"
            value={total}
            aria-invalid={errors.total ? 'true' : undefined}
            onInput={(e) => setTotal((e.currentTarget as HTMLInputElement).value)}
          />
          {errors.total && (
            <span class="error" role="alert">
              {errors.total}
            </span>
          )}
        </div>
        <div class="field">
          <label for="debt-day">Vence todo dia</label>
          <select
            id="debt-day"
            class="input"
            value={dueDay}
            onChange={(e) => setDueDay(Number((e.currentTarget as HTMLSelectElement).value))}
          >
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                Dia {d}
              </option>
            ))}
          </select>
        </div>
        <div class="field">
          <label for="debt-interest">Juros ao mês (se souber)</label>
          <div class="money-input">
            <input
              id="debt-interest"
              class="input num"
              inputMode="decimal"
              placeholder="Ex.: 2,5"
              value={interest}
              aria-invalid={errors.interest ? 'true' : undefined}
              onInput={(e) => setInterest((e.currentTarget as HTMLInputElement).value)}
            />
            <span class="prefix" aria-hidden="true">
              %
            </span>
          </div>
          {errors.interest && (
            <span class="error" role="alert">
              {errors.interest}
            </span>
          )}
        </div>
        {askPaid && (
          <>
            <Choices
              id="debt-paid"
              label="Já pagou a parcela deste mês?"
              value={paidThisMonth}
              onChange={setPaidThisMonth}
              options={[
                { value: 'yes', label: 'Sim, já paguei' },
                { value: 'no', label: 'Ainda não' },
              ]}
            />
            {errors.paid && (
              <span class="error" role="alert">
                {errors.paid}
              </span>
            )}
          </>
        )}
        {heavy && (
          <p class="alert alert-warning" role="status">
            {fill(RULES.debtLoad.newDebtWarningDebt, {
              month: formatMonthBR(heavy.month),
              percent: String(heavy.percent),
            })}
          </p>
        )}
        <button type="submit" class="btn btn-primary btn-block">
          {bill ? 'Guardar alterações' : 'Cadastrar dívida'}
        </button>
        {bill && (
          <button
            type="button"
            class="btn btn-danger btn-block"
            onClick={() =>
              confirmAction({
                title: `Apagar a dívida "${bill.name}"?`,
                message:
                  'Ela deixa de aparecer nos próximos meses. Os pagamentos já feitos continuam guardados. Você poderá desfazer logo depois.',
                confirmLabel: 'Sim, apagar dívida',
                danger: true,
                onConfirm: () => deleteBill(bill.id),
              })
            }
          >
            Apagar dívida
          </button>
        )}
      </form>
    </Sheet>
  );
}
