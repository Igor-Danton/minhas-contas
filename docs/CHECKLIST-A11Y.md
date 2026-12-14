# Checklist de acessibilidade

Meta: WCAG 2.2 AA em tudo e AAA no texto principal. Público: pessoa idosa, com visão e coordenação motora possivelmente reduzidas e pouca prática com celular.

Legenda: ✅ verificado · ⏳ pendente de verificação no aparelho real.

## Medido no navegador (Chromium, 375, 320, 768 e 1280 px)

- ✅ Menor texto: 16 px com letra "Normal" (raiz de 18 px), 17,8 px com "Grande" e 20,4 px com "Muito grande".
- ✅ Nenhum controle abaixo de 56 px nas duas dimensões, em todas as 17 telas e na folha "Gastei", em 320 px com letra muito grande e em 360 px (medido por script; ver [redesign/VERIFICACAO.md](redesign/VERIFICACAO.md)). Os tokens `--tap`, `--tap-sm` e `--key-height` têm piso de 56 px.
- ✅ Teclado de valor próprio: teclas grandes, valor anunciado em região `aria-live`, "Limpar" e "Apagar" escritos; aceita também o teclado físico.
- ✅ Estados das contas com forma, ícone e palavra (não só cor); avisos de perigo, atenção e informação com formas diferentes.
- ✅ Sem rolagem lateral em nenhuma tela em 320 px com "Letra muito grande" (23 px).
- ✅ As cinco abas cabem em 320 px com letra muito grande (64 px cada, sem corte).
- ✅ Tema escuro e alto contraste revisados por captura de tela.
- ✅ Folha "Gastei" no celular e como diálogo no computador.

## Contraste e daltonismo

Medidos por ferramenta a cada mudança de cor: `npm run contrast` lê `src/ui/styles/tokens.css` e gera [redesign/CONTRASTE.md](redesign/CONTRASTE.md), com cada par de texto e fundo nos quatro temas e a simulação de daltonismo para entrou e saiu. O script falha (código 1) se algum par ficar abaixo do mínimo.

## Telas e folhas da V2 (Dívidas, Relatórios, Metas, Limites sugeridos)

Conferir com todos os recursos ligados e os dados de exemplo (**Mais → Modo suporte → Ver um exemplo com dados fictícios**), em 320 px com "Letra muito grande" e em 375 px, nos temas claro, escuro e alto contraste:

- ✅ Telas Dívidas, Relatórios, Metas, Limites e Ajustes: sem rolagem lateral e controles com 56 px ou mais em 320 px com letra muito grande e em 360 px (script); capturas nos três temas em `docs/redesign/depois/`.
- ✅ Interruptores de Recursos extras em Ajustes: `role="switch"`, cara de interruptor e estado escrito.
- ⏳ Folha de dívida (DebtSheet) e folha de meta (GoalSheet): medir toque e rolagem lateral com o mesmo script.
- ⏳ Nenhum texto cortado nas folhas da V2 com letra muito grande.

## Estrutura e interação

- ✅ Ícones são sempre acompanhados de texto e ficam fora da leitura de tela (`aria-hidden`).
- ✅ Nenhum emoji usado como ícone de interface.
- ✅ Foco visível em tudo (contorno de 3 px: âmbar no claro, amarelo no escuro, azul no alto contraste).
- ✅ Folhas com `role="dialog"`, foco levado para dentro, Escape e botão "Fechar"; tocar fora não fecha.
- ✅ O botão voltar do Android fecha a folha (histórico).
- ✅ Escolhas com `role="radio"`/`aria-pressed`, interruptores com `role="switch"`, cara de interruptor e o estado escrito embaixo ("Ligado"/"Desligado").
- ✅ Erros perto do campo, com `role="alert"`, dizendo o que fazer ("Toque nos números para digitar o valor.").
- ✅ Saldo anunciado em região `aria-live` quando muda.
- ✅ Tudo que apaga pede confirmação e oferece "Desfazer".
- ✅ `prefers-reduced-motion` desliga animações.
- ✅ Testes automáticos (Playwright) usam papéis e rótulos acessíveis para achar os controles.
- ⏳ TalkBack no Android.
- ⏳ Zoom do sistema e "tamanho da fonte" do Android combinados com a opção do app.
- ⏳ Teste com a pessoa (ver [ROTEIRO-TESTE.md](ROTEIRO-TESTE.md)).
- ✅ Lighthouse mobile no build de produção: 100 em Desempenho, Acessibilidade e Boas práticas, em três rodadas (mede a primeira abertura; ver [redesign/VERIFICACAO.md](redesign/VERIFICACAO.md)).
