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

# TASK-46.01 Frontend: fix redirect to home on theme or language change

## Status

DONE

## Context

When the user changes the interface language (EN/UK) or the theme preference (Light/Dark/System) on the Settings screen, the app navigates back to the home tab. This should not happen — the user should stay on the Settings screen (profile tab).

**Root cause hypothesis:** Changing `i18n` language calls `i18n.changeLanguage()`, which triggers a React re-render of the entire tree including `TabsLayout` in `app/(tabs)/_layout.tsx`. That layout contains `<Redirect href={gate.href} />` which is evaluated on every render. When `gate.href` resolves to `/(tabs)` (the default post-auth redirect), Expo Router treats it as a navigation event and pushes the user to the home tab.

The same issue likely occurs on theme change: `setThemePreference` updates state in `TamaguiAppProvider` which wraps the whole app, causing a full tree re-render and re-triggering the layout redirect logic.

**Key files:**

- `apps/mobile/app/(tabs)/_layout.tsx` — contains `<Redirect href={gate.href} />` on every render
- `apps/mobile/src/features/auth/hooks/use-auth-gate.ts` — returns `{ status: 'redirect', href: '/(tabs)' }` on the initial authenticated render of `publicRoot`
- `apps/mobile/src/features/settings/components/user-settings-form.tsx` — calls `setAppLocale` / `commit({ themePreference })` on field change
- `apps/mobile/src/features/settings/hooks/use-resolved-theme.ts` — `setThemePreference` updates state in the provider root

## Goal

Changing theme or interface language must not trigger any navigation. The user stays on the current screen.

## Investigation Steps

1. Confirm the redirect path: add a temporary `console.log` in `TabsLayout` to see if it re-renders after locale/theme change and whether `gate.status === 'redirect'` is true during that render.
2. Identify whether the fix belongs in:
   - `TabsLayout` — guard the `<Redirect>` so it only fires once (e.g. with a `useRef` flag), or
   - `use-auth-gate.ts` — make `publicRoot` mode not relevant inside `(tabs)` layout (it currently uses `protected` mode, so this may be a red herring), or
   - The locale/theme change path — defer the re-render so it doesn't reach layout-level redirect logic.

## Expected Behavior

- User is on the profile/settings tab.
- User changes language from EN to UK.
- UI text updates to Ukrainian.
- User stays on the profile/settings tab.
- Same for theme change.

## Files to Modify

```txt
apps/mobile/app/(tabs)/_layout.tsx
apps/mobile/src/features/auth/hooks/use-auth-gate.ts   (possibly)
apps/mobile/src/features/settings/components/user-settings-form.tsx   (possibly)
```

## Expected Commit Message

```txt
TASK-46.01 Frontend: fix redirect to home on theme or language change
```

---
