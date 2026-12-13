# Flashcards

Mobile-first app for learning vocabulary with spaced repetition. Supports iOS, Android, and Web.

Monorepo: NestJS API (`apps/api`), Expo mobile app (`apps/mobile`), SRS algorithm library (`packages/srs`).

## Running locally

### Prerequisites — PostgreSQL

The API requires a running PostgreSQL instance on `localhost:5432`, database `flashcards`.

**Docker:**

```bash
docker compose up -d
```

**Local PostgreSQL:** create a database named `flashcards` and set credentials in `apps/api/.env` (see `apps/api/.env.example`).

After starting the database for the first time, run migrations:

```bash
pnpm db:migrate:deploy
```

---

**Terminal 1 — API:**

```bash
pnpm dev:api
```

**Terminal 2 — Web:**

```bash
pnpm mobile:web
```

**Terminal 2 — Android:**

```bash
pnpm mobile:android
```

**Terminal 2 — iOS:**

```bash
pnpm mobile:ios
```
