import {
  goalBalance,
  goalProgress,
  MAX_OBJECTIVES,
  monthlyNeeded,
  RESERVE_ID,
  suggestedReserve,
} from '../../domain/goals';
import { formatMonthBR } from '../../domain/dates';
import type { Goal } from '../../domain/types';
import { currentMonth, snapshot } from '../../state/store';
import { Icon } from '../components/Icon';
import { Money } from '../components/Money';
import { ScreenHead } from '../components/ScreenHead';
import { openSheet } from '../sheets/state';

function GoalCard({ goal, title }: { goal: Goal | null; title: string }) {
  const s = snapshot.value;
  const month = currentMonth.value;
  const isReserve = !goal || goal.kind === 'reserve';
  const id = goal?.id ?? RESERVE_ID;
  const balance = goal ? goalBalance(s.goalMovements, goal.id) : 0;
  const target = goal?.targetCents ?? suggestedReserve(s, month);
  const percent = goal ? goalProgress(goal, balance) : 0;
  const needed = goal ? monthlyNeeded(goal, balance, month) : null;
  const headingId = `goal-${id}`;
  return (
    <section class="card stack" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {goal ? (
        <>
          <div class="progress" aria-hidden="true">
            <span style={{ width: `${percent}%` }} />
          </div>
          <p>
            <strong>{percent}%</strong> da meta
          </p>
          <p>
            Guardado <Money cents={balance} /> de <Money cents={goal.targetCents} />
          </p>
          {goal.dueMonth && <p class="muted">Até {formatMonthBR(goal.dueMonth)}</p>}
          {goal.dueMonth && needed === null && balance < goal.targetCents && (
            <p>O prazo já passou.</p>
          )}
          {needed !== null && (
            <p>
              Para chegar lá, guarde <Money cents={needed} /> por mês.
            </p>
          )}
        </>
      ) : (
        <p>
          {target > 0 ? (
            <>
              Sugestão: <Money cents={target} /> (três meses de gastos).
            </>
          ) : (
            'Ainda não há gastos para sugerir um valor. Você pode escolher um.'
          )}
        </p>
      )}
      <div class="stack">
        {goal && (
          <>
            <button
              type="button"
              class="btn btn-primary btn-block"
              onClick={() => openSheet({ kind: 'goal-move', goalId: id, direction: 'in' })}
            >
              <Icon name="piggy" /> Guardei dinheiro
            </button>
            <button
              type="button"
              class="btn btn-block"
              onClick={() => openSheet({ kind: 'goal-move', goalId: id, direction: 'out' })}
            >
              <Icon name="coins" /> {isReserve ? 'Usei da reserva' : 'Tirei da meta'}
            </button>
          </>
        )}
        <button
          type="button"
          class="btn btn-block"
          onClick={() => openSheet({ kind: 'goal', goalId: id })}
        >
          <Icon name="pencil" />{' '}
          {goal ? (isReserve ? 'Mudar valor' : 'Mudar objetivo') : 'Definir valor'}
        </button>
      </div>
    </section>
  );
}

export function Goals() {
  const goals = snapshot.value.goals.filter((g) => !g.deletedAt);
  const reserve = goals.find((g) => g.kind === 'reserve') ?? null;
  const objectives = goals.filter((g) => g.kind === 'objective');
  const full = objectives.length >= MAX_OBJECTIVES;
  return (
    <main class="screen">
      <ScreenHead
        title="Metas"
        back="/mais"
        help="Guardar dinheiro é tirar do “Sobrou” do mês. Usar o guardado devolve ao “Sobrou”."
      />
      <GoalCard goal={reserve} title="Reserva de emergência" />
      {objectives.map((goal) => (
        <GoalCard key={goal.id} goal={goal} title={goal.name} />
      ))}
      <button
        type="button"
        class="btn btn-block"
        disabled={full}
        aria-describedby={full ? 'goals-limit-hint' : undefined}
        onClick={() => openSheet({ kind: 'goal' })}
      >
        <Icon name="plus" /> Novo objetivo
      </button>
      {full && (
        <p id="goals-limit-hint" class="muted">
          Você pode ter até 2 objetivos.
        </p>
      )}
    </main>
  );
}
