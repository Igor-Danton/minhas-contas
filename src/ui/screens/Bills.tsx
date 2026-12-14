import { useState } from 'preact/hooks';
import { billTotals, billViewsForMonth } from '../../domain/bills';
import { findCategory } from '../../domain/categories';
import { formatDateBR } from '../../domain/dates';
import { currentMonth, snapshot, today, unpayBill, viewMode } from '../../state/store';
import { Money } from '../components/Money';
import { MonthSwitch } from '../components/MonthSwitch';
import { ScreenHead } from '../components/ScreenHead';
import { STATUS_LABEL } from '../sheets/PaySheets';
import { confirmAction, openSheet } from '../sheets/state';
import { Icon } from '../components/Icon';

export function Bills() {
  const [month, setMonth] = useState(currentMonth.value);
  const s = snapshot.value;
  const views = billViewsForMonth(s, month, today.value);
  const totals = billTotals(views);

  return (
    <main class="screen">
      <ScreenHead
        title="Contas do mês"
        help="Contas que chegam todo mês, como luz, água e plano de saúde. Toque em Paguei quando pagar."
      />
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={() => openSheet({ kind: 'bill' })}
      >
        <Icon name="plus" /> Nova conta
      </button>
      <MonthSwitch month={month} onChange={setMonth} />

      {views.length > 0 && (
        <div class="card totals">
          <div class="total">
            <span class="label">Total</span>
            <span class="value">
              <Money cents={totals.totalCents} />
            </span>
          </div>
          <div class="total">
            <span class="label">Já paguei</span>
            <span class="value in">
              <Money cents={totals.paidCents} />
            </span>
          </div>
          <div class="total">
            <span class="label">Falta</span>
            <span class="value out">
              <Money cents={totals.remainingCents} />
            </span>
          </div>
        </div>
      )}

      {views.length === 0 ? (
        <div class="card empty">
          <p>Nenhuma conta neste mês.</p>
          <p class="muted">
            Cadastre as contas que chegam todo mês. Elas vão aparecer aqui sozinhas nos próximos
            meses.
          </p>
        </div>
      ) : (
        <ul class="list">
          {views.map((v) => {
            const category = findCategory(s.categories, v.bill.categoryId);
            const paid = v.status === 'paid';
            return (
              <li key={v.bill.id} class="row row-col">
                <div class="row-top">
                  <span class="row-icon">
                    <Icon name={category.icon} />
                  </span>
                  <span class="row-main">
                    <span class="row-title">{v.bill.name}</span>
                    <span class="row-sub">
                      {paid && v.occurrence?.paidAt
                        ? `Paga em ${formatDateBR(v.occurrence.paidAt)}`
                        : `Vence em ${formatDateBR(v.dueDate)}`}
                      {v.bill.kind === 'variable' && !paid ? ' (valor aproximado)' : ''}
                    </span>
                    <span>
                      <span class={`badge badge-${v.status}`}>{STATUS_LABEL[v.status]}</span>
                    </span>
                  </span>
                  <span class="row-value">
                    <Money cents={v.amountCents} />
                  </span>
                </div>
                <div class="row-actions">
                  {paid ? (
                    <button
                      type="button"
                      class="btn"
                      onClick={() =>
                        confirmAction({
                          title: `Desfazer o pagamento de ${v.bill.name}?`,
                          message: 'A conta volta para "a pagar" e o valor volta para o saldo.',
                          confirmLabel: 'Sim, desfazer',
                          onConfirm: () => unpayBill(v.bill.id, v.month),
                        })
                      }
                    >
                      Desfazer pagamento
                    </button>
                  ) : (
                    <button
                      type="button"
                      class="btn btn-primary"
                      onClick={() => openSheet({ kind: 'payBill', view: v })}
                    >
                      Paguei
                    </button>
                  )}
                  {!v.bill.deletedAt && (
                    <button
                      type="button"
                      class="btn"
                      onClick={() =>
                        openSheet(
                          v.bill.installments
                            ? { kind: 'debt', billId: v.bill.id }
                            : { kind: 'bill', bill: v.bill },
                        )
                      }
                    >
                      Mudar ou apagar
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {viewMode.value && <p class="muted">Modo visualização: as mudanças não ficam guardadas.</p>}
    </main>
  );
}
