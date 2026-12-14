import { BillSheet } from './BillSheet';
import { CardSheet } from './CardSheet';
import { DebtSheet } from './DebtSheet';
import { ConfirmSheet } from './ConfirmSheet';
import { GoalMoveSheet, GoalSheet } from './GoalSheet';
import { IncomeSheet } from './IncomeSheet';
import { PayBillSheet, PayListSheet } from './PaySheets';
import { sheet } from './state';
import { TransactionSheet } from './TransactionSheet';

export function SheetHost() {
  const s = sheet.value;
  if (!s) return null;
  switch (s.kind) {
    case 'expense':
      return (
        <TransactionSheet key={`e-${s.tx?.id ?? 'new'}`} type="expense" tx={s.tx} card={s.card} />
      );
    case 'income':
      return <TransactionSheet key={`i-${s.tx?.id ?? 'new'}`} type="income" tx={s.tx} />;
    case 'pay':
      return <PayListSheet />;
    case 'payBill':
      return <PayBillSheet key={s.view.bill.id} view={s.view} />;
    case 'bill':
      return <BillSheet key={s.bill?.id ?? 'new'} bill={s.bill} />;
    case 'debt':
      return <DebtSheet key={s.billId ?? 'new'} billId={s.billId} />;
    case 'goal':
      return <GoalSheet key={s.goalId ?? 'new'} goalId={s.goalId} />;
    case 'goal-move':
      return (
        <GoalMoveSheet
          key={`${s.goalId}-${s.direction}`}
          goalId={s.goalId}
          direction={s.direction}
        />
      );
    case 'card':
      return <CardSheet key={s.card?.id ?? 'new'} card={s.card} />;
    case 'incomeForm':
      return <IncomeSheet key={s.income?.id ?? 'new'} income={s.income} />;
    case 'confirm':
      return <ConfirmSheet state={s} />;
  }
}
