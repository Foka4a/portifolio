---
urlSlug: habittracker
order: 7
title: HabitTracker
kind: Android app
summary: Daily habits designed for widgets, with rest days that don't break your streak and a day that only ends at 4 a.m.
year: "2026"
role: Product and Android development
status: Core done · screens in development
stack: [Kotlin, Room, Coroutines]
infra: [Gradle]
focus: [Domain rules, Testing, Offline-first]
cover: /covers/habittracker.svg
coverAlt: Placeholder cover for HabitTracker — habit, streak and rest day
metrics: []
links:
  repo: https://github.com/Foka4a/HabitTracker
---

## The problem

Habit apps tend to punish any slip: one sick day wipes out months of streak. And anyone who goes to bed after midnight loses the previous day's check-in.

## The solution

An app that lives on the home screen, with more forgiving rules:

- **Rest days:** marking a day off counts as neither a miss nor a hit.
- **The day ends at 04:00:** until 03:59, check-ins still count for the previous day.
- **Yes/no or count:** "meditate" is done or not; "8 glasses of water" only counts once the target is reached.
- **Streak, best streak and monthly percentage**, ignoring unscheduled days and rest days.
- **An "up next" queue** for the widget: timed habits first (overdue included), then untimed ones. Empty queue = "Day closed".

## Technical decisions

- **The project is split into three parts:** core (P1), screens (P2) and widgets (P3). The core came first, with its rules covered by tests before any screen existed.
- **Rules as pure functions** over dates, easy to test with a controlled clock.
- **A single repository** shared by the app and widgets, with serialised writes and a hook that refreshes widgets after every write.
- **Room with an exported schema**, ready for migrations.

## Next steps

- P2: screens to create, edit and check off habits.
- P3: home-screen widgets with Jetpack Glance.
