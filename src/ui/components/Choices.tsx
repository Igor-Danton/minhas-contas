import type { IconName } from './icons';
import { Icon } from './Icon';

interface Option<T extends string | number> {
  value: T;
  label: string;
  icon?: IconName;
}

interface Props<T extends string | number> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  id: string;
}

/** A set of big buttons where exactly one is chosen (radio group). */
export function Choices<T extends string | number>({
  label,
  options,
  value,
  onChange,
  id,
}: Props<T>) {
  return (
    <div class="field">
      <span id={id} class="label">
        {label}
      </span>
      <div class="choices" role="radiogroup" aria-labelledby={id}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            class="choice"
            aria-checked={o.value === value}
            onClick={() => onChange(o.value)}
          >
            {o.icon && <Icon name={o.icon} />}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
