---
urlSlug: imp
order: 5
title: IMP — ERP local
kind: Sistema de gestão
summary: ERP para empresa que vende produtos, com estoque, faturas, contas a pagar e receber, e um bot de WhatsApp que anota pedidos.
year: "2026"
role: Desenvolvimento full stack
status: Em desenvolvimento
stack: [React 19, FastAPI, PostgreSQL, Redis]
infra: [Docker Compose, Evolution API]
focus: [Fluxo de caixa, Estoque, Atendimento por WhatsApp]
cover: /covers/imp.svg
coverAlt: Capa provisória do IMP — venda, estoque, caixa e WhatsApp
metrics: []
---

## O problema

Uma empresa que vende produtos controlava vendas, estoque e dinheiro no Excel. Era necessário centralizar esses processos e o atendimento em um único sistema.

## A solução

Um ERP executado localmente e iniciado com um único comando.

- O módulo financeiro reúne contas a pagar e receber, baixa, plano de contas e parcelamento sem perda de centavos. O dashboard mostra saldo, contas vencidas, comparativos e receita × despesa.
- O pedido passa por aprovação. Aprovar gera a fatura, as parcelas e a saída de estoque em uma única operação. Desfazer a aprovação estorna todos os registros.
- No WhatsApp, um bot registra pedidos por menu numerado e o atendente responde pelo painel. As campanhas por região respeitam opt-in/opt-out e um limite de envios por hora.
- A busca global (`Ctrl+K`) ignora acentos, os filtros são mantidos na URL e a importação aceita Excel, CSV ou tabela colada.

## Decisões técnicas

- O saldo de estoque é a soma das movimentações. Nenhuma tela grava o saldo diretamente, o que evita divergências com o extrato.
- Aprovar traduz o pedido em fatura linha por linha, dentro de uma transação. Não há aprovação parcial.
- As rotas só validam a entrada, chamam o serviço e devolvem o schema. A regra de negócio fica nos serviços.
- O preview da campanha e o envio usam a mesma função pura para montar a mensagem.
- O banco e a sessão do WhatsApp têm backup diário, com a restauração documentada.

## Próximos passos

- Centros de custo, auditoria e relatórios (DRE, inadimplência).
- Filas com RabbitMQ/Celery, PDFs no MinIO e envio por e-mail.
- Observabilidade com Prometheus, Grafana e Loki.
