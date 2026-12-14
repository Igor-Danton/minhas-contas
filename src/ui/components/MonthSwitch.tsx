import { addMonths, formatMonthBR, monthName, type YearMonth } from '../../domain/dates';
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
      {/* Two lines on purpose: the month in large type, the year under it. */}
      <span class="label" aria-live="polite">
        <span class="month-name">{monthName(month)}</span>{' '}
        <span class="month-year">de {month.slice(0, 4)}</span>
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
