import type { Alert } from '../../rules/engine';
import { canSpeak, speak } from '../../platform/speech';
import { settings } from '../../state/store';
import { Icon } from './Icon';
import type { IconName } from './icons';

const ICON: Record<Alert['level'], IconName> = { danger: 'alert', warning: 'bell', info: 'info' };

export function SpeakButton({ text, label = 'Ouvir aviso' }: { text: string; label?: string }) {
  if (!settings.value.speech || !canSpeak()) return null;
  return (
    <button type="button" class="btn" onClick={() => speak(text)}>
      <Icon name="volume" /> {label}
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
      <p class="alert-suggestion">O que fazer: {alert.suggestion}</p>
      <SpeakButton text={`${alert.title}. ${alert.reason} ${alert.suggestion}`} />
    </article>
  );
}
