import { signal } from '@preact/signals';

/** Hash routing: GitHub Pages does not rewrite paths, so "#/contas" survives a reload. */
function read(): string {
  const hash = location.hash.replace(/^#/, '');
  return hash.startsWith('/') ? hash : '/';
}

export const route = signal(read());

window.addEventListener('hashchange', () => {
  route.value = read();
  window.scrollTo(0, 0);
});

export function navigate(path: string) {
  if (read() === path) return;
  location.hash = path;
}

export function goBack(fallback = '/') {
  if (history.length > 1) history.back();
  else navigate(fallback);
}

export const TABS = [
  { path: '/', label: 'Início', icon: 'home' },
  { path: '/contas', label: 'Contas', icon: 'bills' },
  { path: '/gastos', label: 'Gastos', icon: 'transactions' },
  { path: '/cartao', label: 'Cartão', icon: 'card' },
  { path: '/mais', label: 'Mais', icon: 'menu' },
] as const;

export function activeTab(path: string): string {
  const match = TABS.slice(1).find((t) => path === t.path || path.startsWith(`${t.path}/`));
  return match ? match.path : '/';
}
