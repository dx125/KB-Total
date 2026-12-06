# Web changelog

The web app used to live in the KnowledgeBase (backend) repo under `web/`. This file collects
its history. Entries before 2026-11-15 were reconstructed from the backend repo's git log and
changelogs; dataset/backend details stay in the backend repo's changelogs.

## 2026-11-17 — Card links that survive static hosting and chats; a friendly "no such card"
- **Card URLs have no dots any more**: `…/cards/overview.main` → `…/cards/overview-main`. Several
  static hosts (e.g. anything on `connect-history-api-fallback` with defaults) take a last path
  segment with a dot for a file and answer 404 before the app loads — checked against a real
  build. The dotted form still opens the card (redirect).
- **Nearly right card links are repaired** (`repairCardId` in `lib/paths.ts`) and replaced by the
  canonical URL: letter case, punctuation glued to the end by a sentence or a chat app (`.` `,`
  `)` `»` `…` quotes, spaces…), and a Q&A card under `/topics` (or the reverse), as before.
- **"Oops. Looks like we don't have this card yet"** replaces the general "page not found" for
  card links: an illustration, a search box for the section (opens its search results), up to 5
  cards (Q&A: questions) of the URL's topic with a link to the whole topic, and a way back. The
  tab title says so too. Other unknown paths keep "page not found".
- README: new "Deploying (static hosting)" section — the fallback rule and per-host configuration.
- Tests: repairs (unit + app + Playwright: a pasted link with a trailing full stop), the new page
  (suggestions, search, Q&A, scope, axe incl. contrast).

## 2026-11-17 — Friendly "Oops" pages everywhere; email and phone links
- **Every dead end now gets the same kind of page as a missing card**, replacing the plain
  "Page not found": "Oops. Looks like this page doesn't exist" (any unknown path) and "Oops.
  Looks like we don't have this topic yet" (unknown topic) — what may have happened, a search box
  for the section, the section's biggest topics as suggestions, a way back; the tab title says it
  too. Shared layout in `src/routes/NotFoundRoute.tsx` (`NotFoundPage`, `SuggestionBox`,
  `PopularTopics`); the missing-card page uses it and now also falls back to popular topics when
  the URL's topic is unknown.
- Unknown paths under `/faq` belong to Q&A now (Q&A tab, Q&A search and topics, back to Q&A);
  they were treated as knowledge-base pages.
- Resource links: **`mailto:` and `tel:` are allowed** (were shown as text). The address(es) /
  number are checked and the link rebuilt from them — `mailto:` parameters (`?subject=`, `body=`)
  are dropped, `tel:` keeps `+` and digits. They open the mail / phone app in place and show the
  destination next to the text unless the text already is it. Plain `http:` stays allowed.

## 2026-11-17 — Safe external links and a Content-Security-Policy
- **Fixed: resource links from the API were rendered as-is.** A `javascript:` URL (also obfuscated
  ones such as `\tjava\nscript:`, or `javascript://gub.uy/%0aalert(1)`) became a clickable link
  that ran script — React 18 only warns. Affected the card page and the related-context panel.
- `safeExternalUrl` (`src/lib/links.ts`): allow-list via the URL parser — absolute `http(s)` to a
  public host name only; rejects other schemes, relative / protocol-relative URLs, credentials
  (`https://gub.uy@evil.example`), IPs, `localhost`, `.local`, dotless hosts, over-long values.
  The normalized URL is rendered, not the raw string.
- `<ExternalLink>`: the only component rendering an external `href` (ESLint now fails on raw
  `<a href>` anywhere else); new tab, `noopener noreferrer`, and the destination host shown after
  the link text (punycode for look-alike IDN domains). Unsafe or missing URLs show as plain text.
  Visible change: resource links now read "Name · host".
