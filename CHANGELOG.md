# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [Não lançado]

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
