import { useState } from 'preact/hooks';
import {
  BACKUP_EVERY_DAYS,
  backupFileName,
  createBackup,
  describeSummary,
  parseBackup,
  serializeBackup,
  type BackupSummary,
} from '../../data/backup';
import { transactionsToCsv } from '../../data/csv';
import { diffDays, formatDateBR, type ISODate } from '../../domain/dates';
import type { Snapshot } from '../../domain/types';
import { download, shareOrDownload } from '../../platform/share';
import {
  restoreSnapshot,
  settings,
  showToast,
  snapshot,
  today,
  updateSettings,
  viewMode,
} from '../../state/store';
import { ScreenHead } from '../components/ScreenHead';
import { confirmAction } from '../sheets/state';
import { APP_VERSION } from '../version';
import { Icon } from '../components/Icon';

/** How long ago, in everyday words, and whether it is time for a new one. */
function backupAge(lastDate: ISODate | null, now: ISODate): string {
  if (!lastDate) return 'Faça a primeira agora: leva menos de um minuto.';
  const days = diffDays(lastDate, now);
  const ago = days <= 0 ? 'Feita hoje' : days === 1 ? 'Feita ontem' : `Feita há ${days} dias`;
  return days >= BACKUP_EVERY_DAYS
    ? `${ago}. Está na hora de mandar outra.`
    : `${ago}. Está em dia.`;
}

export function Backup() {
  const [pending, setPending] = useState<{ snapshot: Snapshot; summary: BackupSummary } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const lastDate = settings.value.lastBackupAt?.slice(0, 10) ?? null;
  const due = !lastDate || diffDays(lastDate, today.value) >= BACKUP_EVERY_DAYS;

  const send = async () => {
    const now = new Date();
    const text = serializeBackup(createBackup(snapshot.value, APP_VERSION, now));
    const file = new File([text], backupFileName(now), { type: 'application/json' });
    const result = await shareOrDownload(file, 'Cópia do Minhas Contas');
    if (result === 'cancelled') return;
    if (!viewMode.value) updateSettings({ lastBackupAt: now.toISOString() });
    showToast(result === 'shared' ? 'Cópia enviada. Obrigado!' : 'Cópia salva na pasta Downloads.');
  };

  const pick = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) {
      setError(parsed.error);
      setPending(null);
      return;
    }
    setError(null);
    setPending({ snapshot: parsed.snapshot, summary: parsed.summary });
  };

  const restore = () => {
    if (!pending) return;
    const copy = pending;
    confirmAction({
      title: 'Trocar os dados por esta cópia?',
      message: `Tudo o que está no app agora será trocado por: ${describeSummary(copy.summary)}. Isso não pode ser desfeito.`,
      confirmLabel: 'Sim, trocar',
      danger: true,
      onConfirm: async () => {
        await restoreSnapshot(copy.snapshot);
        setPending(null);
        showToast('Cópia recuperada.');
      },
    });
  };

  return (
    <main class="screen">
      <ScreenHead
        title="Cópia de segurança"
        back="/mais"
        help="A cópia guarda todos os seus dados num arquivo. Mande para alguém de confiança: se o celular quebrar ou for trocado, nada se perde."
      />
      <section
        class={`backup-status backup-status-${due ? 'due' : 'ok'}`}
        aria-labelledby="last-backup-title"
      >
        <Icon name={due ? 'alert' : 'checkCircle'} />
        <div>
          <h2 id="last-backup-title" class="backup-status-label">
            Última cópia
          </h2>
          <p class="backup-status-date">{lastDate ? formatDateBR(lastDate) : 'Nenhuma ainda'}</p>
          <p>{backupAge(lastDate, today.value)}</p>
        </div>
      </section>
      <section class="section">
        <button type="button" class="btn btn-primary btn-block btn-lg" onClick={send}>
          <Icon name="share" /> Enviar cópia de segurança
        </button>
        <p class="muted">Escolha o WhatsApp e mande para a pessoa que te ajuda com o app.</p>
      </section>

      <section class="section" aria-labelledby="restore-title">
        <h2 id="restore-title">Recuperar uma cópia</h2>
        <p class="muted">
          Use quando trocar de celular. Escolha o arquivo da cópia que você recebeu.
        </p>
        <label class="btn btn-block" for="restore-file">
          <Icon name="folder" /> Escolher arquivo da cópia
        </label>
        <input
          id="restore-file"
          class="sr-only"
          type="file"
          accept=".json,application/json"
          onChange={pick}
        />
        {error && (
          <p class="alert alert-danger" role="alert">
            {error}
          </p>
        )}
        {pending && (
          <div class="card stack" aria-live="polite">
            <p>
              <strong>
                Cópia de{' '}
                {pending.summary.exportedAt
                  ? formatDateBR(pending.summary.exportedAt.slice(0, 10))
                  : 'data desconhecida'}
              </strong>
              <br />
              {describeSummary(pending.summary)}.
            </p>
            <button type="button" class="btn btn-primary" onClick={restore}>
              Recuperar esta cópia
            </button>
            <button type="button" class="btn" onClick={() => setPending(null)}>
              Cancelar
            </button>
          </div>
        )}
      </section>

      <section class="section" aria-labelledby="csv-title">
        <h2 id="csv-title">Planilha</h2>
        <p class="muted">
          Baixa todos os lançamentos num arquivo que abre no Excel ou no Google Planilhas.
        </p>
        <button
          type="button"
          class="btn btn-block"
          onClick={() => {
            download(
              new File([transactionsToCsv(snapshot.value)], 'minhas-contas-lancamentos.csv', {
                type: 'text/csv',
              }),
            );
            showToast('Planilha salva na pasta Downloads.');
          }}
        >
          <Icon name="sheet" /> Baixar planilha (CSV)
        </button>
      </section>
    </main>
  );
}
