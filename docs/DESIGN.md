# Design: Caderninho

## Direção e por quê

O app é o **caderninho de contas** que muita gente da geração dela já usa: papel claro com pauta azul, a margem vermelha, a tinta azul-escura da caneta e o marca-texto amarelo para o que precisa de atenção. É um objeto que ela conhece e em que confia, então a interface não precisa ser aprendida como um aplicativo de banco.

Das três direções testadas na etapa 2 (A "Caderninho", B "Agência" e C "Calendário de parede"), ficou a **A**, com **os quadradinhos de data da C** na tela de Contas. A data num calendário pequeno é o jeito mais rápido de ver "quando vence", e a forma do quadradinho diz o estado sem depender da cor.

Princípios:

- **Uma pergunta por tela, respondida primeiro.** No Início, "quanto sobrou?" vem no alto, numa folha de caderno, antes de qualquer aviso.
- **O estado tem forma, ícone e palavra.** Nada depende só da cor: a pessoa pode ter daltonismo ou estar com a tela no sol.
- **A ação que importa fica ao alcance.** "Paguei" na própria linha da conta; "Anotar gasto" preso no rodapé da folha.
- **Tudo se desfaz.** Toda ação que muda dados mostra uma mensagem com **Desfazer** por alguns segundos.
- **Nada se mexe sozinho.** Movimento só como resposta a um toque.

Antes e depois: [`docs/redesign/antes/`](redesign/antes/) e [`docs/redesign/depois/`](redesign/depois/), com os mesmos nomes de arquivo. A auditoria que guiou o trabalho está em [`docs/redesign/AUDITORIA.md`](redesign/AUDITORIA.md).

## Onde ficam as coisas

| Arquivo                                                           | Conteúdo                                                                                                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`src/ui/styles/tokens.css`](../src/ui/styles/tokens.css)         | **O único lugar com valores crus**: fonte, cores primitivas e semânticas nos quatro temas, tipografia, espaço, raios, bordas, tamanhos, movimento.     |
| [`src/ui/styles/base.css`](../src/ui/styles/base.css)             | Elementos HTML, foco visível, utilitários (`.num`, `.sr-only`), movimento reduzido.                                                                    |
| [`src/ui/styles/components.css`](../src/ui/styles/components.css) | Componentes. Só usa `var(--…)`.                                                                                                                        |
| [`src/ui/components/icons.ts`](../src/ui/components/icons.ts)     | Conjunto único de ícones SVG 24 × 24, traço de 2 px.                                                                                                   |
| [`scripts/contrast-report.mjs`](../scripts/contrast-report.mjs)   | Lê `tokens.css`, mede cada par de texto e fundo nos quatro temas e simula daltonismo. `npm run contrast` gera [`CONTRASTE.md`](redesign/CONTRASTE.md). |

Regra: um componente nunca usa hex, px soltos ou sombra própria. Se faltar um valor, ele entra primeiro em `tokens.css`. As únicas exceções são o padrão de 1 px do `.sr-only` e as larguras de barras de progresso, que vêm do dado (inline).

## Paleta

Primitivas do tema claro, com o nome do material que imitam:

| Primitiva        | Valor     | Papel                                                    |
| ---------------- | --------- | -------------------------------------------------------- |
| `--papel-50`     | `#f3f6fa` | Fundo da página                                          |
| `--pauta-200`    | `#dbe5f0` | Linhas da pauta (decorativas)                            |
| `--pauta-300`    | `#cfdcea` | Bordas de cartão                                         |
| `--margem-500`   | `#d2483f` | A margem vermelha do caderno (decorativa)                |
| `--tinta-800`    | `#1e3170` | Tinta da caneta: botão principal, links, valor do Sobrou |
| `--ink-900`      | `#1c2433` | Texto principal                                          |
| `--ink-600`      | `#4e5b6e` | Texto secundário                                         |
| `--marca-300`    | `#fbe38e` | Marca-texto: atenção, "vence logo"                       |
| `--verde-800`    | `#0b6650` | Entrou, paga, ligado                                     |
| `--vermelho-800` | `#b0261c` | Saiu, atrasada, perigo                                   |
| `--ambar-700`    | `#9a5800` | Contorno de foco                                         |

As telas usam só os **tokens semânticos** (`--color-text`, `--color-primary`, `--color-money-in`, `--color-warn-bg`…). Cada tema troca as primitivas por trás deles:

- **Escuro**: o mesmo caderno lido à noite. Papel azul-profundo (`#0f1522`), tinta clara (`#e8edf5`), entrou `#9fe6d0`, saiu `#ff8f7a`, marca-texto `#3b3107` com texto `#fbe38e`, foco `#ffc35c`.
- **Alto contraste claro**: preto no branco, pauta escondida, margem preta, entrou `#004d40`, saiu `#9a0000`, foco `#0040c0`.
- **Alto contraste escuro**: branco no preto, entrou `#8ffff0`, saiu `#ff9a8a`, foco `#ffd23f`.

Cada par de texto e fundo está medido em [`CONTRASTE.md`](redesign/CONTRASTE.md): 7:1 para o texto principal (AAA), 4,5:1 para o resto do texto (AA) e 3:1 para bordas, foco e formas. Entrou e saiu têm diferença de cor ΔE acima de 20 em protanopia, deuteranopia e tritanopia, e mesmo assim sempre aparecem com sinal (+ ou −), ícone e palavra.

## Tipografia

