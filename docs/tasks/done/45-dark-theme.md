# EPIC-45 Dark Theme

## Epic Goal

Add full dark theme support to the mobile app. Users can choose Light, Dark, or System (follows device setting) in the Settings screen. The chosen preference is saved in both the backend and AsyncStorage. All 410 hardcoded hex colors across the codebase are replaced with Tamagui semantic tokens so every screen responds correctly to the active theme.

## Scope

```txt
- Extend Tamagui config with custom semantic color tokens for light and dark themes
- Wire themePreference from backend settings to TamaguiProvider
- Persist chosen theme in AsyncStorage to prevent flash on startup and support offline use
- Add ThemePreferenceField to the Settings form
- Migrate all hardcoded hex colors in mobile/src to Tamagui tokens — feature by feature
- Fix tab bar, navigation header, and StatusBar colors
```

## This Epic Does Not Include

```txt
- Backend schema changes — ThemePreference enum and themePreference field already exist in Prisma and GraphQL
- Theming of the Admin panel beyond migrating its hardcoded colors
- Custom per-screen theme overrides
- Animated theme transitions
```

## Epic Status

DONE

## Related Documents

Cursor must read these documents before working on this epic:

```txt
docs/architecture.md
docs/backend-clean-architecture.md
docs/tasks/README.md
docs/tasks/cursor-task-template.md
```

## Epic Rules

```txt
- Each task must have one commit.
- Commit format: TASK-45.XX <task title>
- Each commit must include both the code change and the updated epic doc (task status set to DONE).
- Do not push to remote.
- Do not add Claude as co-author.
```

## Color Token Reference

All custom semantic tokens added in TASK-45.01. Used by all subsequent migration tasks.

| Token            | Light   | Dark    | Usage                              |
| ---------------- | ------- | ------- | ---------------------------------- |
| appBackground    | #f8fafc | #0f172a | Screen / page background           |
| appText          | #0f172a | #f1f5f9 | Primary text                       |
| appPrimary       | #2563eb | #2563eb | Primary action color               |
| appPrimaryText   | #ffffff | #ffffff | Text on primary buttons            |
| appTextSecondary | #475569 | #cbd5e1 | Secondary / label text             |
| appTextMuted     | #64748b | #94a3b8 | Muted / hint text (≥4.5:1 WCAG AA) |
| appError         | #b91c1c | #f87171 | Error text and icons               |
| appSuccess       | #15803d | #4ade80 | Success text and icons             |
| appWarning       | #92400e | #fbbf24 | Warning text and icons             |
| appCard          | #ffffff | #1e293b | Card / surface background          |
| appSubtle        | #f1f5f9 | #334155 | Subtle background, pressed states  |
| appBorder        | #cbd5e1 | #475569 | Borders and dividers               |
| appErrorBg       | #fef2f2 | #450a0a | Error badge / alert background     |
| appSuccessBg     | #f0fdf4 | #14532d | Success badge / alert background   |
| appWarningBg     | #fffbeb | #451a03 | Warning badge / alert background   |
| appInfoBg        | #eff6ff | #172554 | Info badge / alert background      |
| appInfoText      | #1d4ed8 | #93c5fd | Info text color                    |
| appLink          | #2563eb | #60a5fa | Link / interactive text            |
| appSuccessText   | #ffffff | #0f172a | Text on success-colored fill       |
| appErrorText     | #ffffff | #0f172a | Text on error-colored fill         |
| appWarningText   | #ffffff | #0f172a | Text on warning-colored fill       |

## Theme Switching Rules

- **Priority:** local optimistic state > backend value (after successful mutation, AsyncStorage is updated).
- **Offline changes:** applied immediately to local state and AsyncStorage; mutation retried when online.
- **Account switch (logout):** clear theme from AsyncStorage; fall back to SYSTEM until new user's settings load.
- **Flash prevention:** `TamaguiAppProvider` reads AsyncStorage asynchronously before rendering children, the same way `I18nProvider` reads locale. Return `null` while loading.
- **System tracking:** `useColorScheme()` from React Native is reactive — no restart needed.

---

# TASK-45.00 Docs: open EPIC-45 Dark Theme

## Status

TODO

## Context

EPIC-44 (dependency updates) is complete and moved to done/. The next planned epic is EPIC-45: add full dark theme support to the mobile app.

## Goal

Create this epic doc (`docs/tasks/45-dark-theme.md`) and commit it together with the cleanup of stale task files left over from EPIC-44.

## Files to Create

```txt
docs/tasks/45-dark-theme.md
```

## Files to Modify

```txt
None
```

## Requirements

```txt
1. Create docs/tasks/45-dark-theme.md with full epic doc (this file).
2. Include the two cleanup changes in the same commit:
   - docs/tasks/42-bug-fixes.md removed from docs/tasks/ (duplicate; already in docs/tasks/done/)
   - docs/tasks/44-deps-update.md moved to docs/tasks/done/44-deps-update.md
```

## Commands to Run

```bash
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.00 Docs: open EPIC-45 Dark Theme
```

---

# TASK-45.01 Frontend: extend Tamagui config with custom semantic tokens

## Status

DONE

## Context

`tamagui.config.ts` uses `defaultConfig` from `@tamagui/config/v5` with no custom tokens. The existing `src/ui/theme.ts` defines two tokens (`appBackground`, `appText`) as plain constants — they are never connected to Tamagui and must be removed.

Tamagui v3 does not export `createTheme()`. Themes are plain objects spread into `createTamagui({ themes: {...} })`. Custom keys added to `light` and `dark` themes are automatically available as token props (`bg="$appCard"`) and via `useTheme()`.

## Goal

Extend `tamagui.config.ts` with 18 custom semantic tokens for light and dark themes (see Color Token Reference table above). Remove `src/ui/theme.ts`.

## Files to Create

```txt
None
```

## Files to Modify

```txt
apps/mobile/tamagui.config.ts
```

## Files to Delete

```txt
apps/mobile/src/ui/theme.ts
```

## Requirements

