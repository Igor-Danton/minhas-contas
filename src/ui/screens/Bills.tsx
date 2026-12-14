import { useState } from 'preact/hooks';
import { billTotals, billViewsForMonth, type BillView } from '../../domain/bills';
import { currentMonth, snapshot, today, viewMode } from '../../state/store';
import { BillRow } from '../components/BillRow';
import { Icon } from '../components/Icon';
import { Money } from '../components/Money';
import { MonthSwitch } from '../components/MonthSwitch';
import { ScreenHead } from '../components/ScreenHead';
import { openSheet } from '../sheets/state';
import { EmptyState } from '../components/EmptyState';

/** Most urgent first: late, due today, due soon, then the rest by date. */
const URGENCY: Record<BillView['status'], number> = {
  overdue: 0,
  today: 1,
  soon: 2,
  pending: 3,
  paid: 4,
};

const editBill = (v: BillView) =>
  openSheet(
    v.bill.installments ? { kind: 'debt', billId: v.bill.id } : { kind: 'bill', bill: v.bill },
  );

export function Bills() {
  const [month, setMonth] = useState(currentMonth.value);
  const s = snapshot.value;
  const views = billViewsForMonth(s, month, today.value);
  const totals = billTotals(views);
  const open = views
    .filter((v) => v.status !== 'paid')
    .sort((a, b) => URGENCY[a.status] - URGENCY[b.status] || a.dueDate.localeCompare(b.dueDate));
  const paid = views.filter((v) => v.status === 'paid');

  const row = (v: BillView) => (
    <BillRow
      key={v.bill.id}
      view={v}
      today={today.value}
      onOpen={v.bill.deletedAt ? undefined : () => editBill(v)}
      allowUndo
    />
  );

  return (
    <main class="screen">
      <ScreenHead
        title="Contas do mês"
        help="Contas que chegam todo mês, como luz, água e plano de saúde. Toque em Paguei quando pagar."
      />
      <MonthSwitch month={month} onChange={setMonth} />

      {views.length > 0 && (
        <div class="card totals">
          <div class="total">
            <span class="label">Falta pagar</span>
            <span class="value">
              <Money cents={totals.remainingCents} />
            </span>
          </div>
          <div class="total">
            <span class="label">Já paguei</span>
            <span class="value">
              <Money cents={totals.paidCents} />
            </span>
          </div>
          <div class="total">
            <span class="label">Total do mês</span>
            <span class="value">
              <Money cents={totals.totalCents} />
            </span>
          </div>
        </div>
      )}

      {views.length === 0 ? (
        <EmptyState
          icon="bills"
          title="Nenhuma conta neste mês."
          actions={
            <button
              type="button"
              class="btn btn-primary"
              onClick={() => openSheet({ kind: 'bill' })}
            >
              <Icon name="plus" /> Cadastrar a primeira conta
            </button>
          }
        >
          <p>
            Cadastre as contas que chegam todo mês, como luz e água. Elas vão aparecer aqui sozinhas
            nos próximos meses.
          </p>
        </EmptyState>
      ) : (
        <>
          {open.length > 0 && (
            <section class="section" aria-labelledby="open-title">
              <h2 id="open-title">Falta pagar ({open.length})</h2>
              <ul class="bill-list">{open.map(row)}</ul>
            </section>
          )}
          {paid.length > 0 && (
            <section class="section" aria-labelledby="paid-title">
              <h2 id="paid-title">Já pagas ({paid.length})</h2>
              <ul class="bill-list">{paid.map(row)}</ul>
            </section>
          )}
          <button type="button" class="btn btn-block" onClick={() => openSheet({ kind: 'bill' })}>
            <Icon name="plus" /> Nova conta
          </button>
        </>
      )}
      {viewMode.value && <p class="muted">Modo visualização: as mudanças não ficam guardadas.</p>}
    </main>
  );
}
