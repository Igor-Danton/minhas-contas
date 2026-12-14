# Auditoria da interface atual (Etapa 1)

Capturas em `docs/redesign/antes/`: 17 telas mais a folha "Gastei", em 360 × 780 px, nos temas claro, escuro e alto contraste (`<tela>-claro.png`, `-escuro.png`, `-contraste.png`). Também há a primeira abertura, três estados vazios e o Início com letra "muito grande". Os dados são os de exemplo, de 14/12/2026.

Observação: nas capturas de página inteira, a barra de abas fixa e a faixa "Só para ver" aparecem no meio da imagem. Isso é efeito da captura, não um defeito do app.

Base da análise: heurísticas de Nielsen (H1–H10), leis de UX (Hick, Fitts, Jakob, proximidade) e o que se sabe de usuários idosos (menos memória de curto prazo, visão reduzida, dificuldade com gestos finos e com símbolos abstratos).

## Gravidade alta

| #   | Tela         | Problema                                                                                                                                           | Por que pesa para ela                                                                                                |
| --- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| A1  | Início       | Com avisos, o cartão "Sobrou este mês" fica **abaixo da dobra**. A primeira tela mostra só a faixa de exemplo e um bloco vermelho de quase 500 px. | A pergunta principal ("quanto sobrou?") some. O vermelho no topo assusta antes de informar (H1, H8).                 |
| A2  | Início       | O bloco "2 contas pedem atenção" repete frases longas para cada conta ("Pague assim que puder… Depois, toque em 'Paguei'").                        | Muito texto para ler a cada abertura. A ação certa ("Paguei") se perde no meio (H8, Hick).                           |
| A3  | Contas       | Cada conta paga mostra **dois botões grandes** ("Desfazer pagamento" e "Mudar ou apagar"). A lista de 8 contas chega a 3.200 px.                   | Rolagem enorme. O botão de desfazer fica tão visível quanto o de pagar, e o toque por engano fica fácil (H5, Fitts). |
| A4  | Contas       | _Paga_, _a pagar_, _vence logo_ e _atrasada_ se distinguem só por um selo pequeno e pela cor.                                                      | Ela não vê de relance o que falta pagar. Quem tem daltonismo perde parte da diferença (H1).                          |
| A5  | Lançar gasto | O valor é digitado no **teclado do sistema** (decimal), com vírgula. O botão "Anotar gasto" fica fora da tela, abaixo de 6+ categorias.            | Vírgula e centavos geram erro. Ela precisa rolar para achar o botão final (H5, H6).                                  |
| A6  | Início       | As ações rápidas usam **setas diagonais** (↗ Gastei, ↙ Recebi), um símbolo abstrato. "Paguei uma conta" quebra em 3 linhas.                        | Uma seta não diz "dinheiro saiu". O texto quebrado parece desalinhado (H2).                                          |

## Gravidade média

| #   | Tela                   | Problema                                                                                                                                                                                                                           |
| --- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | Todas                  | **Tudo é cartão branco**, com o mesmo raio, a mesma borda e o mesmo peso. Avisos, totais e listas parecem igualmente importantes: falta hierarquia (padrão "kit de cards").                                                        |
| M2  | Contas, Gastos, Cartão | O seletor de mês quebra "dezembro de / 2026" em duas linhas entre as setas.                                                                                                                                                        |
| M3  | Cartão                 | A fatura é um parágrafo dentro de um cartão ("Vence em… Fecha em… Limite…"), não um documento fácil de ler. Para anotar uma compra no cartão, a tela manda "abrir Mais opções e escolher Cartão de crédito", um caminho escondido. |
| M4  | Início (vazio)         | O primeiro contato mostra "Sobrou R$ 0,00" em destaque **antes** do "Comece por aqui". Um zero grande desanima e não convida a agir.                                                                                               |
| M5  | Mais                   | Mais de 10 itens, cada um com descrição de 2 ou 3 linhas: a tela passa de 2.100 px. Falta agrupar ("Meu dinheiro", "Segurança", "Ajuda").                                                                                          |
| M6  | Ajustes                | A página tem 2.700 px. Os interruptores mostram o estado como um botão escrito "Desligado", e fica ambíguo se a palavra é o estado ou a ação. "Limites por categoria" repete um item de Mais.                                      |
| M7  | Avisos (Início)        | Os avisos de atenção (âmbar) e de perigo (vermelho) têm o mesmo formato. Só a cor muda.                                                                                                                                            |
| M8  | Cópia de segurança     | "Você ainda não fez nenhuma cópia" é um texto cinza comum. A data da última cópia, que tranquiliza, não tem destaque.                                                                                                              |

## Gravidade baixa

