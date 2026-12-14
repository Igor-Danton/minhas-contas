import { useState } from 'preact/hooks';
import { findCategory } from '../../domain/categories';
import { formatWeekdayDateBR, monthOf } from '../../domain/dates';
import { sumCents } from '../../domain/money';
import type { Transaction } from '../../domain/types';
import { METHOD_LABEL } from '../../data/csv';
import { currentMonth, snapshot } from '../../state/store';
import { Money } from '../components/Money';
import { MonthSwitch } from '../components/MonthSwitch';
import { ScreenHead } from '../components/ScreenHead';
import { openSheet } from '../sheets/state';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function Transactions() {
  const [month, setMonth] = useState(currentMonth.value);
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const s = snapshot.value;

  const items = s.transactions
    .filter((t) => !t.deletedAt && monthOf(t.date) === month)
    .filter((t) => !categoryId || t.categoryId === categoryId)
    .filter(
      (t) =>
        !query ||
        normalize(t.description).includes(normalize(query)) ||
        normalize(findCategory(s.categories, t.categoryId).name).includes(normalize(query)),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  const groups = new Map<string, Transaction[]>();
  for (const t of items) groups.set(t.date, [...(groups.get(t.date) ?? []), t]);

  const spent = sumCents(items.filter((t) => t.type === 'expense').map((t) => t.amountCents));
  const received = sumCents(items.filter((t) => t.type === 'income').map((t) => t.amountCents));
  const usedCategories = [
    ...new Set(s.transactions.filter((t) => !t.deletedAt).map((t) => t.categoryId)),
  ]
    .map((id) => findCategory(s.categories, id))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main class="screen">
      <ScreenHead
        title="Gastos e recebimentos"
        help="Tudo o que você anotou no mês, do mais novo para o mais antigo. Toque num item para mudar ou apagar."
      />
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={() => openSheet({ kind: 'expense' })}
      >
        <Icon name="spent" /> Anotar um gasto
      </button>
      <MonthSwitch month={month} onChange={setMonth} />

      <div class="card totals">
        <div class="total">
          <span class="label">Dinheiro que entrou</span>
          <span class="value in">
            <Money cents={received} />
          </span>
        </div>
        <div class="total">
          <span class="label">Dinheiro que saiu</span>
          <span class="value out">
            <Money cents={spent} />
          </span>
        </div>
      </div>
      <p class="muted">
        Compras no cartão aparecem no dia da compra. Elas pesam no saldo no mês em que a fatura
        vence.
      </p>

      <div class="stack">
        <div class="field">
          <label for="search">Procurar</label>
          <input
            id="search"
            class="input"
            type="search"
            placeholder="Ex.: farmácia"
            value={query}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
          />
        </div>
        <div class="field">
          <label for="filter">Mostrar só</label>
          <select
            id="filter"
            class="input"
            value={categoryId}
            onChange={(e) => setCategoryId((e.currentTarget as HTMLSelectElement).value)}
          >
            <option value="">Todas as categorias</option>
            {usedCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        query || categoryId ? (
          <EmptyState
            icon="search"
            title="Nada encontrado com esse filtro."
            actions={
              <button
                type="button"
                class="btn"
                onClick={() => {
                  setQuery('');
                  setCategoryId('');
                }}
              >
                Mostrar tudo
              </button>
            }
          >
            <p>Tente outra palavra ou escolha "Todas" nas categorias.</p>
          </EmptyState>
        ) : (
          <EmptyState icon="spent" title="Anote seu primeiro gasto">
            <p>Tudo o que você anotar neste mês aparece aqui, separado por dia.</p>
          </EmptyState>
        )
      ) : (
        [...groups.entries()].map(([date, list]) => (
          <section key={date} class="section" aria-label={formatWeekdayDateBR(date)}>
            <h2 class="day-head">{formatWeekdayDateBR(date)}</h2>
            <ul class="list">
              {list.map((t) => {
                const category = findCategory(s.categories, t.categoryId);
                const card = t.cardId ? s.cards.find((c) => c.id === t.cardId) : undefined;
                const details = [
                  category.name,
                  t.type === 'expense' ? METHOD_LABEL[t.method] : undefined,
                  card ? card.nickname : undefined,
                  t.method === 'card' && (t.installments ?? 1) > 1
                    ? `${t.installments}x`
                    : undefined,
                  t.deductionsCents ? 'já com consignado descontado' : undefined,
                ].filter(Boolean);
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      class="row"
                      onClick={() =>
                        openSheet({ kind: t.type === 'income' ? 'income' : 'expense', tx: t })
                      }
                    >
                      <span class="row-icon">
                        <Icon name={category.icon} />
                      </span>
                      <span class="row-main">
                        <span class="row-title">{t.description}</span>
                        <span class="row-sub">{details.join(', ')}</span>
                      </span>
                      <span class="row-value">
                        <Money cents={t.amountCents} signed={t.type === 'income' ? 'in' : 'out'} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </main>
  );
}
