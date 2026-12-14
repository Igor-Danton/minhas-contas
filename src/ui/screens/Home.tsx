import { upcomingAndOverdue } from '../../domain/bills';
import { findCategory } from '../../domain/categories';
import { diffDays, formatDateBR, formatMonthBR, formatWeekdayDateBR } from '../../domain/dates';
import { formatBRL } from '../../domain/money';
import { billsFingerprint } from '../../data/ics';
import {
  alerts,
  settings,
  snapshot,
  summary,
  today,
  updateSettings,
  viewMode,
} from '../../state/store';
import { AlertCard, UrgentBills } from '../components/AlertCard';
import { Icon } from '../components/Icon';
import { Money } from '../components/Money';
import { navigate } from '../router';
import { openSheet } from '../sheets/state';
import { dueText } from '../sheets/PaySheets';

const BACKUP_EVERY_DAYS = 30;

export function Home() {
  const s = snapshot.value;
  const sum = summary.value;
  const hide = settings.value.hideValues;
  const urgent = alerts.value.filter((a) => a.rule === 'billDue');
  const others = alerts.value.filter((a) => a.rule !== 'billDue');
  const upcoming = upcomingAndOverdue(s, today.value, 7).filter((v) => v.status !== 'overdue');
  const lastBackup = settings.value.lastBackupAt;
  const backupDue =
    !viewMode.value &&
    (!lastBackup || diffDays(lastBackup.slice(0, 10), today.value) >= BACKUP_EVERY_DAYS);
  const calendarOutdated =
    !!settings.value.calendarExportHash &&
    settings.value.calendarExportHash !== billsFingerprint(s.bills);
  const hasAnything = s.transactions.length > 0 || s.bills.length > 0 || s.incomes.length > 0;

  return (
    <main class="screen">
      <header class="screen-head">
        <h1 tabIndex={-1} data-autofocus>
          Olá!
        </h1>
        <p>Hoje é {formatWeekdayDateBR(today.value)}.</p>
      </header>

      {urgent.length > 0 && <UrgentBills items={urgent} />}

      <section class="balance" aria-labelledby="left-label">
        <div class="balance-top">
          <span id="left-label" class="balance-label">
            Sobrou este mês
          </span>
          <button
            type="button"
            class="eye"
            onClick={() => updateSettings({ hideValues: !hide })}
            aria-pressed={hide}
          >
            <Icon name={hide ? 'eye' : 'eyeOff'} />
            {hide ? 'Mostrar' : 'Ocultar'}
          </button>
        </div>
        <p class={`balance-value num ${sum.leftCents < 0 ? 'negative' : ''}`}>
          <Money cents={sum.leftCents} />
        </p>
        <p class="balance-detail">
          Entrou <Money cents={sum.incomeCents} /> e saiu <Money cents={sum.expenseCents} />
          {sum.savedCents > 0 && (
            <>
              {' '}
              e guardou <Money cents={sum.savedCents} />
            </>
          )}
          {sum.savedCents < 0 && (
            <>
              {' '}
              e tirou <Money cents={-sum.savedCents} /> das metas
            </>
          )}{' '}
          em {formatMonthBR(sum.month)}.
        </p>
        {sum.bills.remainingCents > 0 || sum.pendingIncomeCents > 0 ? (
          <p class="balance-detail">
            Depois das contas que faltam, devem sobrar <Money cents={sum.projectedCents} />.
          </p>
        ) : null}
      </section>

      <section class="quick" aria-label="O que você quer anotar?">
        <button type="button" class="quick-action" onClick={() => openSheet({ kind: 'expense' })}>
          <span class="quick-icon">
            <Icon name="spent" />
          </span>
          Gastei
        </button>
        <button type="button" class="quick-action" onClick={() => openSheet({ kind: 'income' })}>
          <span class="quick-icon">
            <Icon name="received" />
          </span>
          Recebi
        </button>
        <button type="button" class="quick-action" onClick={() => openSheet({ kind: 'pay' })}>
          <span class="quick-icon">
            <Icon name="checkCircle" />
          </span>
          Paguei uma conta
        </button>
      </section>

      {!hasAnything && !viewMode.value && (
        <section class="card empty">
          <h2>Comece por aqui</h2>
          <p>
            Cadastre sua aposentadoria e as contas que chegam todo mês. Depois é só anotar os
            gastos.
          </p>
          <button type="button" class="btn btn-primary" onClick={() => navigate('/mais/renda')}>
            Cadastrar minha renda
          </button>
          <button type="button" class="btn" onClick={() => navigate('/contas')}>
            Cadastrar minhas contas
          </button>
        </section>
      )}

      {others.length > 0 && (
        <section class="section" aria-labelledby="alerts-title">
          <h2 id="alerts-title">Avisos</h2>
          {others.map((a) => (
            <AlertCard key={a.id} alert={a} />
          ))}
        </section>
      )}

      {sum.bills.count > 0 && (
        <section class="section" aria-labelledby="bills-title">
          <h2 id="bills-title">Contas do mês</h2>
          <div class="card totals">
            <div class="total">
              <span class="label">Total das contas</span>
              <span class="value">
                <Money cents={sum.bills.totalCents} />
              </span>
            </div>
            <div class="total">
              <span class="label">Já paguei</span>
              <span class="value in">
                <Money cents={sum.bills.paidCents} />
              </span>
            </div>
            <div class="total">
              <span class="label">Falta pagar</span>
              <span class="value out">
                <Money cents={sum.bills.remainingCents} />
              </span>
            </div>
          </div>
          <p class="muted">
            {sum.bills.paidCount} de {sum.bills.count} contas pagas.
          </p>
        </section>
      )}

      {upcoming.length > 0 && (
        <section class="section" aria-labelledby="next-title">
          <h2 id="next-title">Vencem nos próximos 7 dias</h2>
          <ul class="list">
            {upcoming.map((v) => (
              <li key={`${v.bill.id}:${v.month}`}>
                <button
                  type="button"
                  class="row"
                  onClick={() => openSheet({ kind: 'payBill', view: v })}
                >
                  <span class="row-icon">
                    <Icon name={findCategory(s.categories, v.bill.categoryId).icon} />
                  </span>
                  <span class="row-main">
                    <span class="row-title">{v.bill.name}</span>
                    <span class="row-sub">{dueText(v, today.value)}</span>
                  </span>
                  <span class="row-value">
                    <Money cents={v.amountCents} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {calendarOutdated && (
        <section class="alert alert-info">
          <h3 class="alert-title">Suas contas mudaram</h3>
          <p>A agenda do celular ainda tem as contas antigas.</p>
          <button type="button" class="btn" onClick={() => navigate('/mais/lembretes')}>
            Atualizar a agenda
          </button>
        </section>
      )}

      {backupDue && (
        <section class="alert alert-info">
          <h3 class="alert-title">
            <Icon name="lifebuoy" /> Hora da cópia de segurança
          </h3>
          <p>
            {lastBackup
              ? `A última cópia foi em ${formatDateBR(lastBackup.slice(0, 10))}.`
              : 'Você ainda não fez nenhuma cópia.'}{' '}
            Mande uma cópia para alguém da família, assim nada se perde se o celular quebrar.
          </p>
          <button type="button" class="btn" onClick={() => navigate('/mais/copia')}>
            Fazer a cópia agora
          </button>
        </section>
      )}
      <p class="sr-only" aria-live="polite">
        Sobrou {hide ? 'valor escondido' : formatBRL(sum.leftCents)}
      </p>
    </main>
  );
}
