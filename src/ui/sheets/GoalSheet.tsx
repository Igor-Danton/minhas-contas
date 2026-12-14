import { useState } from 'preact/hooks';
import { goalBalance, RESERVE_ID, RESERVE_NAME, suggestedReserve } from '../../domain/goals';
import { formatBRL, type Cents } from '../../domain/money';
import { isYearMonth } from '../../domain/dates';
import type { Id } from '../../domain/types';
import {
  currentMonth,
  deleteGoal,
  moveToGoal,
  newId,
  saveGoal,
  settings,
  showToast,
  snapshot,
} from '../../state/store';
import { MoneyInput } from '../components/MoneyInput';
import { Sheet } from './Sheet';
import { closeSheet, confirmAction } from './state';

export function GoalSheet({ goalId }: { goalId?: Id }) {
  const s = snapshot.value;
  const existing = goalId ? s.goals.find((g) => g.id === goalId && !g.deletedAt) : undefined;
  const isReserve = goalId === RESERVE_ID;
  const suggested = isReserve && !existing ? suggestedReserve(s, currentMonth.value) : 0;

  const [name, setName] = useState(existing?.name ?? '');
  const [cents, setCents] = useState<Cents | null>(existing?.targetCents ?? (suggested || null));
  const [dueMonth, setDueMonth] = useState(existing?.dueMonth ?? '');
  const [errors, setErrors] = useState<{ name?: string; amount?: string; due?: string }>({});

  const save = (e: Event) => {
    e.preventDefault();
    const next = {
      name: isReserve || name.trim() ? undefined : 'Escreva o nome do objetivo, por exemplo Viagem',
      amount:
        cents === null || cents <= 0
          ? 'Digite quanto você quer juntar, por exemplo 1.200,00'
          : undefined,
      due: dueMonth && !isYearMonth(dueMonth) ? 'Escolha um mês válido.' : undefined,
    };
    setErrors(next);
    if (next.name || next.amount || next.due || cents === null) return;
    saveGoal({
      id: existing?.id ?? (isReserve ? RESERVE_ID : newId()),
      name: isReserve ? RESERVE_NAME : name.trim(),
      kind: isReserve ? 'reserve' : 'objective',
      targetCents: cents,
      dueMonth: !isReserve && dueMonth ? dueMonth : undefined,
    });
    showToast(isReserve ? 'Valor da reserva guardado.' : 'Objetivo guardado.');
    closeSheet();
  };

  const title = isReserve ? 'Valor da reserva' : existing ? 'Mudar objetivo' : 'Novo objetivo';
  return (
    <Sheet title={title}>
      <form class="stack" onSubmit={save} noValidate>
        {!isReserve && (
          <div class="field">
            <label for="goal-name">Nome do objetivo</label>
            <input
              id="goal-name"
              class="input"
              maxLength={40}
              placeholder="Ex.: Viagem"
              value={name}
              autoFocus={!existing}
              aria-invalid={errors.name ? 'true' : undefined}
              onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
            />
            {errors.name && (
              <span class="error" role="alert">
                {errors.name}
              </span>
            )}
          </div>
        )}
        <MoneyInput
          id="goal-target"
          label={isReserve ? 'Quanto quer ter na reserva?' : 'Quanto quer juntar?'}
          hint={suggested ? 'Sugestão: três meses de gastos. Você pode mudar o valor.' : undefined}
          initialCents={existing?.targetCents ?? (suggested || undefined)}
          onChange={setCents}
          error={errors.amount}
        />
        {!isReserve && (
          <div class="field">
            <label for="goal-due">Até quando? (se quiser)</label>
            <input
              id="goal-due"
              class="input"
              type="month"
              value={dueMonth}
              aria-invalid={errors.due ? 'true' : undefined}
              onInput={(e) => setDueMonth((e.currentTarget as HTMLInputElement).value)}
            />
            {errors.due && (
              <span class="error" role="alert">
                {errors.due}
              </span>
            )}
          </div>
        )}
        <button type="submit" class="btn btn-primary btn-block">
          {isReserve ? 'Guardar valor' : existing ? 'Guardar alterações' : 'Criar objetivo'}
        </button>
        {existing && !isReserve && (
          <button
            type="button"
            class="btn btn-danger btn-block"
            onClick={() => {
              const balance = goalBalance(snapshot.value.goalMovements, existing.id);
              confirmAction({
                title: `Apagar o objetivo "${existing.name}"?`,
                message:
                  balance > 0
                    ? 'O dinheiro guardado volta para o "Sobrou" deste mês. Os meses anteriores não mudam. Você poderá desfazer logo depois.'
                    : 'Você poderá desfazer logo depois.',
                confirmLabel: 'Sim, apagar objetivo',
                danger: true,
                onConfirm: () => deleteGoal(existing.id),
              });
            }}
          >
            Apagar objetivo
          </button>
        )}
      </form>
    </Sheet>
  );
}

export function GoalMoveSheet({ goalId, direction }: { goalId: Id; direction: 'in' | 'out' }) {
  const s = snapshot.value;
  const goal = s.goals.find((g) => g.id === goalId && !g.deletedAt);
  const balance = goalBalance(s.goalMovements, goalId);
  const [cents, setCents] = useState<Cents | null>(null);
  const [error, setError] = useState<string | undefined>();
  if (!goal) return null;

  const isOut = direction === 'out';
  const save = (e: Event) => {
    e.preventDefault();
    if (cents === null || cents <= 0) {
      setError('Digite o valor, por exemplo 100,00');
      return;
    }
    if (isOut && cents > balance) {
      setError(
        settings.value.hideValues
          ? 'Você não tem tanto guardado nesta meta'
          : `Você tem ${formatBRL(balance)} guardado nesta meta`,
      );
      return;
    }
    if (moveToGoal(goalId, isOut ? -cents : cents) === 'ok') closeSheet();
  };

  return (
    <Sheet
      title={
        isOut ? (goal.kind === 'reserve' ? 'Usei da reserva' : 'Tirei da meta') : 'Guardei dinheiro'
      }
    >
      <form class="stack" onSubmit={save} noValidate>
        <MoneyInput
          id="goal-move-amount"
          label={isOut ? 'Quanto você usou?' : 'Quanto você guardou?'}
          onChange={(value) => {
            setCents(value);
            setError(undefined);
          }}
          error={error}
          autoFocus
        />
        <button type="submit" class="btn btn-primary btn-block">
          {isOut ? 'Anotar retirada' : 'Anotar o que guardei'}
        </button>
      </form>
    </Sheet>
  );
}
