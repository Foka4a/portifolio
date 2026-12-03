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

Additional steps between having an idea and recording it increase the chance of losing it. Full-featured note apps often require choosing a location before writing.

## The solution

A note is saved in a few taps to an Inbox, and can be organised later.

- The home-screen widget (Jetpack Glance) takes text and voice, opens the Inbox and shows recent notes.
- Overlay capture on top of other apps also accepts text and voice, with onboarding for the permissions.
- A voice note can be saved immediately, reviewed first or kept open for editing, depending on the settings.
- Organisation features include tags, nested folders, favourites, archive, search and batch actions with undo.

## Linked notes and graph

Writing `[[Note title]]` creates a link, and the editor shows backlinks and outgoing links. If the note does not exist yet, the link is shown as a ghost until it is created.

Renaming a note rewrites references in all the others. Deleting one turns incoming links into ghosts, and undoing the deletion restores the links.

The Graph tab shows notes, tags and ghosts. The view supports dragging, pinch to zoom and filtering by tag.

## Technical decisions

- Native Kotlin with Jetpack Compose allows widgets, overlays and speech recognition to be integrated without extra layers.
- Data is stored on the device, in Room and DataStore, and the app works offline.
- TalkBack reads the graph size and announces ghosts. In the editor, link rows have touch targets of at least 48dp.
- The graph simulation is O(n²) and loses performance above roughly 300 nodes. The planned evolution is the Barnes-Hut algorithm.

## Next steps

- Share content from other apps into FastNote.
- Attachments and edit history.
- Backup, import/export and optional sync across devices.
