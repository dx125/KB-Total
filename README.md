# KB-Total

A knowledge base for people moving to Uruguay: practical, multilingual (ru/en/es/de, partly pt)
relocation knowledge. It consists of a Supabase backend (Postgres schema, RPC functions, an Edge
Function API and data-deployment scripts) and a React + Vite web client.

This repository combines two former repositories, `dx125/KnowledgeBase` (now `backend/`) and
`dx125/KnowledgeBaseWeb` (now `web/`), and keeps the history of both.

## Layout

```
backend/
  supabase/migrations/   10 SQL migrations (schema, RPCs, data versions, auth/profiles, questions, pt)
  supabase/functions/kb/ Edge Function that serves the HTTP API (Deno)
  scripts/               Node scripts: migrate, deploy data, smoke test, build helpers
  dev/                   local-development helpers: Supabase stand-in, dev dataset generator
  dataset/               dataset docs, schemas, manifest and changelog (the raw dataset is NOT included)
  dataset-patches/       git-owned editorial layers applied on top of the raw dataset
  docs/                  mobile integration guide and dataset reports
web/
  src/                   React + TypeScript + Tailwind client
  src/mocks/             mock mode: MSW handlers and synthetic fixtures
  e2e/                   Playwright tests
  docs/                  API contract, development guide, backend requests and plans
```

Each directory has its own README with more detail: [backend/README.md](backend/README.md),
[web/README.md](web/README.md).

## Web app (mock mode, no backend needed)

```bash
cd web
npm ci
npm run build:mock                       # type-check and build with the mock included
npm run dev:mock -- --host 127.0.0.1     # then open http://127.0.0.1:5173
```

Mock mode answers every API and auth call inside the browser with synthetic sample data, so no
backend, no network access and no `.env` are needed. Never deploy a `build:mock` output.

Other checks: `npm run typecheck`, `npm run lint` and `npm test` (Vitest). `npm run e2e` runs the
Playwright tests and needs a Chromium installation.

## Backend scripts

```bash
cd backend/scripts
npm ci
```

The scripts read their settings from `backend/.env` (copy `backend/.env.example` and fill it in).

| Variable | Used by |
| --- | --- |
| `DATABASE_URL` | `migrate.mjs`, `deploy.mjs`, `smoke.mjs`, `provision-app-user.mjs` |
| `DATASET_DIR` | `deploy.mjs`, `build-dataset-version.mjs`, `build-manifest.mjs`, `check-overrides.mjs`, `merge-overrides.mjs` |
| `MESSAGES_FILE` (optional) | `build-questions.mjs` |

## Local backend (no Supabase account, no Docker)

The database part of the backend runs on a plain local PostgreSQL 16 (with the `pg_trgm` contrib
extension). On Linux with PostgreSQL 16 installed, one script does the whole database setup:

```bash
backend/dev/local-db.sh           # create and start a throwaway cluster, create database "kb",
                                  # apply the Supabase stand-in and the 10 migrations
cd backend/scripts
npm ci
export DATABASE_URL='postgresql://postgres@localhost:5432/kb?sslmode=disable'

node ../dev/make-dev-dataset.mjs --out /tmp/kb-dev-dataset
DATASET_DIR=/tmp/kb-dev-dataset node deploy.mjs --label "local dev"
node smoke.mjs
```

`local-db.sh` is safe to run repeatedly and `local-db.sh stop` stops the server. It keeps the data in
`/tmp/kb-pgdata`, finds the binaries in `/usr/lib/postgresql/16/bin` (or `pg_config --bindir`) and,
when run as root, runs PostgreSQL as the `postgres` OS user. The optional variables `PGBIN`, `PGDATA`,
`PGPORT`, `PGLOG`, `PGDB` and `PGLOCALE` are described at the top of the script.

With a PostgreSQL server you already run, create an empty database (for example `createdb kb`) and do
the same steps by hand:

```bash
cd backend/scripts
npm ci
export DATABASE_URL='postgresql://postgres@localhost:5432/kb?sslmode=disable'

node ../dev/apply-shim.mjs        # stand-in for the Supabase roles and auth.users the migrations expect
node migrate.mjs                  # applies the 10 migrations
```

- The scripts open an SSL connection by default, so `?sslmode=disable` at the end of `DATABASE_URL`
  is needed for a local server without SSL.
- `dev/apply-shim.mjs` refuses to run against a Supabase-hosted database, where these objects already
  exist.
- The raw vendor dataset is not part of this repository. `dev/make-dev-dataset.mjs` builds a small
  stand-in from the git-owned patch layers in `backend/dataset-patches/`, so the deploy pipeline can
  run. You get the editorial cards and the Q&A cards with placeholder topic titles; it is not the
  production content. `deploy.mjs` prints a warning that the card overrides refer to unknown cards,
  which is expected without the vendor cards.
- The API functions can then be called with SQL, for example
  `select * from search_cards('paypal', 'en', null, 5, 0, false);`. The available functions are
  `list_topics`, `get_topic_cards`, `search_cards`, `get_card`, `list_questions` and
  `current_data_version`.

## Limitations

- The HTTP API is the Edge Function in `backend/supabase/functions/kb`. It runs on Deno and imports
  from `esm.sh`, so it cannot be started offline or without Deno. Locally, use the SQL functions above.
- `build-dataset-version.mjs`, `build-manifest.mjs`, `check-overrides.mjs` and `merge-overrides.mjs`
  need the real raw dataset in `DATASET_DIR`; the generated dev dataset is not enough for them.
- The web app in real mode needs a deployed backend; use mock mode otherwise.

## License

MIT. See [LICENSE](LICENSE).
