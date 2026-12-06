# dataset-patches changelog

Newest first. Each entry: what changed, why, and the raw dataset version it was authored
against. See `README.md` for the reproducibility model.

## 2026-11-29 — Crypto cards refresh (v8.6)

Full data refresh (+1,972 messages → 182,275, corpus to 2026-11-29; `ask_frequency` recomputed) and a
rework of the crypto-card cluster, which was written from data up to 2026-06-24.

**Rewritten (7):** `cards_crypto` (now the hub: what to pick for which job, credit vs debit BIN in
Mercado Pago, what changed, how to get one), `crypto_etherfi`, `crypto_redotpay`, `crypto_offramp`
(wind-down notice), `crypto_dolarapp` (ARQ), `crypto_tuyo`, `crypto_meru`.
**Added (3 + 1 FAQ):** `crypto_topup` (how to fund a card), `crypto_exchange_cards` (Bybit, Binance,
Bitget, OKX, why not MEXC), `crypto_other_cards` (Plasma One, KAST, MiniPay, Jupiter, Ethena, closed
services); FAQ `card.faq_money_crypto.q09_crypto_card` with a `PROBE_OVERRIDES` entry.

**Corrections to earlier cards, including v8.5 (one day's worth of data later than they should have
caught):** `ref_kripta_kupit_obmenyat` and `q08_buy_crypto` recommended Offramp and Fuse and listed
MEXC and KuCoin without warnings; `ref_payoneer_deel` still suggested Offramp payouts;
`ref_kripta_v_nalichnye` had a June list of cards that pay bills in Mercado Pago.

**Web-checked (2026-11-29):** FinCEN order on MEXC (treasury.gov sb0685, 2026-11-06; a section 9714
special measure, not an OFAC listing); ether.fi help center (Uruguay listed; cashback bands; FX; bank
transfer fees; ATM; physical cards); Solid help (old cards stopped 2026-11-20) and fee page; CoinDesk
(Binance hack 2026-10-29, withdrawals fully restored 11-26); tuyo.com; kast.xyz; plasma.org;
minipay.to. **Weak or unverified** and worded as such: the Offramp closing dates (third-party write-up;
the official help page returned 404), Fuse dropping its wallet (one member; no notice found), Bybit
cashback change (official page timed out; member quote), RedotPay fee table (published as an image),
OKX availability for Uruguay.

**Deliberately left out:** members' advice to register Wirex/COCA-type cards with an address or
documents from another country; the cards say not to.

## 2026-11-18 — Crypto end-to-end guide: buy, convert, get dollars (v8.5)

Follow-up to v8.4, prompted by "is there anything on buying crypto with PayPal?". Mined the
2026-11-17 export for PayPal+crypto (36 messages), Wise+crypto (174), buying crypto with cards / at
exchanges / P2P (180), crypto → US dollars (44) and exchange/fintech provider mentions (~200), with
reply context; read and synthesised.

**+1 editorial card** `card.money_transfers_currency_crypto.reference.ref_kripta_kupit_obmenyat`
(RU first, then EN/ES/DE; `needs_review`, `staleness_risk: high`, every figure dated): a hub covering
how to buy USDT/USDC (Binance/Bybit with a local card — Itaú worked, BROU declined/suspended; Criptala
and Nexchange; P2P; the non-withdrawable "crypto" in Prex/OCA/Midinero), **buying from PayPal money**
(no crypto purchase in a Uruguayan PayPal; withdraw to a Visa card/Prex or to a fintech ACH account
first), **from Wise money** (Wise forbids crypto; ACH/SEPA to your own Tuyo/Fuse/Offramp account, then
USDC), converting to pesos, getting US dollars (Criptala cash 1:1 minus fee, RedPagos 2,500 USD/day;
Nexchange bank transfer; the costly fintech → Wise → SWIFT chain), and which exchanges/fintechs
members use or avoid. It links to, rather than repeats, `ref_kripta_v_nalichnye` and `cards_crypto`.

**FAQ**: +1 answer `card.faq_money_crypto.q08_buy_crypto` (93 → 94 questions), with a
`PROBE_OVERRIDES` entry (explicit "buy USDT/crypto" phrases) so the generic title words don't
inflate `ask_frequency` (14).

**Web-checked:** PayPal newsroom, "PayPal brings PayPal USD to users across 70 markets"
(2026-03-17) — Uruguay is not among the named markets; PayPal's PYUSD country page returned 403, so
the card says only that Uruguay was not among the markets named at launch.

## 2026-11-17 — External payment providers and money transfers (v8.4)

Targeted pass over the whole chat export (180,302 messages after the 2026-11-17 incremental fetch)
for how people move money into Uruguay: provider-mention counts (Prex 1,890, SWIFT 630, Wise 471,
USDT 405, Bybit 351, PayPal 303, Mercado Pago 269, Russian banks 267, …), then the most informative
answer-like messages per provider with their reply context (personal handles/phones stripped), read
and synthesised. Time-sensitive facts were corroborated on the web where an official source exists.

**+9 editorial cards** in `topic.money_transfers_currency_crypto` (RU first, then EN/ES/DE; no `pt` —
outside the pt-scoped topics; all `needs_review`, `staleness_risk: high`, every fee dated):
`ref_marshruty_perevoda` (route map by source of money), `ref_wise`, `ref_paypal`,
`ref_payoneer_deel` (Payoneer, Deel, Stripe/dLocal, EasyStaff), `ref_swift_v_banki` (BROU/Itaú
incoming costs, correspondents, source-of-funds certificate, outgoing costs), `ref_kripta_v_nalichnye`
(Criptala, Nexchange, DonCambio, P2P risks, MoneyGram, crypto cards in Mercado Pago),
`ref_perevody_iz_rossii` (third-country bank routes, crypto route, card transfers, cash declaration),
`ref_prex_koshelki` (Prex funding from abroad + annual limits 15,000/9,800 USD and how they were
raised; Midinero; Mercado Pago; AstroPay), `ref_nalichnye_perevody` (Western Union, MoneyGram, Correo,
cheques). The money topic previously had only internal stub reference cards.

