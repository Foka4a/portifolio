---
urlSlug: lifepanel
order: 6
title: Life Panel
kind: Personal AI dashboard
summary: Google e-mail and calendar on one screen, with a daily AI digest that never reads the body of your e-mails.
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

Knowing what matters today means opening several inboxes and calendars. Tools that summarise this with AI tend to send entire e-mails to a model and store them without much thought.

## The solution

A dashboard that brings **e-mail, calendar and a daily digest** onto one screen:

- **Today:** an LLM-generated summary of the day, with suggestions.
- **E-mail:** a Gmail list with sender, subject and snippet. The body is fetched from Gmail only when you open a message, and never stored in the database or logs.
- **Calendar:** day and week views. Creating and editing events goes through draft, confirm and undo.
- **A daily newsletter** with the digest and agenda, with unsubscribe that needs no login.
- **Access:** e-mail invites, 2FA with recovery codes and a one-click demo account.

## Technical decisions

- **Row Level Security in Postgres:** every owned table has RLS, and the app runs as a role with no superuser privileges. A test enforces that every new table gets the policy.
- **The AI gets the minimum:** only sender and **masked** subject/snippet (links, e-mails and codes replaced), as data and never as instructions. Output with links or markup is discarded.
- **Real data only on Gemini's paid tier**, because on the free tier Google may use the content. Without that confirmation, the digest fails on purpose.
- **Google tokens encrypted** (Fernet with key rotation) and 30-day retention with a daily purge.
- **Logs without content:** a global filter redacts e-mails and tokens, and a test runs the whole flow and fails if any marked text leaks into the logs.
- **Accepted risks are documented**, each with its limit and the path to improve it.

## Next steps

- Public deploy, with rate limiting reading the real IP behind the proxy.
- Accounts beyond Google (Outlook, iCloud, IMAP).
- Data export.
