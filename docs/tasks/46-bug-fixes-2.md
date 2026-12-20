# EPIC-46 Bug Fixes 2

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
- Commit format: TASK-46.XX <task title>
- Each commit must include both the code change and the updated epic doc (task status set to DONE).
- Do not push to remote.
- Do not add Claude as co-author.
```

## Tasks

---

# TASK-46.01 Frontend: fix redirect to home on theme or language change

## Status

DONE

## Context

When the user changed theme or language on the Settings screen, the app navigated back to the home tab. Root cause: `useUpdateMySettingsMutation` had `refetchQueries: ['MySettings', 'StudyLanguageBootstrap']`. Refetching `StudyLanguageBootstrap` put `useStudyLanguageOnboardingGate` into loading state. `TabsLayout` rendered `<LoadingState>` instead of children — Expo Router reset navigation state.

## Goal

Changing theme or interface language must not trigger any navigation. The user stays on the current screen.

## Files Modified

```txt
apps/mobile/src/features/settings/components/user-settings-form.tsx
```

## Expected Commit Message

```txt
TASK-46.01 Frontend: fix redirect to home on theme or language change
```

---

# TASK-46.02 Frontend: fix AppButton colors and add variant support

## Status

DONE

## Context

`AppButton` had no default colors — it used Tamagui's internal grey defaults. This caused poor contrast on the "Copy to my decks" button and other places. Each caller manually duplicated `backgroundColor: theme.appPrimary.get(), color: theme.appPrimaryText.get()`.

## Goal

Add `variant` prop (`'primary' | 'danger' | 'success'`, default `'primary'`) to `AppButton`. Colors come from theme tokens. Remove color duplication from all callers.

## Files Modified

```txt
apps/mobile/src/ui/primitives/app-button.tsx
apps/mobile/src/features/auth/components/sign-in-form.tsx
apps/mobile/src/features/auth/components/sign-up-form.tsx
apps/mobile/src/features/profile/components/change-password-form.tsx
apps/mobile/src/features/admin/components/moderation-deck-list-item.tsx
apps/mobile/src/features/admin/components/admin-user-list-item.tsx
apps/mobile/src/features/public-decks/screens/public-deck-detail-screen.tsx
```

## Expected Commit Message

```txt
TASK-46.02 Frontend: fix AppButton colors and add variant support
```

---

# TASK-46.03 Frontend: fix AppButton text colors and disabled state

## Status

DONE

## Context

`AppButton` used `color` via `style` which does not work in Tamagui v3. Text color must go through `ButtonText`. Also, `disabled` opacity was duplicated in every caller.

## Goal

- Use `ButtonText` for text color
- Apply correct tokens: `appPrimaryText`, `appErrorText`, `appSuccessText`
- Centralize `disabled` opacity in `AppButton`
- Remove duplicated `style={{ opacity }}` from callers

## Files Modified

```txt
apps/mobile/src/ui/primitives/app-button.tsx
apps/mobile/src/features/auth/components/sign-in-form.tsx
apps/mobile/src/features/auth/components/sign-up-form.tsx
apps/mobile/src/features/profile/components/change-password-form.tsx
```

## Expected Commit Message

```txt
TASK-46.03 Frontend: fix AppButton text colors and disabled state
```

---