**Atkinson Hyperlegible Next** (licença OFL), feita pelo Braille Institute para leitores com baixa visão: cada letra tem forma própria (I, l e 1 não se confundem; 0 tem traço). Pesos 400 e 700, subconjunto latino, auto-hospedada em [`public/fonts/`](../public/fonts/) (12 KB cada), pré-carregada no `index.html`, com `font-display: swap`. Enquanto ela carrega, aparece uma fonte do sistema com `size-adjust` medido para o texto não pular.

Escala modular de razão 1,2, toda em `rem`, então a opção **Tamanho da letra** (18, 20 ou 23 px na raiz) escala a interface inteira:

| Token            | rem   | Uso                                   |
| ---------------- | ----- | ------------------------------------- |
| `--text-sm`      | 0,889 | Detalhes, data embaixo do mês         |
| `--text-md`      | 1     | Corpo                                 |
| `--text-lg`      | 1,2   | Nome do mês, títulos de seção         |
| `--text-xl`      | 1,44  | Teclas do teclado de valor            |
| `--text-2xl`     | 1,728 | Total da fatura, data da última cópia |
| `--text-display` | 2,488 | Sobrou este mês, valor sendo digitado |

Corpo com entrelinha 1,5, títulos com 1,2. Linhas de texto com no máximo `--measure` (65 caracteres). Números com algarismos de largura fixa (`tnum`) para os valores alinharem.

## Espaço, forma e movimento

- **Espaço** em escala de 4: `--space-1` (0,25 rem) até `--space-8`. A pauta usa `--rule-gap` (2,25 rem) e a margem do caderno, `--margin-inset`.
- **Raios por papel**, não um raio para tudo: selo 6, página 6, campo 10, linha 12, botão 14, folha 20, pílula.
- **Bordas**: fina 1 px (decorativa), controle 2 px, barra de atenção 5 px, margem 2 px, foco 3 px.
- **Elevação** só no que flutua (folha e mensagem com Desfazer): `--shadow-float`.
- **Toque**: `--tap` e `--key-height` têm piso de 56 px. Nenhum controle fica abaixo disso.
- **Movimento**: 120, 200 e 320 ms, só para responder a um toque (abrir folha, mover o interruptor, pressionar tecla). Com "reduzir movimento" no sistema, tudo para.

## Componentes

| Componente            | Onde                              | Regra                                                                                                                                                     |
| --------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Folha do Sobrou       | `.balance` (Início)               | Folha de caderno com margem vermelha e pauta. O valor em tinta, grande. Entrou e saiu em linhas da pauta, com ícone e sinal.                              |
| Linha de conta        | `BillRow`, `.bill`                | Quadradinho de data, nome, valor e estado (ícone + palavra). "Paguei" na própria linha; paga com "Desfazer".                                              |
| Quadradinho de data   | `DateTile`, `.date-tile-*`        | A pagar: tracejado. Vence logo: marca-texto. Atrasada: cheio de vermelho. Paga: redondo com ✓. A forma muda junto com a cor.                              |
| Teclado de valor      | `AmountPad`                       | Teclas de 56 px ou mais. O valor entra pelos centavos (5, 0, 0, 0 = R$ 50,00). Limpar e Apagar escritos. Funciona também com o teclado físico.            |
| Grade de categorias   | `CategoryGrid`                    | Ícone grande e nome. As seis mais usadas nos últimos 90 dias primeiro; "Ver todas" abre o resto.                                                          |
| Rodapé da folha       | `.sheet-footer`                   | O botão final ("Anotar gasto") fica preso embaixo enquanto o resto rola.                                                                                  |
| Fatura                | `.invoice`                        | Documento lido de cima para baixo: total, vence e fecha, uso do limite, compras com "Parcela X de Y".                                                     |
| Aviso                 | `AlertCard`, `.alert-*`           | Perigo: borda inteira e ícone cheio. Atenção: marca-texto com barra à esquerda. Informação: borda tracejada. Sempre o motivo em números e "O que fazer:". |
| Interruptor           | `Toggle`                          | Tem cara de interruptor (trilho e bolinha) e a palavra do estado embaixo: "Ligado" com ✓ ou "Desligado". A palavra é o estado, nunca a ação.              |
| Seletor de mês        | `MonthSwitch`                     | Nome do mês numa linha, "de 2026" menor embaixo. Cabe entre as setas mesmo em 320 px com letra muito grande.                                              |
| Tela vazia            | `EmptyState`                      | Página tracejada com ícone, um título que convida ("Anote seu primeiro gasto") e o botão do primeiro passo.                                               |
| Mensagem com Desfazer | `Toast`                           | "Gasto anotado: R$ 30,00 em Mercado." com **Desfazer**. O mesmo nome da ação do botão.                                                                    |
| Botões                | `.btn`, `.btn-primary`, `.btn-lg` | Um botão principal por tela.                                                                                                                              |
| Abas                  | `.tabbar`                         | Cinco abas, ícone e texto, aba ativa com traço em cima.                                                                                                   |

## Regras de texto

- Palavras do dia a dia, voz ativa: "Anotar gasto", não "Registrar despesa".
- **O mesmo nome do começo ao fim do fluxo**: o botão "Anotar gasto" gera "Gasto anotado"; "Paguei" gera "… marcada como paga".
- Erros dizem o que aconteceu e como resolver ("Toque nos números para digitar o valor."), sem pedir desculpas.
- Uma tela vazia convida a agir, com o botão do primeiro passo.
- Avisos trazem o motivo em números ("32% da sua aposentadoria") e uma sugestão prática que começa com "O que fazer:".
