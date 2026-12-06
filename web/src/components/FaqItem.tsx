import { useState } from 'react';
import { Link } from 'react-router';
import { t, type Locale } from '../i18n';
import { cardPath } from '../lib/paths';

// One question/answer entry rendered as an accordion row: the question is the
// clickable header, the answer (full body, falling back to the short answer)
// expands below. Used both in a Q&A topic and in Q&A search results. The link icon at the
// end of the row opens the answer card's own page (shareable).
export interface FaqView {
  card_id: string;
  title: string | null; // the question
  short_body: string | null; // one-line answer
  body: string | null; // full answer
  needs_review?: boolean;
  topic_title?: string | null;
}

export function FaqItem({
  card,
  locale,
  defaultOpen = false,
}: {
  card: FaqView;
  locale: Locale;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const answer = card.body || card.short_body || '';
  const href = cardPath(locale, card.card_id); // the answer card's own page (null: id without a page)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
        >
          <span className="flex items-start gap-2.5">
            <span className={`mt-0.5 shrink-0 text-indigo-500 transition-transform ${open ? 'rotate-90' : ''}`}>▸</span>
            <span className="text-sm font-semibold leading-snug text-slate-900">{card.title}</span>
          </span>
          {card.topic_title && (
            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {card.topic_title}
            </span>
          )}
        </button>
        {href && (
          <Link
            to={href}
            aria-label={`${t(locale, 'openCard')}: ${card.title ?? ''}`}
            title={t(locale, 'openCard')}
            className="flex shrink-0 items-start px-3 py-3 text-slate-500 transition hover:bg-slate-50 hover:text-indigo-700"
          >
            <LinkIcon />
          </Link>
        )}
      </div>

      {open && (
        <div className="border-t border-slate-100 px-4 py-3 pl-11">
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{answer}</p>
          {card.needs_review && (
            <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {t(locale, 'needsReviewNote')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** A chain-link glyph (decorative: the link is named by its aria-label). */
function LinkIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1" strokeLinecap="round" />
      <path d="M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1" strokeLinecap="round" />
    </svg>
  );
}
