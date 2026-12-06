// "Oops" pages for addresses that lead nowhere — any unknown path, an unknown topic, and (in
// CardRoute) an unknown card. Same layout and tone for all of them: a friendly title, what may
// have happened, a search box for the section, a few suggestions, and a way back.
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useSection } from '../app/AppLayout';
import { useLocale } from '../app/locale';
import { useScope } from '../app/preferences';
import { useDocumentTitle } from '../app/useDocumentTitle';
import { useTopics } from '../data/queries';
import { t } from '../i18n';
import { isFaqTopic } from '../lib/api';
import { homePath, topicPath, type Mode } from '../lib/paths';

/** How many suggestions a not-found page lists. */
export const SUGGESTIONS = 5;

export interface Suggestion {
  key: string;
  to: string;
  label: ReactNode;
}

/** The shared layout. `children`: suggestions (optional). */
export function NotFoundPage({
  mode,
  title,
  hint,
  children,
}: {
  mode: Mode;
  title: string;
  hint: string;
  children?: ReactNode;
}) {
  const locale = useLocale();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const isFaq = mode === 'faq';
  useDocumentTitle(title, locale);

  function search(event: FormEvent) {
    event.preventDefault();
    navigate(homePath(locale, mode, query.trim() || undefined));
  }

  const placeholder = t(locale, isFaq ? 'searchFaqPlaceholder' : 'searchPlaceholder');
  return (
    <section className="mx-auto max-w-2xl py-10 text-center">
      <NotFoundIllustration />
      <h2 className="mt-6 text-2xl font-bold text-slate-900">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-slate-600">{hint}</p>

      {/* Submits once (no search-as-you-type here: that would leave the page mid-word). */}
      <form role="search" onSubmit={search} className="mx-auto mt-6 flex max-w-xl gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          {t(locale, 'searchButton')}
        </button>
      </form>

      {children}

      <Link
        to={homePath(locale, mode)}
        className="mt-8 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800"
      >
        {t(locale, isFaq ? 'backToFaqTopics' : 'backToTopics')}
      </Link>
    </section>
  );
}

/** A box of suggested links under a small heading (and an optional subtitle and "more" link). */
export function SuggestionBox({
  heading,
  subtitle,
  items,
  more,
}: {
  heading: string;
  subtitle?: ReactNode;
  items: Suggestion[];
  more?: { to: string; label: string };
}) {
  return (
    <div className="mt-10 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">{heading}</h3>
      {subtitle && <p className="mt-1 text-base font-semibold text-slate-900">{subtitle}</p>}
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.key}>
            <Link to={item.to} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      {more && (
        <Link
          to={more.to}
          className="mt-4 inline-block text-sm font-semibold text-indigo-700 hover:text-indigo-900"
        >
          {more.label} →
        </Link>
      )}
    </div>
  );
}

/**
 * The section's biggest topics (by card count) in the current scope, as suggestions. Nothing
 * while they load or if they fail — the page works without them.
 */
export function PopularTopics({ mode }: { mode: Mode }) {
  const locale = useLocale();
  const topics = useTopics(useScope()).data;
  const isFaq = mode === 'faq';
  const items = useMemo<Suggestion[]>(
    () =>
      (topics ?? [])
        .filter((topic) => isFaqTopic(topic.topic_id) === isFaq)
        .sort((a, b) => (b.card_count ?? 0) - (a.card_count ?? 0))
        .slice(0, SUGGESTIONS)
        .map((topic) => ({ key: topic.topic_id, to: topicPath(locale, topic.topic_id), label: topic.title })),
    [topics, isFaq, locale],
  );
  if (items.length === 0) return null;
  return <SuggestionBox heading={t(locale, 'popularTopics')} items={items} />;
}

/** An unknown page, or a topic we don't have. */
export function NotFound({ mode, kind = 'page' }: { mode: Mode; kind?: 'page' | 'topic' }) {
  const locale = useLocale();
  const topic = kind === 'topic';
  return (
    <NotFoundPage
      mode={mode}
      title={t(locale, topic ? 'topicNotFoundTitle' : 'notFoundTitle')}
      hint={t(locale, topic ? 'topicNotFoundHint' : 'notFoundHint')}
    >
      <PopularTopics mode={mode} />
    </NotFoundPage>
  );
}

/** Any path under /:lang that no route matches. */
export function NotFoundRoute() {
  return <NotFound mode={useSection().mode} />;
}

/** A page with a question mark under a magnifier (decorative). */
function NotFoundIllustration() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 96" className="mx-auto h-24 w-32" fill="none">
      <rect x="14" y="10" width="64" height="78" rx="8" className="fill-indigo-50 stroke-indigo-200" strokeWidth="2" />
      <path d="M26 30h40M26 42h28M26 54h34" className="stroke-indigo-200" strokeWidth="4" strokeLinecap="round" />
      <circle cx="82" cy="52" r="20" className="fill-white stroke-indigo-500" strokeWidth="4" />
      <path d="M96 66l14 14" className="stroke-indigo-500" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M76 46a6 6 0 1 1 8.5 5.5c-1.6.8-2.5 2-2.5 3.7V57"
        className="stroke-indigo-600"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="82" cy="63" r="2.2" className="fill-indigo-600" />
    </svg>
  );
}