**FAQ**: +3 answers in `topic.faq_money_crypto` — `q05_paypal_withdraw`, `q06_from_russia`,
`q07_swift_cost` (90 → 93 questions). **Rewrote 3 outdated answers** (titles unchanged, so the
questions are unchanged): `q04_wise` claimed a Wise card for paying/withdrawing and that some local
accounts can't receive Wise money — in fact no Wise card is issued for Uruguay and UYU payouts reach
any local bank (via the Prex partner), USD only by SWIFT; `q01_transfer` and `q03_live_on_crypto`
updated to the same facts and to name the official exchanges.

**Web-verified:** Wise "Guide to UYU transfers" (any bank, 10.5M UYU limit, ~2 working days,
recipient cédula) and Wise Uruguay blog (Dec 2025, account opening); Wise card block for
Russian/Belarusian customers without EEA/Swiss status (Dec 2025, EU 19th package); BROU incoming
tariff (0.4%, min 35 / max 100 USD; <100 USD returned; BROUUYMMXXX); cash declaration >10,000 USD
(Ley 19.574 art. 29); Ley 20.345 and the BCU's final VASP regulation (July 2026); Criptala–Redpagos
cash partnership. **Not verifiable** (kept as dated member reports): PayPal Uruguay fees (official
fee page returned 403), Prex limits, Itaú's 10 USD incoming fee, exchange-office commissions.

**Considered, not added:** a per-card list of the fast-moving crypto-card long tail (MEXC, Wirex,
Solid, KAST, Plasma, Bitget, Nebeus, …) — mostly short-lived cashback promos; the existing
`cards_crypto` card covers the selection logic. Russian-domestic news (SORM, Binance data leak case)
— not actionable for the KB.

`scripts/build-questions.mjs`: three new `PROBE_OVERRIDES`, and overrides may now carry `all` — term
groups that must each match (AND), used for "transfers *from Russia*" so that every question
mentioning Russia does not count (580 → 253).

## 2026-11-13 — New cards from the post-2026-06-24 chat corpus (v8.3)

Mined the ~27k messages added since the last build (2026-06-24) for information the KB does not
cover, by term-burst analysis against the card text plus reading the underlying threads, then
corroborated the time-sensitive facts on the web where possible. Four editorial cards (RU
authored first, then EN/ES/DE; no `pt` — all are outside the pt-scoped topics) and five FAQ
answers (four residency, one transport), all `needs_review`/`staleness_risk: high`:

- **`ref_permiso_reingreso`** (+ `faq_residency.q08`) — re-entry permit for `residente en trámite`:
  online / Migración / Carrasco airport post, **225.60 UI per exit** (confirmed in the Ministerio
  del Interior residency guide; ~1,490 UYU reported), stamps on exit and return, children, long
  absences. Official gub.uy trámite requirements checked.
- **`ref_novaya_seduly`** (+ `faq_residency.q09`) — the new-format cédula issued since 2026-07
  (DNIC: 8 new security elements, front serial = 2 letters + 6 digits; old cédulas need not be
  replaced) and the services that initially rejected it (Abitab ID Digital, Prex, Mercado Pago,
  Santander online, gub.uy higher verification) with workarounds.
- **`ref_zapis_migraciones`** (+ `faq_residency.q10`) — Migración appointment scarcity in Montevideo
  vs regional offices, waiting in the country, and Migración's reported refusal of bookings from
  Russian applicants not yet in Uruguay (quoted reply of 2026-08-03 citing the 2011 visa-waiver
  agreement). The treaty text/official notice could not be found online — attributed, not asserted.
- **`ref_obmen_prav_rossiya`** (+ `faq_transport.q09`) — Russian licence exchange: Montevideo now
  requires a GIBDD certificate with apostille (from 2026-10-21 per chat; consistent with its official
  guide), plus the Maldonado route (medical, notarised copy + apostille + sworn translation).
- **`faq_residency.q11_registro_civil_order`** — Registro Civil before/after Migración.

RU texts spell the card as «седула (cédula)» so Cyrillic searches find them (a search for «новая
седула» found nothing when only the Latin form was used). English searches for the unaccented
"cedula" still rank weakly — the known platform-wide accent-insensitive-search TODO (`docs/POLISH.md`, I).

