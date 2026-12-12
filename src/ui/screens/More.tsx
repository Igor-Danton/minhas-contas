import { navigate } from '../router';
import { ScreenHead } from '../components/ScreenHead';
import { Icon } from '../components/Icon';

const ITEMS = [
  {
    path: '/mais/copia',
    icon: 'lifebuoy',
    title: 'Cópia de segurança',
    text: 'Mandar uma cópia pelo WhatsApp ou recuperar uma cópia.',
  },
  {
    path: '/mais/renda',
    icon: 'bank',
    title: 'Minha renda',
    text: 'Aposentadoria, 13º e desconto do consignado.',
  },
  {
    path: '/mais/limites',
    icon: 'target',
    title: 'Limites por categoria',
    text: 'Quanto você quer gastar no mês com cada coisa.',
  },
  {
    path: '/mais/lembretes',
    icon: 'calendar',
    title: 'Lembretes na agenda',
    text: 'Colocar as contas na agenda do celular.',
  },
  {
    path: '/mais/ajustes',
    icon: 'sliders',
    title: 'Ajustes',
    text: 'Tamanho da letra, cores, senha e voz.',
  },
  {
    path: '/mais/como-usar',
    icon: 'help',
    title: 'Como usar',
    text: 'Rever o passo a passo do começo.',
  },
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
    text: 'Versão e informações para o suporte.',
  },
  {
    path: '/mais/suporte',
    icon: 'headset',
    title: 'Modo suporte',
    text: 'Para quem ajuda: abrir uma cópia só para olhar.',
  },
];

export function More() {
  return (
    <main class="screen">
      <ScreenHead title="Mais opções" />
      <ul class="list">
        {ITEMS.map((item) => (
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
    </main>
  );
}
