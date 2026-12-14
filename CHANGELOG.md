# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [0.2.0] - 2026-12-14

Redesign "Caderninho": o app passa a parecer o caderno de contas de papel. Nenhuma função, cálculo ou dado mudou.

### Adicionado

- Teclado de valor próprio em "Gastei" e "Recebi": o valor entra pelos centavos (5, 0, 0, 0 = R$ 50,00), sem vírgula e sem o teclado do celular.
- "Gasto anotado" e "Recebimento anotado" com **Desfazer** logo depois de anotar.
- Categorias mais usadas nos últimos 90 dias aparecem primeiro.
- "Anotar compra no cartão" abre já com o cartão escolhido.
- Quadradinho de data nas contas, com uma forma para cada estado: a pagar, vence logo, atrasada e paga.
- "Precisa de atenção hoje" no Início, com "Paguei" em cada conta.
- Telas vazias que convidam ao primeiro passo ("Anote seu primeiro gasto", "Cadastre seu cartão").
- `npm run contrast`: relatório de contraste e daltonismo gerado a partir dos tokens.

### Mudado

- Fonte Atkinson Hyperlegible Next, feita para baixa visão, hospedada no próprio app (funciona sem internet).
- Paleta nova (papel, pauta, tinta azul, margem vermelha, marca-texto) nos temas claro, escuro e alto contraste, com contraste medido.
- Início: "Sobrou este mês" numa folha de caderno no alto; ações rápidas com ícones de − e +.
- Contas: atrasadas primeiro, pagas numa lista própria; "Paguei" paga uma conta fixa com um toque.
- Cartão: a fatura virou um documento com total, datas, limite e "Parcela X de Y".
- Avisos: perigo, atenção e informação com formas diferentes, e "O que fazer:" em cada sugestão.
- Cópia de segurança: a data da última cópia em destaque.
- Mais: itens em três grupos com descrições curtas.
- Interruptores com cara de interruptor e o estado escrito embaixo.
- Seletor de mês com o nome do mês numa linha e o ano embaixo.
- Tutorial explica o teclado de valor e mostra "Passo X de 4".

### Removido

- Botão "Limites por categoria" em Ajustes (repetia o item de Mais).

## [0.1.0]

### Adicionado

- Início com "Sobrou este mês", ações rápidas Gastei / Recebi / Paguei uma conta, contas urgentes no topo e próximos vencimentos.
- Contas do mês recorrentes (fixas e variáveis), com marcar como paga e desfazer.
- Gastos e recebimentos por mês, com busca e filtro por categoria.
- Cartão de crédito com fatura por mês e parcelas, seguindo fechamento e vencimento.
- Renda recorrente que entra sozinha no dia (aposentadoria, 13º, aluguel), já descontando o consignado.
- Limites por categoria e avisos determinísticos (limite, vencimento, fatura alta, gasto acima da média, saldo projetado negativo).
- Cópia de segurança em arquivo (WhatsApp ou download), restauração com resumo, planilha CSV.
- Lembretes: exportar as contas para a agenda do celular (.ics) com alarmes.
- Ajustes: tamanho da letra, tema escuro, alto contraste, ocultar valores, leitura em voz alta, PIN.
- Modo suporte: abrir uma cópia só para ver e exemplo com dados fictícios.
- Tutorial de 4 telas, dicas contra golpes, tela Sobre.
- PWA instalável e offline, com aviso de nova versão.
- Design system com tokens centralizados, paleta institucional com contraste medido e ícones SVG próprios.
- Recursos extras, desligados por padrão (Mais → Ajustes → Recursos extras): Dívidas e prestações, Relatórios e Metas. Desligar só esconde, nunca apaga.
- Dívidas e prestações: parcelas do cartão, consignado (parcela X de Y) e dívidas anotadas à mão (crediário), com aviso quando as prestações passam de 30% da renda bruta e ordem sugerida para quitar.
- Relatórios: para onde foi o dinheiro do mês por tipo de gasto, pela data da compra, com comparação entre meses.
- Limites sugeridos: o botão "Usar sugestão" propõe um limite por categoria a partir da renda, com confirmação e "Desfazer".
- Metas: uma reserva de emergência (sugestão de 3 meses de gastos) e até 2 objetivos; "Guardei dinheiro" diminui o "Sobrou" e "Usei da reserva" aumenta.
- Dados: esquema v2 (migração automática da v1, com os recursos extras desligados) e exemplo fictício com dívida, consignado de 84 parcelas e reserva.
- Testes unitários (Vitest) e de ponta a ponta (Playwright); CI e publicação no GitHub Pages.