| #   | Tela              | Problema                                                                                                           |
| --- | ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| B1  | Primeira abertura | O ícone de cadeado nas boas-vindas sugere "segurança" ou "bloqueio", não "bem-vinda".                              |
| B2  | Início            | O botão "Ocultar" divide espaço com o título do cartão e desce de linha com letra muito grande.                    |
| B3  | Todas             | A fonte do sistema é correta, mas genérica. Os títulos usam um negrito pesado em todos os níveis.                  |
| B4  | Escuro            | O botão principal vira azul-claro com texto escuro e perde a identidade da marca, embora o contraste esteja certo. |
| B5  | Modo exemplo      | A faixa "Só para ver" ocupa ~100 px em todas as telas (só no exemplo).                                             |

## O que já funciona e deve ficar

- Os textos já falam a língua do dia a dia ("Dinheiro que entrou", "Paguei uma conta").
- Os alvos de toque são grandes e há uma ação principal por tela.
- O contraste está correto nos três temas, e o alto contraste é de fato preto e branco.
- Entrou e saiu já levam sinal (+/−) e palavra, não só cor.
- A folha de lançar já sobe de baixo e tem categorias em grade de ícones.

## Como ficou (etapa 4)

Cada problema e o commit da branch `redesign/ui` que o resolve. Antes e depois em [`antes/`](antes/) e [`depois/`](depois/).

| #   | Resolvido assim                                                                                                                                        | Commit                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| A1  | O Sobrou é uma folha de caderno no alto do Início. As contas que pedem atenção vêm logo abaixo, uma linha cada.                                        | `feat(ui): redesign Início around the Sobrou page`         |
| A2  | Cada conta urgente é uma linha curta (data, nome, valor, estado) com "Paguei" ao lado. O texto longo ficou no botão "Ouvir as contas".                 | idem                                                       |
| A3  | Conta paga mostra só "Desfazer", pequeno; "Mudar ou apagar" é tocar na linha. As pagas vão para uma lista própria, no fim.                             | `feat(ui): give each bill state its own shape in Contas`   |
| A4  | Quadradinho de data com forma por estado: tracejado (a pagar), marca-texto (vence logo), cheio (atrasada), redondo com ✓ (paga), mais ícone e palavra. | idem                                                       |
| A5  | Teclado de valor próprio (centavos da direita para a esquerda) e "Anotar gasto" preso no rodapé da folha.                                              | `feat(ui): add a number pad and undo to Gastei and Recebi` |
| A6  | Ícones de círculo com − (Gastei) e + (Recebi); os três botões alinhados.                                                                               | `feat(ui): redesign Início around the Sobrou page`         |
| M1  | Hierarquia por papel: folha de caderno para o que se lê, linhas para listas, raios diferentes por tipo, sombra só no que flutua.                       | todos                                                      |
| M2  | Mês em duas linhas de propósito: o nome grande e "de 2026" menor.                                                                                      | `fix(ui): show the month on two deliberate lines`          |
| M3  | A fatura virou um documento: total, vence, fecha, limite e compras com "Parcela X de Y". "Anotar compra no cartão" já abre com o cartão escolhido.     | `feat(ui): show the card invoice as a document`            |
| M4  | No primeiro uso, "Comece por aqui" vem antes do Sobrou.                                                                                                | `feat(ui): turn empty screens into invitations`            |
| M5  | Mais em três grupos ("Meu dinheiro", "Guardar e lembrar", "Ajuda"), com uma linha de descrição.                                                        | `feat(ui): make backup, Ajustes and Mais calm and clear`   |
| M6  | Interruptor com cara de interruptor e o estado escrito embaixo. O botão repetido de Limites saiu de Ajustes.                                           | idem                                                       |
| M7  | Perigo, atenção e informação com formas diferentes (borda inteira, marca-texto com barra, tracejado).                                                  | `feat(ui): give each alert tone its own shape`             |
| M8  | A data da última cópia é o destaque da tela, verde quando está em dia.                                                                                 | `feat(ui): make backup, Ajustes and Mais calm and clear`   |
| B1  | Boas-vindas com o ícone de contas no lugar do cadeado.                                                                                                 | `fix(ui): show the month on two deliberate lines`          |
| B2  | "Ocultar valores" foi para o cabeçalho, ao lado de "Olá!".                                                                                             | `feat(ui): redesign Início around the Sobrou page`         |
| B3  | Atkinson Hyperlegible Next, feita para baixa visão, em dois pesos e escala de 1,2.                                                                     | `style: add Caderninho design tokens and self-hosted font` |
| B4  | No escuro, a tinta vira azul-claro sobre papel azul-profundo: a marca continua azul.                                                                   | idem                                                       |
| B5  | Não mudou: a faixa do modo exemplo continua, de propósito, para ninguém confundir dados fictícios com reais.                                           | —                                                          |
