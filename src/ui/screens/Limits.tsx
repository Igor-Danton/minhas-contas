import { useState } from 'preact/hooks';
import { sortedCategories } from '../../domain/categories';
import { centsToInput, parseBRL, percentOf } from '../../domain/money';
import { spendingByCategory } from '../../domain/summary';
import { RULES } from '../../rules/rules.config';
import { currentMonth, setCategoryLimit, showToast, snapshot } from '../../state/store';
import { Money } from '../components/Money';
import { ScreenHead } from '../components/ScreenHead';
import { Icon } from '../components/Icon';

export function Limits() {
  const s = snapshot.value;
  const spending = spendingByCategory(s, currentMonth.value);
  const categories = sortedCategories(s.categories, 'expense');
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      categories.map((c) => [c.id, c.monthlyLimitCents ? centsToInput(c.monthlyLimitCents) : '']),
    ),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = (id: string) => {
    const text = (drafts[id] ?? '').trim();
    if (text === '') {
      setCategoryLimit(id, undefined);
      setErrors({ ...errors, [id]: '' });
      return;
    }
    const parsed = parseBRL(text);
    if (!parsed.ok) {
      setErrors({ ...errors, [id]: parsed.error });
      return;
    }
    setErrors({ ...errors, [id]: '' });
    setCategoryLimit(id, parsed.cents);
    showToast('Limite guardado.');
  };

  return (
    <main class="screen">
      <ScreenHead
        title="Limites por categoria"
        back="/mais"
        help={`Quanto você quer gastar no mês com cada coisa. O app avisa quando passar de ${RULES.categoryLimit.warnAtPercent}% e quando o limite acabar. Deixe em branco para não ter limite.`}
      />
      <ul class="list">
        {categories.map((c) => {
          const spent = spending.get(c.id) ?? 0;
          const limit = c.monthlyLimitCents;
          const percent = limit ? percentOf(spent, limit) : 0;
          const level =
            percent >= 100
              ? 'danger'
              : percent >= RULES.categoryLimit.warnAtPercent
                ? 'warning'
                : 'ok';
          return (
            <li key={c.id} class="row row-col">
              <div class="row-top">
                <span class="row-icon">
                  <Icon name={c.icon} />
                </span>
                <span class="row-main">
                  <span class="row-title">{c.name}</span>
                  <span class="row-sub">
                    Gasto este mês: <Money cents={spent} />
                    {limit ? (
                      <>
                        {' '}
                        de <Money cents={limit} /> ({percent}%)
                      </>
                    ) : null}
                  </span>
                </span>
              </div>
              {limit ? (
                <div class="progress" role="img" aria-label={`${percent}% do limite usado`}>
                  <span data-level={level} style={{ width: `${Math.min(100, percent)}%` }} />
                </div>
              ) : null}
              <div class="field">
                <label for={`limit-${c.id}`}>Limite por mês</label>
                <div class="row-actions">
                  <div class="money-input limit-input">
                    <span class="prefix" aria-hidden="true">
                      R$
                    </span>
                    <input
                      id={`limit-${c.id}`}
                      class="input num"
                      inputMode="decimal"
                      placeholder="sem limite"
                      value={drafts[c.id] ?? ''}
                      aria-invalid={errors[c.id] ? 'true' : undefined}
                      onInput={(e) =>
                        setDrafts({
                          ...drafts,
                          [c.id]: (e.currentTarget as HTMLInputElement).value,
                        })
                      }
                    />
                  </div>
                  <button type="button" class="btn" onClick={() => save(c.id)}>
                    Guardar
                  </button>
                </div>
                {errors[c.id] && <span class="error">{errors[c.id]}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
