# Relatório de contraste

Gerado por `node scripts/contrast-report.mjs` a partir de `src/ui/styles/tokens.css`.
Fórmula de contraste da WCAG 2.2. Mínimos: 7:1 para o texto principal (AAA), 4.5:1 para o
restante do texto (AA) e 3:1 para bordas, foco e formas (1.4.11).

## Claro

| Par                                        | Texto     | Fundo     | Contraste | Mínimo | Resultado |
| ------------------------------------------ | --------- | --------- | --------- | ------ | --------- |
| Texto principal na página                  | `#1c2433` | `#f3f6fa` | 14.36:1   | 7:1    | aprovado  |
| Texto principal no cartão                  | `#1c2433` | `#ffffff` | 15.56:1   | 7:1    | aprovado  |
| Texto secundário na página                 | `#4e5b6e` | `#f3f6fa` | 6.36:1    | 4.5:1  | aprovado  |
| Texto secundário no cartão                 | `#4e5b6e` | `#ffffff` | 6.90:1    | 4.5:1  | aprovado  |
| Texto secundário no fundo afundado         | `#4e5b6e` | `#eaf0f6` | 6.01:1    | 4.5:1  | aprovado  |
| Texto principal no fundo afundado          | `#1c2433` | `#eaf0f6` | 13.56:1   | 7:1    | aprovado  |
| Botão e link (tinta) no cartão             | `#1e3170` | `#ffffff` | 12.15:1   | 4.5:1  | aprovado  |
| Botão e link (tinta) na página             | `#1e3170` | `#f3f6fa` | 11.21:1   | 4.5:1  | aprovado  |
| Texto do botão principal                   | `#ffffff` | `#1e3170` | 12.15:1   | 4.5:1  | aprovado  |
| Tinta sobre o azul claro (escolha marcada) | `#1e3170` | `#e6ecf7` | 10.24:1   | 4.5:1  | aprovado  |
| Texto sobre o azul claro                   | `#1c2433` | `#e6ecf7` | 13.12:1   | 4.5:1  | aprovado  |
| Entrou no cartão                           | `#0b6650` | `#ffffff` | 6.93:1    | 4.5:1  | aprovado  |
| Entrou na página                           | `#0b6650` | `#f3f6fa` | 6.39:1    | 4.5:1  | aprovado  |
| Saiu no cartão                             | `#b0261c` | `#ffffff` | 6.69:1    | 4.5:1  | aprovado  |
| Saiu na página                             | `#b0261c` | `#f3f6fa` | 6.17:1    | 4.5:1  | aprovado  |
| Sucesso (paga)                             | `#0b6650` | `#e2f2ed` | 5.99:1    | 4.5:1  | aprovado  |
| Atenção (marca-texto)                      | `#5c4300` | `#fbe38e` | 7.30:1    | 4.5:1  | aprovado  |
| Atenção no cartão                          | `#5c4300` | `#ffffff` | 9.30:1    | 4.5:1  | aprovado  |
| Perigo (atrasada)                          | `#b0261c` | `#fbeae8` | 5.74:1    | 4.5:1  | aprovado  |
| Perigo no cartão                           | `#b0261c` | `#ffffff` | 6.69:1    | 4.5:1  | aprovado  |
| Data atrasada (quadrado cheio)             | `#ffffff` | `#b0261c` | 6.69:1    | 4.5:1  | aprovado  |
| Informação                                 | `#1e3170` | `#e6ecf7` | 10.24:1   | 4.5:1  | aprovado  |
| Texto do interruptor ligado                | `#ffffff` | `#0b6650` | 6.93:1    | 4.5:1  | aprovado  |
| Palavra Ligado no cartão                   | `#0b6650` | `#ffffff` | 6.93:1    | 4.5:1  | aprovado  |
| Informação: título no cartão               | `#1e3170` | `#ffffff` | 12.15:1   | 4.5:1  | aprovado  |
| Sobrou: texto                              | `#1c2433` | `#ffffff` | 15.56:1   | 7:1    | aprovado  |
| Sobrou: texto secundário                   | `#4e5b6e` | `#ffffff` | 6.90:1    | 4.5:1  | aprovado  |
| Sobrou: valor                              | `#1e3170` | `#ffffff` | 12.15:1   | 4.5:1  | aprovado  |
| Sobrou: valor negativo                     | `#b0261c` | `#ffffff` | 6.69:1    | 4.5:1  | aprovado  |
| Sobrou: botão Ocultar                      | `#1e3170` | `#e6ecf7` | 10.24:1   | 4.5:1  | aprovado  |
| Faixa do modo visualização                 | `#5c4300` | `#fbe38e` | 7.30:1    | 4.5:1  | aprovado  |
| Aviso rápido (texto claro no escuro)       | `#f3f6fa` | `#1c2433` | 14.36:1   | 7:1    | aprovado  |
| Borda de campo e botão (página)            | `#66758a` | `#f3f6fa` | 4.33:1    | 3:1    | aprovado  |
| Borda de campo e botão (cartão)            | `#66758a` | `#ffffff` | 4.69:1    | 3:1    | aprovado  |
| Contorno do foco (página)                  | `#9a5800` | `#f3f6fa` | 5.14:1    | 3:1    | aprovado  |
| Contorno do foco (cartão)                  | `#9a5800` | `#ffffff` | 5.57:1    | 3:1    | aprovado  |
| Contorno do foco no Sobrou                 | `#9a5800` | `#ffffff` | 5.57:1    | 3:1    | aprovado  |
| Botão principal sobre a página             | `#1e3170` | `#f3f6fa` | 11.21:1   | 3:1    | aprovado  |
| Barra de atenção                           | `#9a5800` | `#ffffff` | 5.57:1    | 3:1    | aprovado  |
| Interruptor ligado no cartão               | `#0b6650` | `#ffffff` | 6.93:1    | 3:1    | aprovado  |
| Bolinha do interruptor desligado           | `#66758a` | `#eaf0f6` | 4.09:1    | 3:1    | aprovado  |

