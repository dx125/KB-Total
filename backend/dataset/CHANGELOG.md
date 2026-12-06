# Dataset changelog (master timeline)

The full history of the resulting dataset — **upstream vendor releases** plus **every change we
made after taking ownership**. Newest first. This is the high-level timeline; the per-card detail
of our editorial layers is in [`../dataset-patches/CHANGELOG.md`](../dataset-patches/CHANGELOG.md),
and the deploy ledger is the `kb_data_versions` table (`GET /version`).

Version labels with `vX.Y` are our *deploy* labels (`kb_data_versions.version_label`); the raw
vendor versions are `kb_dataset_uy <semver>`.

---

## Our changes (after taking ownership of the dataset)

### v8.6 — Crypto cards refresh · 2026-11-29
- Chat export refreshed (+1,972 messages, 182,275 total) and `ask_frequency` recomputed.
- Crypto cards brought up to late November 2026: 7 cards rewritten, +3 cards (how to top up,
  exchange cards, other and closed cards) and +1 FAQ answer (438 → 442 cards, 94 → 95 questions).
- Fixed stale advice elsewhere (Offramp closing, MEXC banned from the US financial system, which cards
  can pay bills in Mercado Pago). Detail in `../dataset-patches/CHANGELOG.md`.

### v8.5 — Crypto guide: buy, convert, get dollars · 2026-11-18
- +1 editorial card and +1 FAQ answer (436 → 438 cards, 93 → 94 questions): how to buy USDT/USDC in
  Uruguay (local card on an exchange, official exchange offices, P2P), buying with PayPal or Wise
  money (neither sells crypto directly; route via a card/Prex or a fintech ACH/SEPA account),
  converting to pesos, getting US dollars in cash or into a bank account, and which exchanges and
  fintechs members use. RU authored, EN/ES/DE translated, `needs_review`. Detail in
  `../dataset-patches/CHANGELOG.md`.

### v8.4 — External payment providers and money transfers · 2026-11-17
- +9 editorial cards and +3 FAQ answers (424 → 436 cards, 90 → 93 questions) on bringing money into
  Uruguay: a route map by source of money, Wise, PayPal, Payoneer/Deel, SWIFT into Uruguayan banks,
  crypto → pesos/dollars (official exchanges, P2P risks), transfers from Russia/CIS, Prex and other
  local wallets (limits, funding from abroad), cash remittances. Three outdated FAQ answers rewritten
  (Wise in Uruguay: no card is issued, pesos reach any local bank). RU authored, EN/ES/DE translated;
  official facts web-verified, the rest dated and flagged `needs_review`. Chat export refreshed
  2026-11-17 (+816 messages) and `ask_frequency` recomputed. Detail in `../dataset-patches/CHANGELOG.md`.

### v8.3 — New cards from the post-2026-06-24 chat corpus · 2026-11-13
- +4 editorial cards and +5 FAQ answers (415 → 424 cards, 85 → 90 questions): permiso de reingreso,
  the new-format cédula and which services reject it, Migración appointment scarcity / filing from
  abroad (Russian nationals), Russian driving-licence exchange (Montevideo vs Maldonado), and Registro
  Civil sequencing. RU authored, EN/ES/DE translated; fee/design facts web-corroborated, the rest
  flagged `needs_review`.
- `build-questions.mjs`: documented `PROBE_OVERRIDES` for the new answer-cards so generic titles don't
  inflate `ask_frequency`.

### v8.2 — Refresh question ask_frequency from the updated chat export · 2026-11-13
- Re-exported all Telegram sources (now 179,486 general messages) and rebuilt `questions.json`:
  `ask_frequency` changed on 63 of 85 questions (total 3,797 → 4,472); content unchanged.
- Fixed `build-questions.mjs` dropping the `pt` phrasings (it predated the v7.9 locale).
- Diaspora group handle changed to `uruguay_chat_diaspora` (topics 7/11/1 only; topic 15 dropped).

