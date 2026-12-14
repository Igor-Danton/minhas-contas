# Checklist de acessibilidade

Meta: WCAG 2.2 AA em tudo e AAA no texto principal. Público: pessoa idosa, com visão e coordenação motora possivelmente reduzidas e pouca prática com celular.

Legenda: ✅ verificado · ⏳ pendente de verificação no aparelho real.

## Medido no navegador (Chromium, 375, 320, 768 e 1280 px)

- ✅ Menor texto da tela inicial: 18 px no tamanho padrão ("Grande"); 16 px no "Normal".
- ✅ Todos os controles do Início com 56 px ou mais nas duas dimensões (medido via script em 375 px). Os tokens `--tap` e `--tap-sm` têm piso de 56 px.
- ✅ Sem rolagem lateral em 320 px com "Letra muito grande" (23 px).
- ✅ As cinco abas cabem em 320 px com letra muito grande (64 px cada, sem corte).
- ✅ Tema escuro e alto contraste revisados por captura de tela.
- ✅ Folha "Gastei" no celular e como diálogo no computador.

## Contraste (calculado pela fórmula WCAG)

| Par                                          | Razão              | Nível                        |
| -------------------------------------------- | ------------------ | ---------------------------- |
| Texto `#17202A` / branco                     | 16,45              | AAA                          |
| Texto `#17202A` / fundo `#F3F5F6`            | 15,04              | AAA                          |
| Secundário `#56636F` / fundo                 | 5,63               | AA                           |
| Secundário `#56636F` / `#E8EEF4`             | 5,27               | AA                           |
| Branco / azul `#17324D`                      | 13,13              | AAA                          |
| Branco / verde `#2F7568`                     | 5,43               | AA (só fundo de selo/pílula) |
| Entrou `#1E5A4E` / branco                    | 7,99               | AAA                          |
| Saiu `#A3262A` / branco                      | 7,32               | AAA                          |
| Aviso `#6B4400` / `#FFF4DB`                  | 7,84               | AAA                          |
| Perigo `#9B2226` / `#FDECEC`                 | 6,94               | AA                           |
| Info `#17324D` / `#E8EEF4`                   | 11,23              | AAA                          |
| Borda de campo `#7A8794` / fundo             | 3,36               | ≥3:1 (controle)              |
| Foco `#B45309` / branco · fundo · `#E8EEF4`  | 5,02 · 4,59 · 4,30 | ≥3:1                         |
| Foco `#FFB547` / azul `#17324D`              | 7,47               | ≥3:1                         |
| Escuro: texto `#E9EEF3` / `#17212D`          | 13,92              | AAA                          |
| Escuro: secundário `#A9B6C2` / `#17212D`     | 7,86               | AAA                          |
| Escuro: borda de campo `#7A8A99` / `#17212D` | 4,58               | ≥3:1                         |

## Telas e folhas da V2 (Dívidas, Relatórios, Metas, Limites sugeridos)

Conferir com todos os recursos ligados e os dados de exemplo (**Mais → Modo suporte → Ver um exemplo com dados fictícios**), em 320 px com "Letra muito grande" e em 375 px, nos temas claro, escuro e alto contraste:

- ⏳ Dívidas (`#/mais/dividas`) e folha de dívida (DebtSheet).
- ⏳ Relatórios (`#/mais/relatorios`).
- ⏳ Metas (`#/mais/metas`) e folha de meta (GoalSheet).
- ⏳ Limites com "Usar sugestão" (`#/mais/limites`).
- ⏳ Interruptores de Recursos extras em Ajustes (`role="switch"` com estado escrito).
- ⏳ Em todas: sem rolagem lateral, controles com 56 px ou mais, nenhum texto cortado, erros perto do campo com `role="alert"`.

## Estrutura e interação

- ✅ Ícones são sempre acompanhados de texto e ficam fora da leitura de tela (`aria-hidden`).
- ✅ Nenhum emoji usado como ícone de interface.
- ✅ Foco visível em tudo (contorno âmbar de 3 px).
- ✅ Folhas com `role="dialog"`, foco levado para dentro, Escape e botão "Fechar"; tocar fora não fecha.
- ✅ O botão voltar do Android fecha a folha (histórico).
- ✅ Escolhas com `role="radio"`/`aria-pressed`, interruptores com `role="switch"` e estado escrito.
- ✅ Erros perto do campo, com `role="alert"` e exemplo de como digitar.
- ✅ Saldo anunciado em região `aria-live` quando muda.
- ✅ Tudo que apaga pede confirmação e oferece "Desfazer".
- ✅ `prefers-reduced-motion` desliga animações.
- ✅ Testes automáticos (Playwright) usam papéis e rótulos acessíveis para achar os controles.
- ⏳ TalkBack no Android.
- ⏳ Zoom do sistema e "tamanho da fonte" do Android combinados com a opção do app.
- ⏳ Teste com a pessoa (ver [ROTEIRO-TESTE.md](ROTEIRO-TESTE.md)).
- ⏳ Lighthouse: não rodou nesta máquina (o Windows bloqueou o Chromium completo e não há Chrome nem Edge instalados). Rodar no Chrome do computador: DevTools → Lighthouse → Mobile.
