import type { BillView } from '../../domain/bills';
import { relativeDayLabel } from '../../domain/dates';
import { payBill, unpayBill } from '../../state/store';
import { confirmAction, openSheet } from '../sheets/state';
import { Icon } from './Icon';
import type { IconName } from './icons';
import { Money } from './Money';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "12/12" from "2026-12-12". */
const dayMonth = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const STATE_ICON: Record<BillView['status'], IconName> = {
  overdue: 'alert',
  today: 'clock',
  soon: 'clock',
  pending: 'calendar',
  paid: 'checkCircle',
};

/**
 * Where the bill stands, in two or three words. The due date is already on the tile beside it,
 * so it only goes to screen readers (the tile is hidden from them).
 */
export function BillState({ view, today }: { view: BillView; today: string }) {
  const due = <span class="sr-only"> (vencimento {dayMonth(view.dueDate)})</span>;
  switch (view.status) {
    case 'overdue':
      return <>Atrasada{due}</>;
    case 'today':
      return <>Vence hoje</>;
    case 'soon':
      return <>Vence {relativeDayLabel(view.dueDate, today)}</>;
    case 'paid':
      return (
        <>{view.occurrence?.paidAt ? `Paga em ${dayMonth(view.occurrence.paidAt)}` : 'Paga'}</>
      );
    default:
      return (
        <>
          A pagar
          {view.bill.kind === 'variable' && ', valor aproximado'}
          {due}
        </>
      );
  }
}

/** The due day as a small wall-calendar page. Its shape changes with the state, not only its color. */
export function DateTile({ view }: { view: BillView }) {
  const day = Number(view.dueDate.slice(8, 10));
  const month = MONTHS[Number(view.dueDate.slice(5, 7)) - 1];
  return (
    <span class={`date-tile date-tile-${view.status}`} aria-hidden="true">
      {view.status === 'paid' ? (
        <Icon name="check" size={1.5} />
      ) : (
        <>
          <span class="date-tile-day num">{day}</span>
          <span class="date-tile-month">{month}</span>
        </>
      )}
    </span>
  );
}

/** Fixed bills are paid with one tap (and can be undone from the message); variable ones ask the value. */
export function payNow(view: BillView) {
  if (view.bill.kind === 'variable') openSheet({ kind: 'payBill', view });
  else payBill(view, view.amountCents);
}

interface Props {
  view: BillView;
  today: string;
  /** Tapping the name opens the bill to change or delete it. */
  onOpen?: () => void;
  /** Paid bills show "Desfazer" instead of "Paguei". */
  allowUndo?: boolean;
}

export function BillRow({ view, today, onOpen, allowUndo = false }: Props) {
  const paid = view.status === 'paid';
  const body = (
    <>
      <DateTile view={view} />
      <span class="bill-text">
        <span class="bill-name">{view.bill.name}</span>
        <span class="bill-value">
          <Money cents={view.amountCents} />
        </span>
        <span class="bill-state">
          <Icon name={STATE_ICON[view.status]} size={1.1} />
          <span>
            <BillState view={view} today={today} />
          </span>
        </span>
      </span>
    </>
  );

  return (
    <li class={`bill bill-${view.status}`}>
      {onOpen ? (
        <button type="button" class="bill-main" onClick={onOpen}>
          {body}
          <span class="sr-only">. Mudar ou apagar</span>
        </button>
      ) : (
        <div class="bill-main">{body}</div>
      )}
      {!paid && (
        <button
          type="button"
          class="btn btn-primary bill-action"
          aria-label={`Paguei ${view.bill.name}`}
          onClick={() => payNow(view)}
        >
          Paguei
        </button>
      )}
      {paid && allowUndo && (
        <button
          type="button"
          class="btn bill-action"
          aria-label={`Desfazer o pagamento de ${view.bill.name}`}
          onClick={() =>
            confirmAction({
              title: `Desfazer o pagamento de ${view.bill.name}?`,
              message: 'A conta volta para "a pagar" e o valor volta para o saldo.',
              confirmLabel: 'Sim, desfazer',
              onConfirm: () => unpayBill(view.bill.id, view.month),
            })
          }
        >
          Desfazer
        </button>
      )}
    </li>
  );
}