## Escuro

| Par                                        | Texto     | Fundo     | Contraste | Mínimo | Resultado |
| ------------------------------------------ | --------- | --------- | --------- | ------ | --------- |
| Texto principal na página                  | `#e8edf5` | `#0f1522` | 15.52:1   | 7:1    | aprovado  |
| Texto principal no cartão                  | `#e8edf5` | `#182134` | 13.68:1   | 7:1    | aprovado  |
| Texto secundário na página                 | `#aab6c8` | `#0f1522` | 8.89:1    | 4.5:1  | aprovado  |
| Texto secundário no cartão                 | `#aab6c8` | `#182134` | 7.84:1    | 4.5:1  | aprovado  |
| Texto secundário no fundo afundado         | `#aab6c8` | `#121a2a` | 8.48:1    | 4.5:1  | aprovado  |
| Texto principal no fundo afundado          | `#e8edf5` | `#121a2a` | 14.80:1   | 7:1    | aprovado  |
| Botão e link (tinta) no cartão             | `#a9c1f5` | `#182134` | 8.91:1    | 4.5:1  | aprovado  |
| Botão e link (tinta) na página             | `#a9c1f5` | `#0f1522` | 10.11:1   | 4.5:1  | aprovado  |
| Texto do botão principal                   | `#0f1522` | `#a9c1f5` | 10.11:1   | 4.5:1  | aprovado  |
| Tinta sobre o azul claro (escolha marcada) | `#a9c1f5` | `#22305a` | 7.10:1    | 4.5:1  | aprovado  |
| Texto sobre o azul claro                   | `#e8edf5` | `#22305a` | 10.90:1   | 4.5:1  | aprovado  |
| Entrou no cartão                           | `#9fe6d0` | `#182134` | 11.26:1   | 4.5:1  | aprovado  |
| Entrou na página                           | `#9fe6d0` | `#0f1522` | 12.78:1   | 4.5:1  | aprovado  |
| Saiu no cartão                             | `#ff8f7a` | `#182134` | 7.25:1    | 4.5:1  | aprovado  |
| Saiu na página                             | `#ff8f7a` | `#0f1522` | 8.22:1    | 4.5:1  | aprovado  |
| Sucesso (paga)                             | `#9fe6d0` | `#12301f` | 10.01:1   | 4.5:1  | aprovado  |
| Atenção (marca-texto)                      | `#fbe38e` | `#3b3107` | 10.12:1   | 4.5:1  | aprovado  |
| Atenção no cartão                          | `#fbe38e` | `#182134` | 12.62:1   | 4.5:1  | aprovado  |
| Perigo (atrasada)                          | `#ff8f7a` | `#3d1714` | 7.11:1    | 4.5:1  | aprovado  |
| Perigo no cartão                           | `#ff8f7a` | `#182134` | 7.25:1    | 4.5:1  | aprovado  |
| Data atrasada (quadrado cheio)             | `#0f1522` | `#ff8f7a` | 8.22:1    | 4.5:1  | aprovado  |
| Informação                                 | `#c8d6f8` | `#22305a` | 8.81:1    | 4.5:1  | aprovado  |
| Texto do interruptor ligado                | `#0f1522` | `#9fe6d0` | 12.78:1   | 4.5:1  | aprovado  |
| Palavra Ligado no cartão                   | `#9fe6d0` | `#182134` | 11.26:1   | 4.5:1  | aprovado  |
| Informação: título no cartão               | `#c8d6f8` | `#182134` | 11.05:1   | 4.5:1  | aprovado  |
| Sobrou: texto                              | `#e8edf5` | `#182134` | 13.68:1   | 7:1    | aprovado  |
| Sobrou: texto secundário                   | `#aab6c8` | `#182134` | 7.84:1    | 4.5:1  | aprovado  |
| Sobrou: valor                              | `#c8d6f8` | `#182134` | 11.05:1   | 4.5:1  | aprovado  |
| Sobrou: valor negativo                     | `#ff8f7a` | `#182134` | 7.25:1    | 4.5:1  | aprovado  |
| Sobrou: botão Ocultar                      | `#a9c1f5` | `#22305a` | 7.10:1    | 4.5:1  | aprovado  |
| Faixa do modo visualização                 | `#fbe38e` | `#3b3107` | 10.12:1   | 4.5:1  | aprovado  |
| Aviso rápido (texto claro no escuro)       | `#0f1522` | `#e8edf5` | 15.52:1   | 7:1    | aprovado  |
| Borda de campo e botão (página)            | `#8090a8` | `#0f1522` | 5.63:1    | 3:1    | aprovado  |
| Borda de campo e botão (cartão)            | `#8090a8` | `#182134` | 4.96:1    | 3:1    | aprovado  |
| Contorno do foco (página)                  | `#ffc35c` | `#0f1522` | 11.48:1   | 3:1    | aprovado  |
| Contorno do foco (cartão)                  | `#ffc35c` | `#182134` | 10.12:1   | 3:1    | aprovado  |
| Contorno do foco no Sobrou                 | `#ffc35c` | `#182134` | 10.12:1   | 3:1    | aprovado  |
| Botão principal sobre a página             | `#a9c1f5` | `#0f1522` | 10.11:1   | 3:1    | aprovado  |
| Barra de atenção                           | `#e0b43c` | `#182134` | 8.24:1    | 3:1    | aprovado  |
| Interruptor ligado no cartão               | `#9fe6d0` | `#182134` | 11.26:1   | 3:1    | aprovado  |
| Bolinha do interruptor desligado           | `#8090a8` | `#121a2a` | 5.36:1    | 3:1    | aprovado  |

