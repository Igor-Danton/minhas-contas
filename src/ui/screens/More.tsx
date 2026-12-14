import { navigate } from '../router';
import { ScreenHead } from '../components/ScreenHead';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/icons';
import { settings } from '../../state/store';
import type { Features } from '../../domain/types';

interface Item {
  path: string;
  icon: IconName;
  title: string;
  text: string;
  feature?: keyof Features;
}

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: 'Meu dinheiro',
    items: [
      {
        path: '/mais/renda',
        icon: 'bank',
        title: 'Minha renda',
        text: 'Aposentadoria e descontos.',
      },
      {
        path: '/mais/limites',
        icon: 'target',
        title: 'Limites por categoria',
        text: 'Quanto gastar com cada coisa.',
      },
      {
        path: '/mais/dividas',
        icon: 'installments',
        title: 'Dívidas e prestações',
        text: 'Parcelas e consignado.',
        feature: 'debts',
      },
      {
        path: '/mais/relatorios',
        icon: 'chart',
        title: 'Relatórios',
        text: 'Para onde foi o dinheiro.',
        feature: 'reports',
      },
      {
        path: '/mais/metas',
        icon: 'piggy',
        title: 'Metas',
        text: 'Guardar para a reserva ou um objetivo.',
        feature: 'goals',
      },
    ],
  },
  {
    title: 'Guardar e lembrar',
    items: [
      {
        path: '/mais/copia',
        icon: 'lifebuoy',
        title: 'Cópia de segurança',
        text: 'Mandar ou recuperar uma cópia.',
      },
      {
        path: '/mais/lembretes',
        icon: 'calendar',
        title: 'Lembretes na agenda',
        text: 'As contas na agenda do celular.',
      },
    ],
  },
  {
    title: 'Ajuda',
    items: [
      {
        path: '/mais/ajustes',
        icon: 'sliders',
        title: 'Ajustes',
        text: 'Letra, cores, senha e voz.',
      },
      { path: '/mais/como-usar', icon: 'help', title: 'Como usar', text: 'Rever o passo a passo.' },
      {
        path: '/mais/seguranca',
        icon: 'shield',
        title: 'Cuidado com golpes',
        text: 'Dicas para se proteger.',
      },
      {
        path: '/mais/sobre',
        icon: 'info',
        title: 'Sobre o app',
        text: 'Versão e dados para o suporte.',
      },
      {
        path: '/mais/suporte',
        icon: 'headset',
        title: 'Modo suporte',
        text: 'Para quem ajuda: abrir uma cópia.',
      },
    ],
  },
];

export function More() {
  const features = settings.value.features;
  return (
    <main class="screen">
      <ScreenHead title="Mais opções" />
      {GROUPS.map((group, i) => (
        <section key={group.title} class="section" aria-labelledby={`more-${i}`}>
          <h2 id={`more-${i}`}>{group.title}</h2>
          <ul class="list">
            {group.items
              .filter((item) => !item.feature || features[item.feature])
              .map((item) => (
                <li key={item.path}>
                  <button type="button" class="row" onClick={() => navigate(item.path)}>
                    <span class="row-icon">
                      <Icon name={item.icon} />
                    </span>
                    <span class="row-main">
                      <span class="row-title">{item.title}</span>
                      <span class="row-sub">{item.text}</span>
                    </span>
                    <Icon name="chevronRight" class="row-chevron" />
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