- **CSP and security headers** (`build/security-headers.ts`): `dist/_headers`, in the Cloudflare
  Pages / Netlify format (other hosts must send the same headers themselves) — `script-src 'self'` (no inline, no eval), `connect-src` limited to the app and the Supabase
  project from `VITE_SUPABASE_URL`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`,
  plus `nosniff`, `Referrer-Policy`, `X-Frame-Options`. `vite preview` serves the same headers, so all
  Playwright tests run under it. Verified locally with `wrangler pages dev`.
- Tests: 50 URL cases (unit), `ExternalLink`, app tests with a poisoned API response on both
  screens, `e2e/security.spec.ts` (headers, no CSP violations across the app, an injected
  `javascript:` link is blocked — and shown to run without the CSP).

## 2026-11-17 — Cloudflare Pages fallback for card links
- `public/_redirects` (`/*  /index.html  200`): explicit SPA fallback in the format Cloudflare Pages
  (a likely hosting option — hosting is not decided yet) and Netlify read; other hosts ignore it
  and need their own configuration (README "Deploying"). Confirmed with `wrangler pages dev` against a
  production build: card links with a dot, trailing punctuation, or other odd-but-repairable
  endings get `index.html`/200, real files (assets, this file, `mockServiceWorker.js`) are still
  served as themselves. Cloudflare Pages' own default (no `404.html`) already did this — the file
  makes it explicit rather than relying on that. README "Deploying" updated accordingly.

## 2026-11-17 — A page per card, shareable
- **Card pages** (`src/routes/CardRoute.tsx`, lazy): `/:lang/topics/:slug/cards/:card` and
  `/:lang/faq/topics/:slug/cards/:card`, built from the card id (`card.renting.overview.main` →
  `/ru/topics/renting/cards/overview.main`). Deep links, reload, Back/Forward and language switching
  work as for topics; signed in, the account language wins as everywhere.
- The page: topic → card breadcrumb; title and **Share**; review / internal status, confidence,
  staleness and update date; the full text; a trust block ("based on community discussions / may be
  outdated / check official sources", plus the card's review and limited-evidence notes); terms,
  organizations and official resources; previous / next card in the topic's order (Q&A: question
  order, one entry per answer card). The tab title is the card title.
- Internal / unreviewed cards open by link even with the toggle off (the API's `GET /cards/:id` is
  not scope-filtered) and say why they are not in the public list; they get no previous / next
  unless the current scope lists them.
- **Share**: system share sheet on touch devices with the Web Share API, otherwise copies the link
  ("Link copied", announced to screen readers); if the clipboard is unavailable, the link is shown
  selected to copy by hand. Shares the URL in the current language.
- Existing screens: card titles (topic pages, search results) are now links to the card page, and
  each Q&A question has a link icon to its answer card (the question row still expands in place).
  Nothing else changed.
- `lib/api.ts`: `CardDetail` now types the whole `GET /cards/:id` response (card fields, topic,
  confirmation dates…); the related-context part is `CardRelated`. `lib/paths.ts`: `cardPath`,
  `cardIdFromSlugs`, `cardLocation`. New UI strings in all five languages.
- Tests: path helpers, `ShareButton`, whole-app card-page tests (`src/app/card-page.test.tsx`), axe
  on card page states, Playwright journeys incl. share (`e2e/card-page.spec.ts`) and contrast.
- Initial JS 127.5 → 129.7 kB gzip (mostly the new strings); the card screen is a 3.1 kB lazy chunk.

## 2026-11-16 — Phase 0 review fixes
- Removed `src/useAuth.ts` and `src/useLocale.ts`: unused since the move to `src/auth/` and `src/app/locale.tsx`,
  and `useAuth.ts` still imported the removed `@supabase/supabase-js`, so `typecheck` and both builds failed on
  a clean install.
- The Vitest suite now also passes on Node 24 (it failed with "Expected signal to be an instance of AbortSignal"):
  tests run in `src/test/jsdom-environment.ts`, which keeps Node's AbortController/AbortSignal.
- `scripts/pack.sh` leaves the top-level `docs/` folder out of the sandbox upload archive.

## 2026-11-16 — Accessibility checks (axe-core), the last Phase 0 gate
- axe-core (WCAG 2.0/2.1/2.2 A + AA, best practices) runs in jsdom on every screen and state
  (`src/app/a11y.test.tsx`: login/sign-up/error, home, internal toggle, search + empty, topic with read-more and
  related panels, Q&A, not found, another language, API error) and in component tests (`CardItem`, `SearchBar`),
  and in Chromium on desktop + phone incl. colour contrast (`e2e/a11y.spec.ts`). Zero violations required.
- Fixed what it found:
  - **Contrast (visible change):** grey secondary text was ≈ 2.4–2.6:1 — card "Updated" dates now
    `text-slate-600` (≥ 7:1 on every card tint), footer and related-panel notes `text-slate-500` (≥ 4.5:1).
  - Login page: top bar is a `<header>`, the form area a `<main>` (no visual change).
  - Search results: the "N results" line is an `<h2>` styled as before (headings no longer skip a level).
  - Search box: `aria-label` (was named only by its placeholder); the magnifier icon is `aria-hidden`.
- Verified: with the old colours put back, every screen is pixel-identical to the pre-refactor app (except the
  earlier topic-heading fix), so the structural fixes change nothing visually.

## 2026-11-16 — Documentation and roadmap after Phase 0
- New `docs/DEVELOPMENT.md`: how the app is put together, recipes (add a screen, an API call, a mutation, UI
  strings, heavy features), testing helpers and rules, the checks CI runs.
- Roadmap (`docs/plans/README.md`): Phase 0 marked done with per-item status and deviations; current state of
  the app; D5 resolved (react-router 7 data router + react-query) and the Phase 0 decisions recorded as D6–D9
  (account language wins, spinner while searching, in-memory internal toggle, enforced 150 kB budget); budget,
  definition of done, risks and a follow-up list (axe checks, focus management, held-back upgrades, line endings).
- Plan 1 gets task-by-task status (router, URL-driven language, topic URLs done) and the D6 consequences; Plan 2
  builds on the existing `src/data` search hook and URL state; Plans 3–4 note the budget and conventions.
- `docs/API-CONTRACT.md`: hook per endpoint, client behaviour (cancellation, `ApiError`, retries, cache), and the
  Supabase Auth endpoints the app uses; `BACKEND-REQUESTS.md`: endpoint changes update the mock too;
  `POLISH-web.md`: current checks. README: documentation index, roadmap status, layout.

## 2026-11-16 — Back under the 150 kB initial-JS budget
- Auth now uses `@supabase/auth-js` directly instead of `@supabase/supabase-js`. `createClient()`
  also built the database, realtime, storage and functions clients, which the app never uses.
  Same GoTrue client and version, same options and session storage key (existing sessions
  stay signed in). Initial JS 158 → 127.5 kB gzip (signed-in home), 124.7 kB (login form).
- Screens are lazy route modules (`HomeRoute`, `TopicRoute`, `NotFoundRoute`), and the login
  form is a lazy component. Saves ≈ 3 kB of the signed-in first load today; the point is that
  future heavy screens (search palette, journeys) stay out of the first load. A screen
  whose chunk fails to download shows the error page with a reload link.
- `npm run size` (also in CI): fails if the first screen's JS exceeds 150 kB gzip.
- Fixed: with no `.env`, the page stayed blank (`createClient` threw "supabaseUrl is required"
  while loading) instead of showing the "Supabase is not configured" screen.

## 2026-11-16 — Foundation: routing, data layer, tests
- **Routing** (react-router 7 data router): every screen has a URL — `/:lang`,
  `/:lang/topics/:slug`, `/:lang/faq`, `/:lang/faq/topics/:slug`, search in `?q=` (see README
  "Routes"). Back/Forward, reload and shared links work; scroll position is restored on Back;
  unknown paths show a not-found page. Topic tiles, tabs and back links are real links.
- **Language in the URL.** Switching swaps the prefix (history replace) and saves the account
  default; signed in, the account language always wins (other-language links redirect to it).
- **Data layer** (@tanstack/react-query): hooks in `src/data/` replace the hand-written
  `useEffect` loading. Requests are cancelled when no longer needed, late responses can't
  overwrite newer ones, results are cached for 5 min per language/scope, and the cache is
  cleared when the signed-in user changes. `lib/api.ts` calls take an `AbortSignal`; errors
  are `ApiError` (same message text as before).
- **Fixed:** a late profile response could switch the language back right after the user
  changed it (race); the topic heading stayed in the old language after a switch;
  `<html lang>` was not set on load; duplicate React keys in Q&A topics (two questions sharing
  an answer card); search-box keystrokes could be dropped while the previous value was being
  applied; no API calls are made before sign-in. The related-info panel now opens at once
  with a loading line (it used to open only after loading).
- **Tests:** Vitest + React Testing Library + MSW (the mock-mode handlers, run in Node);
  whole-app behaviour tests written against the pre-refactor app and kept unchanged; routing,
  data-layer, component and API-client tests (~99 % line coverage, enforced thresholds).
  Playwright smoke/navigation tests (desktop + phone) against a mock-mode build.
- **Tooling:** ESLint 9 (typescript-eslint, react-hooks, jsx-a11y, no `dangerouslySetInnerHTML`);
  GitHub Actions CI (typecheck, lint, coverage, builds, Playwright; fails on tracked env files
  or build output); scripts `typecheck`, `lint`, `test`, `test:watch`, `test:coverage`, `e2e`.
- Initial JS ≈ 158 kB gzip (was ≈ 112 kB): react-query ≈ +13 kB, react-router data router ≈ +33 kB
  (brought back under budget the same day, see above).

## 2026-11-15 — Mock mode: run and build without a backend
- `npm run dev:mock` / `npm run build:mock` (`vite --mode mock`; dummy values in the committed
  `.env.mock`). MSW (`msw` devDependency, `public/mockServiceWorker.js`) mocks the KB API and
  Supabase Auth in the browser from synthetic fixtures in `src/mocks/`.
- `src/main.tsx` starts the mock before rendering and now imports `App` lazily, so the Supabase
  auth client is only created once the mock is listening. Normal builds drop the mock; `App` is
  now a separate JS chunk (same total size).
- `scripts/pack.sh` builds `../kb-web-upload.zip` for sandbox uploads and fails if env files,
  build output or likely secrets would be included.

## 2026-11-15 — Split into its own repository
- Moved `web/` out of the backend repo with a fresh history (no old commits imported).
- `vite.config.ts` no longer reads a shared root `.env`; the app now has its own `.env`
  (`.env.example`: public `VITE_*` values only) and `.gitignore`.
- Web-only documentation moved here: POLISH items B/A (UI half), web notes from the backend
  changelogs, and the new implementation plans under `docs/plans/`.

## 2026-07-27 — Portuguese (pt-BR) as a 5th UI locale
- `src/i18n.ts`: `pt` added to `SUPPORTED_LOCALES` / `LOCALE_LABELS`, plus a full Brazilian
  Portuguese UI-chrome dictionary. (Dataset side: `pt` content for rent/purchase/locations
  topics, backend v7.9.)
- Note carried over from the backend: `?locale=pt` resolves to `en` at the API layer until the
  Edge Function with `pt` in `SUPPORTED_LOCALES` is deployed (`supabase functions deploy kb`).
  Not verified as deployed at the time of the split.

## 2026-06-24 — Reworked Q&A view
- Global **"Most asked"** list ranked by `ask_frequency` plus per-topic browse, consuming the new
  `GET /questions` endpoint (backend v7.3: normalized questions → answer-cards).

## 2026-06-23 — Q&A (FAQ) section
- New **Q&A web view**: KB | Q&A tab, topic list → question/answer accordion, search
  (`/search?category=faq`; the client also filters to `topic.faq_*` until the Edge Function
  build with `category` is live).

## 2026-06-16 — Related-context panel complete
- Card panel shows official **resources** (public, verified URLs) next to glossary terms and
  entities (POLISH Finding A complete, backend v6.3).

## 2026-06-15 — Initial web app
- Login/signup gate, topic browsing, search (whole base or one topic), locale switcher that
  saves as the account default, toggle for internal/unreviewed cards.
