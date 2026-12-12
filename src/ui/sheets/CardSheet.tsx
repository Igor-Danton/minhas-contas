import { useState } from 'preact/hooks';
import type { Cents } from '../../domain/money';
import type { Card } from '../../domain/types';
import { deleteCard, newId, saveCard, showToast } from '../../state/store';
import { MoneyInput } from '../components/MoneyInput';
import { Sheet } from './Sheet';
import { closeSheet, confirmAction } from './state';

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export function CardSheet({ card }: { card?: Card }) {
  const [nickname, setNickname] = useState(card?.nickname ?? '');
  const [closingDay, setClosingDay] = useState(card?.closingDay ?? 5);
  const [dueDay, setDueDay] = useState(card?.dueDay ?? 15);
  const [limit, setLimit] = useState<Cents | null>(card?.limitCents ?? null);
  const [error, setError] = useState<string | null>(null);

  const save = (e: Event) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setError('Dê um apelido ao cartão, por exemplo "Cartão azul"');
      return;
    }
    if (/\d{6,}/.test(nickname.replace(/\s/g, ''))) {
      setError('Não escreva o número do cartão. Use só um apelido, como "Cartão azul".');
      return;
    }
    saveCard({
      id: card?.id ?? newId(),
      nickname: nickname.trim(),
      closingDay,
      dueDay,
      limitCents: limit ?? undefined,
    });
    showToast(card ? 'Cartão alterado.' : `${nickname.trim()} cadastrado.`);
    closeSheet();
  };

  return (
    <Sheet title={card ? 'Mudar cartão' : 'Novo cartão'}>
      <form class="stack" onSubmit={save} noValidate>
        <p class="muted">Nunca guarde aqui o número do cartão nem a senha. Só um apelido.</p>
        <div class="field">
          <label for="card-name">Apelido do cartão</label>
          <input
            id="card-name"
            class="input"
            maxLength={30}
            placeholder="Ex.: Cartão azul"
            value={nickname}
            autoFocus={!card}
            aria-invalid={error ? 'true' : undefined}
            onInput={(e) => setNickname((e.currentTarget as HTMLInputElement).value)}
          />
          {error && <span class="error">{error}</span>}
        </div>
        <div class="field">
          <label for="card-closing">Dia em que a fatura fecha</label>
          <span class="hint">
            Está escrito na fatura como "fechamento" ou "melhor dia de compra".
          </span>
          <select
            id="card-closing"
            class="input"
            value={closingDay}
            onChange={(e) => setClosingDay(Number((e.currentTarget as HTMLSelectElement).value))}
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                Dia {d}
              </option>
            ))}
          </select>
        </div>
        <div class="field">
          <label for="card-due">Dia em que a fatura vence</label>
          <select
            id="card-due"
            class="input"
            value={dueDay}
            onChange={(e) => setDueDay(Number((e.currentTarget as HTMLSelectElement).value))}
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                Dia {d}
              </option>
            ))}
          </select>
        </div>
        <MoneyInput
          id="card-limit"
          label="Limite do cartão (se quiser)"
          initialCents={card?.limitCents}
          onChange={setLimit}
        />
        <button type="submit" class="btn btn-primary btn-block">
          {card ? 'Guardar alterações' : 'Cadastrar cartão'}
        </button>
        {card && (
          <button
            type="button"
            class="btn btn-danger btn-block"
            onClick={() =>
              confirmAction({
                title: `Apagar ${card.nickname}?`,
                message:
                  'As compras feitas com ele saem das faturas. Você poderá desfazer logo depois.',
                confirmLabel: 'Sim, apagar cartão',
                danger: true,
                onConfirm: () => deleteCard(card.id),
              })
            }
          >
            Apagar cartão
          </button>
        )}
      </form>
    </Sheet>
  );
}