```txt
1. In tamagui.config.ts, replace the one-liner with an explicit createTamagui call:

   import { defaultConfig } from '@tamagui/config/v5'
   import { createTamagui } from 'tamagui'

   const tamaguiConfig = createTamagui({
     ...defaultConfig,
     themes: {
       ...defaultConfig.themes,
       light: {
         ...defaultConfig.themes.light,
         appBackground: '#ffffff',
         appText: '#111111',
         // ... all tokens from Color Token Reference (light column)
       },
       dark: {
         ...defaultConfig.themes.dark,
         appBackground: '#111827',
         appText: '#f9fafb',
         // ... all tokens from Color Token Reference (dark column)
       },
     },
   })

2. Delete apps/mobile/src/ui/theme.ts.
3. Remove any imports of theme.ts from other files (there are none — it was a dead stub).
4. The TamaguiCustomConfig interface extension already in the file ensures TypeScript picks up the new tokens automatically.
```

## Architecture Constraints

```txt
- Frontend only — no backend changes.
- Do not change token names from the Color Token Reference table.
- Do not remove or override any existing defaultConfig.themes keys.
```

## Acceptance Criteria

```txt
- tamagui.config.ts compiles without errors.
- src/ui/theme.ts is deleted.
- Mobile typecheck passes.
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.01 Frontend: extend Tamagui config with custom semantic tokens
```

---

# TASK-45.02 Frontend: add themePreference to GraphQL settings query and mutation

## Status

DONE

## Context

`themePreference` exists on the backend (`UserSettingsType`, `UpdateSettingsInput`) but is not included in the frontend's `settings.graphql` query or mutation. The generated hooks do not expose it yet.

## Goal

Add `themePreference` to `MySettings` query and `UpdateMySettings` mutation. Run codegen to regenerate types.

## Files to Modify

```txt
apps/mobile/src/features/settings/graphql/settings.graphql
```

## Requirements

```txt
1. Add themePreference to MySettings query selection set.
2. Add themePreference to UpdateMySettings mutation selection set.
3. Run codegen — the generated schema.ts will update automatically.
```

## Commands to Run

```bash
pnpm --filter @flashcards/mobile codegen
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.02 Frontend: add themePreference to GraphQL settings query and mutation
```

---

# TASK-45.03 Frontend: wire themePreference to TamaguiProvider with AsyncStorage persistence

## Status

DONE

## Context

`TamaguiProvider` hardcodes `defaultTheme="light"`. Theme switching must work at runtime without remounting the tree. The correct Tamagui v3 approach is `<Theme name={resolvedTheme}>` wrapping children inside the provider.

Theme must be persisted in AsyncStorage so:

- No flash of light theme on startup.
- Theme works offline.
- After logout, AsyncStorage is cleared and theme falls back to SYSTEM.

The pattern follows `I18nProvider`: read AsyncStorage asynchronously, return `null` while loading, then render children.

## Goal

Create `useResolvedTheme` hook and update `TamaguiAppProvider` to use `<Theme>` wrapper with AsyncStorage persistence.

## Files to Create

```txt
apps/mobile/src/features/settings/storage/theme-preference-storage.ts
apps/mobile/src/features/settings/hooks/use-resolved-theme.ts
```

## Files to Modify

```txt
apps/mobile/src/ui/tamagui-provider.tsx
apps/mobile/src/features/auth/components/auth-provider.tsx (or wherever logout is handled — add clearPersistedTheme call)
```

## Requirements

```txt
1. Create theme-preference-storage.ts following the pattern of locale-storage.ts:
   - THEME_STORAGE_KEY = 'flashcards.themePreference'
   - getPersistedThemePreference(): Promise<'LIGHT' | 'DARK' | 'SYSTEM' | null>
   - persistThemePreference(value: 'LIGHT' | 'DARK' | 'SYSTEM'): Promise<void>
   - clearPersistedThemePreference(): Promise<void>

2. Create use-resolved-theme.ts hook:
   - Reads AsyncStorage on mount (async).
   - Returns { resolvedTheme: 'light' | 'dark', isLoading: boolean, setThemePreference }.
   - resolvedTheme is derived from:
       a. Local optimistic state (set immediately on user change).
       b. Falls back to AsyncStorage value on mount.
       c. Falls back to SYSTEM (useColorScheme() from react-native) when neither is set or value is 'SYSTEM'.
   - setThemePreference(pref: 'LIGHT' | 'DARK' | 'SYSTEM'):
       • Updates local state immediately (optimistic).
       • Writes to AsyncStorage immediately.
   - useColorScheme() is reactive — system changes apply without restart.

3. Update tamagui-provider.tsx:
   - Use useResolvedTheme hook.
   - Return null while isLoading (prevents flash).
   - Wrap children in <Theme name={resolvedTheme}> inside TamaguiProvider.
   - Remove hardcoded defaultTheme="light".
   - Export setThemePreference from the provider via React context so other parts of the app can call it.

4. On logout: call clearPersistedThemePreference() so the next user starts from SYSTEM.
   Find the logout handler and add the call there.
```

## Architecture Constraints

```txt
- Frontend only.
- AsyncStorage key must follow the pattern: 'flashcards.<name>'.
- Do not store theme in Zustand or Apollo cache — AsyncStorage + local React state is sufficient.
- setThemePreference must update local state before the mutation resolves (optimistic).
```

## Acceptance Criteria