Considered and **not** added: the Presidency "proyecto de ley" thread (no content, only "scope
unknown"), vaccination requirements (no authoritative source in the thread), crypto-card marketing
forwards (Kolo/Solid/MiniPay — promotional, no community experience), and the bot-generated "Что
обсуждали участники чата?" digests (contain real names; not used as a source).

`questions.json`: 85 → 90 questions. `build-questions.mjs` gained a small, documented
`PROBE_OVERRIDES` map for the five new answer-cards — their generic RU title words (e.g.
"документы", "свидетельства") matched far too many messages (up to 340 vs ~15 real threads), which
would have put them in the global top 3.

## 2026-11-13 — Refresh ask_frequency from the updated chat export (v8.2)

Re-fetched the Telegram sources (rent, `russianinuruguay`, `uruguays_chat`, and forum topics
7/11/1 of the diaspora group) and re-ran `scripts/build-questions.mjs` against the 179,486-message
`general/messages.jsonl`. **Only `ask_frequency` changed** (63 of 85 questions; sum 3,797 → 4,472);
no questions or phrasings were added or removed, and the `questions.json` order is re-sorted by
frequency. Top of the list: Prex (556), car tax / patente (264), which bank (241), individual
taxes (238), sending money to/from Uruguay (200).

Also fixed `build-questions.mjs`: its `LOCALES` list predated the v7.9 `pt` locale, so a rebuild
silently dropped the Portuguese phrasings from the 11 questions that have them. `pt` is now
included, and omitted (not written as `[]`) when a card has no pt title.

Source note: the diaspora group was renamed — `diasporauru` → `uruguay_chat_diaspora` (same
Telegram entity id `1686203046`; the old handle now belongs to an unrelated non-forum group).
Topic 15 is no longer fetched. Records exported before 2026-11-13 keep `source_key`
`diasporauru#topicN`; newer ones use `uruguay_chat_diaspora#topicN`.

## 2026-07-28 — Correct + expand the Buenos Aires trip card (v8.1)

User fact-check caught a wrong claim in the card added earlier the same day: it said vehicle
ferries "depart mainly from Colonia (not Montevideo)". Web-verified against multiple independent
sources (Wikipedia's Buquebus fleet table, Argentine press coverage of the Buquebus fleet, and
Buquebus's own terminal/embarkation pages) that this is false — Buquebus's two largest ferries,
the **Francisco** (~950–1,000 passengers, ~135–150 cars) and the **Silvia Ana L** (up to 1,200
passengers, 220 cars), both run the **direct Montevideo–Buenos Aires crossing** with a vehicle
hold, several times a day, in addition to the Colonia line. Rewrote the routing claims accordingly
in all 4 languages (intro paragraph, the "ferry with a car" section, the land-bridge time
comparison, and the closing recommendation).

While verifying, also researched and added (per user request) fuller insurance detail:
- **Vehicle insurance**: clarified that the Mercosur "Carta Verde" cross-border certificate is
  legally mandatory to cross with a car (not just "recognized in Argentina" as originally worded),
  and that it covers third-party liability only — travelers with their own comprehensive/CASCO
  coverage should separately confirm it's valid abroad.
- **Personal travel insurance**: added that since **2025-07-01** (Argentina's Decreto 366/2025),
  every entering foreigner — including Uruguayan citizens/residents, even for a same-day trip —
  must hold valid travel medical insurance (emergency care, hospitalization, evacuation/
  repatriation), checked at border control including the ferry terminals, showable digitally, with
  entry refusable without it. This applies regardless of which transport option is chosen, so it's
  in the shared "documents and practical tips" section, not just the car-ferry section.
- A brief general note on Argentina's historically confusing exchange-rate situation (official vs.
  street cash rates).

`service.evidence` updated to record the web verification; `service.note` documents the correction.
No change to card/translation counts (415 cards, content-only fix). Detail in the card body itself.

## 2026-07-28 — Uruguay → Buenos Aires trip comparison card

Added one new editorial reference card, `card.transport_driving_car.reference.ref_poezdka_v_buenos_ayres`
(`new-cards.json`, RU/EN/ES/DE — RU is the editorial source): a full practical comparison of the ways
to get from Uruguay to Buenos Aires, since none of the existing 21 `transport_driving_car` cards
covered this cross-border trip. Covers, with and without a car:

- **Ferry** — the direct high-speed Montevideo–Buenos Aires crossing (~2h15) vs. the cheaper
  bus+ferry-via-Colonia combo (~4–4.5h total); Buquebus vs. its budget competitor Colonia Express.
- **Vehicle ferry** — car crossings run from Colonia (not Montevideo), arrival-time/customs and limited
  per-sailing vehicle capacity in high season, plus the separate passenger fare per occupant.
- **Plane** — the short Montevideo (Carrasco)–Buenos Aires (Aeroparque) hop (~50 min flight, but total
  door-to-door often comparable to the fast ferry once airport time is added).
- **Bus** — the overland leg to any of the three river bridges; there is no ferry-free direct
  Montevideo–Buenos Aires bus route on the short Colonia corridor.
- **Fully overland by car** — via the Fray Bentos, Paysandú, or Salto bridges: no vehicle-ferry fare
  or capacity limit, but roughly 8–10h driving vs. ~2.5h to the port + the Colonia crossing; mainly
  worth it if continuing further into Argentina.
- Approximate price ranges for each option (explicitly framed as indicative — schedules/fares change
  with season and advance-purchase, so the card tells the reader to confirm on the carrier's site),
  plus practical/document notes: Mercosur ID vs. passport requirements, the integrated border-control
  checkpoint at the ferry terminals, vehicle documents/insurance (`Carta Verde`), cross-border
  rental-car restrictions, booking-ahead advice, and pet travel.

Tagged with `subtopic.transport_driving_car.reference` (the topic's existing reference-card subtopic,
already used by its other 5 reference cards) and a mix of previously-unused-but-already-translated
vendor keywords (`kw.transport`, `kw.perelet`, `kw.avtobusy`) plus 3 new curated tags
(`kw.curated.buenos_aires`, `kw.curated.parom`, `kw.curated.granica`) for topical search coverage.
`service.evidence: editorial_general_knowledge` (not chat-grounded — general, well-established public
travel-planning knowledge for this corridor); `staleness_risk: high` given how often ferry/flight
prices and schedules change. No `pt` translation — out of the v7.9 Portuguese-locale scope — falls
back to `en` per the standard locale-fallback design. Card count 414 → 415.

## 2026-07-27 — Add Portuguese (pt-BR) as a 5th locale

Added Brazilian Portuguese support end-to-end and translated the rent/purchase/locations content
family plus its FAQ, authored directly from the RU source (the editorial source of truth):

- **Pipeline plumbing**: `pt` added to `OVERRIDE_LOCALES` (`apply-overrides.mjs`) and the `LOCALES`
  arrays of `apply-new-cards.mjs` / `apply-faq.mjs` / `apply-questions.mjs` — each loop already treated
  locales as independently optional, so this alone let them pick up `text.pt`/`locales.pt`. In
  `deploy.mjs`, the raw-vendor-file-loading `LOCALES` array (`ru`/`en`/`es`/`de` — the vendor has no
  `locale_pt.json` and never will) stays separate from a new `ALL_LOCALES` used only for building
  translation rows; the per-row loops now skip emitting a `pt` row when a card/subtopic/keyword has no
  `pt` translation, avoiding ~300+ dead all-null rows for out-of-scope content.
- **DB migration** `0010_add_pt_locale.sql`: `kb_effective_locale` and `kb_regconfig` now accept/map
  `pt` (→ Postgres's built-in `portuguese` FTS config), and `profiles.default_locale`'s CHECK
  constraint now allows `pt`. Applied via `node scripts/migrate.mjs`.
- **Content translated into pt** (106 cards + 11 answer-cards' question phrasings + 3 FAQ topic
  blurbs):
  - `topic.real_estate_rent` — 21 vendor cards, via new `pt` blocks in `card-overrides.json` (20
    existing override entries + 1 brand-new entry for `ref_garantii_provaidery_alternativy`, which had
    no prior override).
  - `topic.real_estate_purchase` — 18 vendor cards, same mechanism (16 existing + 2 new entries).
  - `topic.locations_neighborhoods_living` vendor cards (12) — `pt` added to their existing overrides.
  - The 44 editorial district/city cards under `locations_neighborhoods_living` — `text.pt` authored
    directly in `new-cards.json` (includes the San Rafael + Aidy Grill cards enriched yesterday).
  - FAQ: `topic.faq_rent` (5 questions) + `topic.faq_realestate_buy` (3) + `topic.faq_locations` (3) —
    `text.pt` on the 11 answer-cards and the 3 topics in `faq.json`, plus `locales.pt` phrasings for
    the matching 11 questions in `questions.json` (each phrasing = the translated question title).
- **Edge Function** `supabase/functions/kb/index.ts`'s `SUPPORTED_LOCALES` updated in code to include
  `pt`, but **not yet redeployed** — the Supabase CLI in this environment isn't linked to this
  project, so `?locale=pt` still resolves to `en` at the API layer until someone runs
  `supabase functions deploy kb` (or pastes the file into the Dashboard editor).
- (The matching web UI-chrome `pt` dictionary is recorded in the KnowledgeBaseWeb repo's CHANGELOG.)
- Everything outside this scope (other topics, keyword synonyms, glossary/entity/resource names, the
  other 16 FAQ topics) has no `pt` row and gracefully falls back to `en` — every RPC already does
  `coalesce(<locale-row>, <en-row>)`, so this degrades safely rather than erroring.
- Verified `--dry-run` after each batch (translation count climbed 4620→4729 in exactly the expected
  increments per batch); deployed as **v7.9** (card count unchanged, 414); confirmed live: sample cards
  from all 5 content families return correct pt text, `search_cards(locale='pt')` ranks Portuguese
  results correctly (confirming the `kb_regconfig` FTS config), 3 FAQ topics + 11 question phrasings
  present.

## 2026-07-26 — Enrich San Rafael + Aidy Grill with web-corroborated infrastructure/safety

Followed up on the two thinnest-signal cards from the batch below. Dug beyond the chat into public
neighbourhood guides (InfoCasas/Puntaweb, the Uber PdE-barrios guide, Plaza Mayor and Samson real-estate
barrio pages) to settle the ambiguous fields — the follow-up ask was: *if still not confident, set
infrastructure = medium for both*. External sources were clear and consistent, so **both keep
infrastructure = high (no medium fallback needed)**, now grounded in real evidence rather than inherited
from the PdE mother:

- **`district_punta_del_este_san_rafael`** (high / high / high) — guides confirm developed infra: near
  Punta Shopping, supermarkets and restaurants, minutes from Av. Gorlero, Brava beach steps away; a
  chapel + small shopping centre in-barrio; sanitation, electricity, water, underground fibre. Bodies
  rewritten in all four locales; `confidence` medium→**high** (0.5→0.7, quality 0.58→0.68).
- **`district_punta_del_este_aidy_grill`** (high / high / high) — guides describe it as a *residential
  and safe* zone between Playa Mansa (~400–500 m) and Brava, next to the Península, with tree-lined
  streets and excellent connectivity (direct route to Maldonado): Punta Shopping, Supermercado Disco,
  pharmacies, boutiques, many restaurants, the Enjoy casino, Plaza México; mixed houses + towers.
  Bodies rewritten; `confidence` low→**medium** (0.4→0.6, quality 0.5→0.6); dropped the
  `limited_source_evidence` review reason; `tags` retuned (`brava-side`→`well-connected`/`near-peninsula`,
  reflecting its position between both beaches rather than purely Brava-side).
- `service.evidence` on both updated to `telegram_chat_synthesis + public neighbourhood guides (web
  research, 2026-07)`.
- `district_meta` ratings, `overview` linkage, and card counts unchanged; only these two cards' text +
  metadata changed. Verified `--dry-run` clean (414 cards); deployed as **v7.8**; confirmed live all
  four locales carry the rating header + the enriched infra detail (`Punta Shopping`) in `search_text`.

## 2026-07-26 — Punta del Este district cards: Cantegril, Pinares, San Rafael, Aidy Grill

Refreshed the community export (incremental `general` fetch → +6,688 messages, corpus now ~155k),
then added **4 barrio cards** under `topic.locations_neighborhoods_living` (RU source + EN/ES/DE, the
standard rating-header + prose + tags shape, with `district_meta` + `service`), inserted after
`district_punta_del_este_playa_brava`:

- **`district_punta_del_este_cantegril`** (safety high / infra high / price high) — richest signal
  (27 mentions): the Mansa-side hospital-and-club hub (Sanatorio Cantegril of the *La Asistencial
  Medica* network, Mautone nearby, Devoto, gas station, rambla Playa Mansa, Cantegril Country Club),
  created in the 1940s "for the well-off"; card notes the *cantegril* = shantytown etymology caveat.
- **`district_punta_del_este_pinares`** (high / **medium** / high) — 9 mentions: wooded houses/villas,
  car-dependent ("far from everything"), windy in winter, cheap winter house rentals (~USD 425/mo)
  whose quality often doesn't match the photos. Infra=medium is grounded; price falls back to the PdE
  mother (ambiguous: prime houses vs cheap winter rentals).
- **`district_punta_del_este_san_rafael`** (high / high / high) — 4 mentions: quiet, leafy, prestigious
  Brava-side barrio by the beach (near the old San Rafael hotel), ~USD 800/mo 2-BR rentals, cf. El
  Tesoro; the historic "no good clinic nearby" gap (now filled by a new hospital). Infra ambiguous →
  PdE-mother fallback.
- **`district_punta_del_este_aidy_grill`** (high / high / high, `confidence: low`) — thin signal (1
  mention, a listing near Biarritz, 2-BR ~60 m² ~USD 900); all three ratings fall back to the PdE
  mother and the card says so plainly.
- Per the request, any safety/infra/price that couldn't be found or was ambiguous was filled from the
  **Punta del Este mother ratings** (high/high/high); each fallback is stated in the card body.
- Linked all four into `overview.city_punta_del_este` (`related_card_ids` 10→14, `district_meta.districts`
  9→13).
- Verified `node scripts/deploy.mjs --dry-run` against raw `v6_6`: 58 editorial cards build (was 54),
  **414 cards** total, 0 errors; deployed as **v7.7**; confirmed live all four cards return in ru/en/es/de
  with the expected rating headers.

## 2026-07-01 — Enrich the "40 practical tips for renting" card

Rewrote every one of the 40 tips in `card.real_estate_rent.advice.40` (a vendor card, patched via
the `card-overrides.json` layer) from a bare checklist into **genuinely practical tips** — each now
carries the *why* and the *what to do instead*, not just the imperative. RU source rewritten (in the
override's `ru` block) + EN/ES/DE re-translated in parallel; all four locales stay at 40 numbered
lines. `ru_body_hash` left unchanged (the drift guard still hashes the raw upstream RU).

- Grounded the added detail in the community export: agency commission = **1 month rent + 22% IVA**;
  insurance garantías (**ANDA/Mapfre, Porto Seguro**) often reject applicants whose income is only
  abroad; the **commission-before-contract scam**; damp/mold in older stock; "heated floors" that
  "exist but don't work"; 2-year contracts with **yearly indexation**.
- E.g. tip 20 went from *"Do not rely on the agent alone."* to explaining the agent's incentive and
  what to verify yourself (neighborhood, debts, contract terms; ask in chats; view in person).
- Verified `node scripts/deploy.mjs --dry-run` (overrides apply to 265 cards, no RU drift, valid JSON);
  deployed as **v7.6**; confirmed live that all four locales return 40 expanded lines.

## 2026-06-24 — Ciudad de la Costa + Carrasco Norte location cards

Added **8 place cards** under `topic.locations_neighborhoods_living` (RU source + EN/ES/DE, the
standard rating-header + prose + tags shape, with `district_meta` + `service`):

- **Ciudad de la Costa** — a new city overview (`overview.city_ciudad_de_la_costa`, kind
  `city_overview`) for Montevideo's coastal eastern suburb in Canelones, plus **6 barrio cards**
  (west→east): `san_jose_de_carrasco`, `lagomar`, `shangrila`, `solymar`, `lomas_de_solymar`,
  `el_pinar`. The overview's `district_meta.districts` + `related_card_ids` link all six.
- **Carrasco Norte** — a new Montevideo district card (`district_montevideo_carrasco_norte`); the
  existing `overview.city_montevideo` was updated in place to list it (inserted right after
  `montevideo.carrasco` in both `district_meta.districts` and `related_card_ids`).
- Community chat signal for these areas is light (Ciudad de la Costa ~16 mentions; barrios 0–4;
  Carrasco Norte 0), so each card's `service.evidence` is set honestly — `telegram_chat_synthesis
  + editorial_general_knowledge` where there was signal, `editorial_general_knowledge` where there
  was none.
- Verified `node scripts/deploy.mjs --dry-run` against raw `v6_6`: 54 editorial cards build (was 46),
  410 cards total, 0 errors; city-overview cross-links resolve.

## 2026-06-24 — Crypto-card coverage: hub + 6 fintech cards

Expanded the crypto side of `topic.bank_accounts_cards` (the prior `cards_crypto` card only covered
Belo/Bybit/Binance). Same RU-source + EN/ES/DE, same five sections, grounded in the export
(RedotPay 80, Offramp 110, DolarApp 109, Tuyo 93, ether.fi 83, Meru 42 mentions).

- **Rewrote `reference.cards_crypto` into a hub/comparison**: the landscape, how to choose, a fee
  glossary (FX vs crypto-conversion vs withdrawal), the BIN/acceptance issue (business BIN, shared
  BIN 454924), the bank↔crypto block risk, and a compact comparison of all players incl. the named
  ones plus COCA/Wirex/Kolo/CoinZoom/Wise/Revolut/Advcash. Now links to the 6 cards below.
- **Added 6 individual cards**: `crypto_redotpay` (most universally accepted; postal-shipping +
  customs-check pattern), `crypto_etherfi` (free open/top-up on Base, ~3% cashback, micro-deposits),
  `crypto_offramp` (0% ops + 0.5%, Deel payout, HK→US BIN), `crypto_dolarapp` (digital dollars, ~0
  fees, MX address + UY Cédula + BR CPF), `crypto_tuyo` (named IBAN + ACH, Wise "named IBAN"
  workaround), `crypto_meru` (USD account, ACH/WIRE from any US individual).
- Verified `node scripts/deploy.mjs --dry-run` against raw `v6_6`: 46 editorial cards build (was 40),
  402 cards total, 0 errors.

## 2026-06-24 — Per-bank / payment-method cards (topic.bank_accounts_cards)

Added **8 editorial cards** to `new-cards.json` under `topic.bank_accounts_cards`, closing the
"which bank/card, how, what it costs" gap (the existing banking cards were generic advice, with no
per-institution detail). Each is authored in RU (source of truth) + EN/ES/DE with the same five
sections: **how to open (with web addresses) · discounts and where · requirements & documents ·
holding/maintenance fees · usage experience**. Grounded in the telegram community export
(Prex 1001, OCA 514, BROU 830, Itaú 594, Santander 292, Scotiabank 91 mentions) plus public bank
pages; every card carries a `service` regeneration intent and `needs_review`/`financial` flags.

- `overview.payment_methods_overview` (public_overview) — top-level map of instruments: cash,
  prepaid cards, bank accounts, Mercado Pago / Abitab / RedPagos, crypto; links to all seven below.
- `reference.bank_prex` · `reference.bank_oca` · `reference.bank_brou` · `reference.bank_itau` ·
  `reference.bank_scotiabank` · `reference.bank_santander` — one card per institution.
- `reference.cards_crypto` — Belo / Bybit Card / Binance: onboarding, fees, the Binance→Prex
  cash-out path, and the bank↔crypto block risk.
- Cross-linked: each bank card lists the overview as `prerequisite`; the overview lists all banks
  as `related`. Glossary/entity/resource ids reuse existing masters (FK-safe; deploy drops any
  unknown). Verified with `node scripts/deploy.mjs --dry-run` against raw `v6_6`: +8 cards build,
  0 errors, search_text derived per locale.

## 2026-06-24 — Normalize Q&A (questions→cards), service metadata, dataset/ folder

Restructured for restore-from-scratch + de-duplication (deployed **v7.3**; raw repointed to
`kb_dataset_uy v6.6`):

- **Normalized Q&A**: each answer lives once as a card (the `topic.faq_*` answer-cards); questions
  now live in a separate **`questions.json`** that only references `answer_card_id` (no duplicated
  answer text), each with a computed **`ask_frequency`**. New `questions` / `question_translations`
  tables + `list_questions` RPC (`0009_questions.sql`), `GET /questions` endpoint (the web Q&A view that
  consumes it is tracked in KnowledgeBaseWeb). `scripts/build-questions.mjs` regenerates it reproducibly.
- **Removed the 14 duplicate KB reference cards** added on 2026-06-23 (their content is the FAQ
  answer-cards; keeping both duplicated answers).
- **`service` block** on every editorial card + FAQ topic (`source_intent` / `kind` / `evidence`) —
  the non-localized "how to regenerate this" intent.
- Added the committed **[`dataset/`](../dataset/)** definition folder: README (pipeline + recreate),
  SCHEMA, CHANGELOG (upstream + ours), PROVENANCE (mistakes/issues/lessons), MANIFEST.json
  (`scripts/build-manifest.mjs`) and JSON schemas for every layer.
- Canonicalized `faq.json` / `new-cards.json` to standard 2-space JSON.

## 2026-06-23 — Surface Q&A deep-dive into the main KB (+14 reference cards)

The detail- and number-rich info authored for the Q&A deep-dive existed only in the Q&A section
(`topic.faq_*`). Mirrored it into the **main KB topics** as proper `content_category: reference`
cards (`new-cards.json`), so it's discoverable in normal browse/search, not just the Q&A view. The
existing vendor "…что важно знать" reference cards are generic templates and aren't public; these new
cards are the **specifics-and-numbers** companions and surface as the public reference cards. Each
reuses real `keyword_ids` and links (`related_card_ids`) to both the generic card and its Q&A twin.
Dataset → **402 cards** (deployed v7.2):

- **health** (+4): drug equivalents (Vademecum/Farmanuario), missing meds + replacements,
  agenda vs ER vs emergencia móvil, prescriptions (récipe) & pharmacies.
- **transport** (+4): STM/BROU-Pospago payment + intercity, traffic rules & driving customs,
  common fines (UR amounts), the patente car tax via SUCIVE.
- **banking** (+3): which banks suit an immigrant, holding costs per bank, optimal Mastercard+Visa setup.
- **taxes** (+3): company-type choice with numbers, taxes per type, running without a contador.

Same caveat as the Q&A cards: figures are community-reported/approximate → `needs_review` + high
`staleness_risk`.

## 2026-06-23 — Q&A deep-dive: +14 questions (health, transport, banking, taxes)

Second Q&A batch — deeper, detail- and number-rich answers for four high-demand topics, mined
from the chat (drug-analog apps, SUCIVE patente, Montevideo fine schedule, STM/BROU-Pospago payment,
Itaú/Santander non-resident fees, monotributo/Literal-E limits, SAS-vs-unipersonal breakpoint). Each
of the four topics goes from 4–5 to **8 questions**; dataset → **388 cards** (deployed v7.1):

- **faq_health** (+4): local drug equivalents by active ingredient (Vademecum/Farmanuario), meds that
  are hard to find + how to replace them, booking (agenda) vs ER vs emergencia móvil, prescriptions
  (récipe) & pharmacy chains.
- **faq_transport** (+4): paying with STM / BROU Pospago + intercity from Tres Cruces, traffic rules
  & local driving customs (prioridad a la derecha, weak pedestrian yielding), most common fines
  (speeding in UR, parking, points), the patente car tax via SUCIVE (~5% of value, age discount).
- **faq_banking** (+3): which banks suit an immigrant vs not (Itaú/BROU/Prex vs costly non-resident
  accounts), holding costs per bank, an optimal Mastercard+Visa card setup instead of holding every bank.
- **faq_taxes** (+3): choosing & opening a company *with numbers* (monotributo ~$20k / Literal E ~$40k
  limits, SAS from ~$5k/mo), taxes & contributions per type (BPS + Fonasa, 0% export VAT, IRPF vs IRAE,
  SAS 0% IT-export profit), and running the paperwork without an accountant.

Figures are community-reported and approximate; these carry `needs_review` + high `staleness_risk`
(rates/limits change yearly) — verify with a contador / official source before acting.

## 2026-06-23 — Q&A (FAQ) section — 19 topics, 71 questions

Added a dedicated **Q&A section** (`dataset-patches/faq.json`, applied by
`scripts/lib/apply-faq.mjs`). Mined the raw chat (`messages.jsonl`, 145k msgs → 62k
question-like → 21.7k theme-classified) to rank the **most-asked questions** by theme, then
authored canonical question→answer cards grounded in that evidence + the existing KB.

- **19 new `topic.faq_*` topics** — the vendor taxonomy has no FAQ topics, so `apply-faq.mjs`
  registers them into the taxonomy + locale topic tables (the deploy then builds topic rows/
  translations as usual). Split from KB topics in clients by the `topic.faq_` id prefix.
- **71 question cards** (`content_category='faq'`, `card_type='faq'`): the question is the
  `title`, a one-line answer the `short_body`, the full answer the `body`; RU source + EN/ES/DE.
  Zero-padded card ids (`…q01_…`) give a stable per-topic order. `needs_review` (community-sourced).
- Counts per topic follow demand, not a fixed quota: residency 7, banking 5, taxes 5, rent 5,
  money/crypto 4, health 4, work 4, transport 4, documents 4, safety 4, and 2–3 each for
  property-purchase, education, locations, utilities, shopping, pets, moving, food, community.
- Because FAQ topics are first-class topics, the existing API already serves the Q&A view:
  load a topic (`GET /topics/topic.faq_*/cards`), search in it (`/search?topic=`), keyword/
  plain-text (`/search?q=`). Added an optional `/search?category=faq` scope to the Edge Function
  (filters to `topic.faq_*`; deploy with `supabase functions deploy kb`). Dataset → **374 cards** (deployed v7.0).
  (The Q&A web view is tracked in KnowledgeBaseWeb.)

## 2026-06-21 — City overview cards (Montevideo, Punta del Este)

The cities that have district/zone breakdowns lacked a descriptive **general-info overview** — the
existing `ref_montevideo` / `ref_punta_del_este` cards are short advisory templates ("what's
important / what to check"), not a card that gives the reader the city's overall feel. Added 2
`content_category: overview` cards (RU source + EN/ES/DE), 4–5 sentences each, grounded in the chat:

- `card.locations_neighborhoods_living.overview.city_montevideo` — capital, ~half the country's
  population, best infrastructure; calm, stretched along the ~24 km rambla; varies sharply by barrio
  (safe coastal east vs the avoid-list), where Russian-speakers cluster, humid climate.
- `card.locations_neighborhoods_living.overview.city_punta_del_este` — the "Uruguayan Monaco"
  resort; strongly seasonal; two coasts (Mansa/Brava) + the Península; very safe but premium, with
  Maldonado/San Carlos as the cheaper year-round alternative.

Each links to its district/zone cards via `related_card_ids` and a `district_meta.districts` list
(so an app can render the overview → drill into districts). `needs_review`. Dataset → **303 cards**
(deployed v6.9). Piriápolis and the standalone towns already are their own general cards, so no
extra overview was needed there.

## 2026-06-21 — Fix formatting of the "40 practical tips" rent card

`card.real_estate_rent.advice.40` listed its 40 tips run together ~10 to a paragraph (inline
`1. … 2. … 3. …`) in **all four locales**, so it read as blocks of plain text rather than a list.
Reformatted to a clean **one-tip-per-line numbered list** (40 lines) in ru/en/es/de.

- EN/ES/DE: bodies rewritten in `card-overrides.json`.
- RU: the raw source had the same problem, so `apply-overrides.mjs` gained a narrow optional
  **`ru` block** for formatting-only fixes of the RU source. The `ru_body_hash` drift guard still
  hashes the **raw upstream** RU (`04b7a0ff`), so a future upstream change is still flagged; the
  `ru` reformat is applied after that check. Content is unchanged — only newlines were added.

## 2026-06-21 — Town guides for other frequently-mentioned towns (same model)

Extended the place-guide layer beyond the three big cities with **10 town cards** for the other
livable, frequently-discussed towns, authored the same way (reference cards under
`topic.locations_neighborhoods_living`, `district_meta` ratings folded into the searchable body,
RU source + EN/ES/DE). `new-cards.json` → 36; dataset → **301 cards** (156 public+active).
`card_id` prefix is `…reference.town_<region>_<name>`.

- **Colonia del Sacramento** (296 mentions) — safe UNESCO town, the ferry hub to Buenos Aires.
- **Atlántida / Costa de Oro** (78) — residential Canelones beach town, commuter reach of MVD.
- **San Carlos** (66) — the cheaper working town next to Maldonado/Punta.
- **Salto** (60) — interior river city, thermal springs, hot, affordable.
- **Carmelo** (33) — riverside wineries + gated communities near Colonia.
- **Minas** (32) — inland sierra town for nature-first living.
- **Punta del Diablo** (15) & **La Paloma** (12) — wild Rocha east-coast surf/fishing villages.
- **Manantiales** (9) & **Punta Ballena** (8) — distinctive upscale/scenic Punta-corridor zones.

Town/region candidates were ranked by a one-pass scan of the chat; false-positive-heavy tokens
were dropped (e.g. *durazno* = "peach", *mercedes* = car/street, *rivera* = Av. Rivera in MVD),
and tourist-only / off-grid spots not really livable (Cabo Polonio, Pan de Azúcar) were left out.
All 10 are `needs_review` / `staleness_risk: medium` (subjective community opinion).

## 2026-06-21 — New topic: per-district guides (Montevideo / Punta del Este / Piriápolis)

Added **20 district reference cards** under `topic.locations_neighborhoods_living`, taking
`new-cards.json` to 26 and the dataset to **291 cards** (146 public+active). Each card carries a
structured `district_meta` block (`id` as `<city>.<district>`, `city`, `safety_level`,
`infrastructure_level`, `price_level` ∈ high/medium/low, plus repetitive `tags`) **and** folds the
same ratings into the searchable body (RU: `Безопасность: … · Инфраструктура: … · Цены: …`), so the
facets reach `search_text` regardless of DB schema. RU is the editorial source; EN/ES/DE authored
alongside.

- **Montevideo (13):** Pocitos, Punta Carretas, Carrasco, Buceo, Malvín (with the explicit
  *avoid Malvín Norte* note), Cordón, Centro, Parque Rodó, Tres Cruces, Prado, Palermo,
  Cerro (flagged *avoid / extra caution*, with Cerrito · Casabó · La Teja), Ciudad Vieja.
- **Punta del Este / Maldonado (6):** Península, Playa Mansa, Playa Brava, La Barra,
  José Ignacio, and **Maldonado city** (the affordable year-round city vs the seasonal resort).
- **Piriápolis (1):** the quiet, safe, budget seaside town ~30 min from Punta.

All grounded in the Telegram general chat
(`Settle/tools/telegram-export/exports/general/messages.jsonl`, ~140 k messages) — ratings and
"who lives there / vibe" synthesized from per-district mention/sentence mining (e.g. the recurring
barrio-classification message, the wealth/safety voting-map, and explicit "avoid" lists). Subjective
community opinion that shifts over time, so all 20 are `needs_review: true` /
`staleness_risk: medium`.

- **Infrastructure:** `scripts/lib/apply-new-cards.mjs` now carries an optional `district_meta`
  block verbatim onto the card. No deploy-schema change (cards table has no JSONB column); the
  facets are searchable via the folded body text and the location keyword_ids.

## 2026-06-19 — New editorial cards (batch 2): rent garantía + purchase costs

Closed the remaining gaps from the rent/purchase/taxes content review. 3 more public cards
(RU source + EN/ES/DE), bringing `new-cards.json` to 6 and the dataset to **271 cards**:

- `card.real_estate_rent.reference.ref_garantii_provaidery_alternativy` — Rental guarantee:
  types, providers (Porto Seguro / SURA / Mapfre / ANDA / owner guarantee), how approval scores
  rent-to-income, premium, and the no-guarantee deposit route. Existing cards named providers but
  never explained the mechanics.
- `card.real_estate_purchase.reference.ref_rashody_pokupki_itp_escribano` — Purchase costs with
  concrete figures grounded in the source chat: ITP ≈ 2% of cadastral value per side, escribano
  ≈ 3% + IVA 22% (+ Montepío / Gremial), inmobiliaria ≈ 3% + IVA, the first-home ITP exemption,
  en pozo / fideicomiso. The published purchase layer had only qualitative cost cards.
- `card.real_estate_purchase.reference.ref_proishozhdenie_sredstv_bank` — Origen de fondos / AML:
  why banks and the escribano ask for source of funds on a purchase or large transfer, and how to
  prepare. (`"происхождение средств"` ×17 in source.)

The rent rent-to-income "≈3×" figure is the noisiest claim (community chatter mixes it with
price comparisons), so it is explicitly hedged. All quantitative claims are `needs_review` +
`staleness_risk: high` and say "verify with a contador / escribano / DGI".

## 2026-06-19 — New editorial cards: tax residency + foreign-income tax holiday

Content review of `taxes_accounting_empresa` (RU cards vs `claims.jsonl` / `clean_messages.jsonl`)
found a real gap: tax residency and the foreign-income **tax holiday** for new residents — the
single most-discussed tax topic for this audience (`"налоговые каникулы"` 8 claims, `"tax holiday"`
5, `"освобождение от налог"` 12) — were covered by **0 of 21** taxes cards (which only cover empresa
formation). Added 3 public cards (RU authored as source of truth + EN/ES/DE):

- `card.taxes_accounting_empresa.reference.ref_nalogovoe_rezidentstvo` — Tax residency & foreign
  income (183-day test, centre of interests, investment route; Uruguayan-source vs foreign; the
  remote-work catch).
- `card.taxes_accounting_empresa.reference.ref_nalogovye_kanikuly` — The tax holiday (temporary
  exemption vs reduced flat rate; what income qualifies). Figures hedged + `needs_review`.
- `card.taxes_accounting_empresa.warning.nalogovye_kanikuly_protiv_empresa` — Pitfalls: "zero tax"
  myth, local activity/empresa breaks the holiday, deadlines, excluded assets.

- **Infrastructure**
  - `scripts/lib/apply-new-cards.mjs` (new) — appends cards from `new-cards.json` to `cards` + all
    four locales; derives i18n keys from `card_id`; derives `search_text`; skips id collisions.
  - `dataset-patches/new-cards.json` (new) — the 3 cards, all metadata + 4-locale text inline.
  - `scripts/deploy.mjs` — applies new cards after overrides; `source_hash` now covers raw +
    overrides + new cards. Dry-run: 265 → **268 cards** (123 public+active), +12 translations.
  - `scripts/build-dataset-version.mjs` — folds new cards into the baked dataset too (regenerates
    `kb_cards.json` + `locale_ru.json`); aborts on id collision.
- Quantitative tax claims are `needs_review` + `staleness_risk: high` and explicitly say "verify
  with a contador / DGI" (community figures vary: 5 / 10 / 11 years, ~7–12%).

## 2026-06-19 — Shipped v6.6 dataset (overrides folded into the source build)

Materialized the override corrections into a standalone raw dataset version so the fix lives
in the source build, not just at deploy time — what the localization report asked the dataset
team to do so the override layer can retire.

- **`scripts/build-dataset-version.mjs`** (new) — folds `card-overrides.json` onto a raw
  dataset's `locale_en/es/de.json` (title/short/body + re-derived search blob), copies every
  other file verbatim, refreshes each rewritten locale's `meta`, writes a `V6_6_…_PATCH.md`,
  and regenerates `DATASET_MANIFEST.json` (version + per-file sha256). Aborts on RU drift or
  unknown card_ids. Uses the *same* `applyCardOverrides()` deploy uses, so the baked text is
  byte-identical to a deploy.
- **Output:** `kb_dataset_uy_v6_6` (version `6.6.0-decollapsed`, derived from
  `6.5.2-localized-quality`). 265/265 distinct bodies per locale, 0 collapsed, 0 Cyrillic in
  EN/ES/DE, search blobs match the derived value.
- **Verified idempotent:** re-applying the override layer to v6.6 yields 0 value-level diffs —
  pointing `DATASET_DIR` at v6.6 makes the override layer a no-op (it can then be retired).
- Build command: `node scripts/build-dataset-version.mjs --dest <dir> --version 6.6.0-decollapsed`
  (`--src` defaults to `DATASET_DIR`). Carried over unchanged: `search_indexes/*`,
  `search_dictionary.json`, `questions.json`, `candidate_cards.json` (their EN/ES/DE still
  reflect v6.5; the app rebuilds search from card text at deploy time).

## 2026-06-19 — Card-text de-collapse (RU → EN/ES/DE), authored against `v6_5_localized`

The vendor's v6.5 localization collapsed EN/ES/DE card text into one generic template per
content-category, making 192/265 cards appear duplicated while RU stayed distinct. Decision
(owner): **translate from RU, delete nothing**. Corrections stored as overrides so they
re-apply on the next raw drop.

- **Infrastructure**
  - `scripts/lib/apply-overrides.mjs` — applies `card-overrides.json` onto raw locales at
    deploy time; re-derives `search_text`; drift-guards on RU body hash.
  - `scripts/merge-overrides.mjs` — authoring helper (merge translation batches).
  - `scripts/check-overrides.mjs` — coverage / drift / collapse report.
  - `scripts/deploy.mjs` — now applies overrides after loading raw locales; `source_hash`
    covers raw + overrides.
- **Translations**
  - `card.real_estate_rent.advice.40` — "40 practical tips for renting housing": EN/ES/DE
    rewritten as the full 40-item list (previously a ~14-bullet paraphrase). Migrated here
    from an earlier in-place edit so it is now tracked/reproducible.
  - **All 265 cards** (every topic) translated RU → EN/ES/DE (title/short/body), faithful to
    the RU source, loanwords/proper nouns preserved (cédula, gastos comunes, escribano, DGI,
    BPS, Fonasa, UTE/OSE/Antel, empresa, unipersonal, monotributo, SAS, etc.). `search_text`
    re-derived per card from the translated fields.
  - Result (verified live): still-collapsed EN/ES/DE bodies **192 → 0**; 265 distinct bodies
    per locale (matches RU); 0 Cyrillic in EN/ES/DE; the former "reference: reference note"
    titles now read e.g. "Finding housing: what to know" / "Búsqueda de vivienda…".
  - No cards deleted — the apparent duplication was a translation artifact, not real
    duplication (RU was always distinct). See `../docs/DATASET_DUPLICATION_REPORT.md`.
