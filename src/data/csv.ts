import { findCategory } from '../domain/categories';
import { formatDateBR } from '../domain/dates';
import { centsToInput } from '../domain/money';
import type { PaymentMethod, Snapshot } from '../domain/types';

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: 'Dinheiro',
  pix: 'Pix',
  debit: 'Débito',
  card: 'Cartão de crédito',
};

function cell(value: string): string {
  return /[";\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** CSV for spreadsheets in Portuguese: ";" separator, decimal comma, UTF-8 with BOM. */
export function transactionsToCsv(snapshot: Snapshot): string {
  const header = [
    'Data',
    'Tipo',
    'Descrição',
    'Categoria',
    'Valor',
    'Forma de pagamento',
    'Cartão',
    'Parcelas',
  ];
  const rows = snapshot.transactions
    .filter((t) => !t.deletedAt)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [
      formatDateBR(t.date),
      t.type === 'income' ? 'Entrada' : 'Saída',
      t.description,
      findCategory(snapshot.categories, t.categoryId).name,
      centsToInput(t.amountCents),
      METHOD_LABEL[t.method],
      t.cardId ? (snapshot.cards.find((c) => c.id === t.cardId)?.nickname ?? '') : '',
      t.method === 'card' ? String(t.installments ?? 1) : '',
    ]);
  return '\ufeff' + [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n';
}