```txt
- Reloading the app applies the previously chosen theme without flash.
- Switching to Dark in settings takes effect immediately without page reload.
- Switching system theme while app is open updates the theme when SYSTEM is selected.
- After logout, theme resets to system default.
- Mobile typecheck passes.
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Manual Checks

```txt
- Open app — no flash of light theme before dark theme applies.
- Switch to Dark — theme changes immediately.
- Reload app — dark theme persists.
- Log out and log in as different user — theme resets to system default.
- Select System — toggling device dark mode updates the app theme in real time.
```

## Expected Commit Message

```txt
TASK-45.03 Frontend: wire themePreference to TamaguiProvider with AsyncStorage persistence
```

---

# TASK-45.04 Frontend: add ThemePreferenceField to Settings form

## Status

DONE

## Context

The Settings form (`user-settings-form.tsx`) does not have a theme selector. After TASK-45.02 and TASK-45.03, `themePreference` is available in the GraphQL response and `setThemePreference` is available via context.

## Goal

Add a `ThemePreferenceField` component — a segmented control with three options: System / Light / Dark. Selecting an option calls `setThemePreference` (immediate local change) and commits the value via `updateSettings` mutation.

## Files to Create

```txt
apps/mobile/src/features/settings/components/theme-preference-field.tsx
```

## Files to Modify

```txt
apps/mobile/src/features/settings/components/user-settings-form.tsx
apps/mobile/src/features/settings/validation/settings-form.schema.ts
apps/mobile/src/i18n/resources/en/settings.ts
apps/mobile/src/i18n/resources/uk/settings.ts
```

## Requirements

```txt
1. Create ThemePreferenceField:
   - Renders three tappable options: System / Light / Dark.
   - Active option is visually highlighted (use appPrimary background, appPrimaryText text).
   - On tap: call setThemePreference from theme context, then call onCommit(value).

2. Add themePreference to SettingsFormValues in settings-form.schema.ts:
   - z.enum(['SYSTEM', 'LIGHT', 'DARK'])

3. Add ThemePreferenceField to user-settings-form.tsx:
   - Place it at the top of the Preferences section.
   - Load initial value from settings.themePreference.
   - On commit: call updateSettings mutation with themePreference.

4. Add i18n keys in en and uk:
   - settings.fields.themePreference.label
   - settings.fields.themePreference.optionSystem
   - settings.fields.themePreference.optionLight
   - settings.fields.themePreference.optionDark
```

## Architecture Constraints

```txt
- Frontend only.
- Use setThemePreference from theme context — do not call persistThemePreference directly.
- Do not add new GraphQL mutations — reuse UpdateMySettings.
```

## Acceptance Criteria

```txt
- ThemePreferenceField appears in Settings under Preferences.
- Tapping an option changes the theme immediately.
- Reloading the app applies the saved preference.
- Mobile typecheck passes.
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Manual Checks

```txt
- Open Settings — theme preference field is visible with three options.
- Tap Dark — app switches to dark theme immediately.
- Reload — dark theme is applied on startup.
- Tap Light — app switches back.
- Tap System — app follows device setting.
```

## Expected Commit Message

```txt
TASK-45.04 Frontend: add ThemePreferenceField to Settings form
```

---

# TASK-45.05 Frontend: migrate UI primitives and shared components to tokens

## Status

DONE

## Context

UI primitives (`AppText`, `AppCard`, `AppButton`, `AppInput`) and shared components (`Screen`, `ui/components/*`) contain hardcoded hex colors. These are the foundational components used by every screen — migrating them first provides the widest immediate coverage.

## Goal

Replace all hardcoded hex colors in `src/ui/` with Tamagui semantic tokens.

## Files to Modify

```txt
apps/mobile/src/ui/components/empty-state.tsx
apps/mobile/src/ui/components/error-state.tsx
apps/mobile/src/ui/components/form-field-error.tsx
apps/mobile/src/ui/components/loading-state.tsx
apps/mobile/src/ui/components/screen.tsx
apps/mobile/src/ui/primitives/app-text.tsx
apps/mobile/src/ui/primitives/app-card.tsx
apps/mobile/src/ui/primitives/app-button.tsx
apps/mobile/src/ui/primitives/app-input.tsx
```

## Requirements

```txt
1. For Tamagui components (Card, Button, Input, Text): use token props directly — e.g. bg="$appCard", color="$appError".
2. For React Native View/Text with style={}: use useTheme() from tamagui — const theme = useTheme(); style={{ color: theme.appError.get() }}.
3. Screen component: add backgroundColor={theme.appBackground.get()} or use a Tamagui YStack wrapper.
4. form-field-error.tsx: replace hardcoded error color with $appError.
5. empty-state.tsx, loading-state.tsx, error-state.tsx: replace text/icon colors.
6. Do not change component APIs or prop types.
```

## Architecture Constraints

```txt
- Frontend only.
- Do not use hardcoded hex values — only token references.
- Do not change component behavior.
```

## Acceptance Criteria

```txt
- All files in src/ui/ have zero hardcoded hex colors.
- UI primitives render correctly in both light and dark themes.
- Mobile typecheck passes.
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.05 Frontend: migrate UI primitives and shared components to tokens
```

---

# TASK-45.06 Frontend: migrate Auth feature to tokens

## Status

DONE

## Context

Auth feature has 8 components with hardcoded hex colors: sign-in-form, sign-up-form, forgot-password-form, oauth-buttons, or-divider, password-match-indicator, password-strength-checklist, auth-field-error, auth-locale-switcher, verify-email-prompt, linked-accounts-card.

## Goal

Replace all hardcoded hex colors in `src/features/auth/` with Tamagui semantic tokens.

## Files to Modify

```txt
apps/mobile/src/features/auth/components/auth-field-error.tsx
apps/mobile/src/features/auth/components/auth-locale-switcher.tsx
apps/mobile/src/features/auth/components/forgot-password-form.tsx
apps/mobile/src/features/auth/components/linked-accounts-card.tsx
apps/mobile/src/features/auth/components/oauth-buttons.tsx
apps/mobile/src/features/auth/components/or-divider.tsx
apps/mobile/src/features/auth/components/password-match-indicator.tsx
apps/mobile/src/features/auth/components/password-strength-checklist.tsx
apps/mobile/src/features/auth/components/sign-in-form.tsx
apps/mobile/src/features/auth/components/sign-up-form.tsx
apps/mobile/src/features/auth/components/verify-email-prompt.tsx
```

## Requirements

```txt
1. Replace every hardcoded hex with the corresponding token from the Color Token Reference table.
2. For Tamagui components: use token props.
3. For RN View/Text with style={}: use useTheme() hook.
4. Do not change component APIs or behavior.
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.06 Frontend: migrate Auth feature to tokens
```

