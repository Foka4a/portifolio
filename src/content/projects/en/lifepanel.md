---
urlSlug: lifepanel
order: 6
title: Life Panel
kind: Personal AI dashboard
summary: Google e-mail and calendar on one screen, with a daily AI digest that never receives the body of e-mails.
year: "2026"
role: Full stack development and security
status: In development · v1.0.2
stack: [Next.js 16, Django, PostgreSQL, Celery]
infra: [Docker Compose, GitHub Actions, Redis]
focus: [Privacy, Row Level Security, LLMs]
cover: /covers/lifepanel.svg
coverAlt: Placeholder cover for Life Panel — e-mail, calendar and a daily AI digest
metrics: []
---

## The problem

Identifying the day's priorities requires checking e-mail and calendar separately. Using AI to summarise this information raises privacy questions about the content sent and stored.

## The solution

E-mail, calendar and a daily digest share one screen.

- An LLM writes the summary of the day, with suggestions.
- The Gmail list shows sender, subject and snippet. The body is fetched only when a message is opened and is not stored in the database or logs.
- The calendar has day and week views. Creating or editing an event goes through draft and confirmation, with an undo option.
- The digest and agenda are also sent as a daily newsletter, with unsubscribe that needs no login.
- Access is by invite, with 2FA and recovery codes. There is a one-click demo account.

## Technical decisions

- Every owned table has Row Level Security in Postgres, and the app runs as a role without superuser privileges. A test verifies the policy on each new table.
- The AI receives only the sender and the masked subject/snippet, without links, e-mails or codes. The content is treated as data, never as instructions, and any output with links or markup is discarded.
- Real data is sent to Gemini only with the paid tier confirmed, because on the free tier Google may use the content. Without that confirmation, digest generation is blocked.
- The Google token is encrypted with Fernet and key rotation. E-mails, past events and digests are deleted after 30 days.
- A global filter removes e-mails and tokens from the logs. A test runs the whole flow and fails if any marked text appears in them.
- Accepted risks are documented, each with its limit and the path to improve it.

## Next steps

- Public deploy, with rate limiting reading the real IP behind the proxy.
- Accounts beyond Google (Outlook, iCloud, IMAP).
- Data export.