## Alto contraste claro

| Par                                        | Texto     | Fundo     | Contraste | Mínimo | Resultado |
| ------------------------------------------ | --------- | --------- | --------- | ------ | --------- |
| Texto principal na página                  | `#000000` | `#ffffff` | 21.00:1   | 7:1    | aprovado  |
| Texto principal no cartão                  | `#000000` | `#ffffff` | 21.00:1   | 7:1    | aprovado  |
| Texto secundário na página                 | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Texto secundário no cartão                 | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Texto secundário no fundo afundado         | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Texto principal no fundo afundado          | `#000000` | `#ffffff` | 21.00:1   | 7:1    | aprovado  |
| Botão e link (tinta) no cartão             | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Botão e link (tinta) na página             | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Texto do botão principal                   | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Tinta sobre o azul claro (escolha marcada) | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Texto sobre o azul claro                   | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Entrou no cartão                           | `#004d40` | `#ffffff` | 9.83:1    | 4.5:1  | aprovado  |
| Entrou na página                           | `#004d40` | `#ffffff` | 9.83:1    | 4.5:1  | aprovado  |
| Saiu no cartão                             | `#9a0000` | `#ffffff` | 8.85:1    | 4.5:1  | aprovado  |
| Saiu na página                             | `#9a0000` | `#ffffff` | 8.85:1    | 4.5:1  | aprovado  |
| Sucesso (paga)                             | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Atenção (marca-texto)                      | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Atenção no cartão                          | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Perigo (atrasada)                          | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Perigo no cartão                           | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Data atrasada (quadrado cheio)             | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Informação                                 | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Texto do interruptor ligado                | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Palavra Ligado no cartão                   | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Informação: título no cartão               | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Sobrou: texto                              | `#000000` | `#ffffff` | 21.00:1   | 7:1    | aprovado  |
| Sobrou: texto secundário                   | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Sobrou: valor                              | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Sobrou: valor negativo                     | `#9a0000` | `#ffffff` | 8.85:1    | 4.5:1  | aprovado  |
| Sobrou: botão Ocultar                      | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Faixa do modo visualização                 | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Aviso rápido (texto claro no escuro)       | `#ffffff` | `#000000` | 21.00:1   | 7:1    | aprovado  |
| Borda de campo e botão (página)            | `#000000` | `#ffffff` | 21.00:1   | 3:1    | aprovado  |
| Borda de campo e botão (cartão)            | `#000000` | `#ffffff` | 21.00:1   | 3:1    | aprovado  |
| Contorno do foco (página)                  | `#0040c0` | `#ffffff` | 8.42:1    | 3:1    | aprovado  |
| Contorno do foco (cartão)                  | `#0040c0` | `#ffffff` | 8.42:1    | 3:1    | aprovado  |
| Contorno do foco no Sobrou                 | `#0040c0` | `#ffffff` | 8.42:1    | 3:1    | aprovado  |
| Botão principal sobre a página             | `#000000` | `#ffffff` | 21.00:1   | 3:1    | aprovado  |
| Barra de atenção                           | `#000000` | `#ffffff` | 21.00:1   | 3:1    | aprovado  |
| Interruptor ligado no cartão               | `#000000` | `#ffffff` | 21.00:1   | 3:1    | aprovado  |
| Bolinha do interruptor desligado           | `#000000` | `#ffffff` | 21.00:1   | 3:1    | aprovado  |

