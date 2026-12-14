import { Icon } from './Icon';

interface Props {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, hint, checked, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      class="toggle"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span class="toggle-text">
        {label}
        {hint && <span class="toggle-hint">{hint}</span>}
      </span>
      <span class="state">
        <span class="switch" aria-hidden="true">
          <span class="knob">{checked && <Icon name="check" />}</span>
        </span>
        <span class="state-word">{checked ? 'Ligado' : 'Desligado'}</span>
      </span>
    </button>
  );
}
