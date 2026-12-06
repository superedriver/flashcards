# EPIC-42 Bug Fixes

## Epic Status

IN PROGRESS

## Related Documents

```txt
docs/architecture.md
docs/backend-clean-architecture.md
```

## Tasks

---

# TASK-42.08 Docs: clarify Epic Lifecycle Rules in CLAUDE.md

## Status

DONE

## Context

The Epic Lifecycle Rules in CLAUDE.md were ambiguous — it wasn't clear that closing an epic means both marking it DONE and moving it to `docs/tasks/done/` in one commit.

## Goal

Update CLAUDE.md to explicitly state that both actions happen in the same commit.

## Files to Modify

```txt
CLAUDE.md
```

## Expected Commit Message

```txt
TASK-42.08 Docs: clarify Epic Lifecycle Rules in CLAUDE.md
```

---

# TASK-42.07 Frontend: localize GraphQL error messages via appCode mapping

## Status

DONE

## Context

`getSafeUserErrorMessage` returned the raw English message from the backend (e.g. "Invalid credentials") even when the UI was in Ukrainian. The `fallback` i18n string was never used because the backend message passed the "user-friendly" check.

## Goal

Extend `getSafeUserErrorMessage` and `getGraphqlErrorMessage` to accept an optional `appCodeMap` and `t` function. When `appCode` matches a key in the map, return `t(map[appCode])` instead of the backend text. Apply to all auth-related call sites.

## Files to Modify

```txt
apps/mobile/src/ui/utils/get-safe-user-error-message.ts
apps/mobile/src/features/decks/utils/deck-form-utils.ts
apps/mobile/src/features/auth/components/sign-in-form.tsx
apps/mobile/src/features/auth/components/sign-up-form.tsx
apps/mobile/src/features/auth/components/reset-password-form.tsx
apps/mobile/src/features/profile/components/change-password-form.tsx
```

## Expected Commit Message

```txt
TASK-42.07 Frontend: localize GraphQL error messages via appCode mapping
```

---

# TASK-42.06 Frontend: make Log out button more visible on profile screen

## Status

DONE

## Context

The Log out button was a plain grey text with no visual affordance — hard to notice and not obviously tappable.

## Goal

Style it as a proper button with border, padding, and press feedback — consistent with other rows on the screen.

## Files to Modify

```txt
apps/mobile/src/features/profile/screens/profile-screen.tsx
```

## Expected Commit Message

```txt
TASK-42.06 Frontend: make Log out button more visible on profile screen
```

---

# TASK-42.05 Frontend: fix sign-in showing "Session expired" on invalid credentials

## Status

DONE

## Context

`authErrorLink` intercepts all `UNAUTHENTICATED` GraphQL errors and tries to refresh the token. When login fails with `INVALID_CREDENTIALS` (which also uses `UNAUTHENTICATED` code), the refresh fails and `handleSessionExpired()` is called — showing "Session expired" instead of "Invalid credentials".

## Goal

Skip the token-refresh logic when `appCode === 'INVALID_CREDENTIALS'`. Let the error propagate normally to the form.

## Files to Modify

```txt
apps/mobile/src/features/auth/services/apollo-auth-links.ts
```

## Expected Commit Message

```txt
TASK-42.05 Frontend: fix sign-in showing "Session expired" on invalid credentials
```

---

# TASK-42.04 Frontend: add favicon for web

## Status

DONE

## Context

The web version of the app had no favicon — browsers showed a blank tab icon.

## Goal

Add favicon files and wire them up via `app/+html.tsx` and `app.json`.

## Files to Create

```txt
apps/mobile/web/favicon.ico
apps/mobile/web/favicon-16x16.png
apps/mobile/web/favicon-32x32.png
apps/mobile/web/apple-touch-icon.png
apps/mobile/web/android-chrome-192x192.png
apps/mobile/web/android-chrome-512x512.png
apps/mobile/web/site.webmanifest
apps/mobile/app/+html.tsx
```

## Files to Modify

```txt
apps/mobile/app.json
```

## Expected Commit Message

```txt
TASK-42.04 Frontend: add favicon for web
```

---

# TASK-42.03 CI: fix pnpm version conflict in GitHub Actions

## Status

DONE

## Context

`pnpm/action-setup@v4` failed with "Multiple versions of pnpm specified" because `version: 9` was set in the workflow AND `"packageManager": "pnpm@9.0.0"` was set in `package.json`. The action requires exactly one source of truth.

## Goal

Remove `version: 9` from `.github/workflows/ci.yml` so the action reads the version from `package.json` automatically.

## Files to Modify

```txt
.github/workflows/ci.yml
```

## Expected Commit Message

```txt
TASK-42.03 CI: fix pnpm version conflict in GitHub Actions
```

---

# TASK-42.02 Backend: add production seed script for languages

## Status

TODO

## Context

The main `seed.ts` is dev-only — it creates demo users, groups, and decks, and is blocked on production unless `ALLOW_PRODUCTION_SEED=true`. On production there are no languages in the DB because there's no safe way to seed only reference data.

## Goal

Add a separate `seed-prod.ts` that seeds only languages (upsert, idempotent) and a `prisma:seed:prod` script in `apps/api/package.json` to run it.

## Related Documents

```txt
docs/backend-clean-architecture.md
```

## Files to Create

```txt
apps/api/prisma/seed-prod.ts
```

## Files to Modify

```txt
apps/api/package.json
```

## Requirements

```txt
1. seed-prod.ts imports seedLanguages and runs it — no demo data, no assertSafeToSeed guard.
2. Add script "prisma:seed:prod": "ts-node --project tsconfig.json -r tsconfig-paths/register prisma/seed-prod.ts" to apps/api/package.json (match the pattern of the existing seed script).
3. Script must be safe to run multiple times (upsert-based, already handled by seedLanguages).
```

## Do Not Do

```txt
- Do not modify the existing seed.ts or seedLanguages function.
- Do not add demo data to seed-prod.ts.
```

## Expected Commit Message

```txt
TASK-42.02 Backend: add production seed script for languages
```

---

# TASK-42.01 Backend: fix GqlThrottlerGuard crashing HTTP routes

## Status

TODO

## Context

`GqlThrottlerGuard` is registered globally via `APP_GUARD`. Its `getRequestResponse` override always tries to extract `req/res` from the GQL context — even for plain HTTP routes like `/health`. For HTTP requests the GQL context is empty, so `res` is `undefined`, which causes `TypeError: Cannot read properties of undefined (reading 'header')` and a 500 on every HTTP route.

## Goal

Make `GqlThrottlerGuard` handle both GraphQL and HTTP execution contexts. For HTTP requests, fall back to the standard Express `req/res` from the HTTP context so `/health` and other HTTP routes return 200.

## Related Documents

```txt
docs/backend-clean-architecture.md
```

## Files to Create

```txt
None
```

## Files to Modify

```txt
apps/api/src/common/guards/gql-throttler.guard.ts
```

## Requirements

```txt
1. In getRequestResponse, check context.getType() — if 'graphql', use GqlExecutionContext as before.
2. If 'http', fall back to context.switchToHttp().getRequest() / getResponse().
```

## Do Not Do

```txt
- Do not add @SkipThrottle() to HealthController — the guard should handle both contexts generically.
- Do not change ThrottlerModule config.
```

## Expected Commit Message

```txt
TASK-42.01 Backend: fix GqlThrottlerGuard crashing HTTP routes
```