## Alto contraste escuro

| Par                                        | Texto     | Fundo     | Contraste | Mínimo | Resultado |
| ------------------------------------------ | --------- | --------- | --------- | ------ | --------- |
| Texto principal na página                  | `#ffffff` | `#000000` | 21.00:1   | 7:1    | aprovado  |
| Texto principal no cartão                  | `#ffffff` | `#000000` | 21.00:1   | 7:1    | aprovado  |
| Texto secundário na página                 | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Texto secundário no cartão                 | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Texto secundário no fundo afundado         | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Texto principal no fundo afundado          | `#ffffff` | `#000000` | 21.00:1   | 7:1    | aprovado  |
| Botão e link (tinta) no cartão             | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Botão e link (tinta) na página             | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Texto do botão principal                   | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Tinta sobre o azul claro (escolha marcada) | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Texto sobre o azul claro                   | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Entrou no cartão                           | `#8ffff0` | `#000000` | 17.73:1   | 4.5:1  | aprovado  |
| Entrou na página                           | `#8ffff0` | `#000000` | 17.73:1   | 4.5:1  | aprovado  |
| Saiu no cartão                             | `#ff9a8a` | `#000000` | 10.24:1   | 4.5:1  | aprovado  |
| Saiu na página                             | `#ff9a8a` | `#000000` | 10.24:1   | 4.5:1  | aprovado  |
| Sucesso (paga)                             | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Atenção (marca-texto)                      | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Atenção no cartão                          | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Perigo (atrasada)                          | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Perigo no cartão                           | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Data atrasada (quadrado cheio)             | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Informação                                 | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Texto do interruptor ligado                | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Palavra Ligado no cartão                   | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Informação: título no cartão               | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Sobrou: texto                              | `#ffffff` | `#000000` | 21.00:1   | 7:1    | aprovado  |
| Sobrou: texto secundário                   | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Sobrou: valor                              | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Sobrou: valor negativo                     | `#ff9a8a` | `#000000` | 10.24:1   | 4.5:1  | aprovado  |
| Sobrou: botão Ocultar                      | `#ffffff` | `#000000` | 21.00:1   | 4.5:1  | aprovado  |
| Faixa do modo visualização                 | `#000000` | `#ffffff` | 21.00:1   | 4.5:1  | aprovado  |
| Aviso rápido (texto claro no escuro)       | `#000000` | `#ffffff` | 21.00:1   | 7:1    | aprovado  |
| Borda de campo e botão (página)            | `#ffffff` | `#000000` | 21.00:1   | 3:1    | aprovado  |
| Borda de campo e botão (cartão)            | `#ffffff` | `#000000` | 21.00:1   | 3:1    | aprovado  |
| Contorno do foco (página)                  | `#ffd23f` | `#000000` | 14.54:1   | 3:1    | aprovado  |
| Contorno do foco (cartão)                  | `#ffd23f` | `#000000` | 14.54:1   | 3:1    | aprovado  |
| Contorno do foco no Sobrou                 | `#ffd23f` | `#000000` | 14.54:1   | 3:1    | aprovado  |
| Botão principal sobre a página             | `#ffffff` | `#000000` | 21.00:1   | 3:1    | aprovado  |
| Barra de atenção                           | `#ffffff` | `#000000` | 21.00:1   | 3:1    | aprovado  |
| Interruptor ligado no cartão               | `#ffffff` | `#000000` | 21.00:1   | 3:1    | aprovado  |
| Bolinha do interruptor desligado           | `#ffffff` | `#000000` | 21.00:1   | 3:1    | aprovado  |