---

# TASK-45.07 Frontend: migrate Settings and Profile features to tokens

## Status

DONE

## Context

Settings and Profile features have hardcoded colors in form components and profile screen.

## Goal

Replace all hardcoded hex colors in `src/features/settings/` and `src/features/profile/` and `src/features/notifications/` with tokens.

## Files to Modify

```txt
apps/mobile/src/features/settings/components/interface-locale-field.tsx
apps/mobile/src/features/settings/components/lesson-size-field.tsx
apps/mobile/src/features/settings/components/native-language-field.tsx
apps/mobile/src/features/settings/components/reminder-time-field.tsx
apps/mobile/src/features/settings/components/settings-labeled-row.tsx
apps/mobile/src/features/settings/components/settings-nav-row.tsx
apps/mobile/src/features/settings/components/settings-section-card.tsx
apps/mobile/src/features/settings/components/timezone-field.tsx
apps/mobile/src/features/notifications/components/notification-settings-card.tsx
apps/mobile/src/features/notifications/utils/format-permission-status.ts
apps/mobile/src/features/profile/components/account-status-card.tsx
apps/mobile/src/features/profile/components/change-password-form.tsx
apps/mobile/src/features/profile/components/profile-card.tsx
apps/mobile/src/features/profile/screens/profile-screen.tsx
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.07 Frontend: migrate Settings and Profile features to tokens
```

---

# TASK-45.08 Frontend: migrate Home and Lessons features to tokens

## Status

DONE

## Context

Home and Lessons features have hardcoded colors across screen and component files.

## Goal

Replace all hardcoded hex colors in `src/features/home/` and `src/features/lessons/` with tokens.

## Files to Modify

```txt
apps/mobile/src/features/home/components/home-learning-counters.tsx
apps/mobile/src/features/home/screens/home-screen.tsx
apps/mobile/src/features/lessons/components/deck-learning-stats-card.tsx
apps/mobile/src/features/lessons/components/review-answer-actions.tsx
apps/mobile/src/features/lessons/components/review-flashcard.tsx
apps/mobile/src/features/lessons/screens/lesson-review-screen.tsx
apps/mobile/src/features/lessons/screens/lesson-summary-screen.tsx
apps/mobile/src/features/lessons/screens/start-lesson-screen.tsx
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.08 Frontend: migrate Home and Lessons features to tokens
```

---

# TASK-45.09 Frontend: migrate Decks feature to tokens

## Status

DONE

## Context

Decks feature is the largest — 16+ component files with hardcoded colors.

## Goal

Replace all hardcoded hex colors in `src/features/decks/` with tokens.

## Files to Modify

```txt
apps/mobile/src/features/decks/components/card-form.tsx
apps/mobile/src/features/decks/components/card-list-item.tsx
apps/mobile/src/features/decks/components/card-list.tsx
apps/mobile/src/features/decks/components/deck-actions.tsx
apps/mobile/src/features/decks/components/deck-form.tsx
apps/mobile/src/features/decks/components/deck-header.tsx
apps/mobile/src/features/decks/components/deck-language-flags.tsx
apps/mobile/src/features/decks/components/deck-learning-stats-compact.tsx
apps/mobile/src/features/decks/components/deck-list-item.tsx
apps/mobile/src/features/decks/components/deck-more-menu.tsx
apps/mobile/src/features/decks/components/deck-start-play-button.tsx
apps/mobile/src/features/decks/components/deck-start-review-button.tsx
apps/mobile/src/features/decks/components/deck-status-badge.tsx
apps/mobile/src/features/decks/components/learning-group-stats-row.tsx
apps/mobile/src/features/decks/screens/assign-deck-languages-screen.tsx
apps/mobile/src/features/decks/screens/deck-detail-screen.tsx
apps/mobile/src/features/decks/screens/my-decks-screen.tsx
apps/mobile/src/features/decks/utils/learning-group-style.ts
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.09 Frontend: migrate Decks feature to tokens
```

---

# TASK-45.10 Frontend: migrate Groups feature to tokens

## Status

DONE

## Context

Groups feature has 12+ component files with hardcoded colors.

## Goal

Replace all hardcoded hex colors in `src/features/groups/` with tokens.

## Files to Modify

```txt
apps/mobile/src/features/groups/components/group-action-card.tsx
apps/mobile/src/features/groups/components/group-form.tsx
apps/mobile/src/features/groups/components/group-header.tsx
apps/mobile/src/features/groups/components/group-invitation-list-item.tsx
apps/mobile/src/features/groups/components/group-invitation-list.tsx
apps/mobile/src/features/groups/components/group-list-item.tsx
apps/mobile/src/features/groups/components/group-list.tsx
apps/mobile/src/features/groups/components/group-member-avatars.tsx
apps/mobile/src/features/groups/components/group-owner-menu.tsx
apps/mobile/src/features/groups/components/group-role-badge.tsx
apps/mobile/src/features/groups/components/group-row-icon.tsx
apps/mobile/src/features/groups/components/invite-user-form.tsx
apps/mobile/src/features/groups/components/share-deck-form.tsx
apps/mobile/src/features/groups/screens/create-group-screen.tsx
apps/mobile/src/features/groups/screens/group-invitations-screen.tsx
apps/mobile/src/features/groups/screens/my-groups-screen.tsx
apps/mobile/src/features/groups/screens/share-deck-with-group-screen.tsx
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.10 Frontend: migrate Groups feature to tokens
```

---

# TASK-45.11 Frontend: migrate Public Decks, CSV Import, AI Examples, Study Languages to tokens

## Status

DONE

## Context

Four smaller features each have multiple components with hardcoded colors.

## Goal

Replace all hardcoded hex colors in `src/features/public-decks/`, `src/features/csv-import/`, `src/features/ai-examples/`, and `src/features/study-languages/` with tokens.

## Files to Modify

