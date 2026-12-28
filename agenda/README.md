# Agenda do site

A aba **Agendar conversa** (app Contato) lê os horários ocupados do Google Agenda e marca
a conversa com convite por e-mail e link do Meet. Quem faz isso é um Google Apps Script
rodando na conta do Eric. Não há senha nem chave neste repositório.

## Ligar

1. Em <https://script.google.com>, na conta da agenda, crie um projeto e cole `Codigo.gs`.
2. Em **Configurações do projeto**, marque "Mostrar arquivo de manifesto" e cole `appsscript.json`.
3. **Implantar → Nova implantação → App da Web**. Executar como: *Eu*. Quem pode acessar: *Qualquer pessoa*.
4. Autorize o acesso à agenda e copie a URL que termina em `/exec`.
5. Cole a URL em `booking.endpoint`, em `src/data/profile.ts`, e publique o site.

Para mudar o código depois: **Implantar → Gerenciar implantações → Editar → Nova versão** (a URL não muda).
Se as permissões do manifesto mudarem, rode antes a função `autorizar` no editor.

## Regras

Segunda a sexta, das 9h às 18h, conversas de 30 minutos, com 4 horas de antecedência e até 60 dias
à frente. Não há pausa fixa de almoço. Qualquer evento "Ocupado" da agenda fecha o horário.
Feriados nacionais do [calendário da ANBIMA](https://www.anbima.com.br/feriados/) ficam fechados e aparecem
marcados no calendário do site, com o nome. As datas são calculadas (`src/lib/holidays.ts`), sem atualização manual.
As regras ficam em dois lugares, que precisam ser iguais: `REGRAS` em `Codigo.gs` e `booking` em
`src/data/profile.ts`.

A cada conversa marcada, a pessoa recebe o convite do Google Agenda e o Eric recebe um e-mail com os dados,
na conta em que o script roda e nos endereços de `AVISAR_TAMBEM`.
Na tela de confirmação, a pessoa também pode mandar os dados para o WhatsApp do Eric com um toque.

Contra abuso: no máximo 10 conversas criadas por dia e 2 futuras por e-mail.

Sem `endpoint`, ou se a agenda não responder, a aba continua funcionando: a pessoa sugere um
horário e envia por WhatsApp ou e-mail, com o aviso de que o Eric ainda vai confirmar.
