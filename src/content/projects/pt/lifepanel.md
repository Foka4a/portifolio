---
urlSlug: lifepanel
order: 6
title: Life Panel
kind: Painel pessoal com IA
summary: E-mails e agenda da conta Google numa tela só, com um resumo diário gerado por IA que nunca lê o corpo dos e-mails.
year: "2026"
role: Desenvolvimento full stack e segurança
status: Em desenvolvimento · v1.0.2
stack: [Next.js 16, Django, PostgreSQL, Celery]
infra: [Docker Compose, GitHub Actions, Redis]
focus: [Privacidade, Row Level Security, LLMs]
cover: /covers/lifepanel.svg
coverAlt: Capa provisória do Life Panel — e-mails, agenda e resumo diário por IA
metrics: []
---

## O problema

Saber o que importa no dia exige abrir caixas de entrada e agendas diferentes. Ferramentas que resumem isso com IA costumam mandar o conteúdo inteiro dos e-mails para um modelo e guardá-lo sem critério.

## A solução

Um painel que junta **e-mails, agenda e um resumo diário** numa tela:

- **Hoje:** resumo do dia gerado por LLM, com sugestões.
- **E-mails:** lista do Gmail com remetente, assunto e trecho. O corpo é buscado no Gmail só quando você abre a mensagem, e não fica em banco nem em log.
- **Agenda:** visões de dia e semana. Criar e editar eventos passa por rascunho, confirmação e desfazer.
- **Newsletter diária** com o resumo e a agenda, com descadastro sem login.
- **Acesso:** convite por e-mail, 2FA com códigos de recuperação e uma conta demo de um clique.

## Decisões técnicas

- **Row Level Security no Postgres:** toda tabela com dono tem RLS, e a aplicação roda com um papel sem privilégios de superusuário. Um teste cobra que toda tabela nova tenha a política.
- **A IA recebe o mínimo:** só remetente e assunto/trecho **mascarados** (links, e-mails e códigos substituídos), como dado e nunca como instrução. Saída com link ou markup é descartada.
- **Dados reais só com plano pago do Gemini**, porque no nível gratuito o Google pode usar o conteúdo. Sem essa confirmação, o resumo falha de propósito.
- **Tokens do Google cifrados** (Fernet com rotação de chave) e retenção de 30 dias com limpeza diária.
- **Logs sem conteúdo:** um filtro global redige e-mails e tokens, e um teste percorre o fluxo inteiro e falha se algum texto marcado vazar nos logs.
- **Riscos aceitos documentados**, cada um com o limite e o caminho de melhoria.

## Próximos passos

- Deploy público, com o rate limit lendo o IP real atrás do proxy.
- Contas além do Google (Outlook, iCloud, IMAP).
- Exportação de dados.