```txt
apps/mobile/src/features/public-decks/components/public-deck-actions.tsx
apps/mobile/src/features/public-decks/components/public-deck-header.tsx
apps/mobile/src/features/public-decks/components/public-deck-list-item.tsx
apps/mobile/src/features/public-decks/screens/public-deck-detail-screen.tsx
apps/mobile/src/features/public-decks/screens/public-decks-screen.tsx
apps/mobile/src/features/csv-import/components/csv-import-summary.tsx
apps/mobile/src/features/csv-import/components/csv-input-form.tsx
apps/mobile/src/features/csv-import/components/csv-preview-table.tsx
apps/mobile/src/features/csv-import/components/csv-row-errors.tsx
apps/mobile/src/features/csv-import/screens/csv-import-screen.tsx
apps/mobile/src/features/ai-examples/components/ai-example-generator.tsx
apps/mobile/src/features/study-languages/components/active-deck-preview-banner.tsx
apps/mobile/src/features/study-languages/components/group-deck-copy-actions.tsx
apps/mobile/src/features/study-languages/components/language-catalog-modal.tsx
apps/mobile/src/features/study-languages/components/language-list-row.tsx
apps/mobile/src/features/study-languages/components/study-language-selector.tsx
apps/mobile/src/features/study-languages/components/study-languages-list-modal.tsx
apps/mobile/src/features/study-languages/screens/deck-preview-session-screen.tsx
apps/mobile/src/features/study-languages/screens/study-language-onboarding-screen.tsx
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.11 Frontend: migrate Public Decks, CSV Import, AI Examples, Study Languages to tokens
```

---

# TASK-45.12 Frontend: migrate Admin feature to tokens

## Status

DONE

## Context

Admin feature has 6 components and 3 screens with hardcoded colors.

## Goal

Replace all hardcoded hex colors in `src/features/admin/` with tokens.

## Files to Modify

```txt
apps/mobile/src/features/admin/components/admin-stat-card.tsx
apps/mobile/src/features/admin/components/admin-user-list-item.tsx
apps/mobile/src/features/admin/components/moderation-deck-list-item.tsx
apps/mobile/src/features/admin/screens/admin-dashboard-screen.tsx
apps/mobile/src/features/admin/screens/admin-users-screen.tsx
apps/mobile/src/features/admin/screens/moderation-queue-screen.tsx
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.12 Frontend: migrate Admin feature to tokens
```

---

# TASK-45.13 Frontend: fix tab bar, navigation header, and StatusBar colors

## Status

DONE

## Context

Tab bar, navigation header, and StatusBar colors are set outside Tamagui — in Expo Router `screenOptions` and `StatusBar` props. They use hardcoded hex values (`#1976d2`, `#666666`) that do not respond to theme changes.

## Goal

Wire tab bar active/inactive colors, header background and tint, and StatusBar style to the active theme using `useTheme()`.

## Files to Modify

```txt
apps/mobile/app/(tabs)/_layout.tsx
apps/mobile/app/(auth)/_layout.tsx (if it has hardcoded header colors)
apps/mobile/app/admin/_layout.tsx (if it exists and has hardcoded colors)
```

## Requirements

```txt
1. In (tabs)/_layout.tsx:
   - Call useTheme() from tamagui.
   - Replace tabBarActiveTintColor: '#1976d2' with theme.appPrimary.get().
   - Replace tabBarInactiveTintColor: '#666666' with theme.appTextMuted.get().
   - Add tabBarStyle: { backgroundColor: theme.appBackground.get() }.
   - Add headerStyle: { backgroundColor: theme.appBackground.get() }.
   - Add headerTintColor: theme.appText.get().

2. TabBarIcon: replace hardcoded color prop with focused ? theme.appPrimary.get() : theme.appTextMuted.get().

3. Add <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} /> in the layout.
   Import StatusBar from expo-status-bar.
```

## Architecture Constraints

```txt
- Frontend only.
- Use useTheme() from tamagui — do not read AsyncStorage directly in layout.
```

## Acceptance Criteria

```txt
- Tab bar background matches the active theme.
- Active tab icon and label use appPrimary color.
- Inactive tab icons use appTextMuted color.
- Navigation header background and text match the active theme.
- Status bar icons are light on dark background, dark on light background.
- Mobile typecheck passes.
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Manual Checks

```txt
- Switch to dark theme — tab bar turns dark, active icon turns lighter blue.
- Switch to light theme — tab bar turns white.
- Check navigation header background and title color in both themes.
- Verify status bar icons are visible in both themes.
```

## Expected Commit Message

```txt
TASK-45.13 Frontend: fix tab bar, navigation header, and StatusBar colors
```

---

# TASK-45.14 Frontend: migrate remaining hardcoded colors to tokens

## Status

DONE

## Context

After TASK-45.13, a grep scan found remaining hardcoded hex colors in four files that were missed in earlier migration tasks.

## Goal

Replace all remaining hardcoded hex colors in `admin-stat-card`, `card-list`, `deck-list-item`, and `study-language-onboarding-screen` with Tamagui semantic tokens.

## Files to Modify

```txt
apps/mobile/src/features/admin/components/admin-stat-card.tsx
apps/mobile/src/features/decks/components/card-list.tsx
apps/mobile/src/features/decks/components/deck-list-item.tsx
apps/mobile/src/features/study-languages/screens/study-language-onboarding-screen.tsx
```

## Requirements

```txt
- admin-stat-card.tsx: #666666 → appTextMuted
- card-list.tsx: #667085 → appTextSecondary, #1a56db → appPrimary, #101828 → appText
- deck-list-item.tsx: #e8f0fe → appInfoBg, #1a56db → appPrimary (3×), #ffffff → appCard,
  #e4e7ec → appBorder (2×), #f2f4f7 → appSubtle, #344054 → appText,
  #667085 → appTextSecondary, #b54708 → appWarning
