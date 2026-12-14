import { formatBRL, HIDDEN_MONEY, type Cents } from '../../domain/money';
import { settings } from '../../state/store';

interface Props {
  cents: Cents;
  /** Shows "+" or "−" and colors the value (entrada verde, saída vermelha). */
  signed?: 'in' | 'out';
  class?: string;
}

/** Every amount on screen goes through here, so "ocultar valores" works everywhere. */
export function Money({ cents, signed, class: className = '' }: Props) {
  const classes = ['num', signed ?? '', className].filter(Boolean).join(' ');
  if (settings.value.hideValues) {
    return (
      <span class={classes} aria-label="valor escondido">
        {HIDDEN_MONEY}
      </span>
    );
  }
  const prefix = signed === 'in' ? '+ ' : signed === 'out' ? '− ' : '';
  return <span class={classes}>{prefix + formatBRL(cents)}</span>;
}
