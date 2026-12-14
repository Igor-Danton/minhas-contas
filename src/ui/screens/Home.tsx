import { upcomingAndOverdue } from '../../domain/bills';
import { findCategory } from '../../domain/categories';
import { diffDays, formatDateBR, formatWeekdayDateBR } from '../../domain/dates';
import { formatBRL } from '../../domain/money';
import { billsFingerprint } from '../../data/ics';
import { BACKUP_EVERY_DAYS } from '../../data/backup';
import { RULES } from '../../rules/rules.config';
import {
  alerts,
  settings,
  snapshot,
  summary,
  today,
  updateSettings,
  viewMode,
} from '../../state/store';
import { AlertCard, SpeakButton } from '../components/AlertCard';
import { BillRow } from '../components/BillRow';
import { Icon } from '../components/Icon';
import { Money } from '../components/Money';
import { navigate } from '../router';
import { openSheet } from '../sheets/state';
import { dueText } from '../sheets/PaySheets';
import { EmptyState } from '../components/EmptyState';

/** "segunda-feira, 14/12/2026" becomes "Segunda-feira, 14/12/2026". */
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function Home() {
  const s = snapshot.value;
  const sum = summary.value;
  const hide = settings.value.hideValues;
  const urgent = alerts.value.filter((a) => a.rule === 'billDue');
  const others = alerts.value.filter((a) => a.rule !== 'billDue');
  // Bill alerts carry "<kind>:<billId>:<month>" ids; the rows below use the same bills.
  const urgentKeys = new Set(urgent.map((a) => a.id.slice(a.id.indexOf(':') + 1)));
  const dueNow = upcomingAndOverdue(s, today.value, RULES.billDue.daysAhead).filter((v) =>
    urgentKeys.has(`${v.bill.id}:${v.month}`),
  );
  const upcoming = upcomingAndOverdue(s, today.value, 7).filter(
    (v) => v.status !== 'overdue' && !urgentKeys.has(`${v.bill.id}:${v.month}`),
  );
  const lastBackup = settings.value.lastBackupAt;
  const backupDue =
    !viewMode.value &&
    (!lastBackup || diffDays(lastBackup.slice(0, 10), today.value) >= BACKUP_EVERY_DAYS);
  const calendarOutdated =
    !!settings.value.calendarExportHash &&
    settings.value.calendarExportHash !== billsFingerprint(s.bills);
  const hasAnything = s.transactions.length > 0 || s.bills.length > 0 || s.incomes.length > 0;
  const showProjection = sum.bills.remainingCents > 0 || sum.pendingIncomeCents > 0;

  return (
    <main class="screen">
      <header class="screen-head home-head">
        <h1 tabIndex={-1} data-autofocus>
          Olá!
        </h1>
        <button
          type="button"
          class="eye"
          onClick={() => updateSettings({ hideValues: !hide })}
          aria-pressed={hide}
        >
          <Icon name={hide ? 'eye' : 'eyeOff'} size={1.2} />
          {hide ? 'Mostrar valores' : 'Ocultar valores'}
        </button>
        <p>{capitalize(formatWeekdayDateBR(today.value))}</p>
      </header>

      {!hasAnything && !viewMode.value && (
        <EmptyState
          icon="help"
          title="Comece por aqui"
          actions={
            <>
              <button type="button" class="btn btn-primary" onClick={() => navigate('/mais/renda')}>
                Cadastrar minha renda
              </button>
              <button type="button" class="btn" onClick={() => navigate('/contas')}>
                Cadastrar minhas contas
              </button>
            </>
          }
        >
          <p>
            Cadastre sua aposentadoria e as contas que chegam todo mês. Depois é só anotar os
            gastos.
          </p>
        </EmptyState>
      )}

      <section class="balance" aria-labelledby="left-label">
        <h2 id="left-label" class="balance-label">
          Sobrou este mês
        </h2>
        <p class={`balance-value num ${sum.leftCents < 0 ? 'negative' : ''}`}>
          <Money cents={sum.leftCents} />
        </p>
        <dl class="balance-lines">
          <div class="balance-line">
            <dt>
              <Icon name="received" size={1.2} /> Entrou
            </dt>
            <dd>
              <Money cents={sum.incomeCents} signed="in" />
            </dd>
          </div>
          <div class="balance-line">
            <dt>
              <Icon name="spent" size={1.2} /> Saiu
            </dt>
            <dd>
              <Money cents={sum.expenseCents} signed="out" />
            </dd>
          </div>
          {sum.savedCents > 0 && (
            <div class="balance-line">
              <dt>
                <Icon name="piggy" size={1.2} /> Guardou
              </dt>
              <dd>
                <Money cents={sum.savedCents} />
              </dd>
            </div>
          )}
          {sum.savedCents < 0 && (
            <div class="balance-line">
              <dt>
                <Icon name="piggy" size={1.2} /> Tirou das metas
              </dt>
              <dd>
                <Money cents={-sum.savedCents} />
              </dd>
            </div>
          )}
        </dl>
        {showProjection && (
          <p class="balance-after">
            Depois das contas que faltam, devem sobrar{' '}
            <strong>
              <Money cents={sum.projectedCents} />
            </strong>
            .
          </p>
        )}
      </section>

      {dueNow.length > 0 && (
        <section class="section" aria-labelledby="attention-title">
          <h2 id="attention-title">Precisa de atenção hoje</h2>
          <ul class="bill-list">
            {dueNow.map((v) => (
              <BillRow key={`${v.bill.id}:${v.month}`} view={v} today={today.value} />
            ))}
          </ul>
          <SpeakButton
            label="Ouvir as contas"
            text={urgent.map((a) => `${a.title}. ${a.reason} ${a.suggestion}`).join(' ')}
          />
        </section>
      )}

      <section class="quick" aria-label="O que você quer anotar?">
        <button
          type="button"
          class="quick-action quick-action-main"
          onClick={() => openSheet({ kind: 'expense' })}
        >
          <Icon name="spent" size={1.7} />
          Gastei
        </button>
        <button type="button" class="quick-action" onClick={() => openSheet({ kind: 'income' })}>
          <Icon name="received" size={1.7} />
          Recebi
        </button>
        <button type="button" class="quick-action" onClick={() => openSheet({ kind: 'pay' })}>
          <Icon name="checkCircle" size={1.7} />
          Paguei uma conta
        </button>
      </section>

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
              <span class="label">Já paguei</span>
              <span class="value">
                <Money cents={sum.bills.paidCents} />
              </span>
            </div>
            <div class="total">
              <span class="label">Falta pagar</span>
              <span class="value">
                <Money cents={sum.bills.remainingCents} />
              </span>
            </div>
            <div class="total">
              <span class="label">Total das contas</span>
              <span class="value">
                <Money cents={sum.bills.totalCents} />
              </span>
            </div>
            <p class="totals-note">
              {sum.bills.paidCount} de {sum.bills.count} contas pagas.
            </p>
          </div>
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
          <h3 class="alert-title">
            <Icon name="calendar" /> Suas contas mudaram
          </h3>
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
