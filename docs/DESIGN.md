# Design system

Direção: **banco digital sóbrio**. Uma superfície clara e calma, um único elemento forte (o cartão "Sobrou este mês" em azul-marinho sólido), ícones de traço próprios e nenhum enfeite sem função. Nada de gradientes, neon, vidro fosco, sombras pesadas ou emoji no lugar de ícone.

## Onde ficam as coisas

| Arquivo                                                           | Conteúdo                                                                                                                                                              |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`src/ui/styles/tokens.css`](../src/ui/styles/tokens.css)         | **Único lugar com valores crus**: paleta, cores semânticas, tipografia, espaçamento, raios, sombra, tamanhos, movimento. Também as variações escuro e alto contraste. |
| [`src/ui/styles/base.css`](../src/ui/styles/base.css)             | Elementos HTML, foco visível, utilitários (`.num`, `.in`, `.out`, `.sr-only`), movimento reduzido.                                                                    |
| [`src/ui/styles/components.css`](../src/ui/styles/components.css) | Componentes. Só usa `var(--...)`.                                                                                                                                     |
| [`src/ui/components/icons.ts`](../src/ui/components/icons.ts)     | Conjunto de ícones SVG 24×24, traço de 2 px, desenhados para o app.                                                                                                   |

Regra: um componente nunca usa hex, px soltos ou sombras próprias. Se faltar um valor, ele entra primeiro em `tokens.css`. Só a largura da barra de progresso dos limites é inline, porque vem do dado.

## Cores

| Token                   | Claro                     | Uso                                                                                                           |
| ----------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--color-bg`            | `#F3F5F6`                 | Fundo                                                                                                         |
| `--color-surface`       | `#FFFFFF`                 | Cartões, linhas, campos                                                                                       |
| `--color-primary`       | `#17324D`                 | Azul institucional: botão principal, links, aba ativa, ícones                                                 |
| `--color-primary-soft`  | `#E8EEF4`                 | Fundo dos ícones das linhas, opção escolhida                                                                  |
| `--color-secondary`     | `#2F7568`                 | Verde: estado "Ligado", barra de progresso                                                                    |
| `--color-text`          | `#17202A`                 | Texto principal (15:1 no fundo, AAA)                                                                          |
| `--color-text-muted`    | `#56636F`                 | Texto secundário (5,6:1 no fundo). O `#637180` sugerido dava só 4,57:1 sobre `#F3F5F6`, então foi escurecido. |
| `--color-border`        | `#D9E0E6`                 | Divisórias e contorno de cartões (decorativo)                                                                 |
| `--color-border-strong` | `#7A8794`                 | Borda de campos de digitar (3,4:1, exigência de 3:1 para controles)                                           |
| `--color-money-in`      | `#1E5A4E`                 | Dinheiro que entrou (8:1, AAA)                                                                                |
| `--color-money-out`     | `#A3262A`                 | Dinheiro que saiu (7,3:1, AAA)                                                                                |
| `--color-warn-*`        | `#6B4400` sobre `#FFF4DB` | Avisos (7,8:1)                                                                                                |
| `--color-danger-*`      | `#9B2226` sobre `#FDECEC` | Atrasos e erros (6,9:1)                                                                                       |
| `--color-info-*`        | `#17324D` sobre `#E8EEF4` | Informação (11:1)                                                                                             |
| `--color-focus`         | `#B45309`                 | Contorno de foco (≥4,3:1 em todos os fundos claros; `#FFB547` sobre o azul)                                   |

A cor nunca é o único sinal: entradas e saídas levam "+" e "−", estados das contas têm texto ("Paga", "Atrasada"), e os interruptores mostram "Ligado"/"Desligado".

**Tema escuro**: fundo `#0F1720`, superfície `#17212D`, texto `#E9EEF3`, azul claro `#9EC1E6`, verde `#7CC4B2`. Todos os pares passam de 7:1 menos as bordas.
**Alto contraste**: preto no branco (ou o inverso), bordas de 2 a 3 px, sem fundos tingidos.

## Tipografia

Fonte do sistema (`system-ui`), sem baixar nada. Tudo em `rem`, então a opção "Tamanho da letra" (18, 20 ou 23 px na raiz) escala a interface inteira.

| Token            | rem  | Uso                                                               |
| ---------------- | ---- | ----------------------------------------------------------------- |
| `--text-sm`      | 0,9  | Detalhes, rótulos de aba (o menor texto: 16 px no tamanho normal) |
| `--text-md`      | 1    | Corpo                                                             |
| `--text-lg`      | 1,15 | Títulos de seção, valores                                         |
| `--text-xl`      | 1,35 | Prefixo "R$"                                                      |
| `--text-2xl`     | 1,6  | Título da tela, valor digitado                                    |
| `--text-display` | 2,4  | Saldo                                                             |

Pesos: 400, 500, 600 e 700. Números em `tabular-nums` para os valores alinharem.

## Espaço, forma e movimento

- Espaçamento em escala de 4: `--space-1` (0,25 rem) até `--space-8` (2 rem).
- Margem lateral da página: `--gutter` = `clamp(12px, 4vw, 24px)`, que cresce com a tela e não com a letra.
- Raios: 6 px (selos), 10 px (botões, campos, linhas), 14 px (cartões, folhas).
- Sombra só para camadas que flutuam (folha e aviso): `--shadow-float`.
- Toque: `--tap` = `max(3.5rem, 56px)`. Nenhum controle fica abaixo de 56 px.
- Movimento: 120 ms e 180 ms, só para responder a um toque (abrir folha, aviso, pressionar). Com "reduzir movimento" do sistema, tudo para.

## Componentes

| Componente       | Classe / arquivo                                               | Observações                                                                                                                                                        |
| ---------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Saldo            | `.balance` (Home)                                              | O único bloco escuro da tela. Botão "Ocultar/Mostrar" valores.                                                                                                     |
| Ações rápidas    | `.quick-action`                                                | Três blocos brancos com ícone em círculo: Gastei, Recebi, Paguei uma conta.                                                                                        |
| Linha de extrato | `.row`                                                         | Ícone, título e valor na primeira linha, detalhe embaixo com a largura toda. Em lista estreita (celular pequeno com letra grande) o ícone some para o texto caber. |
| Totais           | `.totals`                                                      | Rótulo à esquerda, valor à direita, divisórias.                                                                                                                    |
| Aviso            | `.alert-*`                                                     | Borda esquerda grossa na cor do nível, ícone e texto. As contas urgentes viram um único cartão no topo do Início.                                                  |
| Botões           | `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.btn-lg` | Um botão principal por tela.                                                                                                                                       |
| Escolhas         | `.choice` (radio/press)                                        | Opção escolhida com fundo azul-claro e borda dupla.                                                                                                                |
| Interruptor      | `.toggle`                                                      | Estado escrito numa pílula.                                                                                                                                        |
| Folha            | `.sheet`                                                       | Sobe de baixo no celular, vira diálogo centralizado no computador. Tocar fora não fecha.                                                                           |
| Abas             | `.tabbar`                                                      | Cinco abas, ícone e texto, aba ativa com traço em cima.                                                                                                            |
