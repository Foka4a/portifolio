---
urlSlug: fastnote
order: 4
title: FastNote
kind: Android app
summary: Quick notes by text or voice, with a home-screen widget, links between notes and an Obsidian-style graph.
year: "2026"
role: Product and Android development
status: In development · v0.1.0
stack: [Kotlin, Jetpack Compose, Room, Glance]
infra: [Gradle, DataStore]
focus: [Fast capture, Offline-first, Linked notes]
cover: /covers/fastnote.svg
coverAlt: Placeholder illustration of FastNote — quick-note widget on a phone screen
featured: true
metrics: []
links:
  repo: https://github.com/Foka4a/FastNote
---

## The problem

Between having an idea and writing it down, every extra screen makes the idea slip away. Full-featured note apps make you decide where to file something before you've even typed it.

## The solution

**Capture first, organise later.** A note is saved in a few taps to an **Inbox**, and organising it can wait.

- **A home-screen widget** (Jetpack Glance) with text, voice, Inbox access and recent notes.
- **Overlay capture** on top of other apps, by text or voice, with onboarding that walks through the permissions.
- **Configurable voice input**: save straight away, review first, or keep editing.
- **Organise later** with tags, nested folders, favourites, archive, search and batch actions with undo.

## Linked notes and graph

- Writing `[[Note title]]` creates a link; the editor shows **backlinks and outgoing links**.
- A link to a note that doesn't exist yet becomes a **ghost**, and creating that note resolves it.
- **Renaming** a note rewrites references everywhere; **deleting** turns incoming links into ghosts, and undoing the delete reconnects them.
- A **Graph** tab with notes, tags and ghosts — drag to pan, pinch to zoom, tap a tag to filter.

## Technical decisions

- **Native Kotlin with Jetpack Compose**, for widgets, overlays and speech recognition without extra layers.
- **Room + DataStore for local storage**, working offline from the first launch.
- **Accessibility in the graph and editor**: TalkBack announces the graph size, ghosts are labelled, and touch targets are at least 48dp.
- **A known, documented limit**: the graph simulation is O(n²) and slows down past ~300 nodes; the planned fix is Barnes-Hut.

## Next steps

- Share content from other apps into FastNote.
- Attachments and edit history.
- Backup, import/export and optional sync across devices.
