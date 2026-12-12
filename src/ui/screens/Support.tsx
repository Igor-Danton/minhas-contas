import { useState } from 'preact/hooks';
import { describeSummary, parseBackup } from '../../data/backup';
import { formatDateBR } from '../../domain/dates';
import { buildDemoSnapshot } from '../../demo/seed';
import { enterViewMode, viewMode } from '../../state/store';
import { ScreenHead } from '../components/ScreenHead';
import { navigate } from '../router';
import { Icon } from '../components/Icon';

export function Support() {
  const [error, setError] = useState<string | null>(null);

  const open = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) return setError(parsed.error);
    setError(null);
    const date = parsed.summary.exportedAt
      ? formatDateBR(parsed.summary.exportedAt.slice(0, 10))
      : 'data desconhecida';
    enterViewMode(parsed.snapshot, `Cópia de ${date} (${describeSummary(parsed.summary)})`);
    navigate('/');
  };

  return (
    <main class="screen">
      <ScreenHead
        title="Modo suporte"
        back="/mais"
        help="Para quem ajuda à distância. Abre a cópia de outra pessoa só para olhar, sem misturar com os dados deste aparelho."
      />
      {viewMode.value && (
        <p class="alert alert-info">
          Já existe uma cópia aberta. Use "Sair" na faixa roxa para voltar aos seus dados.
        </p>
      )}
      <label class="btn btn-primary btn-block" for="view-file">
        <Icon name="search" /> Abrir cópia em modo visualização
      </label>
      <input
        id="view-file"
        class="sr-only"
        type="file"
        accept=".json,application/json"
        onChange={open}
      />
      {error && (
        <p class="alert alert-danger" role="alert">
          {error}
        </p>
      )}
      <section class="card prose">
        <h2>Como funciona</h2>
        <ul>
          <li>Nada da cópia é gravado neste aparelho. Os seus dados continuam intactos.</li>
          <li>Você pode navegar e até testar lançamentos: tudo some ao sair.</li>
          <li>
            A data de hoje é a deste aparelho, então avisos de vencimento podem mudar conforme o
            dia.
          </li>
        </ul>
      </section>
      <button
        type="button"
        class="btn btn-block"
        onClick={() => {
          enterViewMode(buildDemoSnapshot(), 'Exemplo com dados fictícios');
          navigate('/');
        }}
      >
        <Icon name="flask" /> Ver um exemplo com dados fictícios
      </button>
    </main>
  );
}
