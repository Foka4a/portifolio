---
urlSlug: imp
order: 5
title: IMP — local ERP
kind: Management system
summary: ERP for a product-selling business, with inventory, invoices, payables and receivables, and a WhatsApp bot that takes orders.
year: "2026"
role: Full stack development
status: In development
stack: [React 19, FastAPI, PostgreSQL, Redis]
infra: [Docker Compose, Evolution API]
focus: [Cash flow, Inventory, WhatsApp support]
cover: /covers/imp.svg
coverAlt: Placeholder cover for IMP — sales, inventory, cash and WhatsApp
metrics: []
---

## The problem

A product-selling business tracked sales, inventory and money in Excel. These processes and customer support had to be centralised in a single system.

## The solution

An ERP that runs locally and starts with a single command.

- The finance module covers payables and receivables, settlements, the chart of accounts and instalments without rounding loss. The dashboard shows balance, overdue items, comparisons and income × expense.
- Orders go through approval. Approving creates the invoice, the instalments and the stock movement in a single operation. Undoing the approval reverses all records.
- On WhatsApp, a bot takes orders through a numbered menu and staff reply from the panel. Regional campaigns respect opt-in/opt-out and an hourly send cap.
- Global search (`Ctrl+K`) ignores accents, filters are kept in the URL, and import accepts Excel, CSV or pasted tables.

## Technical decisions

- The stock balance is the sum of movements. No screen writes the balance directly, which prevents discrepancies with the ledger.
- Approval translates the order into an invoice line by line, inside one transaction. Partial approval is not possible.
- Routes only validate input, call a service and return the schema. Business rules stay in the services.
- Campaign preview and sending build the message with the same pure function.
- The database and the WhatsApp session are backed up daily, with a documented restore.

## Next steps

- Cost centres, audit trail and reports (P&L, delinquency).
- Queues with RabbitMQ/Celery, PDFs in MinIO and sending by e-mail.
- Observability with Prometheus, Grafana and Loki.
