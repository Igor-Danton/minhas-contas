import { useRegisterSW } from 'virtual:pwa-register/preact';

/** "Nova versão disponível — tocar para atualizar". Data is never touched by an update. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Check for a new version every hour while the app stays open.
      if (registration) setInterval(() => void registration.update(), 60 * 60 * 1000);
    },
  });
  if (!needRefresh) return null;
  return (
    <button
      type="button"
      class="banner banner-update"
      onClick={() => void updateServiceWorker(true)}
    >
      Nova versão disponível — tocar para atualizar
    </button>
  );
}
