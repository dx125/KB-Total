# KnowledgeBase Web

Browser client for the **Uruguay Knowledge Base** — practical, multilingual relocation
knowledge distilled from community chats. Vite + React + TypeScript + Tailwind.

This repo is **web only**. The database, HTTP API (Supabase Edge Function), data pipeline
and dataset live in the separate **KnowledgeBase** (backend) repo. The web app is a pure
API client: it never talks to Postgres.

## What it does today

- Sign in / sign up (Supabase Auth, email + password); every data call needs a signed-in user.
- Browse topics, search the whole base or one topic, switch locale (`ru/en/es/de/pt`;
  the choice is saved as the account default, which always wins while signed in).
- **Q&A** tab: "Most asked" questions ranked by `ask_frequency`, per-topic browse, search.
- Card panel with related glossary terms, entities and official resources.
- **A page per card** — the shareable answer to a question: topic → card breadcrumb, confidence /
  staleness / review marks, the full text, a trust note, terms, organizations, official resources,
  previous / next card in the topic, and a **Share** button (system share sheet on phones, copy
  link elsewhere). Card titles (and a link icon next to each Q&A question) open it.
- Toggle to include internal / unreviewed cards (always flagged in the UI).
- Every screen has a URL (see [Routes](#routes)): links can be shared, reloads keep the
  page, and Back/Forward work like on any website.

## Quick start

```bash
npm install
cp .env.example .env     # fill in the two PUBLIC values (project URL + anon key)
npm run dev              # http://localhost:5173
npm run build            # type-check + production build into dist/
```

| Script | What it does |
|---|---|
| `npm run dev` / `dev:mock` | dev server (real backend / [mock mode](#running-without-a-backend-mock-mode)) |
| `npm run build` / `build:mock` | type-check + production build into `dist/` |
| `npm run size` | initial-JS budget check: ≤ 150 kB gzip for the first screen (signed-in home, login) |
| `npm run typecheck` | `tsc` for the app, tests and tool configs |
| `npm run lint` | ESLint (TypeScript, React hooks, jsx-a11y); zero warnings allowed |
| `npm test` / `test:watch` | Vitest unit, component and whole-app tests |
| `npm run test:coverage` | the same with coverage (fails under the thresholds in `vitest.config.ts`) |
| `npm run e2e` | Playwright browser tests against a mock-mode build (first time: `npx playwright install chromium`) |

You need a deployed backend (Edge Function `kb` + data) — see the KnowledgeBase repo README.
No backend at hand? Use mock mode below.

## Choosing a mode: real backend or mock

| Goal | Dev server | Production build |
|---|---|---|
| Real backend (needs `.env`) | `npm run dev` (or `dev:real`) | `npm run build` |
| Mock, no backend | `npm run dev:mock` | `npm run build:mock` (+ `npm run preview:mock`) |

Same code, same UI; the mode is chosen only by the Vite `--mode` (mock loads `.env.mock`, which sets
`VITE_MOCK_API=1`). Mock mode shows an orange "MOCK DATA" badge in the corner.

## Running without a backend (mock mode)

```bash
npm ci
npm run dev:mock     # http://localhost:5173 — no backend, no .env needed
npm run build:mock   # type-check + build with the mock included (into dist/)
```

- **What is mocked:** both network dependencies, inside the browser, by [MSW](https://mswjs.io):
  the KB API (every route in [docs/API-CONTRACT.md](docs/API-CONTRACT.md), incl. 401s, locale
  fallback, internal scope, search, Q&A) and Supabase Auth (sign-up, sign-in, token refresh,
  sign-out). Any email with a password of 6+ characters signs in; sign-up signs you in directly.
  Responses take 100–300 ms so loading states are visible (instant under Vitest). Known differences from the real API
  are listed at the top of `src/mocks/api.ts`.
- **The data is synthetic:** hand-written sample content in `src/mocks/fixtures/` (8 topics,
  31 cards, 10 questions) — no real people, messages or dataset rows, and not relocation advice.
- **Config:** the committed `.env.mock` holds dummy values only (`VITE_MOCK_API=1`, a fake project
  URL and key) and overrides `.env` in this mode.
- **Real mode is unchanged:** `npm run dev` / `npm run build` don't include the mock.
- Browser support: MSW uses a Service Worker on `localhost`/https; on a plain-http, non-localhost
  address it intercepts inside the page instead. A `build:mock` output contains the fixtures —
  never deploy it.
- Upload archive for a sandbox: double-click `pack-upload.cmd` (Windows, needs Git for Windows) or
  run `bash scripts/pack.sh` → `../kb-web-upload.zip`. Source only — no `docs/`, dependencies or
  build output; the script fails if env files or likely secrets would be included.

## Routes

The language is a path prefix; topic slugs carry no language, so a link works in every locale.
Built and parsed only in `src/lib/paths.ts`.

| Path | Screen |
|---|---|
| `/` | redirect to `/{lang}` (last used language, default `ru`) |
| `/:lang` · `/:lang?q=…` | knowledge-base topics · search results |
| `/:lang/topics/:slug` · `?q=…` | a topic's cards · search within it (`topic.renting` → `renting`) |
| `/:lang/faq` · `?q=…` | Q&A: most asked + Q&A topics · Q&A search |
| `/:lang/faq/topics/:slug` · `?q=…` | a Q&A topic's questions · search within it |
| `/:lang/topics/:slug/cards/:card` | a card's own page (`card.renting.overview.main` → `/topics/renting/cards/overview-main`) |
| `/:lang/faq/topics/:slug/cards/:card` | a Q&A answer card's own page |
| anything else | "Oops" page: search, popular topics, a way back (under `/faq`: the Q&A versions) |

- `:lang` is `ru|en|es|de|pt`. A path without a valid language gets one (`/topics/renting` →
  `/ru/topics/renting`). Switching language swaps the prefix and keeps the page (history
  *replace*, so Back moves between pages, not languages).
- Signed in, the account's default language always wins: the language switcher saves to it,
  and a link in another language is redirected to it.
- Signed out, the login form is shown at the requested URL; after sign-in that page opens.
- The first search adds a history entry; refining it replaces that entry.
- The internal/unreviewed toggle is a per-session preference, not part of any URL.
- Card pages: the card id is `card.<topic>.<kind>.<slug>`, so the URL is built from the id alone
  (a card whose id doesn't follow the scheme has no page, and its title stays plain text). Card
  URLs never contain a dot (see [Deploying](#deploying-static-hosting)).
- Nearly right card links are repaired and replaced by the canonical URL: letter case,
  punctuation a chat app or a sentence glued to the end (`.` `,` `)` `»` `…` quotes, spaces…), the
  earlier dotted form (`overview.main`), a Q&A card under `/topics` (or the reverse).
- A card we don't have (unknown id, or a card slug beyond repair) gets "Oops. Looks like we don't
  have this card yet": a search box for the section, a few cards of the URL's topic (if it
  exists in the current scope) with a link to the whole topic — else the section's popular
  topics — and a way back to all topics.
- The same kind of page, in the same tone, for an unknown topic ("Oops. Looks like we don't
  have this topic yet") and any other unknown path ("Oops. Looks like this page doesn't exist"):
  search box, the section's biggest topics, a way back; the tab title says it too.
  `GET /cards/:id` is not scope-filtered, so a link to an internal / unreviewed card opens even with
  the toggle off, with a note on why the card is not in the public list and no previous / next
  (those follow the topic page's order in the current scope; Q&A: question order, one entry per
  answer card). **Share** shares the card's URL in the current language.

## Deploying (static hosting)

`npm run build` produces a static single-page app in `dist/`. Every URL in [Routes](#routes) is
handled in the browser, so the host must answer **every path that is not a file with
`dist/index.html` and status 200 — whether or not the path contains a dot**. Asset URLs are
absolute (`/assets/…`), so they load from any depth.

Card URLs contain no dots on purpose, but a link pasted at the end of a sentence often arrives as
`…/cards/overview-main.` — that one does. Hosts that guess "a dot means a file" answer 404
before the app can repair the link (confirmed against a real build under a default
`connect-history-api-fallback` setup).

The host also has to send the **security headers** — a strict Content-Security-Policy and a few
others, see [Untrusted content](#untrusted-content-external-links-and-security-headers). They are
the second line of defence against hostile links, and without them that layer simply doesn't
exist. `npm run build` writes them to `dist/_headers`, with `connect-src` taken from
`VITE_SUPABASE_URL` — so that variable must be set in the **build** environment.

**The hosting is not decided yet.** Cloudflare Pages is a likely option, so both requirements
ship in the file format Cloudflare Pages and Netlify read (copied to `dist/` by Vite):

- `public/_redirects` — the fallback: `/*    /index.html   200`
- `dist/_headers` — the security headers, generated at build time

On those two hosts nothing else is needed. This was checked locally with Cloudflare's emulator
(`wrangler pages dev`) against a production build, not on a real deployment: odd paths (dots,
trailing punctuation) get `index.html`/200, real files (`/assets/…`, `mockServiceWorker.js`) are
still served as themselves, and every response carries the headers. (Cloudflare Pages also falls
back to `index.html` by default when there is no `404.html`; `_redirects` makes it explicit.)

**Any other host ignores both files** — configure the fallback there, and send the headers from
`dist/_headers` (same names and values) with every response:

| Host | Fallback | Headers |
|---|---|---|
| Cloudflare Pages, Netlify | shipped `_redirects` | shipped `_headers` |
| Vercel | `vercel.json`: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }` | `vercel.json` `"headers"` for `"/(.*)"` |
| nginx | `location / { try_files $uri /index.html; }` — and no extension-based `location ~ \.…$` block that catches app paths | `add_header … always;` per header |
| Apache | `FallbackResource /index.html` | `Header always set …` per header |
| S3 + CloudFront | custom error responses for 403 **and** 404 → `/index.html`, response code 200 | a response headers policy |
| Express / `connect-history-api-fallback` | `history({ disableDotRule: true })` — the default skips any path with a dot (verified: 404) | `res.setHeader` in a middleware (or `helmet`) |
| GitHub Pages | no rewrites; only the `404.html` copy trick, which answers with status 404 — avoid | not possible (no custom headers) |

Check after deploying:

- `curl -sI https://<host>/ru/topics/renting/cards/overview-main.` → `200`, `content-type: text/html`
- the same response has a `content-security-policy` header with `script-src 'self'` and your
  Supabase origin in `connect-src`

## Architecture

- **Routing:** react-router 7 data router (`createBrowserRouter`). Route table in
  `src/app/routes.tsx`: `LangRoute` (language from the URL) → `SessionGate` (config check,
  session, login, account-language redirect) → `AppLayout` (header, tabs, footer) → screens in
  `src/routes/`. `ScrollRestoration` restores the scroll position on Back.
- **Data:** `@tanstack/react-query`. `src/lib/api.ts` is the typed HTTP client (every call
  accepts an `AbortSignal`, errors are `ApiError` with a status); `src/data/` holds the query
  keys (every content key includes `locale` and `internal`), query options and hooks. Requests
  whose result is no longer needed are cancelled, stale responses can't overwrite newer ones,
  and results are cached for 5 minutes. The cache is cleared whenever the signed-in user changes.
- **Auth:** `src/auth/AuthProvider.tsx` (Supabase session in context), on `@supabase/auth-js`
  only — the app never uses Supabase's database/realtime/storage clients.
- **Code splitting:** screens are lazy route modules (`lazy` in `src/app/routes.tsx`), the login
  form a lazy component. Budget: ≤ 150 kB gzip of JS before the first screen (`npm run size`).

## Testing

- **Vitest + React Testing Library** (`src/**/*.test.ts(x)`, jsdom). The backend is the same MSW
  mock as mock mode, run in Node (`src/test/server.ts`), so tests exercise the real client code
  against the API contract; per-test overrides use `server.use(...)`.
  - `src/App.test.tsx` — whole-app behaviour (sign-in, browsing, search, Q&A, language,
    internal toggle, errors). Written before the router/react-query refactor and kept unchanged
    as the no-regression contract.
  - `src/app/routing.test.tsx` — URLs, Back/Forward, deep links, reload, redirects.
  - `src/app/a11y.test.tsx` — axe-core (WCAG 2.0–2.2 A/AA) on every screen and state.
  - unit/component tests next to the code (`lib/`, `data/`, `auth/`, `components/`).
- **Playwright** (`e2e/`) — smoke, navigation and accessibility journeys in Chromium (desktop + phone
  viewport) against a mock-mode production build (`dist-e2e/`, served by `vite preview`); the axe scans
  there also check colour contrast.
- **CI** (`.github/workflows/ci.yml`): type-check → lint → tests with coverage → builds →
  Playwright. No secrets; it also fails if `dist/` or a real `.env` file is tracked.

## Documentation

| Doc | For |
|---|---|
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | working in the code: structure, adding screens / API calls / strings, testing rules |
| [docs/API-CONTRACT.md](docs/API-CONTRACT.md) | every backend and auth endpoint the client uses, with its wrapper and hook |
| [docs/plans/README.md](docs/plans/README.md) | roadmap: current state, decisions (D1–D9), Phase 0 status, schedule |
| [docs/BACKEND-REQUESTS.md](docs/BACKEND-REQUESTS.md) | backend work the roadmap needs |
| [CHANGELOG.md](CHANGELOG.md) | what changed, when |

## Configuration & security

| Variable | Notes |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL. API base = `<url>/functions/v1/kb`. |
| `VITE_SUPABASE_ANON_KEY` | Supabase **anon** key (auth + `apikey` header). |

**Everything in `.env` is public.** Vite inlines `VITE_*` values into the shipped JavaScript.
Never add a service-role key, database URL, API secret, or personal data to this repo or to
`.env`. `.env` and `dist/` are git-ignored (the build output embeds those values). The anon key
alone cannot read data: the API additionally requires a signed-in user's token.

If a secret is ever committed here, rotate it first, then clean history.

### Untrusted content: external links and security headers

Everything the API returns is untrusted — resources in particular are collected from many
sources, including chat messages. Two layers keep a hostile URL (e.g. `javascript:…`, which
React 18 still renders and a click would run) from doing harm:

1. **Only checked links are rendered.** `safeExternalUrl` (`src/lib/links.ts`) parses the URL
   with the browser's own parser and lets through only:
   - absolute `http:` / `https:` URLs to public host names — no `user:pass@`, no IPs,
     `localhost`, `.local` or dotless hosts;
   - `mailto:` with 1–5 plain addresses (rebuilt from them: `?subject=`/`body=` are dropped);
   - `tel:` with a plain number (rebuilt as `+` and digits).

   No other scheme, no relative / protocol-relative URLs. The normalized (or rebuilt) URL is what
   gets rendered, through `<ExternalLink>` (`src/components/ExternalLink.tsx`): web links in a new
   tab with `rel="noopener noreferrer"`, and the real destination — host, address or number —
   shown next to the link text (look-alike IDN domains appear as punycode). Anything else is shown
   as plain text. ESLint fails on any other raw `<a href>`.
2. **A strict Content-Security-Policy** (plus `nosniff`, `Referrer-Policy`, no framing), from
   `build/security-headers.ts`: `npm run build` writes it to `dist/_headers` (Cloudflare Pages /
   Netlify format; other hosts need it configured, see [Deploying](#deploying-static-hosting)),
   with the Supabase origin from `VITE_SUPABASE_URL` in `connect-src`. `script-src 'self'` without
   `'unsafe-inline'` makes the browser refuse `javascript:` URLs and inline scripts even if one got
   past layer 1. `vite preview` serves the same headers, so the Playwright suite runs under the
   policy the host is meant to send (`e2e/security.spec.ts` also checks that an injected `javascript:` link is blocked).
   A new third-party origin (analytics, fonts, another API) must be added to the policy there.

API text is always rendered as text (`dangerouslySetInnerHTML` is banned by ESLint too).

## Layout

```
src/
  main.tsx                # starts the mock (mock mode), creates the router, renders <App>
  App.tsx                 # providers: react-query → auth → preferences → router
  app/                    # route table, guards (language, session), layout, locale, preferences, error page
  routes/                 # screens, lazy-loaded: HomeRoute, TopicRoute, CardRoute, NotFound (+ ?q= search hook)
  data/                   # react-query: query keys, query options + hooks, client defaults
  auth/                   # AuthProvider / useAuth (Supabase session)
  components/             # CardItem, FaqItem, TopicGrid, SearchBar, ShareButton, ExternalLink, Login, ...
  lib/api.ts              # typed client for the backend API
  lib/paths.ts            # URL scheme: path builders, topic / card slugs, language prefix
  lib/links.ts            # safeExternalUrl: which API URLs may become links (see "Untrusted content")
  lib/auth.ts             # Supabase Auth client (@supabase/auth-js; AUTH ONLY)
  i18n.ts                 # UI-chrome strings for ru/en/es/de/pt (content comes from the API)
  mocks/                  # mock mode + tests: MSW handlers (API + auth) and synthetic fixtures
  test/                   # test setup and helpers (MSW server, render/sign-in helpers)
e2e/                      # Playwright tests
scripts/pack.sh           # builds the sandbox upload archive (pack-upload.cmd: one-click on Windows)
scripts/check-bundle-size.mjs  # `npm run size`: initial-JS budget check
build/security-headers.ts # Vite plugin: CSP + security headers → dist/_headers (and `vite preview`)
.github/workflows/ci.yml  # CI: typecheck, lint, tests, builds, size, Playwright
docs/
  DEVELOPMENT.md          # how to work in this codebase: structure, recipes, testing rules
  API-CONTRACT.md         # the backend endpoints (and auth endpoints) this client consumes
  BACKEND-REQUESTS.md     # backend work the web roadmap needs (tracked in the backend repo)
  POLISH-web.md           # web-side items split out of the old backend POLISH plan
  plans/                  # implementation plans (roadmap, links, search, semantic, journeys)
CHANGELOG.md
```

## Roadmap

Detailed implementation plans are in [docs/plans/](docs/plans/README.md) (status, decisions, schedule):

0. Foundation — router, data layer, tests, CI — **done 2026-11-16**
   ([status and follow-ups](docs/plans/README.md#phase-0--foundation-done-2026-11-16))
1. [Shareable links, a page per card, "see also"](docs/plans/01-shareable-links-card-pages.md)
2. [Instant search with highlighting and filters](docs/plans/02-instant-search.md)
3. [Search that understands meaning, across languages](docs/plans/03-semantic-search.md)
4. [Guided step-by-step journeys](docs/plans/04-guided-journeys.md)

## License

See [LICENSE](LICENSE).
