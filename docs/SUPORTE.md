# Guia de suporte

Para quem cuida do app à distância.

## Ver os dados da pessoa sem mexer em nada

1. Peça para a pessoa tocar em **Mais → Cópia de segurança → Enviar cópia de segurança** e mandar para você pelo WhatsApp.
2. No seu celular ou computador, abra o app e vá em **Mais → Modo suporte → Abrir cópia em modo visualização**.
3. Escolha o arquivo recebido. Uma faixa amarela no topo avisa "Só para ver, nada é salvo". Toque em **Sair** para voltar aos seus próprios dados.

Nada do que você fizer nesse modo é gravado, e seus dados não são tocados.

## Trocou de celular

1. No celular antigo: enviar a cópia (passo 1 acima). Se o celular antigo não liga mais, use a última cópia enviada.
2. No celular novo: instalar o app ([README](../README.md#instalar-no-celular-android-chrome)), pular a explicação e ir em **Mais → Cópia de segurança → Escolher arquivo da cópia**.
3. Conferir o resumo ("12 lançamentos, 6 contas...") e tocar em **Recuperar esta cópia → Sim, trocar**.

## Esqueceu a senha (PIN)

O PIN é uma proteção leve e não tem como ser recuperado. Para voltar a usar:

1. Tenha em mãos a última cópia de segurança (a cópia não leva o PIN).
2. No Chrome do celular: **⋮ → Configurações → Configurações do site → Todos os sites →** endereço do app **→ Limpar e redefinir**. Isso apaga os dados do app neste celular.
3. Abra o app pelo ícone, pule a explicação e recupere a cópia.

O que foi anotado depois da última cópia se perde. Por isso o app lembra de fazer a cópia todo mês.

## Lembretes na agenda do celular (.ics)

Em **Mais → Lembretes na agenda**, o app gera um arquivo com cada conta como evento mensal e dois alarmes (na véspera às 9h e no dia às 9h).

- **Samsung Calendar**: tocar no arquivo baixado ou compartilhado costuma importar direto.
- **Google Agenda**: o app do celular pode não aceitar o arquivo. Pelo computador, entre em calendar.google.com com a conta Google da pessoa → **Configurações → Importar e exportar → Importar**. Os eventos aparecem no celular sozinhos.
- Se a pessoa mudar o valor ou o dia de uma conta, o Início avisa "Suas contas mudaram". Gere o arquivo de novo e apague os eventos antigos da agenda.

⏳ A importação no aparelho da pessoa ainda não foi testada.

## Ligar os recursos extras

As telas **Dívidas e prestações**, **Relatórios** e **Metas** começam desligadas, para quem usa o app ver só o essencial.

1. Abra **Mais → Ajustes** e procure **Recursos extras**.
2. Ligue o interruptor desejado: **Dívidas e prestações**, **Relatórios** ou **Metas**.
3. O item correspondente aparece em **Mais**.

O que cada um faz:

- **Dívidas e prestações**: lista parcelas do cartão, o consignado (parcela X de Y) e dívidas anotadas à mão. Calcula o peso das prestações sobre a renda bruta e avisa a partir de 30%.
- **Relatórios**: gastos do mês por tipo, com comparação entre meses.
- **Metas**: reserva de emergência e até 2 objetivos. Guardar dinheiro diminui o "Sobrou"; usar da reserva ou tirar da meta aumenta.

Desligar um interruptor só **esconde** a tela e os avisos dela. Nenhum dado é apagado e a cópia de segurança leva tudo, mesmo com os recursos desligados. Ligar de novo traz tudo de volta.

O botão **Usar sugestão**, em **Mais → Limites por categoria**, está sempre disponível e não depende de interruptor.

## Atualizações

Cada push na `main` publica uma versão nova. No celular da pessoa aparece **"Nova versão disponível — tocar para atualizar"**. A atualização não toca nos dados. Para conferir a versão: **Mais → Sobre o app**.

## Se algo der errado

- "Não consegui abrir seus dados": peça para fechar e abrir o app. Se continuar, peça um print da tela **Mais → Sobre o app**.
- "Dados protegidos contra limpeza: não" em Sobre: o navegador pode apagar os dados se o celular ficar sem espaço. Confirme que a pessoa abre pelo ícone instalado e reforce a cópia mensal.
