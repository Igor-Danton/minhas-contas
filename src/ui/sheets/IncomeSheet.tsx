import { useState } from 'preact/hooks';
import { addMonths, isYearMonth, monthDiff, monthName, type YearMonth } from '../../domain/dates';
import { formatBRL, type Cents } from '../../domain/money';
import type { Income, IncomeType } from '../../domain/types';
import {
  currentMonth,
  deleteIncome,
  newId,
  saveIncome,
  settings,
  showToast,
} from '../../state/store';
import { Choices } from '../components/Choices';
import { MoneyInput } from '../components/MoneyInput';
import type { IconName } from '../components/icons';
import { Sheet } from './Sheet';
import { closeSheet, confirmAction } from './state';

const TYPES: {
  value: IncomeType;
  label: string;
  icon: IconName;
  category: string;
  name: string;
}[] = [
  {
    value: 'pension',
    label: 'Aposentadoria ou pensão',
    icon: 'bank',
    category: 'aposentadoria',
    name: 'Aposentadoria INSS',
  },
  {
    value: 'thirteenth',
    label: '13º salário',
    icon: 'gift',
    category: 'decimo',
    name: '13º salário',
  },
  { value: 'rent', label: 'Aluguel recebido', icon: 'key', category: 'aluguel', name: 'Aluguel' },
  { value: 'other', label: 'Outra', icon: 'coins', category: 'outras-entradas', name: '' },
];

