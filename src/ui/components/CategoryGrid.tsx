import { useState } from 'preact/hooks';
import type { Category } from '../../domain/types';
import { Icon } from './Icon';

interface Props {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
  /** Show only this many at first (plus the chosen one), with a button for the rest. */
  firstCount?: number;
}

export function CategoryGrid({
  categories,
  value,
  onChange,
  label = 'Categoria',
  firstCount,
}: Props) {
  const [showAll, setShowAll] = useState(false);
  const limited = !showAll && firstCount !== undefined && categories.length > firstCount + 1;
  const visible = limited
    ? categories.filter((c, i) => i < firstCount || c.id === value)
    : categories;

  return (
    <div class="field" role="group" aria-labelledby="category-label">
      <span id="category-label" class="label">
        {label}
      </span>
      <div class="category-grid">
        {visible.map((c) => (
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
      {limited && (
        <button type="button" class="btn btn-ghost btn-block" onClick={() => setShowAll(true)}>
          <Icon name="plus" /> Ver todas as categorias ({categories.length})
        </button>
      )}
    </div>
  );
}
