import { incomeBreakdown, payDateFor, paysIn } from '../../domain/incomes';
import { formatDateBR, monthName } from '../../domain/dates';
import { currentMonth, snapshot } from '../../state/store';
import { Money } from '../components/Money';
import { ScreenHead } from '../components/ScreenHead';
import { openSheet } from '../sheets/state';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';

export function IncomeScreen() {
  const incomes = snapshot.value.incomes.filter((i) => !i.deletedAt);
  const month = currentMonth.value;
  return (
    <main class="screen">
      <ScreenHead
        title="Minha renda"
        back="/mais"
        help="O dinheiro que cai todo mês. No dia do pagamento ele entra sozinho no app, já sem o desconto do consignado."
      />
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={() => openSheet({ kind: 'incomeForm' })}
      >
        <Icon name="plus" /> Cadastrar renda
      </button>
      {incomes.length === 0 && (
        <EmptyState icon="bank" title="Cadastre sua renda">
          <p>Comece pela aposentadoria ou pensão do INSS, com o botão acima.</p>
        </EmptyState>
      )}
      <ul class="list">
        {incomes.map((income) => {
          const b = incomeBreakdown(income, month);
          const when = income.months?.length
            ? `Cai em ${income.months.map((m) => monthName(`2000-${String(m).padStart(2, '0')}`)).join(' e ')}, dia ${income.payDay}`
            : paysIn(income, month)
              ? `Cai todo dia ${income.payDay}. Este mês: ${formatDateBR(payDateFor(income, month))}`
              : `Cai todo dia ${income.payDay}`;
          return (
            <li key={income.id} class="row row-col">
              <div class="row-top">
                <span class="row-icon">
                  <Icon
                    name={
                      income.type === 'thirteenth'
                        ? 'gift'
                        : income.type === 'rent'
                          ? 'key'
                          : 'bank'
                    }
                  />
                </span>
                <span class="row-main">
                  <span class="row-title">{income.name}</span>
                  <span class="row-sub">{when}</span>
                </span>
              </div>
              <div class="totals">
                <div class="total">
                  <span class="label">Bruto</span>
                  <span class="value">
                    <Money cents={b.grossCents} />
                  </span>
                </div>
                {b.deductionsCents > 0 && (
                  <div class="total">
                    <span class="label">Consignado</span>
                    <span class="value out">
                      <Money cents={b.deductionsCents} signed="out" />
                    </span>
                  </div>
                )}
                <div class="total">
                  <span class="label">Cai na conta</span>
                  <span class="value in">
                    <Money cents={b.netCents} />
                  </span>
                </div>
              </div>
              <button
                type="button"
                class="btn"
                onClick={() => openSheet({ kind: 'incomeForm', income })}
              >
                Mudar ou apagar
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
