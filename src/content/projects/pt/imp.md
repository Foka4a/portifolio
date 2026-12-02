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

Uma empresa que vende produtos precisava de vendas, estoque, dinheiro e atendimento no mesmo lugar. O sistema financeiro genérico que ela usava não ligava a venda ao estoque, e o atendimento pelo WhatsApp não conversava com nada disso.

## A solução

Um ERP que **roda na própria máquina**, sobe com um comando e funciona sem internet:

- **Financeiro:** contas a pagar e receber com parcelamento que não perde centavo, baixa, plano de contas e dashboard com saldo, vencidas, comparativos e gráficos de receita × despesa.
- **Produtos e pedidos:** catálogo, extrato de estoque e pedidos com aprovação. Aprovar gera fatura, parcelas e saída de estoque de uma vez; desfazer estorna tudo.
- **WhatsApp:** caixa de conversas, **bot de pedido** por menu numerado e campanhas de divulgação por região, com opt-in/opt-out e limite de envios por hora.
- **Produtividade:** busca global (`Ctrl+K`) sem acento, filtros com URL guardável e importação em massa de Excel, CSV ou tabela colada.

## Decisões técnicas

- **Saldo de estoque não é um campo:** é a soma das movimentações. Não existe tela que escreva saldo, então saldo e extrato nunca divergem.
- **O pedido é a fatura antes de existir.** Aprovar é uma tradução linha por linha dentro de uma transação: o pedido nunca fica meio aprovado.
- **Rota não contém regra de negócio:** valida a entrada, chama o serviço e devolve o schema.
- **Preview de campanha idêntico ao envio**, porque os dois usam a mesma função pura, sem banco, relógio ou rede.
- **Backup diário** do banco e da sessão do WhatsApp, com restauração documentada.

## Próximos passos

- Centros de custo, auditoria e relatórios (DRE, inadimplência).
- Filas com RabbitMQ/Celery, PDFs no MinIO e envio por e-mail.
- Observabilidade com Prometheus, Grafana e Loki.