export function IncomeSheet({ income }: { income?: Income }) {
  const [type, setType] = useState<IncomeType>(income?.type ?? 'pension');
  const [name, setName] = useState(income?.name ?? TYPES[0]!.name);
  const [gross, setGross] = useState<Cents | null>(income?.grossCents ?? null);
  const [payDay, setPayDay] = useState(income?.payDay ?? 5);
  const [months, setMonths] = useState<number[]>(income?.months ?? [8, 11]);
  const consignado = income?.deductions[0];
  const [hasLoan, setHasLoan] = useState(!!consignado);
  const [loan, setLoan] = useState<Cents | null>(consignado?.amountCents ?? null);
  const [loanUntil, setLoanUntil] = useState<YearMonth | ''>(consignado?.untilMonth ?? '');
  const [loanTotal, setLoanTotal] = useState(
    consignado?.totalInstallments ? String(consignado.totalInstallments) : '',
  );
  const [errors, setErrors] = useState<{
    gross?: string;
    loanTotal?: string;
    loan?: string;
    name?: string;
    months?: string;
  }>({});

  const pickType = (value: IncomeType) => {
    setType(value);
    const preset = TYPES.find((t) => t.value === value);
    if (!income && preset) setName(preset.name);
  };

  const loanTotalError = (): string | undefined => {
    const text = loanTotal.trim();
    if (!hasLoan || text === '') return undefined;
    if (!/^[1-9]\d{0,2}$/.test(text)) return 'Digite só o número de parcelas, por exemplo 48';
    if (
      settings.value.features.debts &&
      isYearMonth(loanUntil) &&
      Number(text) < monthDiff(currentMonth.value, loanUntil) + 1
    ) {
      return 'O total de parcelas não bate com o último mês do desconto.';
    }
    return undefined;
  };

  const save = (e: Event) => {
    e.preventDefault();
    const next = {
      name: name.trim() ? undefined : 'Escreva um nome, por exemplo Aposentadoria',
      gross: gross === null ? 'Digite o valor, por exemplo 2.500,00' : undefined,
      loan: hasLoan && loan === null ? 'Digite o valor do desconto, por exemplo 400,00' : undefined,
      loanTotal: loanTotalError(),
      months:
        type === 'thirteenth' && months.length === 0 ? 'Escolha em que meses o 13º cai' : undefined,
    };
    setErrors(next);
    if (next.name || next.gross || next.loan || next.loanTotal || next.months || gross === null)
      return;
    const preset = TYPES.find((t) => t.value === type)!;
    saveIncome({
      id: income?.id ?? newId(),
      name: name.trim(),
      type,
      grossCents: gross,
      payDay,
      months: type === 'thirteenth' ? [...months].sort((a, b) => a - b) : undefined,
      deductions:
        hasLoan && loan !== null
          ? [
              {
                name: 'Empréstimo consignado',
                amountCents: loan,
                untilMonth: isYearMonth(loanUntil) ? loanUntil : undefined,
                totalInstallments: loanTotal.trim() !== '' ? Number(loanTotal) : undefined,
              },
            ]
          : [],
      categoryId: income?.categoryId ?? preset.category,
      startMonth: income?.startMonth ?? currentMonth.value,
      active: true,
    });
    showToast(
      income ? 'Renda alterada.' : 'Renda cadastrada. Ela entra sozinha no dia do pagamento.',
    );
    closeSheet();
  };

  const net = gross !== null ? gross - (hasLoan && loan ? loan : 0) : null;
  const untilOptions = Array.from({ length: 96 }, (_, i) => addMonths(currentMonth.value, i));

  return (
    <Sheet title={income ? 'Mudar renda' : 'Nova renda fixa'}>
      <form class="stack" onSubmit={save} noValidate>
        <Choices
          id="income-type"
          label="Que dinheiro é esse?"
          options={TYPES}
          value={type}
          onChange={pickType}
        />
        <div class="field">
          <label for="income-name">Nome</label>
          <input
            id="income-name"
            class="input"
            maxLength={40}
            value={name}
            onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
          />
          {errors.name && <span class="error">{errors.name}</span>}
        </div>
        <MoneyInput
          id="income-gross"
          label="Valor bruto (antes dos descontos)"
          hint="É o valor que aparece no extrato do INSS antes do consignado."
          initialCents={income?.grossCents}
          onChange={setGross}
          error={errors.gross}
        />
        <div class="field">
          <label for="income-day">Cai na conta todo dia</label>
          <select
            id="income-day"
            class="input"
            value={payDay}
            onChange={(e) => setPayDay(Number((e.currentTarget as HTMLSelectElement).value))}
          >
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                Dia {d}
              </option>
            ))}
          </select>
        </div>
        {type === 'thirteenth' && (
          <div class="field" role="group" aria-labelledby="income-months">
            <span id="income-months" class="label">
              Em que meses cai?
            </span>
            <div class="choices">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <button
                  key={m}
                  type="button"
                  class="choice"
                  aria-pressed={months.includes(m)}
                  onClick={() =>
                    setMonths(months.includes(m) ? months.filter((x) => x !== m) : [...months, m])
                  }
                >
                  {monthName(`2000-${String(m).padStart(2, '0')}`)}
                </button>
              ))}
            </div>
            {errors.months && <span class="error">{errors.months}</span>}
          </div>
        )}
        <Choices
          id="income-loan"
          label="Tem desconto de empréstimo consignado?"
          value={hasLoan ? 'yes' : 'no'}
          onChange={(v) => setHasLoan(v === 'yes')}
          options={[
            { value: 'no', label: 'Não' },
            { value: 'yes', label: 'Sim' },
          ]}
        />
        {hasLoan && (
          <>
            <MoneyInput
              id="income-loan-value"
              label="Valor descontado por mês"
              initialCents={consignado?.amountCents}
              onChange={setLoan}
              error={errors.loan}
            />
            <div class="field">
              <label for="income-loan-until">Último mês do desconto (se souber)</label>
              <select
                id="income-loan-until"
                class="input"
                value={loanUntil}
                onChange={(e) => setLoanUntil((e.currentTarget as HTMLSelectElement).value)}
              >
                <option value="">Não sei / sem data</option>
                {untilOptions.map((m) => (
                  <option key={m} value={m}>
                    {monthName(m)} de {m.slice(0, 4)}
                  </option>
                ))}
              </select>
            </div>
            {settings.value.features.debts && (
              <div class="field">
                <label for="income-loan-total">Total de parcelas do consignado</label>
                <span id="income-loan-total-hint" class="hint">
                  Opcional. Com o último mês, mostra "Parcela X de Y" em Dívidas.
                </span>
                <input
                  id="income-loan-total"
                  class="input num"
                  inputMode="numeric"
                  maxLength={3}
                  placeholder="Ex.: 84"
                  value={loanTotal}
                  aria-describedby="income-loan-total-hint"
                  aria-invalid={errors.loanTotal ? 'true' : undefined}
                  onInput={(e) => setLoanTotal((e.currentTarget as HTMLInputElement).value)}
                />
                {errors.loanTotal && (
                  <span class="error" role="alert">
                    {errors.loanTotal}
                  </span>
                )}
              </div>
            )}
          </>
        )}
        {net !== null && (
          <p class="card" aria-live="polite">
            Vai entrar na conta: <strong class="num">{formatBRL(Math.max(0, net))}</strong> por{' '}
            {type === 'thirteenth' ? 'parcela' : 'mês'}.
          </p>
        )}
        <button type="submit" class="btn btn-primary btn-block">
          {income ? 'Guardar alterações' : 'Cadastrar renda'}
        </button>
        {income && (
          <button
            type="button"
            class="btn btn-danger btn-block"
            onClick={() =>
              confirmAction({
                title: `Apagar "${income.name}"?`,
                message:
                  'Ela deixa de entrar sozinha nos próximos meses. O que já entrou continua guardado.',
                confirmLabel: 'Sim, apagar',
                danger: true,
                onConfirm: () => deleteIncome(income.id),
              })
            }
          >
            Apagar renda
          </button>
        )}
      </form>
    </Sheet>
  );
}
