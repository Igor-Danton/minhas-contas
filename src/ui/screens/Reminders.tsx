import { activeBills, billsFingerprint, billsToIcs } from '../../data/ics';
import { shareOrDownload } from '../../platform/share';
import { settings, showToast, snapshot, today, updateSettings, viewMode } from '../../state/store';
import { ScreenHead } from '../components/ScreenHead';
import { navigate } from '../router';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';

export function Reminders() {
  const bills = activeBills(snapshot.value.bills, today.value);
  const exported = settings.value.calendarExportHash;
  const outdated = !!exported && exported !== billsFingerprint(snapshot.value.bills);

  const exportCalendar = async () => {
    const file = new File(
      [billsToIcs(bills, today.value, new Date())],
      'minhas-contas-lembretes.ics',
      { type: 'text/calendar' },
    );
    const result = await shareOrDownload(file, 'Lembretes das contas');
    if (result === 'cancelled') return;
    if (!viewMode.value)
      updateSettings({ calendarExportHash: billsFingerprint(snapshot.value.bills) });
    showToast('Arquivo pronto. Abra com a Agenda do celular e toque em Importar ou Salvar.');
  };

  return (
    <main class="screen">
      <ScreenHead
        title="Lembretes na agenda"
        back="/mais"
        help="O app avisa das contas quando você abre ele. Para receber o aviso mesmo com o app fechado, coloque as contas na agenda do celular."
      />
      {bills.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="Cadastre suas contas primeiro"
          actions={
            <button type="button" class="btn btn-primary" onClick={() => navigate('/contas')}>
              Ir para Contas
            </button>
          }
        >
          <p>Depois, as contas vão para a agenda do celular com um toque.</p>
        </EmptyState>
      ) : (
        <>
          {outdated && (
            <p class="alert alert-warning">
              Você mudou suas contas depois da última vez. Faça de novo para a agenda ficar certa.
            </p>
          )}
          <button type="button" class="btn btn-primary btn-block btn-lg" onClick={exportCalendar}>
            <Icon name="calendar" /> Colocar minhas contas na agenda
          </button>
          <section class="card prose">
            <h2>Como funciona</h2>
            <ol>
              <li>Toque no botão acima.</li>
              <li>
                Escolha <strong>Agenda</strong> (ou <strong>Calendário</strong>) na lista que
                aparecer.
              </li>
              <li>
                Toque em <strong>Importar</strong> ou <strong>Salvar</strong>.
              </li>
            </ol>
            <p>
              Cada conta vira um lembrete todo mês: um aviso no dia anterior às 9h e outro no dia do
              vencimento às 9h. São {bills.length} {bills.length === 1 ? 'conta' : 'contas'}.
            </p>
            <p class="muted">
              Se a agenda não abrir o arquivo, peça ajuda para quem cuida do app: dá para importar
              uma vez pelo computador. Se você fizer de novo depois de mudar as contas, a agenda
              atualiza os lembretes em vez de repetir.
            </p>
          </section>
        </>
      )}
    </main>
  );
}