- study-language-onboarding-screen.tsx: one remaining #444444 → appText
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
pnpm build:web
```

## Expected Commit Message

```txt
TASK-45.14 Frontend: migrate remaining hardcoded colors to tokens
```

---

# TASK-45.15 Frontend: fix theme sync after login, logout reset, and StatusBar

## Status

DONE

## Context

Three runtime bugs existed in the current theme implementation:

1. **No backend sync after login** — `applyAuthPayload` synced locale but not theme. The user's saved `themePreference` from backend settings was never applied on login.
2. **Incorrect logout reset** — `clearAuthSession` cleared AsyncStorage but the in-memory `themePreference` state in `useResolvedTheme` was not reset. The previous user's theme stayed active until the app restarted.
3. **StatusBar uses system scheme** — `app/(tabs)/_layout.tsx` read `useColorScheme()` for StatusBar style instead of the app's resolved theme. StatusBar icons showed wrong color when user picked Light while system was Dark.

Note: SplashScreen fix is out of scope — `expo-splash-screen` is not installed.

## Files Created

```txt
apps/mobile/src/features/settings/registry/theme-setter-registry.ts
apps/mobile/src/features/settings/sync-theme-from-backend.ts
```

## Files Modified

```txt
apps/mobile/src/features/settings/hooks/use-resolved-theme.ts
apps/mobile/src/ui/tamagui-provider.tsx
apps/mobile/src/features/auth/services/auth-session.ts
apps/mobile/app/(tabs)/_layout.tsx
```

## Expected Commit Message

```txt
TASK-45.15 Frontend: fix theme sync after login, logout reset, and StatusBar
```

---

# TASK-45.16 Frontend: fix offline theme retry, single source of truth, and AsyncStorage error handling

## Status

DONE

## Context

Three reliability issues exist:

1. **No offline retry** — if `updateSettings` mutation fails (network error), the pending theme change is lost. AsyncStorage has the new value but backend does not.
2. **Two sources of truth** — `ThemePreferenceField` reads value from react-hook-form (populated from backend query). `useThemePreference` context holds a separate local state. They can diverge when the mutation fails or when the form resets.
3. **No AsyncStorage error handling** — `getPersistedThemePreference` and `persistThemePreference` have no try/catch. A storage error causes unhandled rejection; `isLoading` may never resolve to false.

## Goal

Fix all three issues.

## Files to Modify

```txt
apps/mobile/src/features/settings/hooks/use-resolved-theme.ts
apps/mobile/src/features/settings/storage/theme-preference-storage.ts
apps/mobile/src/features/settings/components/user-settings-form.tsx
apps/mobile/src/features/settings/components/theme-preference-field.tsx
```

## Requirements

```txt
1. theme-preference-storage.ts — wrap all AsyncStorage calls in try/catch:
   - getPersistedThemePreference: on error, log to console.warn and return null.
   - persistThemePreference: on error, log to console.warn (do not rethrow).
   - clearPersistedThemePreference: on error, log to console.warn (do not rethrow).

2. use-resolved-theme.ts — always resolve isLoading:
   - The .finally() already runs on error, but confirm getPersistedThemePreference never throws after requirement 1.
   - No other changes needed here if requirement 1 is done.

3. user-settings-form.tsx — single source of truth for theme display:
   - ThemePreferenceField must read the displayed value from useThemePreference() context, not from react-hook-form state.
   - react-hook-form still tracks the value for the mutation input.
   - On mutation failure for themePreference: revert context state to the last successful backend value.

4. user-settings-form.tsx — retry on reconnect (simple approach):
   - Track failed mutation inputs in a ref.
   - On next successful mutation of any field, include the failed themePreference in the input if it is still pending.
   - Do not add a network listener — piggyback on the next user interaction.
```

## Architecture Constraints

```txt
- Frontend only.
- Do not add new dependencies.
- Keep the optimistic update pattern — local state changes before mutation resolves.
```

## Acceptance Criteria

```txt
- AsyncStorage read/write errors do not crash the app or leave isLoading stuck.
- ThemePreferenceField always shows the same value as the active theme.
- A failed mutation does not lose the pending change — it retries on next settings interaction.
- Mobile typecheck passes.
```

## Commands to Run

```bash
pnpm mobile:typecheck
pnpm format:check
pnpm lint
```

## Expected Commit Message

```txt
TASK-45.16 Frontend: fix offline theme retry, single source of truth, and AsyncStorage error handling
```

---

# TASK-45.17 Frontend: simplify theme mutation error handling and sync theme on session bootstrap

## Status

DONE

## Context

TASK-45.16 introduced a revert-on-error pattern for theme mutations: if `updateSettings` fails, the theme is rolled back to the previous value via `setThemePreference(previousTheme)`. This contradicts the agreed requirement that the local theme is preserved regardless of network availability. It also introduced `failedThemeRef` which carries stale state across flushes and can override a newer user selection (problem 3 from the analysis).

Additionally, `bootstrapAuth` syncs locale from backend on session restore but does not sync theme.

## Goal

Remove the revert-on-error logic and `failedThemeRef`. Keep the optimistic theme change on mutation failure. Add `syncThemeFromBackend` to `bootstrapAuth`.

## Files to Modify

```txt
apps/mobile/src/features/settings/components/user-settings-form.tsx
apps/mobile/src/features/auth/services/bootstrap-auth.ts
```

## Requirements

```txt
1. user-settings-form.tsx:
   - Remove failedThemeRef.
   - Remove all setThemePreference(previousTheme) revert calls.
   - Remove previousTheme capture.
   - Remove failedThemeRef inclusion in flush input.
   - On mutation error: show error message only — do not revert theme.

2. bootstrap-auth.ts:
   - After syncLocaleFromBackend(), add syncThemeFromBackend().
   - Follow the same dynamic import pattern used in applyAuthPayload.
