import { useState } from 'preact/hooks';
import { sortedCategories } from '../../domain/categories';
import type { Cents } from '../../domain/money';
import type { Bill, BillKind } from '../../domain/types';
import { currentMonth, deleteBill, newId, saveBill, showToast, snapshot } from '../../state/store';
import { CategoryGrid } from '../components/CategoryGrid';
import { Choices } from '../components/Choices';
import { MoneyInput } from '../components/MoneyInput';
import { Sheet } from './Sheet';
import { closeSheet, confirmAction } from './state';

export function BillSheet({ bill }: { bill?: Bill }) {
  const categories = sortedCategories(snapshot.value.categories, 'expense');
  const [name, setName] = useState(bill?.name ?? '');
  const [cents, setCents] = useState<Cents | null>(bill?.amountCents ?? null);
  const [dueDay, setDueDay] = useState(bill?.dueDay ?? 10);
  const [kind, setKind] = useState<BillKind>(bill?.kind ?? 'fixed');
  const [categoryId, setCategoryId] = useState(bill?.categoryId ?? 'luz');
  const [errors, setErrors] = useState<{ name?: string; amount?: string }>({});

  const save = (e: Event) => {
    e.preventDefault();
    const next = {
      name: name.trim() ? undefined : 'Escreva o nome da conta, por exemplo Luz',
      amount: cents === null ? 'Digite o valor, por exemplo 120,00' : undefined,
    };
    setErrors(next);
    if (next.name || next.amount || cents === null) return;
    saveBill({
      ...bill,
      id: bill?.id ?? newId(),
      name: name.trim(),
      amountCents: cents,
      dueDay,
      kind,
      categoryId,
      active: true,
      startMonth: bill?.startMonth ?? currentMonth.value,
    });
    showToast(
      bill ? 'Conta alterada.' : `Conta "${name.trim()}" cadastrada. Ela vai aparecer todo mês.`,
    );
    closeSheet();
  };

  return (
    <Sheet title={bill ? 'Mudar conta' : 'Nova conta do mês'}>
      <form class="stack" onSubmit={save} noValidate>
        <div class="field">
          <label for="bill-name">Nome da conta</label>
          <input
            id="bill-name"
            class="input"
            maxLength={40}
            placeholder="Ex.: Luz, Plano de saúde"
            value={name}
            autoFocus={!bill}
            aria-invalid={errors.name ? 'true' : undefined}
            onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
          />
          {errors.name && <span class="error">{errors.name}</span>}
        </div>
        <Choices
          id="bill-kind"
          label="O valor muda todo mês?"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'fixed', label: 'Não, é sempre igual' },
            { value: 'variable', label: 'Sim, muda (luz, água)' },
          ]}
        />
        <MoneyInput
          id="bill-amount"
          label={kind === 'variable' ? 'Valor de costume (mais ou menos)' : 'Valor'}
          initialCents={bill?.amountCents}
          onChange={setCents}
          error={errors.amount}
        />
        <div class="field">
          <label for="bill-day">Vence todo dia</label>
          <select
            id="bill-day"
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
        <CategoryGrid
          categories={categories}
          value={categoryId}
          onChange={setCategoryId}
          label="Tipo de conta"
        />
        <button type="submit" class="btn btn-primary btn-block">
          {bill ? 'Guardar alterações' : 'Cadastrar conta'}
        </button>
        {bill && (
          <button
            type="button"
            class="btn btn-danger btn-block"
            onClick={() =>
              confirmAction({
                title: `Apagar a conta "${bill.name}"?`,
                message:
                  'Ela deixa de aparecer nos próximos meses. Os pagamentos já feitos continuam guardados. Você poderá desfazer logo depois.',
                confirmLabel: 'Sim, apagar conta',
                danger: true,
                onConfirm: () => deleteBill(bill.id),
              })
            }
          >
            Apagar conta
          </button>
        )}
      </form>
    </Sheet>
  );
}
