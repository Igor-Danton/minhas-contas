import { useEffect, useState } from 'preact/hooks';
import { formatDateBR } from '../../domain/dates';
import { deviceDescription, isInstalled } from '../../platform/device';
import { isPersisted } from '../../platform/persist';
import { settings, showToast, snapshot, viewMode } from '../../state/store';
import { ScreenHead } from '../components/ScreenHead';
import { APP_VERSION } from '../version';

export function About() {
  const s = snapshot.value;
  const [persisted, setPersisted] = useState<boolean | null>(null);
  useEffect(() => {
    void isPersisted().then(setPersisted);
  }, []);

  const last = settings.value.lastBackupAt;
  const lines = [
    `Versão do app: ${APP_VERSION}`,
    `Última cópia de segurança: ${last ? formatDateBR(last.slice(0, 10)) : 'nenhuma'}`,
    `Lançamentos: ${s.transactions.filter((t) => !t.deletedAt).length}`,
    `Contas cadastradas: ${s.bills.filter((b) => !b.deletedAt).length}`,
    `Cartões: ${s.cards.filter((c) => !c.deletedAt).length}`,
    `Aparelho: ${deviceDescription()}`,
    `Instalado na tela inicial: ${isInstalled() ? 'sim' : 'não'}`,
    `Dados protegidos contra limpeza: ${persisted === null ? 'não informado' : persisted ? 'sim' : 'não'}`,
    `Versão dos dados: ${s.schemaVersion}`,
  ];

  return (
    <main class="screen">
      <ScreenHead
        title="Sobre o app"
        back="/mais"
        help="Se precisar de ajuda pelo telefone, leia estas linhas para quem cuida do app."
      />
      {viewMode.value && (
        <p class="alert alert-info">Você está vendo os dados da cópia aberta no modo suporte.</p>
      )}
      <ul class="card list list-plain">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <button
        type="button"
        class="btn btn-block"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(lines.join('\n'));
            showToast('Informações copiadas. Cole no WhatsApp para mandar.');
          } catch {
            showToast('Não deu para copiar. Leia as linhas em voz alta.');
          }
        }}
      >
        Copiar estas informações
      </button>
      <p class="muted">
        Minhas Contas funciona sem internet e não manda seus dados para lugar nenhum. Código aberto,
        licença MIT.
      </p>
    </main>
  );
}
