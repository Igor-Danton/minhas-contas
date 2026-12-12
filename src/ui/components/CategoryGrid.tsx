import type { Category } from '../../domain/types';
import { Icon } from './Icon';

interface Props {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
}

export function CategoryGrid({ categories, value, onChange, label = 'Categoria' }: Props) {
  return (
    <div class="field" role="group" aria-labelledby="category-label">
      <span id="category-label" class="label">
        {label}
      </span>
      <div class="category-grid">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            class="choice"
            aria-pressed={c.id === value}
            onClick={() => onChange(c.id)}
          >
            <Icon name={c.icon} />
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
