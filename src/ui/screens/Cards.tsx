import { useState } from 'preact/hooks';
import { invoiceFor } from '../../domain/card';
import { findCategory } from '../../domain/categories';
import { currentMonth, snapshot } from '../../state/store';
import { formatDateBR, formatMonthBR } from '../../domain/dates';
import { percentOf } from '../../domain/money';
import { Choices } from '../components/Choices';
import { Money } from '../components/Money';
import { MonthSwitch } from '../components/MonthSwitch';
import { ScreenHead } from '../components/ScreenHead';
import { openSheet } from '../sheets/state';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';

export function Cards() {
  const s = snapshot.value;
  const cards = s.cards.filter((c) => !c.deletedAt);
  const [cardId, setCardId] = useState(cards[0]?.id ?? '');
  const [month, setMonth] = useState(currentMonth.value);
  const card = cards.find((c) => c.id === cardId) ?? cards[0];

  if (!card) {
    return (
      <main class="screen">
        <ScreenHead
          title="Cartão de crédito"
          help="Aqui você vê a fatura do cartão de cada mês, com as compras e as parcelas."
        />
        <EmptyState
          icon="card"
          title="Cadastre seu cartão"
          actions={
            <button
              type="button"
              class="btn btn-primary"
              onClick={() => openSheet({ kind: 'card' })}
            >
              <Icon name="plus" /> Cadastrar cartão
            </button>
          }
        >
          <p>
            Só precisa de um apelido e dos dias de fechamento e vencimento da fatura. Nunca o número
            do cartão.
          </p>
        </EmptyState>
      </main>
    );
  }

  const invoice = invoiceFor(card, month, s.transactions);
  const isCurrent = month === currentMonth.value;

  return (
    <main class="screen">
      <ScreenHead
        title="Cartão de crédito"
        help="A fatura do mês com as compras e as parcelas que caem nela."
      />
      {cards.length > 1 && (
        <Choices
          id="card-pick"
          label="Qual cartão?"
          value={card.id}
          onChange={setCardId}
          options={cards.map((c) => ({ value: c.id, label: c.nickname, icon: 'card' }))}
        />
      )}
      <MonthSwitch month={month} onChange={setMonth} />
      <button
        type="button"
        class="btn btn-primary btn-block btn-lg"
        onClick={() => openSheet({ kind: 'expense', card: card.id })}
      >
        <Icon name="card" /> Anotar compra no cartão
      </button>

      <section class="invoice" aria-labelledby="invoice-title">
        <h2 id="invoice-title" class="invoice-title">
          Fatura de {formatMonthBR(month)}
          {isCurrent && <span class="invoice-now"> (este mês)</span>}
        </h2>
        <p class="invoice-total num">
          <Money cents={invoice.totalCents} />
        </p>
        <dl class="invoice-dates">
          <div>
            <dt>Vence em</dt>
            <dd>{formatDateBR(invoice.dueDate)}</dd>
          </div>
          <div>
            <dt>Fecha em</dt>
            <dd>{formatDateBR(invoice.closingDate)}</dd>
          </div>
        </dl>
        {card.limitCents ? (
          <div class="invoice-limit">
            <p>
              {percentOf(invoice.totalCents, card.limitCents)}% do limite de{' '}
              <Money cents={card.limitCents} />
            </p>
            <div class="progress" aria-hidden="true">
              <span
                data-level={percentOf(invoice.totalCents, card.limitCents) >= 80 ? 'warning' : ''}
                style={{
                  width: `${Math.min(100, percentOf(invoice.totalCents, card.limitCents))}%`,
                }}
              />
            </div>
          </div>
        ) : null}

        <h3 class="invoice-subtitle">
          {invoice.items.length === 0
            ? 'Nenhuma compra nesta fatura.'
            : `Compras nesta fatura (${invoice.items.length})`}
        </h3>
        {invoice.items.length > 0 && (
          <ul class="invoice-items">
            {invoice.items.map((item) => {
              const category = findCategory(s.categories, item.transaction.categoryId);
              return (
                <li key={`${item.transaction.id}:${item.index}`}>
                  <button
                    type="button"
                    class="invoice-item"
                    onClick={() => openSheet({ kind: 'expense', tx: item.transaction })}
                  >
                    <Icon name={category.icon} />
                    <span class="invoice-item-text">
                      <span class="invoice-item-name">{item.transaction.description}</span>
                      <span class="invoice-item-sub">
                        {item.total > 1 ? `Parcela ${item.index + 1} de ${item.total}` : 'À vista'},
                        comprado em {formatDateBR(item.transaction.date).slice(0, 5)}
                      </span>
                    </span>
                    <span class="invoice-item-value">
                      <Money cents={item.cents} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <button type="button" class="btn btn-block" onClick={() => openSheet({ kind: 'card', card })}>
        Mudar ou apagar este cartão
      </button>
      <button
        type="button"
        class="btn btn-ghost btn-block"
        onClick={() => openSheet({ kind: 'card' })}
      >
        Cadastrar outro cartão
      </button>
    </main>
  );
}
