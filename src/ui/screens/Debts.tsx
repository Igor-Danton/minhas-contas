import {
  committedByMonth,
  debtLoad,
  debtRows,
  payoffOrder,
  upcomingDebts,
  type DebtRow,
} from '../../domain/debts';
import { formatMonthBR } from '../../domain/dates';
import { currentMonth, snapshot } from '../../state/store';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/icons';
import { Money } from '../components/Money';
import { ScreenHead } from '../components/ScreenHead';
import { navigate } from '../router';
import { openSheet } from '../sheets/state';
import { EmptyState } from '../components/EmptyState';

const SOURCE_ICON: Record<DebtRow['source'], IconName> = {
  manual: 'installments',
  loan: 'bank',
  card: 'card',
};

const FORECAST_MONTHS = 12;

function RowDetail({ row }: { row: DebtRow }) {
  const parts: preact.ComponentChildren[] = [];
  if (row.current && row.total) parts.push(`Parcela ${row.current} de ${row.total}`);
  if (row.endMonth) parts.push(`termina em ${formatMonthBR(row.endMonth)}`);
  if (row.remainingCents !== undefined) {
    parts.push(
      <>
        falta <Money cents={row.remainingCents} />
      </>,
    );
  }
  return (
    <span class="row-sub">
      {parts.map((part, i) => (
        <>
          {i > 0 && ' · '}
          {part}
        </>
      ))}
    </span>
  );
}

function DebtItem({ row }: { row: DebtRow }) {
  const body = (
    <>
      <span class="row-icon">
        <Icon name={SOURCE_ICON[row.source]} />
      </span>
      <span class="row-main">
        <span class="row-title">{row.name}</span>
        <span class="row-value">
          <Money cents={row.monthlyCents} />
        </span>
        <RowDetail row={row} />
      </span>
    </>
  );
  if (row.source === 'manual' && row.billId) {
    const billId = row.billId;
    return (
      <li>
        <button type="button" class="row" onClick={() => openSheet({ kind: 'debt', billId })}>
          {body}
        </button>
      </li>
    );
  }
  return <li class="row">{body}</li>;
}

export function Debts() {
  const s = snapshot.value;
  const month = currentMonth.value;
  const rows = debtRows(s, month);
  const upcoming = upcomingDebts(s, month);
  const load = debtLoad(s, month);
  const payoff = payoffOrder(rows);
  const forecast = committedByMonth(s, month, FORECAST_MONTHS);
  const hasForecast = forecast.some((item) => item.cents > 0);
  const first = payoff?.rows[0];

  return (
    <main class="screen">
      <ScreenHead
        title="Dívidas e prestações"
        back="/mais"
        help="Tudo o que você paga em parcelas: dívidas, consignado e compras no cartão."
      />
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={() => openSheet({ kind: 'debt' })}
      >
        <Icon name="plus" /> Cadastrar dívida
      </button>

      {load.percent === null ? (
        <section class="card stack" aria-label="Peso das prestações">
          <p>Cadastre sua renda para ver quanto das prestações pesa</p>
          <button type="button" class="btn btn-block" onClick={() => navigate('/mais/renda')}>
            <Icon name="bank" /> Cadastrar renda
          </button>
        </section>
      ) : (
        <p class="card" aria-live="polite">
          Este mês: <Money cents={load.committedCents} /> em prestações ({load.percent}% da
          aposentadoria)
        </p>
      )}

      {rows.length === 0 && upcoming.length === 0 && (
        <EmptyState icon="installments" title="Nenhuma prestação neste mês.">
          <p>Cadastre uma dívida para acompanhar as parcelas que faltam.</p>
        </EmptyState>
      )}
      {rows.length > 0 && (
        <ul class="list">
          {rows.map((row) => (
            <DebtItem key={row.key} row={row} />
          ))}
        </ul>
      )}

      {upcoming.length > 0 && (
        <section class="stack" aria-labelledby="upcoming-title">
          <h2 id="upcoming-title">Começam depois</h2>
          <ul class="list">
            {upcoming.map((debt) => (
              <li key={debt.billId}>
                <button
                  type="button"
                  class="row"
                  onClick={() => openSheet({ kind: 'debt', billId: debt.billId })}
                >
                  <span class="row-icon">
                    <Icon name="installments" />
                  </span>
                  <span class="row-main">
                    <span class="row-title">{debt.name}</span>
                    <span class="row-value">
                      <Money cents={debt.monthlyCents} />
                    </span>
                    <span class="row-sub">
                      Parcela {debt.current} de {debt.total} em {formatMonthBR(debt.month)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {payoff && first && (
        <p class="alert alert-info">
          {payoff.strategy === 'interest'
            ? `Comece pela dívida com juros mais altos: ${first.name}.`
            : `Comece por ${first.name}: é a que falta menos, e assim sobra uma parcela a menos todo mês.`}
        </p>
      )}

      {hasForecast && (
        <section class="stack" aria-labelledby="forecast-title">
          <h2 id="forecast-title">Próximos 12 meses</h2>
          <ul class="list">
            {forecast.map((item) => (
              <li key={item.month} class="row">
                <span class="row-icon">
                  <Icon name="calendar" />
                </span>
                <span class="row-main">
                  <span class="row-title">{formatMonthBR(item.month)}</span>
                  <span class="row-value">
                    <Money cents={item.cents} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