```

## Acceptance Criteria

```txt
- Selecting Dark theme while offline — theme stays dark, error message shown.
- After network restores and user changes any setting — backend is updated with current theme.
- Session restore (app reopen with valid refresh token) applies backend theme preference.
- Mobile typecheck passes.
```

## Expected Commit Message

```txt
TASK-45.17 Frontend: simplify theme mutation error handling and sync theme on session bootstrap
```

---

# TASK-45.18 Frontend: persist pending theme preference and skip backend override when pending exists

## Status

DONE

## Context

Two bugs exist after TASK-45.17:

1. `syncThemeFromBackend` unconditionally applies the backend value. If the user changed the theme offline, the next bootstrap overwrites it with the stale backend value.
2. A failed theme mutation is lost when the Settings screen unmounts. `pendingInputRef` lives only in component memory — there is no durable record of the unsent change.

## Goal

Store the pending theme preference in AsyncStorage keyed by userId. Skip the backend override in `syncThemeFromBackend` when a pending value exists. Retry the pending mutation on next bootstrap or Settings open. Clear pending only after the server confirms the change.

## Files to Modify

```txt
apps/mobile/src/features/settings/storage/theme-preference-storage.ts
apps/mobile/src/features/settings/sync-theme-from-backend.ts
apps/mobile/src/features/settings/components/user-settings-form.tsx
```

## Requirements

```txt
1. theme-preference-storage.ts — add three functions:
   - getPendingThemePreference(userId: string): Promise<ThemePreference | null>
   - setPendingThemePreference(userId: string, preference: ThemePreference): Promise<void>
   - clearPendingThemePreference(userId: string): Promise<void>
   - Key pattern: 'flashcards.pendingTheme.<userId>'
   - Wrap all three in try/catch with console.warn on error.

2. sync-theme-from-backend.ts — check pending before applying backend value:
   - Accept userId as a parameter.
   - Call getPendingThemePreference(userId).
   - If pending exists: call updateSettings mutation with the pending value, then clearPendingThemePreference(userId) on success.
   - If pending does not exist: apply backend value as before.
   - Update all callers (applyAuthPayload in auth-session.ts, bootstrapAuth in bootstrap-auth.ts) to pass userId.
   - userId is available from useAuthStore.getState().user?.id.

3. user-settings-form.tsx — persist and clear pending:
   - On theme commit: call setPendingThemePreference(userId, preference) before flush.
   - On successful mutation that includes themePreference: call clearPendingThemePreference(userId).
   - userId from useAuthStore.getState().user?.id — guard against null (guest has no pending theme).
```

## Acceptance Criteria

```txt
- User changes theme to Dark offline — after restart theme stays Dark, not overwritten by backend.
- Failed theme mutation persists across Settings close/reopen — retried on next bootstrap.
- Successful mutation clears the pending entry from AsyncStorage.
- Switching accounts clears the previous user's pending (each userId has its own key).
- Mobile typecheck passes.
```

## Expected Commit Message

```txt
TASK-45.18 Frontend: persist pending theme preference and skip backend override when pending exists
```

---

# TASK-45.19 Frontend: fix pending theme clear race, await storage write, and retry on Settings mount

## Status

DONE

## Context

Three bugs remain after TASK-45.18:

1. `clearPendingThemePreference` is called unconditionally after a successful mutation. If the user changed the theme again during the in-flight request, the new pending value is deleted.
2. `setPendingThemePreference` is called with `void` — the write is not awaited. The mutation can start before AsyncStorage confirms the write.
3. Retry on Settings screen mount was declared in TASK-45.18 requirements but not implemented.

## Goal

Fix all three issues in `user-settings-form.tsx`.

## Files to Modify

```txt
apps/mobile/src/features/settings/components/user-settings-form.tsx
```

## Requirements

```txt
1. clearPendingThemePreference guard:
   - Before clearing, read the current pending value.
   - Only call clearPendingThemePreference(userId) if the current pending equals input.themePreference.

2. Await setPendingThemePreference:
   - Make the ThemePreferenceField onCommit callback async.
   - Await setPendingThemePreference before calling commit.

3. Retry pending on Settings mount:
   - Add a useEffect that runs once on mount.
   - Read getPendingThemePreference(userId).
   - If a pending value exists, add it to pendingInputRef and call flush().
```

## Acceptance Criteria

```txt
- User changes theme to Dark, immediately changes to Light — after both mutations complete, pending is not cleared if still set to Light.
- Closing and reopening Settings — pending theme is retried immediately on mount.
- Mobile typecheck passes.
```

## Expected Commit Message

```txt
TASK-45.19 Frontend: fix pending theme clear race, await storage write, and retry on Settings mount
```

---

# TASK-45.20 Docs: add tech-debt.md with SplashScreen and test coverage items

## Status

DONE

## Context

SplashScreen integration and automated tests for the theme subsystem were identified as out-of-scope for EPIC-45 and deferred as tech debt.

## Goal

Create `docs/tasks/tech-debt.md` to track these items for future epics.

## Files to Create

```txt
docs/tasks/tech-debt.md
```

## Expected Commit Message

```txt
TASK-45.20 Docs: add tech-debt.md with SplashScreen and test coverage items
```

---

# TASK-45.21 Frontend: update color palette to Slate + Blue (Tailwind-based)

## Status

DONE

## Context

The existing color tokens were an initial approximation. The recommended palette aligns all tokens to the Tailwind Slate + Blue scale for better contrast and consistency between light and dark themes.

## Files to Modify

```txt
apps/mobile/tamagui.config.ts
docs/tasks/45-dark-theme.md (Color Token Reference table)
```

## Requirements

```txt
- Replace all token values in tamagui.config.ts with the recommended Slate + Blue palette.
- Update the Color Token Reference table to match.
```

## Expected Commit Message

```txt
TASK-45.21 Frontend: update color palette to Slate + Blue (Tailwind-based)
```

---

# TASK-45.22 Frontend: redesign theme preference segmented control with icons

## Status

DONE

## Context

The theme preference field showed three plain text buttons with a solid blue active state. The new design uses icon + label cards where the active option is highlighted by a subtle background and primary-colored icon — no bright blue fill.

## Files to Modify

```txt
apps/mobile/src/features/settings/components/theme-preference-field.tsx
```

## Requirements

```txt
- Each option: Ionicons icon (desktop-outline / sunny-outline / moon-outline) above label text.
- Active: appInfoBg background, appLink border (2px), appLink icon and label (600).
- Inactive: appCard background, appBorder border (1px), appTextMuted icon and label (400).
- Press feedback via opacity.
```

## Expected Commit Message

```txt
TASK-45.22 Frontend: redesign theme preference segmented control with icons
```

---

# TASK-45.23 Frontend: fix AppText default color on web and auth header theme

## Status

DONE

## Context

Three dark-theme defects on web:

1. `AppText` on web renders as `RNText` with no default color — browser paints it black regardless of active theme.
2. `(auth)/_layout.tsx` Stack had no `headerStyle` or `headerTintColor` — header stayed white in dark mode.
3. As a result of fix 1, `verify-email-prompt.tsx` title («Перевірте вхідні») was black on dark background — fixed automatically by the AppText default.

## Files to Modify

```txt
apps/mobile/src/ui/primitives/app-text.tsx
apps/mobile/app/(auth)/_layout.tsx
```

## Requirements

```txt
1. app-text.tsx: add useTheme() and inject { color: theme.appText.get() } as a base style
   before the caller's style prop so callers can still override it.
