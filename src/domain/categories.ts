import type { Category } from './types';

/** Default categories, chosen for the reality of a retired person in Brazil. `icon` is an icon name (see ui/components/icons.ts). */
const BASE: Omit<Category, 'order'>[] = [
  { id: 'farmacia', name: 'Farmácia', icon: 'pill', kind: 'expense' },
  { id: 'mercado', name: 'Mercado', icon: 'cart', kind: 'expense' },
  { id: 'saude', name: 'Saúde', icon: 'health', kind: 'expense' },
  { id: 'luz', name: 'Luz', icon: 'zap', kind: 'expense' },
  { id: 'agua', name: 'Água', icon: 'droplet', kind: 'expense' },
  { id: 'gas', name: 'Gás', icon: 'flame', kind: 'expense' },
  { id: 'internet', name: 'Internet', icon: 'wifi', kind: 'expense' },
  { id: 'telefone', name: 'Telefone', icon: 'phone', kind: 'expense' },
  { id: 'casa', name: 'Casa', icon: 'house', kind: 'expense' },
  { id: 'familia', name: 'Família', icon: 'family', kind: 'expense' },
  { id: 'transporte', name: 'Transporte', icon: 'bus', kind: 'expense' },
  { id: 'lazer', name: 'Lazer', icon: 'ticket', kind: 'expense' },
  { id: 'roupas', name: 'Roupas', icon: 'shirt', kind: 'expense' },
  { id: 'outros', name: 'Outros', icon: 'box', kind: 'expense' },
  { id: 'aposentadoria', name: 'Aposentadoria', icon: 'bank', kind: 'income' },
  { id: 'decimo', name: '13º salário', icon: 'gift', kind: 'income' },
  { id: 'aluguel', name: 'Aluguel', icon: 'key', kind: 'income' },
  { id: 'outras-entradas', name: 'Outras entradas', icon: 'coins', kind: 'income' },
];

export const DEFAULT_CATEGORIES: Category[] = BASE.map((c, order) => ({ ...c, order }));

export const FALLBACK_CATEGORY: Category = {
  id: 'outros',
  name: 'Outros',
  icon: 'box',
  kind: 'expense',
  order: 99,
};

export function findCategory(categories: readonly Category[], id: string): Category {
  return categories.find((c) => c.id === id) ?? FALLBACK_CATEGORY;
}

export function sortedCategories(
  categories: readonly Category[],
  kind: Category['kind'],
): Category[] {
  return categories.filter((c) => c.kind === kind).sort((a, b) => a.order - b.order);
}
