import { useState } from 'preact/hooks';
import { netIncomeFor, suggestLimits } from '../../domain/budget';
import { sortedCategories } from '../../domain/categories';
import { centsToInput, parseBRL, percentOf } from '../../domain/money';
import { spendingByCategory } from '../../domain/summary';
import { LIMIT_WEIGHTS, RULES } from '../../rules/rules.config';
import {
  applyLimits,
  currentMonth,
  setCategoryLimit,
  showToast,
  snapshot,
} from '../../state/store';
import { navigate } from '../router';
import { Money } from '../components/Money';
import { ScreenHead } from '../components/ScreenHead';
import { Icon } from '../components/Icon';

export function Limits() {
  const s = snapshot.value;
  const spending = spendingByCategory(s, currentMonth.value);
  const categories = sortedCategories(s.categories, 'expense');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [previewing, setPreviewing] = useState(false);
  const netCents = netIncomeFor(s, currentMonth.value);
  const suggestion = suggestLimits(netCents, LIMIT_WEIGHTS);
  const suggested = categories.filter((c) => suggestion.has(c.id));
  const draftOf = (id: string, limit?: number) => drafts[id] ?? (limit ? centsToInput(limit) : '');

  const confirmSuggestion = () => {
    applyLimits(suggestion);
    setDrafts({});
    setPreviewing(false);
  };
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = (id: string) => {
    const text = (
      drafts[id] ?? draftOf(id, categories.find((c) => c.id === id)?.monthlyLimitCents)
    ).trim();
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
      <section class="stack" aria-label="Limites sugeridos">
        {netCents <= 0 ? (
          <>
            <p>Cadastre sua renda em Mais → Minha renda para ver uma sugestão.</p>
            <button type="button" class="btn" onClick={() => navigate('/mais/renda')}>
              <Icon name="cash" />
              Cadastrar renda
            </button>
          </>
        ) : previewing ? (
          <>
            <ul class="list" aria-label="Limites que serão usados">
              {suggested.map((c) => (
                <li key={c.id} class="row">
                  <span class="row-main">
                    <span class="row-title">{c.name}:</span>
                    <span class="row-sub">
                      {c.monthlyLimitCents ? (
                        <>
                          de <Money cents={c.monthlyLimitCents} />
                        </>
                      ) : (
                        'sem limite'
                      )}{' '}
                      {c.monthlyLimitCents ? 'para' : '→'}{' '}
                      <Money cents={suggestion.get(c.id) ?? 0} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" class="btn btn-primary btn-block" onClick={confirmSuggestion}>
              <Icon name="check" />
              Sim, usar sugestão
            </button>
            <button type="button" class="btn btn-block" onClick={() => setPreviewing(false)}>
              Agora não
            </button>
          </>
        ) : (
          <button type="button" class="btn btn-block" onClick={() => setPreviewing(true)}>
            <Icon name="sliders" />
            Usar sugestão
          </button>
        )}
      </section>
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
                      value={draftOf(c.id, limit)}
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
