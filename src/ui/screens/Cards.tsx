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
        <div class="card empty">
          <p>Você ainda não cadastrou nenhum cartão.</p>
          <p class="muted">
            Só precisa de um apelido e dos dias de fechamento e vencimento da fatura. Nunca o número
            do cartão.
          </p>
          <button type="button" class="btn btn-primary" onClick={() => openSheet({ kind: 'card' })}>
            Cadastrar cartão
          </button>
        </div>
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
      <section class="card stack" aria-labelledby="invoice-title">
        <h2 id="invoice-title">
          Fatura de {formatMonthBR(month)} {isCurrent ? '(este mês)' : ''}
        </h2>
        <p class="figure num">
          <Money cents={invoice.totalCents} />
        </p>
        <p>
          Vence em <strong>{formatDateBR(invoice.dueDate)}</strong>. Fecha em{' '}
          {formatDateBR(invoice.closingDate)}.
        </p>
        {card.limitCents ? (
          <p class="muted">
            Limite do cartão: <Money cents={card.limitCents} /> (
            {percentOf(invoice.totalCents, card.limitCents)}% usado nesta fatura).
          </p>
        ) : null}
      </section>
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={() => openSheet({ kind: 'expense' })}
      >
        <Icon name="card" /> Anotar compra no cartão
      </button>
      <p class="muted">Ao anotar, abra "Mais opções" e escolha "Cartão de crédito".</p>

      {invoice.items.length === 0 ? (
        <div class="card">
          <p>Nenhuma compra nesta fatura.</p>
        </div>
      ) : (
        <ul class="list">
          {invoice.items.map((item) => {
            const category = findCategory(s.categories, item.transaction.categoryId);
            return (
              <li key={`${item.transaction.id}:${item.index}`}>
                <button
                  type="button"
                  class="row"
                  onClick={() => openSheet({ kind: 'expense', tx: item.transaction })}
                >
                  <span class="row-icon">
                    <Icon name={category.icon} />
                  </span>
                  <span class="row-main">
                    <span class="row-title">{item.transaction.description}</span>
                    <span class="row-sub">
                      Comprado em {formatDateBR(item.transaction.date)}
                      {item.total > 1
                        ? `, parcela ${item.index + 1} de ${item.total}`
                        : ', à vista'}
                    </span>
                  </span>
                  <span class="row-value">
                    <Money cents={item.cents} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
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
