import { signal } from '@preact/signals';
import type { BillView } from '../../domain/bills';
import type { Bill, Card, Id, Income, Transaction } from '../../domain/types';

export type SheetState =
  | { kind: 'expense'; tx?: Transaction; card?: Id }
  | { kind: 'income'; tx?: Transaction }
  | { kind: 'pay' }
  | { kind: 'payBill'; view: BillView }
  | { kind: 'bill'; bill?: Bill }
  | { kind: 'debt'; billId?: Id }
  | { kind: 'goal'; goalId?: Id }
  | { kind: 'goal-move'; goalId: Id; direction: 'in' | 'out' }
  | { kind: 'card'; card?: Card }
  | { kind: 'incomeForm'; income?: Income }
  | {
      kind: 'confirm';
      title: string;
      message: string;
      confirmLabel: string;
      danger?: boolean;
      onConfirm: () => void;
    };

export const sheet = signal<SheetState | null>(null);

/**
 * Each open panel adds one history entry, so the phone's back button closes the panel
 * instead of leaving the app.
 */
export function openSheet(next: SheetState) {
  if (!sheet.value) history.pushState({ sheet: true }, '');
  sheet.value = next;
}

export function closeSheet() {
  if (!sheet.value) return;
  if ((history.state as { sheet?: boolean } | null)?.sheet) history.back();
  else sheet.value = null;
}

window.addEventListener('popstate', () => {
  if (sheet.value) sheet.value = null;
});

export function confirmAction(options: Omit<Extract<SheetState, { kind: 'confirm' }>, 'kind'>) {
  openSheet({ kind: 'confirm', ...options });
}
