import { useState } from 'preact/hooks';
import { requestPersistence } from '../../platform/persist';
import { updateSettings } from '../../state/store';
import type { IconName } from '../components/icons';
import { Icon } from '../components/Icon';

const STEPS: { art: IconName; title: string; text: string }[] = [
  {
    art: 'bills',
    title: 'Boas-vindas ao Minhas Contas',
    text: 'Aqui você anota o dinheiro que entra e o que sai, e vê quanto sobrou no mês. Tudo fica guardado só neste celular.',
  },
  {
    art: 'spent',
    title: 'Gastou? Anote na hora',
    text: 'Na tela de Início, toque em "Gastei", toque nos números do valor, escolha o tipo de gasto e toque em "Anotar gasto". Para dinheiro que entrou, toque em "Recebi".',
  },
  {
    art: 'checkCircle',
    title: 'Contas do mês',
    text: 'Cadastre uma vez a luz, a água e as outras contas. Elas aparecem sozinhas todo mês. Quando pagar, toque em "Paguei uma conta".',
  },
  {
    art: 'lifebuoy',
    title: 'Cópia de segurança',
    text: 'Uma vez por mês, toque em Mais e depois em "Cópia de segurança" para mandar seus dados pelo WhatsApp a alguém da família.',
  },
];

interface Props {
  onDone?: () => void;
  firstRun?: boolean;
}

export function Tutorial({ onDone, firstRun = false }: Props) {
  const [index, setIndex] = useState(0);
  const step = STEPS[index]!;
  const last = index === STEPS.length - 1;

  const finish = () => {
    if (firstRun) {
      updateSettings({ tutorialDone: true });
      void requestPersistence();
    }
    onDone?.();
  };

  return (
    <main class="fullscreen" aria-live="polite">
      <div class="tutorial-art">
        <Icon name={step.art} size={2.5} />
      </div>
      <h1 tabIndex={-1}>{step.title}</h1>
      <p class="lead">{step.text}</p>
      <div class="steps">
        <div class="dots" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span key={i} data-on={i === index} />
          ))}
        </div>
        <p class="muted">
          Passo {index + 1} de {STEPS.length}
        </p>
      </div>
      <button
        type="button"
        class="btn btn-primary btn-block"
        onClick={() => (last ? finish() : setIndex(index + 1))}
      >
        {last ? 'Começar a usar' : 'Próximo'}
      </button>
      {index > 0 && (
        <button type="button" class="btn btn-block" onClick={() => setIndex(index - 1)}>
          Voltar
        </button>
      )}
      {!last && (
        <button type="button" class="btn btn-ghost btn-block" onClick={finish}>
          Pular explicação
        </button>
      )}
    </main>
  );
}
