# EPIC-47 Deck Language Pair Filter

## Epic Status

IN PROGRESS

## Related Documents

```txt
docs/architecture.md
docs/backend-clean-architecture.md
docs/tasks/README.md
docs/tasks/cursor-task-template.md
```

## Epic Rules

```txt
- Each task must have one commit.
- Commit format: TASK-47.XX <task title>
- Each commit must include both the code change and the updated epic doc (task status set to DONE).
- Do not push to remote.
- Do not add Claude as co-author.
```

## Background

Currently the Decks screen filters by `activeTargetLanguage` only. Users who study Spanish from Ukrainian see decks from all source languages (English → Spanish, German → Spanish, etc.) mixed in the same list. The same target-only logic applies to Home screen lesson card selection and progress counters.

The fix: add a `showAllSourceLanguages` boolean to `UserSettings` (default `false`). When `false`, filtering uses the full language pair (`targetLanguage + nativeLanguage`). When `true`, filtering uses `targetLanguage` only — same as today.

This setting is stored in the backend so it syncs across devices and drives consistent behaviour in both the Decks list and Home lesson flow.

## Filtering Logic

| Language pair | showAllSourceLanguages = false | showAllSourceLanguages = true |
| ------------- | ------------------------------ | ----------------------------- |
| 🇺🇦 → 🇪🇸       | Yes                            | Yes                           |
| 🇬🇧 → 🇪🇸       | No                             | Yes                           |
| 🇩🇪 → 🇪🇸       | No                             | Yes                           |
| 🇺🇦 → 🇬🇧       | No                             | No                            |

Decks without a source language remain in the "No language" section regardless of the toggle.

An active lesson keeps its already-built card queue when the filter changes.

## Tasks

---

# TASK-47.01 Docs: document language filtering rules

## Status

DONE

## Context

Before implementation, the filtering contract must be written down. Backend and frontend must agree on what `showAllSourceLanguages = false` means for each data source (own decks, group decks, public decks, home progress, home lesson).

## Goal

Add a decision record in `docs/domain/` that covers:

- The two filtering modes and their effect on each data source.
- How `nativeLanguage = null` (not set) is handled — fall back to target-only.
- How decks without `sourceLanguage` are handled — remain in "No language" section.
- Active lesson isolation — changing the toggle does not rebuild an in-progress session.

## Files to Create

```txt
docs/domain/deck-language-filter.md
```

## Expected Commit Message

```txt
TASK-47.01 Docs: document language filtering rules
```

---

# TASK-47.02 Backend: add showAllSourceLanguages to UserSettings

## Status

DONE

## Context

`UserSettings` has no field for the deck language filter preference. Without a backend field the setting cannot sync across devices and cannot be read by lesson use-cases.

## Goal

- Add `showAllSourceLanguages Boolean @default(false)` to the `UserSettings` Prisma model.
- Create a migration.
- Update `UserSettings` domain type, mapper, repository port, and GraphQL type.
- Expose `showAllSourceLanguages` in `updateSettings` mutation input.
- Update `UpdateSettingsUseCase` to accept and persist the new field.

## Files to Modify

```txt
apps/api/prisma/schema.prisma
apps/api/src/modules/account/domain/types/user-settings.type.ts
apps/api/src/modules/account/infrastructure/mappers/user-settings.mapper.ts
apps/api/src/modules/account/infrastructure/mappers/user-settings.mapper.spec.ts
apps/api/src/modules/account/infrastructure/persistence/prisma-user-settings.repository.ts
apps/api/src/modules/account/application/ports/user-settings-repository.port.ts
apps/api/src/modules/account/application/use-cases/update-settings.use-case.ts
apps/api/src/modules/account/application/use-cases/update-settings.use-case.spec.ts
apps/api/src/modules/account/presentation/graphql/types/user-settings.type.ts
apps/api/src/modules/account/presentation/graphql/inputs/update-settings.input.ts
```

## Files to Create

```txt
apps/api/prisma/migrations/<timestamp>_add_show_all_source_languages/migration.sql
```

## Expected Commit Message

```txt
TASK-47.02 Backend: add showAllSourceLanguages to UserSettings
```

---

# TASK-47.03 Backend: filter own, group, and public decks by language pair

## Status

DONE

## Context

