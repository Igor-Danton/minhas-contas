import { useState } from 'preact/hooks';
import {
  backupFileName,
  createBackup,
  describeSummary,
  parseBackup,
  serializeBackup,
  type BackupSummary,
} from '../../data/backup';
import { transactionsToCsv } from '../../data/csv';
import { formatDateBR } from '../../domain/dates';
import type { Snapshot } from '../../domain/types';
import { download, shareOrDownload } from '../../platform/share';
import {
  restoreSnapshot,
  settings,
  showToast,
  snapshot,
  updateSettings,
  viewMode,
} from '../../state/store';
import { ScreenHead } from '../components/ScreenHead';
import { confirmAction } from '../sheets/state';
import { APP_VERSION } from '../version';
import { Icon } from '../components/Icon';

export function Backup() {
  const [pending, setPending] = useState<{ snapshot: Snapshot; summary: BackupSummary } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const last = settings.value.lastBackupAt;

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
      <section class="section">
        <button type="button" class="btn btn-primary btn-block btn-lg" onClick={send}>
          <Icon name="share" /> Enviar cópia de segurança
        </button>
        <p class="muted">
          {last
            ? `Última cópia: ${formatDateBR(last.slice(0, 10))}.`
            : 'Você ainda não fez nenhuma cópia.'}{' '}
          Escolha o WhatsApp e mande para a pessoa que te ajuda com o app.
        </p>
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
