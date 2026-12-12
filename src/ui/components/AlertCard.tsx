import type { Alert } from '../../rules/engine';
import { canSpeak, speak } from '../../platform/speech';
import { settings } from '../../state/store';
import { openSheet } from '../sheets/state';
import { Icon } from './Icon';
import type { IconName } from './icons';

const ICON: Record<Alert['level'], IconName> = { danger: 'alert', warning: 'bell', info: 'info' };

function SpeakButton({ text }: { text: string }) {
  if (!settings.value.speech || !canSpeak()) return null;
  return (
    <button type="button" class="btn" onClick={() => speak(text)}>
      <Icon name="volume" /> Ouvir aviso
    </button>
  );
}

export function AlertCard({ alert }: { alert: Alert }) {
  return (
    <article class={`alert alert-${alert.level}`} aria-label={alert.title}>
      <h3 class="alert-title">
        <Icon name={ICON[alert.level]} />
        <span>{alert.title}</span>
      </h3>
      <p class="alert-reason">{alert.reason}</p>
      <p class="alert-suggestion">{alert.suggestion}</p>
      <SpeakButton text={`${alert.title}. ${alert.reason} ${alert.suggestion}`} />
    </article>
  );
}

/** Bills due soon or overdue, grouped in one card at the top of Início so they come before anything else. */
export function UrgentBills({ items }: { items: Alert[] }) {
  const first = items[0];
  if (!first) return null;
  const level = items.some((a) => a.level === 'danger') ? 'danger' : 'warning';
  const sameSuggestion = items.every((a) => a.suggestion === first.suggestion);
  const title = items.length === 1 ? first.title : `${items.length} contas pedem atenção`;
  const spoken = items.map((a) => `${a.title}. ${a.reason}`).join(' ');

  return (
    <section class={`alert alert-${level}`} aria-labelledby="urgent-title">
      <h2 id="urgent-title" class="alert-title">
        <Icon name={ICON[level]} />
        <span>{title}</span>
      </h2>
      {items.length === 1 ? (
        <p class="alert-reason">{first.reason}</p>
      ) : (
        <ul class="alert-list">
          {items.map((a) => (
            <li key={a.id}>
              <strong>{a.title}.</strong> {a.reason}
              {!sameSuggestion && <> {a.suggestion}</>}
            </li>
          ))}
        </ul>
      )}
      {sameSuggestion && <p class="alert-suggestion">{first.suggestion}</p>}
      <div class="row-actions">
        <button type="button" class="btn" onClick={() => openSheet({ kind: 'pay' })}>
          <Icon name="checkCircle" /> Paguei uma conta
        </button>
        <SpeakButton text={`${spoken} ${sameSuggestion ? first.suggestion : ''}`} />
      </div>
    </section>
  );
}
