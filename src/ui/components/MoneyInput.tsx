import { useState } from 'preact/hooks';
import { centsToInput, parseBRL, type Cents } from '../../domain/money';

interface Props {
  id: string;
  label: string;
  hint?: string;
  initialCents?: Cents;
  /** Called with the parsed value, or null while the text is not a valid amount. */
  onChange: (cents: Cents | null) => void;
  error?: string | null;
  autoFocus?: boolean;
}

export function MoneyInput({ id, label, hint, initialCents, onChange, error, autoFocus }: Props) {
  const [text, setText] = useState(initialCents ? centsToInput(initialCents) : '');
  const describedBy =
    [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div class="field">
      <label for={id}>{label}</label>
      {hint && (
        <span id={`${id}-hint`} class="hint">
          {hint}
        </span>
      )}
      <div class="money-input">
        <span class="prefix" aria-hidden="true">
          R$
        </span>
        <input
          id={id}
          class="input num"
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="done"
          placeholder="0,00"
          value={text}
          autoFocus={autoFocus}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          onInput={(e) => {
            const value = (e.currentTarget as HTMLInputElement).value;
            setText(value);
            const parsed = parseBRL(value);
            onChange(parsed.ok ? parsed.cents : null);
          }}
        />
      </div>
      {error && (
        <span id={`${id}-error`} class="error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