2. (auth)/_layout.tsx: add headerStyle: { backgroundColor: theme.appBackground.get() }
   and headerTintColor: theme.appText.get() to Stack screenOptions.
```

## Expected Commit Message

```txt
TASK-45.23 Frontend: fix AppText default color on web and auth header theme
```

---

# TASK-45.24 Frontend: fix tab bar active color and border in dark theme

## Status

DONE

## Context

Tab bar had two issues:

1. Active tab used appPrimary (#2563eb) — not visible enough on dark background. appLink (#60a5fa in dark) is more readable.
2. Top border color was not set — browser/OS default was used instead of appBorder.

## Files to Modify

```txt
apps/mobile/app/(tabs)/_layout.tsx
```

## Requirements

```txt
- tabBarActiveTintColor: theme.appLink.get() (was appPrimary).
- TabBarIcon: use appLink for focused color (was appPrimary).
- tabBarStyle: add borderTopColor: theme.appBorder.get().
```

## Expected Commit Message

```txt
TASK-45.24 Frontend: fix tab bar active color and border in dark theme
```

---

# TASK-45.25 Frontend: add appSuccessText, appErrorText, appWarningText tokens

## Status

DONE

## Context

In dark theme, success/error/warning colors (appSuccess, appError, appWarning) are light (#4ade80, #f87171, #fbbf24). White text on these fills fails WCAG AA contrast. New tokens provide the correct text color for each semantic fill in both themes.

## Files to Modify

```txt
apps/mobile/tamagui.config.ts
docs/tasks/45-dark-theme.md (Color Token Reference)
```

## Requirements

```txt
- light: appSuccessText=#ffffff, appErrorText=#ffffff, appWarningText=#ffffff
- dark:  appSuccessText=#0f172a, appErrorText=#0f172a, appWarningText=#0f172a
```

## Expected Commit Message

```txt
TASK-45.25 Frontend: add appSuccessText, appErrorText, appWarningText tokens
```

---

# TASK-45.26 Frontend: replace appPrimary with appLink for all text and icon colors

## Status

DONE

## Context

appPrimary (#2563eb) has contrast ratio 3.45:1 on dark background — fails WCAG AA.
appLink (#60a5fa in dark) has 7.02:1 — passes. All interactive text and icon colors must use appLink.

## Files to Modify

```txt
apps/mobile/src/features/home/components/home-learning-counters.tsx
apps/mobile/src/features/settings/components/interface-locale-field.tsx
apps/mobile/src/features/settings/components/reminder-time-field.tsx
apps/mobile/src/features/groups/components/group-action-card.tsx
apps/mobile/src/features/groups/components/group-invitation-list-item.tsx
apps/mobile/src/features/decks/screens/my-decks-screen.tsx
apps/mobile/src/features/decks/components/card-list.tsx
apps/mobile/src/features/ai-examples/components/ai-example-generator.tsx
apps/mobile/src/features/decks/components/deck-list-item.tsx
apps/mobile/src/features/ai-examples/components/generated-example-list-item.tsx
apps/mobile/src/features/study-languages/screens/study-language-onboarding-screen.tsx
apps/mobile/src/features/study-languages/screens/deck-preview-session-screen.tsx
apps/mobile/src/features/study-languages/components/study-languages-list-modal.tsx
apps/mobile/src/features/lessons/components/review-flashcard.tsx
```

## Expected Commit Message

```txt
TASK-45.26 Frontend: replace appPrimary with appLink for all text and icon colors
```

---

# TASK-45.27 Frontend: replace appBorder with appSubtle for disabled button background

## Status

DONE

## Context

Disabled button in study-language-onboarding-screen used appBorder as background fill. appBorder is for borders and dividers, not fills. appSubtle is the correct token for subtle surface backgrounds.

## Files to Modify

```txt
apps/mobile/src/features/study-languages/screens/study-language-onboarding-screen.tsx
```

## Expected Commit Message

```txt
TASK-45.27 Frontend: replace appBorder with appSubtle for disabled button background
```

---

# TASK-45.28 Frontend: move StatusBar to global TamaguiAppProvider

## Status

DONE

## Context

StatusBar was set only in (tabs)/_layout.tsx — auth, admin, and onboarding screens had no StatusBar control. Moving it to TamaguiAppProvider ensures correct icon color (light on dark, dark on light) across all screens.

## Files to Modify

```txt
apps/mobile/src/ui/tamagui-provider.tsx
apps/mobile/app/(tabs)/_layout.tsx
```

## Requirements

```txt
1. tamagui-provider.tsx: import StatusBar from expo-status-bar, render inside Theme wrapper.
2. (tabs)/_layout.tsx: remove StatusBar import, useThemePreference, resolvedTheme, and the Fragment wrapper.
```

## Expected Commit Message

```txt
TASK-45.28 Frontend: move StatusBar to global TamaguiAppProvider
```
