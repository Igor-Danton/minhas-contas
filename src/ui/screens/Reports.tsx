import { useState } from 'preact/hooks';
import { findCategory } from '../../domain/categories';
import { formatMonthBR } from '../../domain/dates';
import { sumCents } from '../../domain/money';
import { comparisonParts, expensesByCategory, monthComparison } from '../../domain/reports';
import { currentMonth, snapshot } from '../../state/store';
import { Icon } from '../components/Icon';
import { Money } from '../components/Money';
import { MonthSwitch } from '../components/MonthSwitch';
import { ScreenHead } from '../components/ScreenHead';
import { EmptyState } from '../components/EmptyState';

export function Reports() {
  const [month, setMonth] = useState(currentMonth.value);
  const s = snapshot.value;
  const rows = expensesByCategory(s, month);
  const comparison = monthComparison(s, month);
  const parts = comparison ? comparisonParts(comparison) : null;
  const total = sumCents(rows.map((r) => r.cents));
  const largest = rows[0]?.cents ?? 1;

  return (
    <main class="screen">
      <ScreenHead
        title="Relatórios"
        back="/mais"
        help="Mostra para onde foi o dinheiro no mês, por tipo de gasto. Vale o valor total de cada compra, no dia em que ela foi feita."
      />
      <MonthSwitch month={month} onChange={setMonth} />
      {rows.length === 0 ? (
        <EmptyState icon="chart" title={`Nenhum gasto anotado em ${formatMonthBR(month)}.`}>
          <p>Quando você anotar gastos, este mês mostra para onde foi o dinheiro.</p>
        </EmptyState>
      ) : (
        <>
          <div class="card totals">
            <div class="total">
              <span class="label">Total gasto no mês</span>
              <span class="value out" data-testid="report-total">
                <Money cents={total} />
              </span>
            </div>
          </div>
          {parts && (
            <p class="card report-compare">
              <Icon name="chart" />
              <span>
                {parts.before}
                {parts.cents !== null && <Money cents={parts.cents} />}
                {parts.after}
              </span>
            </p>
          )}
          <ul class="list report-bars" role="list">
            {rows.map((row) => {
              const category = findCategory(s.categories, row.categoryId);
              return (
                <li key={row.categoryId} class="report-row">
                  <span class="report-name">
                    <Icon name={category.icon} /> {category.name}
                  </span>
                  <span class="report-value">
                    <Money cents={row.cents} />
                  </span>
                  <span class="report-track" aria-hidden="true">
                    <span
                      class="report-bar"
                      style={{ width: `${Math.max(2, Math.round((row.cents / largest) * 100))}%` }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </main>
  );
}
