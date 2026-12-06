# EPIC-43 Resend Email Provider

## Epic Goal

Connect Resend as the production email provider so the app can send real transactional emails (verification, password reset, group invitations).

## Scope

```txt
- Install resend npm package
- Implement ResendEmailProvider
- Register it in EmailModule
```

## This Epic Does Not Include

```txt
- Fallback/retry logic between providers
- Email templates or HTML redesign
- New email types
```

## Epic Status

IN PROGRESS

## Related Documents

```txt
docs/architecture.md
docs/backend-clean-architecture.md
```

---

# TASK-43.00 Docs: update CLAUDE.md with agent behavior rules

## Status

DONE

## Goal

Add three rules to CLAUDE.md: confirm before acting, answer questions directly, use ASD-STE100 communication style.

## Expected Commit Message

```txt
TASK-43.00 Docs: update CLAUDE.md with agent behavior rules
```

---

# TASK-43.02 Backend: check Resend error response in ResendEmailProvider

## Status

DONE

## Goal

Resend SDK returns `{ data, error }` instead of throwing. Add error check and throw on failure.

## Expected Commit Message

```txt
TASK-43.02 Backend: check Resend error response in ResendEmailProvider
```

---

# TASK-43.01 Backend: implement ResendEmailProvider

## Status

DONE

## Context

The app sends transactional emails (email verification, password reset, group invitations). The `EmailModule` already has a port-based abstraction (`EmailProviderPort`) and config for `RESEND_API_KEY` and `EMAIL_PROVIDER` env var. Currently only `DevEmailProvider` is implemented — it is a no-op that discards all messages. No real emails are sent in production.

## Goal

Add `ResendEmailProvider` that sends emails via the Resend API. Install the `resend` npm package. Register it in `EmailModule` so that setting `EMAIL_PROVIDER=resend` activates it.

## Related Documents

```txt
docs/backend-clean-architecture.md
```

## Files to Create

```txt
apps/api/src/modules/email/infrastructure/resend-email.provider.ts
```

## Files to Modify

```txt
apps/api/src/modules/email/email.module.ts
apps/api/package.json
```

## Requirements

```txt
1. Install `resend` package: pnpm --filter @flashcards/api add resend
2. Create ResendEmailProvider:
   - @Injectable() class implementing EmailProviderPort
   - Constructor receives ConfigService
   - Reads RESEND_API_KEY via config.get<string>('email.resendApiKey')
   - Creates Resend client instance
   - send(message: EmailMessage): sends via resend.emails.send({ from, to, subject, text, html })
   - Use a fixed "from" address read from config: EMAIL_FROM env var, key 'email.from'
   - Throw on failure — ObservabilityEmailProvider wrapper handles logging
3. Add email.from to email.config.ts: process.env.EMAIL_FROM ?? ''
4. Register ResendEmailProvider in EmailModule:
   - Add to providers array
   - In factory: if (provider === 'resend') return new ObservabilityEmailProvider(resendEmailProvider, 'resend')
   - Inject ResendEmailProvider into factory via inject array
```

## Architecture Constraints

```txt
- ResendEmailProvider lives in infrastructure/ layer — it may import external packages.
- Do not modify EmailProviderPort or EmailMessage types.
- Do not change DevEmailProvider.
- Do not add business logic — just translate EmailMessage to Resend API call.
```

## Acceptance Criteria

```txt
- pnpm build:api passes without errors.
- With EMAIL_PROVIDER=resend and a valid RESEND_API_KEY, the app sends a real email.
- With EMAIL_PROVIDER=dev (default), behavior is unchanged.
- Missing RESEND_API_KEY causes Resend SDK to throw on send (not on startup).
```

## Commands to Run

```bash
pnpm --filter @flashcards/api add resend
pnpm build:api
pnpm format:check
pnpm lint
```

## Do Not Do

```txt
- Do not add fallback to another provider on failure.
- Do not modify EmailProviderPort or EmailMessage.
- Do not add a Brevo provider in this task.
- Do not change how DevEmailProvider works.
```

## Expected Commit Message

```txt
TASK-43.01 Backend: implement ResendEmailProvider
```
