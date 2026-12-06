// One card on its own page — the shareable answer to a question:
// topic → card breadcrumb, title + share, verification / actuality / confidence marks, the full
// text, the trust block, terminology, organizations, official resources, previous / next card.
//
// The card comes from GET /cards/:id, which is not scope-filtered: a link to an internal or
// unreviewed card opens even with the internal toggle off, with a note on why the card is not
// in the public list. Previous / next follow the topic page's order (Q&A: question order), in
// the current scope; a card that is not in that list gets no previous / next.
//
// A nearly right URL (letter case, punctuation glued to the end by a chat app, the earlier
// dotted form, the wrong section) is redirected to the card's canonical path. A card that
// does not exist gets a friendly "we don't have this card yet" page with a way forward.
import { useMemo, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';
import { useSection } from '../app/AppLayout';
import { useLocale } from '../app/locale';
import { useScope } from '../app/preferences';
import { useDocumentTitle } from '../app/useDocumentTitle';
import { MetaBadges, StatusBadge } from '../components/Badges';
import { ExternalLink } from '../components/ExternalLink';
import { ErrorBox, Spinner } from '../components/Feedback';
import { ShareButton } from '../components/ShareButton';
import type { ScopeParams } from '../data/keys';
import { errorMessage, useCardDetail, useQuestions, useTopicCards, useTopics } from '../data/queries';
import { t, type Locale } from '../i18n';
import { ApiError, isFaqTopic, type CardDetail } from '../lib/api';
import { formatDate } from '../lib/format';
import {
  cardIdFromSlugs,
  cardLocation,
  cardPath,
  repairCardId,
  topicIdFromSlug,
  topicPath,
  type Mode,
} from '../lib/paths';
import { NotFoundPage, PopularTopics, SuggestionBox, SUGGESTIONS } from './NotFoundRoute';
import { TOPIC_QUESTIONS_LIMIT } from './views';

interface Neighbour {
  cardId: string;
  title: string | null;
}

/**
 * A topic's cards as its topic page lists them (same queries, so usually cached): knowledge-base
 * cards in topic order, Q&A answer cards in question order (one entry per answer card, titled by
 * its first question). Null while loading or on error.
 */
function useTopicCardList(topicId: string, isFaq: boolean, scope: ScopeParams, enabled: boolean) {
  const cards = useTopicCards({ ...scope, topicId }, { enabled: enabled && !isFaq });
  const questions = useQuestions({ ...scope, topicId, limit: TOPIC_QUESTIONS_LIMIT }, { enabled: enabled && isFaq });

  return useMemo<Neighbour[] | null>(() => {
    if (!isFaq) return cards.data?.map((c) => ({ cardId: c.card_id, title: c.title })) ?? null;
    if (!questions.data) return null;
    const seen = new Set<string>();
    const items: Neighbour[] = [];
    for (const q of questions.data) {
      if (seen.has(q.answer_card_id)) continue;
      seen.add(q.answer_card_id);
      items.push({ cardId: q.answer_card_id, title: q.question ?? q.answer_title });
    }
    return items;
  }, [isFaq, cards.data, questions.data]);
}

/** The cards before and after `cardId` in its topic list; null if it is not in the list. */
function useNeighbours(topicId: string, cardId: string, isFaq: boolean, scope: ScopeParams, enabled: boolean) {
  const list = useTopicCardList(topicId, isFaq, scope, enabled);
  const index = list?.findIndex((x) => x.cardId === cardId) ?? -1;
  if (!list || index < 0) return null;
  return { prev: list[index - 1] ?? null, next: list[index + 1] ?? null };
}

export function CardRoute() {
  const { mode } = useSection();
  const locale = useLocale();
  const scope = useScope();
  const { pathname } = useLocation();
  const { topicSlug, cardSlug } = useParams();
  // The card this URL means, exactly or nearly; only the canonical path is ever rendered.
  const cardId = cardIdFromSlugs(topicSlug, cardSlug) ?? repairCardId(topicSlug, cardSlug);
  const canonical = cardId ? cardPath(locale, cardId) : null;
  const topicId = cardId ? cardLocation(cardId)!.topicId : '';
  const isFaq = mode === 'faq';
  const valid = !!canonical && canonical === pathname;

  const detail = useCardDetail({ cardId: cardId ?? '', locale }, { enabled: valid });
  const neighbours = useNeighbours(topicId, cardId ?? '', isFaq, scope, valid);
  const notFound = !cardId || (detail.error instanceof ApiError && detail.error.status === 404);
  useDocumentTitle(notFound ? null : detail.data?.title, locale); // not found: the page sets its own

  if (!cardId) return <CardNotFound mode={mode} topicId={topicIdFromSlug(topicSlug?.trim().toLowerCase())} />;
  // Letter case, trailing punctuation, the dotted form, a Q&A card under /topics (or the
  // reverse): replace the URL with the card's canonical one.
  if (!valid) return <Navigate to={canonical!} replace />;
  if (detail.isPending) return <Spinner label={t(locale, 'loading')} />;
  if (notFound) return <CardNotFound mode={mode} topicId={topicId} />;
  if (detail.isError) return <ErrorBox locale={locale} message={errorMessage(detail.error)} />;

  const card = detail.data;
  return (
    <article className="mx-auto max-w-3xl">
      <nav aria-label={t(locale, 'breadcrumbLabel')} className="mb-4 text-sm">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-600">
          <li>
            <Link to={topicPath(locale, card.topic_id)} className="font-medium text-indigo-600 hover:text-indigo-800">
              {card.topic_title ?? card.topic_id}
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="min-w-0 truncate">
            {card.title}
          </li>
        </ol>
      </nav>

      <div className="mb-3 flex items-start justify-between gap-4">
        <h2 className="text-2xl font-bold leading-snug text-slate-900">{card.title}</h2>
        {/* Keyed by card: moving to another card clears "Link copied". */}
        <ShareButton
          key={card.card_id}
          url={window.location.origin + cardPath(locale, cardId)}
          title={card.title ?? ''}
          locale={locale}
        />
      </div>

      <CardMarks card={card} locale={locale} />
      <HiddenNote card={card} locale={locale} />

      <div className="mt-5 whitespace-pre-line text-base leading-relaxed text-slate-800">
        {card.body || card.short_body}
      </div>

      <TrustBlock card={card} locale={locale} />
      <RelatedSections card={card} locale={locale} />

      {neighbours && (neighbours.prev || neighbours.next) && (
        <nav
          aria-label={t(locale, 'cardNavLabel')}
          className="mt-10 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2"
        >
          {neighbours.prev && <NeighbourLink item={neighbours.prev} direction="prev" locale={locale} />}
          {neighbours.next && <NeighbourLink item={neighbours.next} direction="next" locale={locale} />}
        </nav>
      )}
    </article>
  );
}

/** Verification (internal, review status), confidence and actuality (staleness, update date). */
function CardMarks({ card, locale }: { card: CardDetail; locale: Locale }) {
  const lowEvidence = card.alignment_score != null && card.alignment_score < 0.5;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      {/* Only when there is something to flag: an empty badge group would still take a gap. */}
      {(card.visibility === 'internal' || card.status !== 'active') && (
        <StatusBadge locale={locale} status={card.status} visibility={card.visibility} />
      )}
      <MetaBadges
        locale={locale}
        confidence={card.confidence}
        staleness={card.staleness_risk}
        needsReview={card.needs_review}
      />
      {lowEvidence && (
        <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {t(locale, 'limitedEvidence')}
        </span>
      )}
      {card.last_updated && (
        <span className="text-xs text-slate-600">
          {t(locale, 'updated')}: {formatDate(card.last_updated)}
        </span>
      )}
    </div>
  );
}

