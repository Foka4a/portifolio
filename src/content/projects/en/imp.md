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

A product-selling business needed sales, inventory, money and customer support in one place. The generic accounting software it used didn't tie sales to stock, and WhatsApp support was disconnected from all of it.

## The solution

An ERP that **runs on the company's own machine**, starts with one command and works offline:

- **Finance:** payables and receivables with instalments that never lose a cent, settlements, chart of accounts and a dashboard with balance, overdue items, comparisons and income × expense charts.
- **Products and orders:** catalogue, stock ledger and orders with approval. Approving creates the invoice, instalments and stock movement at once; undoing reverses everything.
- **WhatsApp:** a conversation inbox, an **order bot** driven by a numbered menu, and promotional campaigns by region with opt-in/opt-out and an hourly send cap.
- **Productivity:** global search (`Ctrl+K`) that ignores accents, filters with shareable URLs and bulk import from Excel, CSV or pasted tables.

## Technical decisions

- **Stock balance isn't a column:** it's the sum of movements. No screen writes a balance, so balance and ledger can never disagree.
- **An order is an invoice that doesn't exist yet.** Approval is a line-by-line translation inside one transaction: an order is never half-approved.
- **Routes hold no business rules:** they validate input, call a service and return the schema.
- **Campaign preview is byte-identical to what gets sent**, because both use the same pure function — no database, clock or network.
- **Daily backups** of the database and the WhatsApp session, with a documented restore.

## Next steps

- Cost centres, audit trail and reports (P&L, delinquency).
- Queues with RabbitMQ/Celery, PDFs in MinIO and sending by e-mail.
- Observability with Prometheus, Grafana and Loki.
