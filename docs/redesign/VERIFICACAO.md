# Verificação do redesign (etapa 5)

Feita em 14/12/2026 na branch `redesign/ui`, com o app de exemplo (**Mais → Modo suporte → Ver um exemplo com dados fictícios**).

Legenda: ✅ verificado por ferramenta · ⏳ pendente de verificação.

## 1. Capturas antes e depois

✅ [`antes/`](antes/) e [`depois/`](depois/) têm os mesmos 91 arquivos, com os mesmos nomes:

- 17 telas e a folha "Gastei" em **360 px** nos temas claro, escuro e alto contraste (`<tela>-claro.png`, `-escuro.png`, `-contraste.png`);
- as 7 telas principais e a folha "Gastei" em **768 px**, nos três temas (`<tela>-<tema>-768.png`);
- as 7 telas principais e a folha "Gastei" com **letra muito grande** em 360 px (`<tela>-letra-muito-grande-claro.png`);
- a primeira abertura (`tutorial-claro.png`) e quatro telas vazias (`inicio-vazio`, `gastos-vazio`, `contas-vazio`, `cartao-vazio`).

As capturas "antes" saíram da branch `main` (commit `8b6c94a`) pelo mesmo roteiro. Nas capturas de página inteira, a barra de abas e a faixa "Só para ver" aparecem no meio da imagem: é efeito da captura, não do app.

## 2. Contraste e daltonismo

✅ `npm run contrast` mede 41 pares de texto e fundo em quatro temas (claro, escuro, alto contraste claro e escuro) pela fórmula da WCAG 2.2: todos passam. Simulação de protanopia, deuteranopia e tritanopia (Machado, Oliveira e Fernandes, 2009) para entrou e saiu: a menor diferença é ΔE 21,8 (claro, protanopia), acima do alvo de 20. Relatório completo: [`CONTRASTE.md`](CONTRASTE.md).

## 3. Toque e tamanho da letra

✅ Medido por script em todas as 17 telas e na folha "Gastei", com os dados de exemplo:

| Largura | Letra        | Controles abaixo de 56 px | Rolagem lateral |
| ------- | ------------ | ------------------------- | --------------- |
| 320 px  | Muito grande | nenhum                    | nenhuma         |
| 360 px  | Normal       | nenhum                    | nenhuma         |

✅ O nome do mês mais longo ("fevereiro") cabe entre as setas em 320 px com letra muito grande (84 px num espaço de 110 px).

## 4. Lighthouse (celular)

✅ Lighthouse 12, perfil mobile (Moto G Power, 4G lento simulado), contra o build de produção (`vite preview`) do commit `d39c2a2`, três rodadas. Depois dele, só o seletor de mês e um ícone do tutorial mudaram.

| Rodada | Desempenho | Acessibilidade | Boas práticas | FCP   | LCP   | TBT   | CLS |
| ------ | ---------- | -------------- | ------------- | ----- | ----- | ----- | --- |
| 1      | 100        | 100            | 100           | 1,3 s | 1,7 s | 0 ms  | 0   |
| 2      | 100        | 100            | 100           | 1,3 s | 1,7 s | 10 ms | 0   |
| 3      | 100        | 100            | 100           | 1,3 s | 1,7 s | 0 ms  | 0   |

Relatório da rodada 1: [`lighthouse/mobile.html`](lighthouse/mobile.html). O Lighthouse abre o app num perfil novo, então mede a primeira abertura (tutorial). As telas com dados não passaram pelo Lighthouse; nelas valem as medições dos itens 2 e 3.

## 5. Tamanho real do pacote

✅ `npm run build` no estado final da branch (números do Vite):

| Arquivo                     | Tamanho                 | gzip     |
| --------------------------- | ----------------------- | -------- |
| JavaScript do app           | 153,08 KB               | 49,48 KB |
| CSS                         | 34,20 KB                | 6,65 KB  |
| workbox-window              | 5,65 KB                 | 2,20 KB  |
| Fonte 400 (woff2, latino)   | 12,10 KB                | —        |
| Fonte 700 (woff2, latino)   | 12,73 KB                | —        |
| Pré-cache do service worker | 222,18 KB (19 arquivos) | —        |

Tudo funciona sem internet depois da primeira abertura: a fonte entra no pré-cache.

## 6. Testes automáticos e cálculos

✅ `npm run typecheck`: sem erros. ✅ `npm run lint`: sem erros nem avisos.
✅ `npm test` (Vitest): 150 testes passam, entre eles 5 novos (teclado de valor e ordem das categorias por uso).
✅ `npm run test:e2e` (Playwright, Pixel 7): 19 testes passam. Os testes agora digitam o valor no teclado do app, como a pessoa faz.

✅ **Nenhum cálculo mudou.** Desde a `main`, as camadas de domínio, dados, regras e estado só receberam acréscimos: o teclado de valor (`appendDigit`, `removeLastDigit`), a ordem das categorias por uso, `discardTransaction` (o "Desfazer" logo depois de anotar) e a constante `BACKUP_EVERY_DAYS`, que saiu do Início para ser usada também na tela da cópia. Modelo de dados e armazenamento iguais.

## 7. Pendente de verificação

- ⏳ Aparelho Android real, com o Chrome instalado como app.
- ⏳ TalkBack: ordem de leitura do teclado de valor, dos quadradinhos de data (que ficam fora da leitura, com a data dita no texto) e dos interruptores.
- ⏳ "Tamanho da fonte" do Android somado à opção do app.
- ⏳ Teste com a pessoa: roteiro em [`../ROTEIRO-TESTE.md`](../ROTEIRO-TESTE.md).
