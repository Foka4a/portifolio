---
urlSlug: lifepanel
order: 6
title: Life Panel
kind: Painel pessoal com IA
summary: E-mails e agenda do Google numa tela só, com um resumo diário por IA que não recebe o corpo dos e-mails.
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

Identificar as prioridades do dia exige consultar e-mail e agenda separadamente. O uso de IA para resumir essas informações levanta questões de privacidade sobre o conteúdo enviado e armazenado.

## A solução

E-mails, agenda e um resumo diário ficam na mesma tela.

- O resumo do dia é gerado por um LLM e vem com sugestões.
- A lista do Gmail mostra remetente, assunto e trecho. O corpo só é buscado quando a mensagem é aberta e não é armazenado em banco nem em log.
- A agenda tem visões de dia e semana. Criar ou editar um evento passa por rascunho e confirmação, com opção de desfazer.
- O resumo e a agenda também são enviados por newsletter diária, com descadastro sem login.
- O acesso é por convite, com 2FA e códigos de recuperação. Há uma conta demo de um clique.

## Decisões técnicas

- Toda tabela com dono tem Row Level Security no Postgres, e a aplicação roda com um papel sem superusuário. Um teste verifica a política em cada tabela nova.
- A IA recebe só o remetente e o assunto/trecho mascarados, sem links, e-mails ou códigos. O conteúdo é tratado como dado, nunca como instrução, e qualquer saída com link ou markup é descartada.
- Dados reais só são enviados ao Gemini com o plano pago confirmado, porque no nível gratuito o Google pode usar o conteúdo. Sem a confirmação, a geração do resumo é bloqueada.
- O token do Google é cifrado com Fernet e rotação de chave. E-mails, eventos encerrados e resumos são apagados depois de 30 dias.
- Um filtro global remove e-mails e tokens dos logs. Um teste percorre o fluxo inteiro e falha se algum texto marcado aparecer neles.
- Os riscos aceitos estão documentados, cada um com o limite e o caminho de melhoria.

## Próximos passos

- Deploy público, com o rate limit lendo o IP real atrás do proxy.
- Contas além do Google (Outlook, iCloud, IMAP).
- Exportação de dados.
