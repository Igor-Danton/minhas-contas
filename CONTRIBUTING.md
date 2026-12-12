# Como contribuir

## Preparar

```powershell
npm install
```

```powershell
npx playwright install chromium
```

## Antes de abrir um PR

```powershell
npm run lint
```

```powershell
npm run typecheck
```

```powershell
npm test
```

```powershell
npm run test:e2e
```

O CI roda tudo isso e também `npx prettier --check .`.

## Regras do projeto

- **Dinheiro sempre em centavos inteiros.** Nada de `parseFloat` para valores. Use `src/domain/money.ts`.
- **Datas como texto local** (`AAAA-MM-DD`). Use `src/domain/dates.ts`.
- **Regra de negócio nova vai para `src/domain` ou `src/rules`, com teste.** Textos de aviso ficam em `src/rules/rules.config.ts`.
- **Mudou o formato dos dados?** Aumente `CURRENT_SCHEMA_VERSION` e escreva uma migração pura em `src/data/migrations.ts`, com teste usando dados da versão anterior.
- **Estilo só por tokens.** Nenhuma cor, tamanho ou sombra solta em componente. Ver [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md).
- **Acessibilidade não é opcional.** Controles com 56 px ou mais, ícone sempre com texto, contraste conferido. Ver [docs/CHECKLIST-A11Y.md](docs/CHECKLIST-A11Y.md).
- **Nada sai do aparelho.** Sem chamadas de rede, analytics, fontes ou CDNs externas.
- Interface em português do Brasil, linguagem simples e neutra em gênero. Código, nomes e commits em inglês.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/pt-br/): `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`. Commits pequenos, com o autor sendo a pessoa que fez a mudança e sem linhas de coautoria de ferramentas.
