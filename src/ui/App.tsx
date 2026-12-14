import { useEffect } from 'preact/hooks';
import type { Features } from '../domain/types';
import { exitViewMode, loadError, ready, settings, unlocked, viewMode } from '../state/store';
import { Icon } from './components/Icon';
import { Toast } from './components/Toast';
import { activeTab, route, TABS } from './router';
import { About } from './screens/About';
import { Backup } from './screens/Backup';
import { Bills } from './screens/Bills';
import { Cards } from './screens/Cards';
import { Debts } from './screens/Debts';
import { Reports } from './screens/Reports';
import { Goals } from './screens/Goals';
import { Home } from './screens/Home';
import { HowTo } from './screens/HowTo';
import { IncomeScreen } from './screens/Income';
import { Limits } from './screens/Limits';
import { More } from './screens/More';
import { PinLock } from './screens/PinLock';
import { Reminders } from './screens/Reminders';
import { Safety } from './screens/Safety';
import { SettingsScreen } from './screens/Settings';
import { Support } from './screens/Support';
import { Transactions } from './screens/Transactions';
import { Tutorial } from './screens/Tutorial';
import { SheetHost } from './sheets/SheetHost';
import { UpdatePrompt } from './UpdatePrompt';

const SCREENS: Record<string, () => preact.JSX.Element> = {
  '/': Home,
  '/contas': Bills,
  '/gastos': Transactions,
  '/cartao': Cards,
  '/mais': More,
  '/mais/copia': Backup,
  '/mais/renda': IncomeScreen,
  '/mais/limites': Limits,
  '/mais/dividas': Debts,
  '/mais/relatorios': Reports,
  '/mais/metas': Goals,
  '/mais/lembretes': Reminders,
  '/mais/ajustes': SettingsScreen,
  '/mais/como-usar': HowTo,
  '/mais/seguranca': Safety,
  '/mais/sobre': About,
  '/mais/suporte': Support,
};

/** V2 screens open only while their switch is on, even when reached by address or "Voltar". */
const FEATURE_ROUTES: Readonly<Record<string, keyof Features>> = {
  '/mais/dividas': 'debts',
  '/mais/relatorios': 'reports',
  '/mais/metas': 'goals',
};

function screenFor(path: string): () => preact.JSX.Element {
  const feature = FEATURE_ROUTES[path];
  if (feature && !settings.value.features[feature]) return More;
  return SCREENS[path] ?? Home;
}

function useAppearance() {
  const s = settings.value;
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.font = s.fontSize;
    root.dataset.contrast = s.highContrast ? 'high' : 'normal';
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      root.dataset.theme = s.theme === 'system' ? (media.matches ? 'dark' : 'light') : s.theme;
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [s.fontSize, s.highContrast, s.theme]);
}

function TabBar() {
  const current = activeTab(route.value);
  return (
    <nav class="tabbar" aria-label="Menu principal">
      <ul>
        {TABS.map((tab) => (
          <li key={tab.path}>
            <a href={`#${tab.path}`} aria-current={current === tab.path ? 'page' : undefined}>
              <Icon name={tab.icon} />
              {tab.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function App() {
  useAppearance();
  // Registered before any gate (PIN, tutorial) so the app works offline from the very first visit.
  return (
    <>
      <UpdatePrompt />
      <AppBody />
    </>
  );
}

function AppBody() {
  if (!ready.value) return null; // local data loads in milliseconds: no spinner
  if (loadError.value) {
    return (
      <main class="fullscreen">
        <h1>Não consegui abrir seus dados</h1>
        <p>{loadError.value}</p>
        <p>
          Feche o app e abra de novo. Se continuar, peça ajuda para quem cuida do app e informe esta
          mensagem.
        </p>
      </main>
    );
  }
  if (!unlocked.value && !viewMode.value) return <PinLock />;
  if (!settings.value.tutorialDone) return <Tutorial firstRun />;

  const Screen = screenFor(route.value);
  return (
    <>
      {viewMode.value && (
        <div class="banner banner-view" role="status">
          <span class="banner-text">
            <strong>Só para ver, nada é salvo.</strong> {viewMode.value.label}
          </span>
          <button type="button" class="btn" onClick={exitViewMode}>
            Sair
          </button>
        </div>
      )}
      <Screen key={route.value} />
      <TabBar />
      <SheetHost />
      <Toast />
    </>
  );
}
