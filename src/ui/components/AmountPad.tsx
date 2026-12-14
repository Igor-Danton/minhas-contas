import { useEffect } from 'preact/hooks';
import { appendDigit, formatBRL, removeLastDigit, type Cents } from '../../domain/money';
import { Icon } from './Icon';

interface Props {
  id: string;
  label: string;
  cents: Cents;
  onChange: (cents: Cents) => void;
  error?: string | null;
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * The amount and a large number pad of its own, so nobody has to find the comma on the phone
 * keyboard. A computer keyboard also works: numbers, Backspace and Delete.
 */
export function AmountPad({ id, label, cents, onChange, error }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) onChange(appendDigit(cents, Number(e.key)));
      else if (e.key === 'Backspace') onChange(removeLastDigit(cents));
      else if (e.key === 'Delete') onChange(0);
      else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [cents, onChange]);

  const labelId = `${id}-label`;
  return (
    <div class="amount-pad" role="group" aria-labelledby={labelId}>
      <div class={`amount-display${error ? ' amount-display-error' : ''}`}>
        <span id={labelId} class="amount-label">
          {label}
        </span>
        <output id={id} class="amount-value num" aria-live="polite" aria-labelledby={labelId}>
          {formatBRL(cents)}
        </output>
      </div>
      {error && (
        <p id={`${id}-error`} class="error" role="alert">
          {error}
        </p>
      )}
      <div class="keypad">
        {DIGITS.map((d) => (
          <button
            key={d}
            type="button"
            class="key num"
            onClick={() => onChange(appendDigit(cents, d))}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          class="key key-small"
          aria-label="Limpar o valor"
          onClick={() => onChange(0)}
        >
          Limpar
        </button>
        <button type="button" class="key num" onClick={() => onChange(appendDigit(cents, 0))}>
          0
        </button>
        <button
          type="button"
          class="key key-small"
          aria-label="Apagar o último número"
          onClick={() => onChange(removeLastDigit(cents))}
        >
          <Icon name="backspace" size={1.3} />
          Apagar
        </button>
      </div>
    </div>
  );
}
