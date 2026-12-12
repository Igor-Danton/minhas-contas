import { addMonths, formatMonthBR, type YearMonth } from '../../domain/dates';
import { Icon } from './Icon';

interface Props {
  month: YearMonth;
  onChange: (month: YearMonth) => void;
}

export function MonthSwitch({ month, onChange }: Props) {
  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);
  return (
    <div class="month-switch">
      <button
        type="button"
        class="btn"
        onClick={() => onChange(prev)}
        aria-label={`Ver ${formatMonthBR(prev)}`}
      >
        <Icon name="chevronLeft" />
      </button>
      <span class="label" aria-live="polite">
        {formatMonthBR(month)}
      </span>
      <button
        type="button"
        class="btn"
        onClick={() => onChange(next)}
        aria-label={`Ver ${formatMonthBR(next)}`}
      >
        <Icon name="chevronRight" />
      </button>
    </div>
  );
}
