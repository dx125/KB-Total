// URL scheme of the app — the only place paths are built or parsed.
//
//   /                                  → redirect to /{lang}
//   /:lang                ?q=          knowledge-base home (search results while q is set)
//   /:lang/topics/:slug   ?q=          knowledge-base topic (search within it while q is set)
//   /:lang/faq            ?q=          Q&A home
//   /:lang/faq/topics/:slug ?q=        Q&A topic
//   /:lang/topics/:slug/cards/:card    a knowledge-base card's own page
//   /:lang/faq/topics/:slug/cards/:card  a Q&A answer card's own page
//
// `lang` is one of the UI locales. Topic and card slugs carry no language, so a link works in
// every locale: `topic.residency` ↔ `residency`, and a card id `card.<topic>.<kind>.<slug>`
// ↔ topic slug `<topic>` + card slug `<kind>-<slug>`. Paths are relative to the origin (no host).
//
// Card URLs never contain a dot: many static hosts treat a last path segment with a dot as a
// file (`overview.main` → "file with extension .main") and answer 404 instead of serving the
// app. `-` is safe as the separator because id parts only use [a-z0-9_].
import { SUPPORTED_LOCALES, type Locale } from '../i18n';
import { isFaqTopic } from './api';

export type Mode = 'kb' | 'faq';

const SLUG = /^[a-z0-9_]+$/;
/** `<kind>-<slug>` (two or more `-`-separated parts, same characters as topic slugs). */
const CARD_SLUG = /^[a-z0-9_]+(?:-[a-z0-9_]+)+$/;
/** `card.<topic>.<kind>.<slug>` → topic slug + card slug. */
const CARD_ID = /^card\.([a-z0-9_]+)\.([a-z0-9_]+(?:\.[a-z0-9_]+)+)$/;

/** `topic.residency` → `residency`. */
export function topicSlug(topicId: string): string {
  return topicId.replace(/^topic\./, '');
}

/** `residency` → `topic.residency`; null for anything that is not a valid slug. Never throws. */
export function topicIdFromSlug(slug: string | undefined): string | null {
  return slug && SLUG.test(slug) ? `topic.${slug}` : null;
}

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

function withQuery(path: string, q?: string): string {
  return q ? `${path}?${new URLSearchParams({ q })}` : path;
}

/** Home of a section: `/ru` or `/ru/faq`, optionally with a search query. */
export function homePath(lang: Locale, mode: Mode = 'kb', q?: string): string {
  return withQuery(mode === 'faq' ? `/${lang}/faq` : `/${lang}`, q);
}

/** A topic's page; Q&A topics live under /faq. */
export function topicPath(lang: Locale, topicId: string, q?: string): string {
  const section = isFaqTopic(topicId) ? `/${lang}/faq/topics` : `/${lang}/topics`;
  return withQuery(`${section}/${topicSlug(topicId)}`, q);
}

/**
 * A card's place in the URL: `card.residency.overview.main` → topic `topic.residency`,
 * card slug `overview-main`. Null for an id that does not follow the card id scheme.
 */
export function cardLocation(cardId: string): { topicId: string; cardSlug: string } | null {
  const match = CARD_ID.exec(cardId);
  return match ? { topicId: `topic.${match[1]}`, cardSlug: match[2].replace(/\./g, '-') } : null;
}

/**
 * Topic slug + card slug from the URL → card id; null unless both are exactly in the canonical
 * form (see `repairCardId` for near misses). Never throws.
 */
export function cardIdFromSlugs(topicSlugParam: string | undefined, cardSlug: string | undefined): string | null {
  if (!topicSlugParam || !SLUG.test(topicSlugParam) || !cardSlug || !CARD_SLUG.test(cardSlug)) return null;
  return `card.${topicSlugParam}.${cardSlug.replace(/-/g, '.')}`;
}

/**
 * Characters that end up glued to the end of a link when it is pasted into a sentence, chat or
 * Markdown: "see …/cards/overview-main." · "(…/cards/overview-main)" · "«…»" · "…!" · "…/…".
 */
const TRAILING_JUNK = /[\s.,;:!?)\]}>'"`*«»“”„‘’…]+$/u;

/**
 * The card a *nearly* right card URL means, or null: ignores letter case and punctuation glued
 * to the end, and accepts the earlier dotted form (`overview.main`). The caller redirects to
 * the canonical path. Never throws.
 */
export function repairCardId(topicSlugParam: string | undefined, cardSlug: string | undefined): string | null {
  if (!topicSlugParam || !cardSlug) return null;
  const topic = topicSlugParam.trim().toLowerCase();
  const card = cardSlug.toLowerCase().replace(TRAILING_JUNK, '').replace(/\./g, '-');
  return cardIdFromSlugs(topic, card);
}

/**
 * A card's own page, under its topic (Q&A cards under /faq). Null for a card id that does
 * not follow the id scheme — such a card has no page, callers show it without a link.
 */
export function cardPath(lang: Locale, cardId: string): string | null {
  const loc = cardLocation(cardId);
  return loc ? `${topicPath(lang, loc.topicId)}/cards/${loc.cardSlug}` : null;
}

/** Split `/ru/topics/x` into its language prefix (if valid) and the rest (`/topics/x`). */
export function splitLang(pathname: string): { lang: Locale | null; rest: string } {
  const match = /^\/([^/]+)(\/.*)?$/.exec(pathname);
  if (match && isLocale(match[1])) return { lang: match[1], rest: match[2] ?? '' };
  return { lang: null, rest: pathname === '/' ? '' : pathname };
}

/**
 * The same location in another language: swaps the prefix, keeps path, query and hash.
 * A path without a valid prefix gets one.
 */
export function swapLang(location: { pathname: string; search?: string; hash?: string }, lang: Locale): string {
  const { rest } = splitLang(location.pathname);
  return `/${lang}${rest}${location.search ?? ''}${location.hash ?? ''}`;
}
