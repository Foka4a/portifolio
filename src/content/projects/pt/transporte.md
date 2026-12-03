---
urlSlug: transporte
order: 1
title: Sistema de Transporte Universitário
kind: Sistema público
summary: Gestão do transporte de estudantes com três perfis de acesso, embarque por QR Code assinado e revisões de segurança.
year: "2026"
role: Desenvolvimento full stack, arquitetura e deploy
status: Deploy validado em VPS
stack: [Django 6, DRF, React 19, PostgreSQL]
infra: [Docker, nginx, Gunicorn]
focus: [Autenticação, Auditoria, LGPD]
cover: /covers/transporte.svg
coverAlt: Ilustração provisória do sistema de transporte — carteirinha com QR Code e rota de ônibus
metrics:
  - value: "3"
    label: perfis de acesso, com negação por padrão
  - value: "11"
    label: entidades no modelo de domínio
  - value: "4"
    label: containers orquestrados em produção
featured: true
---

## O problema

O transporte dos estudantes até as instituições de ensino era organizado manualmente, com listas de passageiros por viagem e conferência em papel no embarque. Os responsáveis por alocar veículos e motoristas tinham pouca visibilidade da operação. O sistema também armazena CPF e comprovante de matrícula, dados que exigem proteção.

## A solução

O sistema tem três perfis, cada um com uma tela voltada à sua tarefa:

- O passageiro confirma a ida e o retorno de cada dia e apresenta a carteirinha digital com QR Code.
- O motorista lê o QR com a câmera do celular e registra o embarque.
- O administrador abre o planejamento do dia, aloca veículos e motoristas e define quais instituições cada veículo atende.

## Decisões técnicas

- O papel de cada usuário vem do banco, nunca do cliente. A verificação é *default-deny*: sem perfil, sem acesso.
- A primeira versão do QR Code usava o id sem assinatura, o que permitia falsificação. Atualmente, o token é assinado no servidor e expira em um dia. O backend rejeita token adulterado, viagem não confirmada e embarque duplicado.
- Comprovantes não ficam em URL pública: o Django autoriza e o nginx entrega por rota interna. O upload é validado pelo conteúdo real do arquivo, tem limite de tamanho e recebe nome aleatório.
- Por se tratar também de um trabalho acadêmico, o projeto aplica padrões como Observer nas notificações, Facade no planejamento e uma camada de serviços.
- A borda da aplicação usa HSTS, CSP, cookies seguros e limite de tentativas de login por IP.

## Resultados

- Deploy completo validado em uma VPS em São Paulo, com quatro containers (banco, API, front-end e proxy).
- Três rodadas de revisão de segurança. As falhas encontradas (IDOR, QR falsificável e mídia pública) foram corrigidas.
- Próximos passos: domínio próprio com certificado Let's Encrypt e backup automático.