`DecksPageUseCase` reads `showAllSourceLanguages` from the user's settings. When `false`, it filters own and group decks by the full pair (`targetLanguage + nativeLanguage`). Public deck search also applies the source language filter before the `PUBLIC_SECTION_LIMIT` is applied, so matching decks are not displaced by decks from other source languages.

`nativeLanguage` comes from `UserSettings`. If it is not set, the use-case falls back to target-only filtering regardless of `showAllSourceLanguages`.

## Goal

- `DecksPageUseCase`: read `showAllSourceLanguages` and `nativeLanguage` from settings; apply pair filter to own, group, and public decks when appropriate.
- `DeckRepositoryPort.searchPublicApproved`: add optional `sourceLanguage` parameter.
- `PrismaDeckRepository`: apply `sourceLanguage` filter in the WHERE clause before LIMIT.
- Update `decks-page.use-case.spec.ts` with cases for both filter modes.

## Files Modified

```txt
apps/api/src/modules/decks/application/use-cases/decks-page.use-case.ts
apps/api/src/modules/decks/application/use-cases/decks-page.use-case.spec.ts
apps/api/src/modules/decks/application/ports/deck-repository.port.ts
apps/api/src/modules/decks/infrastructure/persistence/prisma-deck.repository.ts
```

## Expected Commit Message

```txt
TASK-47.03 Backend: filter own, group, and public decks by language pair
```

---

# TASK-47.04 Backend: apply language pair filter to HomeLearningProgress and StartHomeLesson

## Status

DONE

## Context

`HomeLearningProgressUseCase` and `StartHomeLessonUseCase` both filter eligible decks by `targetLanguage` only. This means the Home screen shows progress and starts lessons from decks that the Decks list hides when `showAllSourceLanguages = false`.

## Goal

- Both use-cases read `showAllSourceLanguages` and `nativeLanguage` from `UserSettings`.
- When `showAllSourceLanguages = false` and `nativeLanguage` is set, filter decks by `targetLanguage + sourceLanguage`.
- When `showAllSourceLanguages = true` or `nativeLanguage` is null, filter by `targetLanguage` only (existing behaviour).
- An already-started session is not affected — `StartHomeLessonUseCase` only builds a new queue; in-progress sessions keep their existing cards.
- Update specs for both use-cases.

## Files Modified

```txt
apps/api/src/modules/lessons/application/ports/card-review-state-repository.port.ts
apps/api/src/modules/lessons/infrastructure/persistence/prisma-card-review-state.repository.ts
apps/api/src/modules/lessons/application/use-cases/home-learning-progress.use-case.ts
apps/api/src/modules/lessons/application/use-cases/home-learning-progress.use-case.spec.ts
apps/api/src/modules/lessons/application/use-cases/start-home-lesson.use-case.ts
apps/api/src/modules/lessons/application/use-cases/start-home-lesson.use-case.spec.ts
```

## Expected Commit Message

```txt
TASK-47.04 Backend: apply language pair filter to HomeLearningProgress and StartHomeLesson
```

---

# TASK-47.05 Frontend: integrate language pair filter toggle

## Status

DONE

## Context

The Decks screen has no toggle. `showAllSourceLanguages` is now in `UserSettings` and returned by the `mySettings` / `StudyLanguageBootstrap` query. The toggle must call `updateSettings` and reflect the current value from the server.

## Goal

- Run codegen to pick up the new `showAllSourceLanguages` field.
- Add a toggle to `MyDecksScreen` above the deck sections. Label: i18n key `decks.myDecks.showAllSourceLanguages`.
- Toggling calls `updateSettings({ showAllSourceLanguages: !current })`.
- Add the i18n key to `en` and `uk` locale files.
- The `DecksPageInput` no longer needs a client-side `sourceLanguage` parameter — the backend reads it from settings.

## Files Modified

```txt
apps/mobile/src/features/settings/graphql/settings.graphql
apps/mobile/src/features/study-languages/graphql/study-languages.graphql
apps/mobile/src/features/study-languages/hooks/use-study-language-context.ts
apps/mobile/src/features/decks/screens/my-decks-screen.tsx
apps/mobile/src/i18n/resources/en/decks.ts
apps/mobile/src/i18n/resources/uk/decks.ts
apps/mobile/src/graphql/generated/schema.ts
apps/mobile/src/graphql/generated/operations.ts
```