/** Why a card opened by link is not in the public list (internal, or not reviewed yet). */
function HiddenNote({ card, locale }: { card: CardDetail; locale: Locale }) {
  const reasons: string[] = [];
  if (card.visibility === 'internal') reasons.push(t(locale, 'hiddenInternal'));
  if (card.status === 'needs_review') reasons.push(t(locale, 'hiddenNeedsReview'));
  if (card.status === 'needs_expert_review') reasons.push(t(locale, 'hiddenExpertReview'));
  if (reasons.length === 0) return null;
  return (
    <div role="note" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-semibold">{t(locale, 'hiddenTitle')}</p>
      {reasons.map((reason) => (
        <p key={reason} className="mt-1">
          {reason}
        </p>
      ))}
    </div>
  );
}

/** Where the content comes from and how far to trust it, plus the card's own caveats. */
function TrustBlock({ card, locale }: { card: CardDetail; locale: Locale }) {
  const lowEvidence = card.alignment_score != null && card.alignment_score < 0.5;
  return (
    <Section id="trust" title={t(locale, 'trustTitle')} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
        <li>{t(locale, 'trustCommunity')}</li>
        <li>{t(locale, 'trustOutdated')}</li>
        <li>{t(locale, 'trustOfficial')}</li>
      </ul>
      {card.needs_review && (
        <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {t(locale, card.status === 'needs_expert_review' ? 'needsExpertNote' : 'needsReviewNote')}
        </p>
      )}
      {lowEvidence && (
        <p className="mt-3 rounded-md bg-white px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200">
          {t(locale, 'limitedEvidenceNote')}
        </p>
      )}
    </Section>
  );
}

