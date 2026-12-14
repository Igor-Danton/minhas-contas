# Arquitetura

PWA estática: Preact + TypeScript estrito + Vite, publicada no GitHub Pages. Não existe servidor. Todo dado vive no IndexedDB do celular.

## Camadas

```
src/
├─ domain/     Regras puras, sem navegador: dinheiro, datas, cartão, contas, renda, resumo do mês
├─ rules/      Avisos determinísticos: rules.config.ts (limiares e textos) + engine.ts
├─ data/       Persistência: schema, migrações, repositório (IndexedDB / memória), backup, CSV, .ics
├─ state/      store.ts: estado em signals, ações (anotar, pagar, apagar com desfazer)
├─ platform/   Recursos do aparelho: compartilhar, voz, persistência, PIN, lembretes
├─ ui/         Telas, folhas, componentes, roteador por hash, estilos (tokens)
└─ demo/       Dados fictícios para o modo suporte
```

A dependência vai sempre para baixo: `ui → state → data/rules → domain`. O `domain` é 100 % testado sem DOM.

## Dados

- **Dinheiro em centavos inteiros.** `parseBRL("1.234,56")` trabalha na string, sem `parseFloat`. A formatação usa `Intl.NumberFormat('pt-BR')` só na tela. Parcelas: `splitCents(10000, 3)` = 3334, 3333, 3333 (o resto vai para a primeira).
- **Datas como texto local** `AAAA-MM-DD` e meses `AAAA-MM`, para não haver erro de fuso. Dias que não existem (31 em fevereiro) viram o último dia do mês.
- **Coleções**: `categories`, `bills` (modelo da conta), `billOccurrences` (só gravada quando paga), `incomes`, `transactions`, `cards`, `goals`, `goalMovements`, e `meta` com `settings` e `schemaVersion`.
- **Esquema v2.** Acrescenta as stores `goals` e `goalMovements` e `settings.features = { debts, reports, goals }` (tudo `false` por padrão). Dívida manual não tem tabela própria: é uma `Bill` com `installments: { total, first }` (parcela `first` no `startMonth`), `creditor` e juros opcionais.
- **Apagar é marcar** `deletedAt`: dá para desfazer; a limpeza definitiva acontece depois de 30 dias.
- **Repositório**: a mesma interface tem `IdbRepository` (uso normal) e `MemoryRepository` (testes, exemplo e modo suporte, que abre a cópia de outra pessoa sem tocar nos dados deste aparelho).

### Migrações

`schemaVersion` inteiro e uma lista de funções puras `vN → vN+1` em `data/migrations.ts`. Rodam ao abrir o banco **e** ao restaurar uma cópia antiga. Uma cópia de versão mais nova que o app é recusada com mensagem clara. A migração v1 → v2 é pura: cria `goals` e `goalMovements` vazios e `features` desligados, sem tocar nos demais dados.

## Regras de negócio

**Cartão de crédito.** Compra no dia `d`: se `d` é antes do fechamento, entra na fatura que fecha neste mês; senão, na do mês seguinte. A fatura vence no mesmo mês do fechamento se o vencimento é depois do fechamento; senão, no mês seguinte. O mês da fatura é o mês do vencimento, e a parcela `i` cai em `mês da fatura + i`. Exemplo testado: R$ 300 em 3x no dia 10/03, fecha dia 5, vence dia 15 → abril, maio e junho com R$ 100.

**Sobrou este mês** = entradas do mês − (gastos à vista, Pix e débito do mês + faturas que vencem no mês). O "deve sobrar" desconta ainda as contas não pagas e soma as rendas que ainda vão entrar.

**Renda recorrente.** No dia do pagamento o app cria sozinho o recebimento líquido (bruto − consignado), uma vez por mês (chave renda + mês, inclusive quando apagado, para não voltar). Recupera até 12 meses se o app ficou fechado. O 13º só entra nos meses configurados.

**Dívidas e prestações.** Três fontes, sem duplicar dados: dívidas manuais (`Bill` com `installments`), consignado (vem de `Income.deductions`, com `totalInstallments` + `untilMonth` dando "parcela X de Y") e parcelas de cartão (`installmentsOf`, só compras com mais de 1 parcela). O peso das prestações é a soma das três ÷ **renda bruta** do mês, com alerta a partir de 30 % (`RULES.debtLoad`, só com Dívidas ligado). Sem renda ou com bruto 0 não há percentual nem alerta. A ordem de quitação só aparece com 2 ou mais dívidas manuais: com juros em todas, maior juros primeiro; senão, menor saldo restante primeiro. Consignado e cartão ficam de fora.

**Relatórios.** Gastos somados **pela data da compra, com o valor cheio** (igual à lista Gastos). Movimentos de metas nunca entram.

**Limites sugeridos.** `LIMIT_WEIGHTS` em `rules.config.ts` reparte 85 % da renda líquida entre as categorias; 15 % ficam livres. Só é aplicado depois da confirmação e pode ser desfeito.

**Metas.** `Goal` (`reserve` ou `objective`, no máximo uma reserva e 2 objetivos) e `GoalMovement` (positivo = guardei, negativo = usei). A reserva sugerida é 3 × a média mensal de gastos. O `savedCents` do mês entra em "Sobrou" (`summary.ts`): guardar diminui, usar aumenta. Apagar um objetivo com saldo devolve o valor ao "Sobrou" do mês.

**Recursos extras.** `settings.features` esconde as telas, itens do menu e avisos. Desligar nunca apaga dados e o backup leva tudo.

**Avisos** (`rules.config.ts`): limite de categoria (80 % e 100 %), conta vencendo (3 dias, hoje, atrasada), fatura acima de 30 % da renda, gasto 50 % acima da média de 3 meses (mínimo de 2 meses e R$ 50), saldo projetado negativo. Os textos ficam na configuração, não no código.

## Interface

- Roteamento por hash (`#/contas`), porque o GitHub Pages não reescreve rotas.
- Estado em `@preact/signals`: cada lançamento atualiza o saldo na hora. A tela muda primeiro e a gravação acontece em segundo plano.
- Folhas (bottom sheets) entram no histórico para o botão voltar do Android fechá-las.
- Estilos só por tokens: ver [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## PWA e segurança

- `vite-plugin-pwa` (Workbox `generateSW`): precache de tudo, cache-first, e aviso "Nova versão disponível" (`registerType: 'prompt'`). O service worker é registrado antes das telas de PIN e tutorial, então o app funciona offline desde a primeira visita.
- CSP por `<meta>` injetada só no build (`default-src 'self'`, sem `unsafe-inline`). O GitHub Pages não permite cabeçalhos, então `frame-ancestors` não se aplica.
- Nenhuma requisição externa: sem fontes, analytics ou CDN.
- Nunca se pede número de cartão ou senha de banco. O apelido do cartão recusa sequências de 6 dígitos ou mais.
- PIN opcional de 4 números guardado como SHA-256 com sal. É proteção leve, e a cópia de segurança não leva o PIN.
- Lembretes: `platform/notifications.ts` é o ponto de troca caso um dia exista um APK (Capacitor) com notificação local.

## Testes

- `tests/unit` (Vitest + fake-indexeddb): dinheiro, datas, cartão (incluindo virada de ano), contas, renda, resumo, cada regra de aviso, migrações, backup de ida e volta entre dois bancos, CSV e `.ics`.
- `tests/e2e` (Playwright, perfil Pixel 7, contra o build de produção): Gastei/Recebi/Paguei atualizam o saldo sem recarregar; abre sem internet depois da primeira visita; a cópia de segurança restaura inteira em outro "celular".