## Daltonismo: entrou e saiu

Simulação de Machado, Oliveira e Fernandes (2009), severidade total, sobre o cartão.
Diferença de cor ΔE (CIE76): acima de 20 as duas cores são fáceis de separar.
Mesmo assim, entrou e saiu nunca dependem só da cor: cada valor tem sinal (+ ou −), ícone e palavra.

| Tema                  | Visão        | Entrou    | Saiu      | ΔE    | Contraste de cada um no cartão |
| --------------------- | ------------ | --------- | --------- | ----- | ------------------------------ |
| Claro                 | Normal       | `#0b6650` | `#b0261c` | 91.5  | 6.93:1 e 6.69:1                |
| Claro                 | Protanopia   | `#635e4f` | `#524919` | 21.8  | 6.46:1 e 9.06:1                |
| Claro                 | Deuteranopia | `#585652` | `#746714` | 42.4  | 7.29:1 e 5.70:1                |
| Claro                 | Tritanopia   | `#006760` | `#c20026` | 101.8 | 6.77:1 e 6.31:1                |
| Escuro                | Normal       | `#9fe6d0` | `#ff8f7a` | 73.5  | 11.26:1 e 7.25:1               |
| Escuro                | Protanopia   | `#e1ddcf` | `#aaa078` | 26.9  | 11.64:1 e 6.00:1               |
| Escuro                | Deuteranopia | `#d5d4d1` | `#c5b778` | 34.3  | 10.98:1 e 8.08:1               |
| Escuro                | Tritanopia   | `#8ce7df` | `#ff7d8a` | 84.4  | 11.17:1 e 6.52:1               |
| Alto contraste claro  | Normal       | `#004d40` | `#9a0000` | 90.8  | 9.83:1 e 8.85:1                |
| Alto contraste claro  | Protanopia   | `#4a473f` | `#3f3600` | 27.5  | 9.26:1 e 12.08:1               |
| Alto contraste claro  | Deuteranopia | `#414141` | `#615500` | 45.0  | 10.26:1 e 7.50:1               |
| Alto contraste claro  | Tritanopia   | `#004e49` | `#ab0005` | 96.1  | 9.58:1 e 7.70:1                |
| Alto contraste escuro | Normal       | `#8ffff0` | `#ff9a8a` | 79.2  | 17.73:1 e 10.24:1              |
| Alto contraste escuro | Protanopia   | `#f5f4f0` | `#b1a888` | 31.3  | 19.08:1 e 8.86:1               |
| Alto contraste escuro | Deuteranopia | `#e2e6f2` | `#cabd89` | 37.6  | 16.83:1 e 11.14:1              |
| Alto contraste escuro | Tritanopia   | `#5efffa` | `#ff8b96` | 92.9  | 17.16:1 e 9.41:1               |

Todos os pares aprovados.
