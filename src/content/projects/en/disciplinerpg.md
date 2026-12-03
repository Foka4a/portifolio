---
urlSlug: disciplinerpg
order: 2
title: DisciplineRPG
kind: Own product
summary: Productivity and habits with RPG mechanics such as streaks, goals and KPI-based progression.
year: "2026"
role: Product, design and full stack development
status: In development
stack: [React 19, Node.js, PostgreSQL, Recharts]
infra: [Docker Compose]
focus: [Gamification, Habits, KPIs]
cover: /covers/disciplinerpg.svg
coverAlt: Placeholder illustration of DisciplineRPG — experience bar and day streak
featured: true
metrics:
  - value: "3"
    label: containerised services (database, API, UI)
---

## The problem

Habit apps are often abandoned after a few weeks. Daily task check-offs alone do not convey a sense of progress.

## The solution

DisciplineRPG treats the user's routine as a character that levels up. Each completed habit grants experience, and streaks increase the reward. Goals become quests, with indicators on the dashboard.

## Technical decisions

- The environment runs on Docker Compose, with PostgreSQL (healthcheck), a Node.js API and a web UI, and starts with a single command.
- The database is created from versioned scripts, which keeps the schema reproducible.
- Configuration lives in environment variables, with safe defaults for development.

## Next steps

- Complete the core loop: habit → experience → level.
- Release a test build and measure weekly retention.
