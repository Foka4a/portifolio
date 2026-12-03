---
urlSlug: habittracker
order: 7
title: HabitTracker
kind: Android app
summary: Daily habits designed for widgets, with rest days that preserve the streak and a daily cutoff at 4 a.m.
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

In many habit apps, a single missed day resets the streak. A midnight cutoff also disadvantages users who end their day later.

## The solution

The app is designed for the home screen. The core already implements these rules:

- A rest day counts as neither a miss nor a hit.
- The day ends at 04:00. Until 03:59, check-ins still count for the previous day.
- A habit can be yes/no ("meditate") or a count ("8 glasses of water"), which only counts once it reaches the target.
- Streak, best streak and monthly percentage ignore rest days and unscheduled days.
- The "up next" queue lists pending timed habits first, overdue ones included, then untimed ones. An empty queue means the day is complete.

## Technical decisions

- The project is divided into core (P1), screens (P2) and widgets (P3). The rules were implemented and tested before screen development.
- Rules are pure functions over dates.
- The app and widgets will share one repository, which serialises writes and has a hook to refresh widgets after each one.
- The Room schema is exported, ready for migrations.

## Next steps

- P2: screens to create, edit and check off habits.
- P3: home-screen widgets with Jetpack Glance.