/** Terminology, organizations and official resources; each only if the card has any. */
function RelatedSections({ card, locale }: { card: CardDetail; locale: Locale }) {
  const glossary = card.glossary ?? [];
  const entities = card.entities ?? [];
  const resources = card.resources ?? [];
  return (
    <>
      {glossary.length > 0 && (
        <Section id="terms" title={t(locale, 'glossaryLabel')}>
          <dl className="space-y-2 text-sm leading-relaxed">
            {glossary.map((g, i) => (
              <div key={i}>
                <dt className="inline font-semibold text-slate-900">{g.term}</dt>
                {g.definition && <dd className="inline text-slate-700"> — {g.definition}</dd>}
              </div>
            ))}
          </dl>
        </Section>
      )}
      {entities.length > 0 && (
        <Section id="organizations" title={t(locale, 'entitiesLabel')}>
          <ul className="flex flex-wrap gap-2">
            {entities.map((e, i) => (
              <li key={i} className="rounded-md bg-white px-2.5 py-1 text-sm text-slate-700 ring-1 ring-slate-200">
                {e.name}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {resources.length > 0 && (
        <Section id="resources" title={t(locale, 'resourcesLabel')}>
          <ul className="space-y-2 text-sm leading-relaxed">
            {resources.map((r, i) => (
              <li key={i}>
                <ExternalLink
                  url={r.url}
                  className="font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                  fallbackClassName="font-medium text-slate-900"
                >
                  {r.name}
                </ExternalLink>
                {r.description && <span className="text-slate-700"> — {r.description}</span>}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

function Section({
  id,
  title,
  className = '',
  children,
}: {
  id: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  const headingId = `card-section-${id}`;
  return (
    <section aria-labelledby={headingId} className={`mt-8 ${className}`}>
      <h3 id={headingId} className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
        {title}
      </h3>
      {children}
    </section>
  );
}

function NeighbourLink({ item, direction, locale }: { item: Neighbour; direction: 'prev' | 'next'; locale: Locale }) {
  const href = cardPath(locale, item.cardId);
  if (!href) return null;
  const isNext = direction === 'next';
  return (
    <Link
      to={href}
      rel={isNext ? 'next' : 'prev'}
      className={`flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md ${
        isNext ? 'text-right sm:col-start-2' : ''
      }`}
    >
      <span className="text-xs font-medium text-slate-600">
        {isNext ? `${t(locale, 'nextCard')} →` : `← ${t(locale, 'previousCard')}`}
      </span>
      <span className="mt-1 text-sm font-semibold text-slate-900">{item.title}</span>
    </Link>
  );
}

/**
 * "Oops. Looks like we don't have this card yet": if the URL's topic exists in the current scope
 * (and belongs to this section), a few of its cards plus a link to the whole topic; otherwise the
 * section's popular topics.
 */
function CardNotFound({ mode, topicId }: { mode: Mode; topicId: string | null }) {
  const locale = useLocale();
  const scope = useScope();
  const isFaq = mode === 'faq';

  const sectionTopic = topicId && isFaqTopic(topicId) === isFaq ? topicId : null;
  const topics = useTopics(scope, { enabled: !!sectionTopic });
  const topic = sectionTopic ? topics.data?.find((x) => x.topic_id === sectionTopic) : undefined;
  const cards = useTopicCardList(topicId ?? '', isFaq, scope, !!topic);
  const suggestions = (cards ?? []).slice(0, SUGGESTIONS).map((item) => ({
    key: item.cardId,
    to: cardPath(locale, item.cardId) ?? topicPath(locale, topic!.topic_id),
    label: item.title,
  }));

  return (
    <NotFoundPage mode={mode} title={t(locale, 'cardNotFoundTitle')} hint={t(locale, 'cardNotFoundHint')}>
      {!topic || (cards && suggestions.length === 0) ? (
        // Unknown topic, one this scope doesn't list, or an empty one: the section's topics instead.
        <PopularTopics mode={mode} />
      ) : suggestions.length > 0 ? (
        <SuggestionBox
          heading={t(locale, isFaq ? 'otherQuestionsInTopic' : 'otherCardsInTopic')}
          subtitle={topic.title}
          items={suggestions}
          more={{ to: topicPath(locale, topic.topic_id), label: t(locale, 'seeWholeTopic') }}
        />
      ) : null /* the topic's cards are still loading: no box yet, rather than swapping boxes */}
    </NotFoundPage>
  );
}