## Expected Commit Message

```txt
TASK-47.05 Frontend: integrate language pair filter toggle
```

---

# TASK-47.06 Tests and smoke testing

## Status

DONE

## Context

The filter logic spans three backend use-cases and one frontend screen. Before closing the epic, all CI checks must pass and the golden paths must be verified manually.

## Goal

- All existing tests pass: `pnpm test`.
- Typecheck passes: `pnpm mobile:typecheck` and `pnpm build:api`.
- Lint and format pass: `pnpm lint`, `pnpm format:check`.
- Manual smoke test on the Decks screen: toggle OFF shows only native → target decks; toggle ON shows all decks for the active target language.
- Manual smoke test on Home: progress counter and lesson card set match the toggle state.

## Files to Modify

```txt
docs/tasks/47-deck-language-pair-filter.md
```

## Expected Commit Message

```txt
TASK-47.06 Tests and smoke testing
```

---

# TASK-47.07 Bugfix: showAllSourceLanguages toggle causes redirect to home

## Status

DONE

## Context

After TASK-47.05, the toggle called `useUpdateMySettingsMutation` with `refetchQueries: ['StudyLanguageBootstrap', 'DecksPage']`. Refetching `StudyLanguageBootstrap` set `bootstrapLoading = true` in `useStudyLanguageContext`, which caused `useStudyLanguageOnboardingGate` to return `status: 'loading'`. The tabs layout replaced the whole screen with a loading overlay, then restored — appearing as a redirect to the home screen.

The fix: remove `'StudyLanguageBootstrap'` from `refetchQueries`. Apollo auto-merges the mutation response into the `UserSettings` cache entry (configured as `keyFields: []` in `apollo-client.ts`), so `showAllSourceLanguages` updates in the context without a network round-trip.

## Files Modified

```txt
apps/mobile/src/features/decks/screens/my-decks-screen.tsx
docs/tasks/47-deck-language-pair-filter.md
```

## Expected Commit Message

```txt
TASK-47.07 Bugfix: showAllSourceLanguages toggle causes redirect to home
```

---

# TASK-47.08 Bugfix: showAllSourceLanguages toggle does not update UI or deck list

## Status

DONE

## Context

After TASK-47.07, the toggle still did not work: it stayed in the same position after tap and no new decks appeared. Two root causes:

1. `showAllSourceLanguages` was read from `bootstrapData.myAccount.settings` via context. Apollo's `keyFields: []` singleton merge updates the `UserSettings:{}` cache entry when the mutation responds, but does not trigger a re-render of components that read it via a nested `myAccount { settings { ... } }` query — the reference chain `MyAccount:{} → UserSettings:{}` does not invalidate.

2. `refetchQueries: ['DecksPage']` refetches all active `DecksPage` query instances — but the deck list was already filtered by the stale `showAllSourceLanguages` value from the server, so no visual change occurred until `showAllSourceLanguages` updated.

## Fix

Add a local `useState` for `showAllSourceLanguages` initialized from the server value. `handleToggleSourceLanguages` updates local state immediately (optimistic UI) and fires the mutation + `refetchQueries: ['DecksPage']` in parallel. The Switch responds instantly; the deck list refetches with the new filter value already applied on the backend.

## Files Modified

```txt
apps/mobile/src/features/decks/screens/my-decks-screen.tsx
docs/tasks/47-deck-language-pair-filter.md
```

## Expected Commit Message

```txt
TASK-47.08 Bugfix: showAllSourceLanguages toggle does not update UI or deck list
```

---

# TASK-47.09 Bugfix: updateSettings resolver does not pass showAllSourceLanguages to use case

## Status

DONE

## Context

`account.resolver.ts` mapped all fields from `UpdateSettingsInput` to `UpdateSettingsUseCase` input manually. `showAllSourceLanguages` was added to the input class and the use case in TASK-47.02, but was never added to the resolver mapping. The mutation accepted the field, the use case handled it, but the resolver silently dropped it — so the value was never persisted to the database.

## Files Modified

```txt
apps/api/src/modules/account/presentation/graphql/resolvers/account.resolver.ts
docs/tasks/47-deck-language-pair-filter.md
```

## Expected Commit Message

```txt
TASK-47.09 Bugfix: updateSettings resolver does not pass showAllSourceLanguages to use case
```

---
