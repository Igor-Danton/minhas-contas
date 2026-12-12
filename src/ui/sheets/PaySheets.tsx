import { useState } from 'preact/hooks';
import { upcomingAndOverdue, type BillView } from '../../domain/bills';
import { findCategory } from '../../domain/categories';
import { formatDateBR, relativeDayLabel } from '../../domain/dates';
import type { Cents } from '../../domain/money';
import { payBill, snapshot, summary, today } from '../../state/store';
import { Money } from '../components/Money';
import { MoneyInput } from '../components/MoneyInput';
import { navigate } from '../router';
import { Sheet } from './Sheet';
import { closeSheet, openSheet } from './state';
import { Icon } from '../components/Icon';

export const STATUS_LABEL: Record<BillView['status'], string> = {
  paid: 'Paga',
  overdue: 'Atrasada',
  today: 'Vence hoje',
  soon: 'Vence logo',
  pending: 'A pagar',
};

/** One short line about the due date, e.g. "Vence hoje, 12/12/2026" or "Atrasada desde 05/12/2026". */
export function dueText(view: BillView, todayISO: string): string {
  if (view.status === 'paid') return `Paga. Vencia em ${formatDateBR(view.dueDate)}`;
  if (view.status === 'overdue') return `Atrasada desde ${formatDateBR(view.dueDate)}`;
  return `Vence ${relativeDayLabel(view.dueDate, todayISO)}, ${formatDateBR(view.dueDate)}`;
}

/** "Paguei uma conta": unpaid bills of this month and overdue ones from last month. */
export function PayListSheet() {
  const s = snapshot.value;
  const thisMonth = summary.value.billViews.filter((v) => v.status !== 'paid');
  const lastMonthOverdue = upcomingAndOverdue(s, today.value, 0).filter(
    (v) => v.status === 'overdue' && v.month !== summary.value.month,
  );
  const open = [...lastMonthOverdue, ...thisMonth];
  return (
    <Sheet title="Qual conta você pagou?">
      {open.length === 0 ? (
        <div class="empty">
          <p>Todas as contas deste mês já estão pagas.</p>
          {s.bills.filter((b) => !b.deletedAt).length === 0 && (
            <button
              type="button"
              class="btn btn-primary"
              onClick={() => {
                closeSheet();
                setTimeout(() => navigate('/contas'), 50);
              }}
            >
              Cadastrar minhas contas
            </button>
          )}
        </div>
      ) : (
        <ul class="list">
          {open.map((view) => (
            <li key={`${view.bill.id}:${view.month}`}>
              <button
                type="button"
                class="row"
                onClick={() => openSheet({ kind: 'payBill', view })}
              >
                <span class="row-icon">
                  <Icon name={findCategory(s.categories, view.bill.categoryId).icon} />
                </span>
                <span class="row-main">
                  <span class="row-title">{view.bill.name}</span>
                  <span class="row-sub">{dueText(view, today.value)}</span>
                </span>
                <span class="row-value">
                  <Money cents={view.amountCents} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

/** Confirms one bill. Variable bills (luz, água) ask for the real value. */
export function PayBillSheet({ view }: { view: BillView }) {
  const variable = view.bill.kind === 'variable';
  const [cents, setCents] = useState<Cents | null>(view.amountCents);
  const [error, setError] = useState<string | null>(null);

  const confirm = () => {
    if (cents === null) {
      setError('Digite o valor que veio na conta, por exemplo 180,00');
      return;
    }
    payBill(view, cents);
    closeSheet();
  };

  return (
    <Sheet title={`Pagar ${view.bill.name}`}>
      {variable ? (
        <MoneyInput
          id="pay-amount"
          label="Quanto veio na conta?"
          hint="Confira o valor no papel da conta e corrija se for diferente."
          initialCents={view.amountCents}
          onChange={(v) => {
            setCents(v);
            setError(null);
          }}
          error={error}
          autoFocus
        />
      ) : (
        <p class="lead">
          Valor:{' '}
          <strong>
            <Money cents={view.amountCents} />
          </strong>
          <br />
          Vencimento: {formatDateBR(view.dueDate)}
        </p>
      )}
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={confirm}
        autoFocus={!variable}
      >
        Sim, paguei
      </button>
      <button type="button" class="btn btn-block" onClick={closeSheet}>
        Ainda não paguei
      </button>
    </Sheet>
  );
}
