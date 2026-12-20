# Deck Language Pair Filter

## Purpose

This document defines how the `showAllSourceLanguages` setting controls deck visibility and lesson card selection across the app.

It is the source of truth for `DecksPageUseCase`, `HomeLearningProgressUseCase`, and `StartHomeLessonUseCase`.

---

## Setting

`UserSettings.showAllSourceLanguages: boolean` (default `false`).

Stored in the backend. Syncs across devices. Readable by all use-cases that filter decks.

---

## Two Filtering Modes

### Mode A — Full pair filter (`showAllSourceLanguages = false`)

Filter condition: `deck.targetLanguage = activeTargetLanguage AND deck.sourceLanguage = nativeLanguage`

This is the default. Only decks that match both the language the user is learning **and** the language they translate from are shown.

### Mode B — Target-only filter (`showAllSourceLanguages = true`)

Filter condition: `deck.targetLanguage = activeTargetLanguage`

Same as the behaviour before EPIC-47. All decks for the active target language are shown regardless of source language.

---

## Filtering Logic per Data Source

| Language pair           | Mode A (default) | Mode B |
| ----------------------- | ---------------- | ------ |
| native → target         | Yes              | Yes    |
| other → target          | No               | Yes    |
| native → other          | No               | No     |
| target only (no source) | No               | No     |

> `native` = `UserSettings.nativeLanguage`
> `target` = `UserSettings.activeTargetLanguage`

---

## Edge Cases

### nativeLanguage not set

When `UserSettings.nativeLanguage` is `null` or empty, Mode A falls back to Mode B behaviour (target-only filter). The full pair filter cannot be applied without a known native language.

### Deck has no sourceLanguage

Decks where `sourceLanguage IS NULL` are excluded from both the own/group/public sections. They appear in the **"No language" section** regardless of the toggle state.

### Public decks and limit

The `sourceLanguage` filter is applied in the database query **before** the `PUBLIC_SECTION_LIMIT` is applied. This prevents decks from other source languages from occupying slots in the public section.

---

## Home Screen Consistency

`HomeLearningProgressUseCase` and `StartHomeLessonUseCase` apply the same filter as `DecksPageUseCase`. The user sees the same set of decks in both the Decks list and the Home lesson.

### Active lesson isolation

Changing `showAllSourceLanguages` does not affect an already-started lesson session. `StartHomeLessonUseCase` only builds a new queue when starting a fresh session. Cards already queued in an in-progress session are not removed.

---

## Toggle Behaviour (Frontend)

- The toggle is shown on the Decks screen above the deck sections.
- Toggling calls `updateSettings({ showAllSourceLanguages: !current })`.
- The Decks list refetches after the mutation completes.
- Default state: OFF (Mode A — full pair filter).
