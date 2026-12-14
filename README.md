# Minhas Contas

App para uma pessoa aposentada organizar as finanças da casa no celular: anotar o que entra e o que sai, acompanhar as contas do mês e a fatura do cartão, e ver quanto sobrou.

- **Sem servidor, sem login, sem custo.** Os dados ficam só no celular (IndexedDB). Nada é enviado para lugar nenhum.
- **Funciona sem internet** depois da primeira abertura (PWA com service worker).
- **Feito para quem tem pouca familiaridade com tecnologia:** letra grande (18 px ou mais), botões de no mínimo 56 px, ícone sempre acompanhado de texto, confirmação e "Desfazer" em tudo que apaga.

## Instalar no celular (Android, Chrome)

1. Abra o link do app no Chrome.
2. Toque em **Instalar** no aviso que aparece embaixo. Se não aparecer: menu **⋮** → **Instalar app**.
3. Daqui em diante, abra sempre pelo ícone **Minhas Contas** na tela do celular.

No iPhone (Safari): **Compartilhar** → **Adicionar à Tela de Início**. No iPhone, abrir sempre pelo ícone é obrigatório: pelo navegador, o sistema pode apagar os dados.

O passo a passo para a pessoa que usa está em [docs/GUIA-DO-USUARIO.md](docs/GUIA-DO-USUARIO.md). Para quem dá suporte: [docs/SUPORTE.md](docs/SUPORTE.md).

## Rodar no computador

Requisitos: Node.js 20.19 ou mais novo e npm.

```powershell
npm install
```

```powershell
npm run dev
```

Abre em http://localhost:5173/minhas-contas/. O service worker só existe no build de produção. Para testar instalação e modo offline:

```powershell
npm run build
```

```powershell
npm run preview
```

Para ver o app com dados, use **Mais → Modo suporte → Ver um exemplo com dados fictícios**. Nada é gravado nesse modo.

## Comandos

| Comando             | O que faz                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento                                                                                                              |
| `npm run build`     | Typecheck e build de produção em `dist/`                                                                                                 |
| `npm run preview`   | Serve o build (com service worker)                                                                                                       |
| `npm test`          | Testes unitários (Vitest): dinheiro, cartão, contas, renda, avisos, backup, migrações                                                    |
| `npm run test:e2e`  | Testes de ponta a ponta (Playwright, perfil Pixel 7): lançamentos, offline, backup. Na primeira vez: `npx playwright install chromium`   |
| `npm run lint`      | ESLint                                                                                                                                   |
| `npm run typecheck` | TypeScript estrito                                                                                                                       |
| `npm run format`    | Prettier                                                                                                                                 |
| `npm run icons`     | Gera os ícones PNG a partir de `public/icons/favicon.svg`                                                                                |
| `npm run contrast`  | Mede o contraste de cada par de cores dos quatro temas e simula daltonismo; gera `docs/redesign/CONTRASTE.md` e falha se algo não passar |

## Publicar (GitHub Pages)

1. No repositório: **Settings → Pages → Source: GitHub Actions**.
2. Cada push na branch `main` roda [.github/workflows/deploy.yml](.github/workflows/deploy.yml) e publica em `https://<usuario>.github.io/minhas-contas/`.
3. O app instalado avisa "Nova versão disponível — tocar para atualizar". Os dados não são tocados pela atualização.

Se o repositório tiver outro nome, defina a variável `BASE_PATH` no build (ex.: `/outro-nome/`).

## Documentação

- [Arquitetura](docs/ARQUITETURA.md): camadas, modelo de dados (esquema v2), regras de dinheiro, cartão, dívidas, metas e migrações.
- [Guia do usuário](docs/GUIA-DO-USUARIO.md) e [guia de suporte](docs/SUPORTE.md), incluindo como ligar os recursos extras.
- [Design](docs/DESIGN.md): a direção "Caderninho" e por quê, paleta, tipografia, tokens, componentes e regras de texto.
- [Redesign](docs/redesign/): auditoria, capturas antes e depois, relatório de contraste e verificação.
- [Checklist de acessibilidade](docs/CHECKLIST-A11Y.md): contrastes medidos e o que foi verificado.
- [Roteiro de teste com a pessoa](docs/ROTEIRO-TESTE.md).
- [Como contribuir](CONTRIBUTING.md) · [Histórico de mudanças](CHANGELOG.md).

## Licença

[MIT](LICENSE).