### v8.1 — Correct + expand the Buenos Aires trip card · 2026-07-28
- User fact-check caught a wrong claim from v8.0: vehicle ferries do **not** run only from
  Colonia — Buquebus's largest ferries (Francisco, Silvia Ana L) run the direct Montevideo–Buenos
  Aires crossing with a vehicle hold too, several times a day. Corrected in all 4 languages, and
  used the same research pass to add fuller detail on vehicle insurance (the Mercosur "Carta
  Verde" is mandatory and liability-only) and Argentina's mandatory travel medical insurance for
  all entering foreigners (Decreto 366/2025, in effect since 2025-07-01, applies to Uruguayans too,
  checked at the ferry terminals). Card/translation counts unchanged (415 cards). Detail in
  `../dataset-patches/CHANGELOG.md`.

### v8.0 — Uruguay → Buenos Aires trip comparison card · 2026-07-28
- Added one editorial reference card under `topic.transport_driving_car`: a full comparison of
  getting from Uruguay to Buenos Aires, with and without a car — direct fast ferry vs. bus+ferry via
  Colonia, the vehicle ferry (which only runs from Colonia), the short Montevideo–Buenos Aires flight,
  and driving fully overland via the three international bridges (Fray Bentos/Paysandú/Salto).
  Includes approximate price ranges (explicitly marked as indicative, since fares/schedules change
  often) and practical notes: documents, the integrated border checkpoint at the ferry terminals,
  vehicle insurance, cross-border rental-car restrictions, and booking tips. RU source + EN/ES/DE (no
  `pt` — outside that locale's v7.9 scope, falls back to `en`). Card count 414 → 415. Detail in
  `../dataset-patches/CHANGELOG.md`.

### v7.9 — Add Portuguese (pt-BR) as a 5th locale · 2026-07-27
- Added Brazilian Portuguese end-to-end: deploy-pipeline plumbing (`deploy.mjs` + the `apply-*.mjs`
  patch-layer scripts), a DB migration (`0010_add_pt_locale.sql` — `kb_effective_locale`,
  `kb_regconfig`, `profiles.default_locale`). Translated 106 cards + 11 FAQ
  question phrasings + 3 FAQ topic blurbs: the full `real_estate_rent` (21) and `real_estate_purchase`
  (18) topics, all `locations_neighborhoods_living` cards (12 vendor + 44 editorial district/city
  cards), and the matching FAQ (`faq_rent`/`faq_realestate_buy`/`faq_locations`, 11 answer-cards).
  Everything outside this scope falls back to `en` (every RPC already does
  `coalesce(<locale>, <en>)`). The Edge Function's locale list was updated in code but still needs a
  manual `supabase functions deploy kb` to go live. Card count unchanged (414). Detail in
  `../dataset-patches/CHANGELOG.md`.

### v7.8 — Enrich San Rafael + Aidy Grill PdE cards · 2026-07-26
- Follow-up on the two thinnest-signal cards from v7.7: researched public neighbourhood guides
  (InfoCasas/Puntaweb, Uber barrios guide, Plaza Mayor, Samson) to settle the ambiguous
  safety/infrastructure fields. Both **keep infrastructure = high** — now corroborated by external
  sources rather than inherited from the Punta del Este mother, so the "fall back to medium" option
  wasn't triggered. Rewrote both cards' bodies (RU + EN/ES/DE) with the concrete infra detail, bumped
  confidence (San Rafael medium→high, Aidy Grill low→medium), retuned Aidy Grill's tags, and recorded
  the web grounding in `service.evidence`. Card count unchanged (414). Detail in `../dataset-patches/CHANGELOG.md`.

### v7.7 — Punta del Este district cards (+4) · 2026-07-26
- Refreshed the community export first (incremental `general` fetch, +6,688 messages), then added **4
  Punta del Este barrio cards** under `topic.locations_neighborhoods_living`: **Cantegril**, **Pinares**,
  **San Rafael**, **Aidy Grill** (RU source + EN/ES/DE, `district_meta` + `service`). Grounded in the
  refreshed chat; where safety/infrastructure/price couldn't be found or was ambiguous, the field falls
  back to the Punta del Este mother ratings (stated in-card). Linked into `overview.city_punta_del_este`.
  Total 414 cards (was 410). Per-card detail in `../dataset-patches/CHANGELOG.md`.

### v7.6 — Enrich the "40 practical tips for renting" card · 2026-07-01
- Rewrote all 40 tips in `card.real_estate_rent.advice.40` from a bare checklist into practical tips
  (each carries the *why* + *what to do instead*), grounded in the community export. Vendor card patched
  via `card-overrides.json`; RU source + EN/ES/DE. Detail in `../dataset-patches/CHANGELOG.md`.

### v7.4–v7.5 — Banking/payment cards + Ciudad de la Costa + Carrasco Norte location cards · 2026-06-24
- Banking & payment-method cards (per-bank + crypto hub/fintech) under `topic.bank_accounts_cards`, plus
  the Ciudad de la Costa city overview + 6 barrios and the Carrasco Norte Montevideo district card.
  Extended the `service.kind` enum with `service_guide` + `overview`. Detail in `../dataset-patches/CHANGELOG.md`.

### Unreleased — Banking & payments cards + `service.kind` extension  · 2026-06-24
- Added **14 editorial cards** under `topic.bank_accounts_cards`: a payment-methods overview, one
  per bank (Prex, OCA, BROU, Itaú, Scotiabank, Santander), a crypto-cards hub, and per-provider
  crypto-fintech cards (RedotPay, ether.fi, Offramp, DolarApp, Tuyo, Meru). RU source + EN/ES/DE,
  each with a `service` block. Per-card detail in `../dataset-patches/CHANGELOG.md`.
- **Extended the `service.kind` enum** with `service_guide` (a how-to profile of one concrete
  service/institution) and `overview` (a domain landscape/index card), to describe this new card
  family. Updated `schemas/service.schema.json` and §4 of `SCHEMA.md`. Audit: all 156 editorial
  cards (52 new-cards + 19 FAQ topics + 85 FAQ answer-cards) carry a schema-valid `service` block;
  vendor cards remain exempt by design.

### v7.3 — Normalized Q&A (questions → cards) + service metadata + raw→v6.6  · 2026-06-24
- **Normalized the Q&A model** to match the upstream design and remove duplication: an answer now
  lives **once** as a card (the `topic.faq_*` answer-cards); a **question** is stored separately in
  `dataset-patches/questions.json` and only *references* its `answer_card_id`. New DB tables
  `questions` / `question_translations` + `list_questions` RPC (`0009_questions.sql`), `GET /questions`
  endpoint (consumed by the web Q&A view, tracked in KnowledgeBaseWeb).
- **ask_frequency** computed from the 145k-message chat by `scripts/build-questions.mjs` (documented,
  reproducible method) — surfaces the globally most-asked questions, not just per-topic.
- **Removed the 14 duplicate KB reference cards** added in v7.2 (their content is the FAQ answer-cards).
- **`service` block** added to every editorial card + FAQ topic (source_intent / kind / evidence).
- **Repointed `DATASET_DIR`** to `kb_dataset_uy v6.6.0-decollapsed` (the prior v6.5 raw folder was
  removed); the override layer is a verified no-op against v6.6, so totals are unchanged.
- Added the committed [`dataset/`](.) definition folder (this set of docs + MANIFEST + schemas).

### v7.2 — KB reference cards from the Q&A deep-dive (+14) · 2026-06-24 · *(reverted in v7.3)*
Mirrored the deep-dive info into the main KB topics as reference cards. Superseded by v7.3, which
keeps the FAQ cards as the single answer home.

### v7.1 — Q&A deep-dive (+14 questions) · 2026-06-24
Deeper, number-rich answers for health, transport, banking, taxes (drug analogs, SUCIVE patente,
fine schedule, bank fees, monotributo/SAS thresholds). Each of those four topics → 8 questions.

### v7.0 — Q&A (FAQ) section · 2026-06-24
Mined the chat for the most-asked questions; authored **19 `topic.faq_*` topics + 71 answer-cards**
(RU + EN/ES/DE). Added `scripts/lib/apply-faq.mjs` (registers FAQ topics + cards).

### v6.9 — City overview cards · 2026-06-21
General-feel overviews for Montevideo and Punta del Este, linking to their district/zone cards.

### v6.7–v6.8.1 — Place guides + 40-tips fix · 2026-06-21
20 district cards (MVD/PdE/Piriápolis) and 10 standalone town cards with `district_meta`
(safety/infrastructure/price ratings + tags). Fixed the "40 practical tips" rent card, which the
vendor had flattened into run-on paragraphs, into a clean one-tip-per-line list in all four locales.

### v6.6 — De-collapse + first editorial cards · 2026-06-19
Built the baked `kb_dataset_uy v6.6.0-decollapsed` (folds `card-overrides.json` into the locale
files; idempotent under the override layer). Added the first `new-cards.json` editorial cards
(tax residency, the foreign-income tax holiday, rent garantía, purchase costs/AML).

### v6.2.1–v6.5.2 (ours) — De-collapse localization · 2026-06-16…19
The vendor's EN/ES/DE passed its "no Cyrillic" gate by collapsing ~192/265 card bodies into one
generic template per content-category. We built the **override layer** (`card-overrides.json`,
`scripts/lib/apply-overrides.mjs`) and re-translated card text from the RU source — preserving
distinct content instead of deleting apparent duplicates. Added public resources to the card panel.

### v5.7–v5.10 (ours) — Initial deploys + schema hardening · 2026-06-15
First Supabase deploys; hardened the atomic full-replace deploy; per-app token auth → redesigned to
server-to-server JWT + anon key (`docs/MOBILE_INTEGRATION.md`); added `content_category`.

---

## Upstream vendor history (the "first dataset developer")

Summarized from the raw dataset's `V*_PATCH.md` / `*_REPORT.json` and `DATASET_DOCUMENTATION.md`.

- **v6.6 — de-collapse localization.** Baked our de-collapse corrections into a clean raw build.
- **v6.5 / v6.5.2 — localization.** Regenerated EN/ES/DE for all reader-facing card/glossary/resource/
  question/topic strings from the RU editorial source; added a localization gate (Cyrillic leakage,
  placeholders, Russian-copy detection). *(Before this, EN/ES/DE were Russian or placeholder text.)*
- **v6.4 — internal card rewrite.** Non-public base + candidate cards rewritten from placeholders into
  usable internal notes.
- **v6.3 — deep reference.** Public RU cards rebuilt as detailed reference articles; official/public
  resources promoted with verified homepage URLs; private contacts kept unpublished.
- **v6.2.1 — reference-ready.** Public bodies rewritten as reader-ready articles; duplicate public
  bodies demoted to internal; high-demand topics expanded.
- **v6.1 — reader-ready rebuild.** First reader-ready public layer.
- **v5.9 / v5.10 — production candidate + rank compatibility.** Evidence-first build from clean
  messages; ranking-signal compatibility.

### Source of record
- Import batch: `batch.telegram_export_2026_06_13_messages2` — 145,049 messages
  (2023-02-13 … 2026-06-13), 58,485 clean messages. (`import_batches.json`.)
- Anti-loss layers: `clean_messages.jsonl`, `claims.jsonl`, `message_coverage_index.jsonl`.
