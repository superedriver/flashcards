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

# TASK-46.04 Docs: fix task order in epics and add task description rules

## Status

DONE

## Context

Tasks in EPIC-42 and EPIC-43 were in reverse order (newest first). TASK-46.01 contained draft content (hypothesis, investigation steps). CLAUDE.md had no rules for task description format.

## Goal

- Fix task order in EPIC-42 and EPIC-43 (oldest first)
- Clean up TASK-46.01 context (remove draft content, add actual root cause)
- Add task description rules to CLAUDE.md

## Files Modified

```txt
CLAUDE.md
docs/tasks/46-bug-fixes-2.md
docs/tasks/done/42-bug-fixes.md
docs/tasks/done/43-resend-email-provider.md
```

## Expected Commit Message

```txt
TASK-46.04 Docs: fix task order in epics and add task description rules
```

---

# TASK-46.05 Frontend: fix AppButton TypeScript errors and onboarding screen

## Status

DONE

## Context

`AppButton` had a TypeScript conflict: Tamagui `Button` has its own `variant` prop. `Omit` did not exclude it. Also `ButtonText color` prop expected a Tamagui token type, not `string`. The onboarding screen passed `<AppText>` as children to `AppButton` (incompatible with `children?: string`) and manually duplicated button colors.

## Goal

- Exclude `variant` from `Omit<ComponentProps<typeof Button>>` in `AppButton`
- Use Tamagui token keys (`'appPrimaryText'` etc.) for `ButtonText color`
- Fix onboarding screen: replace `<AppText>` children with string, remove manual color duplication

## Files Modified

```txt
apps/mobile/src/ui/primitives/app-button.tsx
apps/mobile/src/features/study-languages/screens/study-language-onboarding-screen.tsx
```

## Expected Commit Message

```txt
TASK-46.05 Frontend: fix AppButton TypeScript errors and onboarding screen
```

---

# TASK-46.06 Frontend: add tone and variant to AppButton, replace OAuthProviderButton

## Status

IN PROGRESS

## Context

OAuth buttons used a separate `OAuthProviderButton` (Pressable) with outline style. `AppButton` only supported solid primary/danger/success colors. This duplicated layout, spacing, disabled state, and press feedback logic across two components.

## Goal

- Add `tone?: 'primary' | 'neutral' | 'danger' | 'success'` and `variant?: 'solid' | 'outline'` to `AppButton`
- Remove `OAuthProviderButton` from `oauth-buttons.tsx`
- Use `AppButton` with `tone="neutral" variant="outline"` for all OAuth buttons
- Update `google-login-button.tsx` to use `tone="neutral" variant="outline"`

## Files Modified

```txt
apps/mobile/src/ui/primitives/app-button.tsx
apps/mobile/src/features/auth/components/oauth-buttons.tsx
apps/mobile/src/features/auth/components/google-login-button.tsx
```

## Expected Commit Message

```txt
TASK-46.06 Frontend: add tone and variant to AppButton, replace OAuthProviderButton
```

---

# TASK-46.07 Frontend: style AppInput with theme tokens, replace emoji eye icons

## Status

IN PROGRESS

## Context

`AppInput` had no custom styles — it used Tamagui's internal defaults. Fields looked inconsistent with the rest of the UI. Password fields used emoji for show/hide toggle instead of proper icons.

## Goal

- Add base styles to `AppInput`: `borderRadius: 8`, `paddingHorizontal: 12`, `fontSize: 16`, `backgroundColor: appCard`, `borderColor: appBorder`, `color: appText`, `placeholderTextColor: appTextMuted`
- Focus ring: `borderColor: appLink` via `focusStyle`
- Error state: `hasError?: boolean` prop — `borderColor: appError`, takes priority over focus
- Do NOT set fixed `height` — multiline fields in `CardForm`, `DeckForm`, `CsvInputForm` must keep their own height
- For password fields: add `paddingRight` to reserve space for the eye icon
- Replace emoji eye icons with `Ionicons` (`eye` / `eye-off`) in all password fields

## Files Modified

```txt
apps/mobile/src/ui/primitives/app-input.tsx
apps/mobile/src/features/auth/components/sign-in-form.tsx
apps/mobile/src/features/auth/components/sign-up-form.tsx
apps/mobile/src/features/profile/components/change-password-form.tsx
```

## Expected Commit Message

```txt
TASK-46.07 Frontend: style AppInput with theme tokens, replace emoji eye icons
```

---

# TASK-46.08 Frontend: fix AppButton outline colors and AppInput error/focus props

## Status

IN PROGRESS

## Context

`AppButton` with `variant="outline"` used the same `backgroundColor` as `solid` — making text invisible (1:1 contrast ratio). `AppInput` had `borderWidth: 2` on focus (causing layout shift), no `minHeight`, `paddingRight: 44` applied to all password fields regardless of icon presence, and `hasError` was not passed from any form.

## Goal

- `AppButton outline`: set `backgroundColor: 'transparent'`
- `AppInput`: use `borderWidth: 1` always, add `minHeight: 48`, replace `secureTextEntry` guard with `hasRightIcon` prop
- Pass `hasError` and `hasRightIcon` from all password forms

## Files Modified

```txt
apps/mobile/src/ui/primitives/app-button.tsx
apps/mobile/src/ui/primitives/app-input.tsx
apps/mobile/src/features/auth/components/sign-in-form.tsx
apps/mobile/src/features/auth/components/sign-up-form.tsx
apps/mobile/src/features/profile/components/change-password-form.tsx
```

## Expected Commit Message

```txt
TASK-46.08 Frontend: fix AppButton outline colors and AppInput error/focus props
```

---

# TASK-46.09 Frontend: replace emoji flags with local flag images

## Status

DONE

## Context

Windows does not render regional indicator emoji as flags — users see two-letter country codes instead. The language catalog contains 108 languages with 78 unique country flags and 6 languages that use a globe icon.

## Goal

- Download 78 PNG flag images (96×72px, 4:3) from lipis/flag-icons v7.9.0 (MIT).
- Store images in `apps/mobile/src/assets/flags/` with LICENSE.
- Create `LanguageFlag` component: renders PNG via `Image` for country flags, `Ionicons globe-outline` for globe or unknown emoji.
- Create static asset map with `getFlagImage(emoji)` and `emojiToCountryCode(emoji)` utilities.
- Replace all `<AppText>{language.flag}</AppText>` usages with `<LanguageFlag>`.
- Refactor `LanguageSelectorRow` in `deck-form.tsx` and `native-language-field.tsx` to render flag and name as separate elements.
- Add ESLint override for `flag-images.ts` to allow `require()` (required by Metro bundler for static assets).

## Files Modified

```txt
apps/mobile/src/assets/flags/*.png (78 files)
apps/mobile/src/assets/flags/LICENSE
apps/mobile/src/ui/utils/flag-images.ts
apps/mobile/src/ui/components/language-flag.tsx
apps/mobile/src/ui/components/index.ts
apps/mobile/src/ui/components/field-label.tsx
apps/mobile/src/features/study-languages/components/language-list-row.tsx
apps/mobile/src/features/study-languages/components/study-language-selector.tsx
apps/mobile/src/features/study-languages/components/study-languages-list-modal.tsx
apps/mobile/src/features/study-languages/screens/study-language-onboarding-screen.tsx
apps/mobile/src/features/decks/components/deck-language-flags.tsx
apps/mobile/src/features/decks/components/deck-form.tsx
apps/mobile/src/features/settings/components/native-language-field.tsx
eslint.config.mjs
```

## Expected Commit Message

```txt
TASK-46.09 Frontend: replace emoji flags with local flag images
```

---
