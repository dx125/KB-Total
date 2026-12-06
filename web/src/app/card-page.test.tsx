// A card's own page, through the whole app: links to it, deep links, reload, language,
// previous / next, internal and unreviewed cards, not found, errors, share.
import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { t } from '../i18n';
import { api } from '../test/api-url';
import { renderApp, signIn } from '../test/app';
import { cardRelated, cardText, questionText, topicTitle } from '../test/fixtures';
import { recordApiRequests } from '../test/requests';
import { server } from '../test/server';

const ru = (key: Parameters<typeof t>[1]) => t('ru', key);
const path = () => window.location.pathname + window.location.search;
/** Body text as the DOM reads it (line breaks collapse to spaces). */
const flat = (text: string) => text.replace(/\s+/g, ' ').trim();

const GUARANTEE = 'card.renting.instruction.guarantee_options';
const GUARANTEE_PATH = '/ru/topics/renting/cards/instruction-guarantee_options';

async function signedInAt(url: string) {
  const app = renderApp(url);
  await signIn(app.user);
  return app;
}

/** "Reload": drop the app and its cache, render again at the same URL (the session is kept). */
function reload() {
  const url = path();
  cleanup();
  return renderApp(url);
}

const cardHeading = (cardId: string, locale: 'ru' | 'en' = 'ru') =>
  screen.findByRole('heading', { level: 2, name: cardText(cardId, locale).title });
const cardNav = () => screen.queryByRole('navigation', { name: ru('cardNavLabel') });
const hiddenNote = () => screen.queryByText(ru('hiddenTitle'));

describe('links to card pages', () => {
  it('a card title on a topic page opens the card page', async () => {
    const { user } = await signedInAt('/ru/topics/renting');
    const title = await screen.findByRole('link', { name: cardText(GUARANTEE).title });
    expect(title).toHaveAttribute('href', GUARANTEE_PATH);

    await user.click(title);
    await cardHeading(GUARANTEE);
    expect(path()).toBe(GUARANTEE_PATH);
  });

  it('search results link to their cards', async () => {
    await signedInAt(`/ru?q=${encodeURIComponent('депозит')}`);
    expect(await screen.findByRole('link', { name: cardText('card.renting.warning.deposit_scams').title })).toHaveAttribute(
      'href',
      '/ru/topics/renting/cards/warning-deposit_scams',
    );
  });

  it('Q&A questions have a link to their answer card, next to the expand button', async () => {
    const { user } = await signedInAt('/ru/faq');
    const question = questionText('q.faq_residency.q01_cedula_wait');
    const link = await screen.findByRole('link', { name: `${ru('openCard')}: ${question}` });
    expect(link).toHaveAttribute('href', '/ru/faq/topics/faq_residency/cards/faq-cedula_wait');
    // The question row still expands in place.
    expect(screen.getByRole('button', { name: new RegExp(question) })).toHaveAttribute('aria-expanded', 'false');

    await user.click(link);
    await cardHeading('card.faq_residency.faq.cedula_wait');
    expect(screen.getByRole('link', { name: ru('navFaq') })).toHaveAttribute('aria-current', 'page');
  });
});

describe('the card page', () => {
  it('shows topic → card, the marks, the full text, trust, terms, organizations and resources', async () => {
    await signedInAt(GUARANTEE_PATH);
    await cardHeading(GUARANTEE);
    const text = cardText(GUARANTEE);

    const crumbs = screen.getByRole('navigation', { name: ru('breadcrumbLabel') });
    expect(within(crumbs).getByRole('link', { name: topicTitle('topic.renting') })).toHaveAttribute(
      'href',
      '/ru/topics/renting',
    );
    expect(within(crumbs).getByText(text.title)).toHaveAttribute('aria-current', 'page');

    expect(screen.getByText(`${ru('confidence')}: medium high`)).toBeInTheDocument();
    expect(screen.getByText(`${ru('staleness')}: medium`)).toBeInTheDocument();
    expect(screen.getByText(`${ru('updated')}: 2026-07-25`)).toBeInTheDocument();

    // The full body, never the short text or a "read more".
    expect(screen.getByText(flat(text.body))).toBeInTheDocument();
    expect(screen.queryByText(text.short_body)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: ru('readMore') })).not.toBeInTheDocument();

    const trust = screen.getByRole('region', { name: ru('trustTitle') });
    for (const key of ['trustCommunity', 'trustOutdated', 'trustOfficial'] as const) {
      expect(within(trust).getByText(ru(key))).toBeInTheDocument();
    }

    const related = cardRelated(GUARANTEE);
    const terms = screen.getByRole('region', { name: ru('glossaryLabel') });
    for (const term of related.terms) expect(within(terms).getByText(term)).toBeInTheDocument();
    const organizations = screen.getByRole('region', { name: ru('entitiesLabel') });
    for (const name of related.organizations) expect(within(organizations).getByText(name)).toBeInTheDocument();
    const resources = screen.getByRole('region', { name: ru('resourcesLabel') });
    for (const r of related.resources) {
      expect(within(resources).getByRole('link', { name: r.name })).toHaveAttribute('href', r.url);
    }

    expect(hiddenNote()).not.toBeInTheDocument();
    expect(document.title).toBe(`${text.title} — ${ru('appTitle')}`);
  });

  it('leaves out the sections a card has nothing for', async () => {
    await signedInAt('/ru/topics/renting/cards/advice-12');
    await cardHeading('card.renting.advice.12');
    expect(screen.getByRole('region', { name: ru('trustTitle') })).toBeInTheDocument();
    for (const key of ['glossaryLabel', 'entitiesLabel', 'resourcesLabel'] as const) {
      expect(screen.queryByRole('region', { name: ru(key) })).not.toBeInTheDocument();
    }
  });

  it('puts the card caveats into the trust block', async () => {
    await signedInAt('/ru/topics/residency/cards/instruction-cedula_appointment');
    const trust = within(await screen.findByRole('region', { name: ru('trustTitle') }));
    expect(trust.getByText(ru('needsReviewNote'))).toBeInTheDocument();

    cleanup();
    renderApp('/ru/topics/residency/cards/advice-40'); // alignment 0.44 → limited evidence
    const weak = within(await screen.findByRole('region', { name: ru('trustTitle') }));
    expect(weak.getByText(ru('limitedEvidenceNote'))).toBeInTheDocument();
    expect(screen.getByText(ru('limitedEvidence'))).toBeInTheDocument();
  });

  it('restores the tab title when leaving the card', async () => {
    const before = document.title;
    const { user } = await signedInAt(GUARANTEE_PATH);
    await cardHeading(GUARANTEE);
    expect(document.title).not.toBe(before);
    await user.click(screen.getByRole('link', { name: topicTitle('topic.renting') }));
    await screen.findByRole('heading', { level: 2, name: topicTitle('topic.renting') });
    expect(document.title).toBe(before);
  });
});

describe('deep links, reload, language', () => {
  it('a card link opened signed out shows the login, then exactly that card; reload keeps it', async () => {
    const { user } = renderApp(GUARANTEE_PATH);
    await screen.findByRole('heading', { name: ru('signIn') });
    expect(path()).toBe(GUARANTEE_PATH);

    await signIn(user);
    await cardHeading(GUARANTEE);
    expect(path()).toBe(GUARANTEE_PATH);

    reload();
    await cardHeading(GUARANTEE);
    expect(path()).toBe(GUARANTEE_PATH);
  });

  it('the same link works in every language: switching keeps the card', async () => {
    const { user } = await signedInAt(GUARANTEE_PATH);
    await cardHeading(GUARANTEE);

    await user.selectOptions(screen.getByRole('combobox', { name: ru('language') }), 'en');
    await cardHeading(GUARANTEE, 'en');
    expect(path()).toBe('/en/topics/renting/cards/instruction-guarantee_options');
    expect(screen.getByRole('link', { name: topicTitle('topic.renting', 'en') })).toBeInTheDocument();
  });

  it('a link without a language, or in another one, opens in the account language', async () => {
    const { user } = await signedInAt('/ru');
    await screen.findByRole('heading', { name: ru('topicsHeading') });
    await user.selectOptions(screen.getByRole('combobox', { name: ru('language') }), 'en'); // account → en
    await screen.findByRole('heading', { name: t('en', 'topicsHeading') });

    cleanup();
    renderApp('/de/topics/renting/cards/instruction-guarantee_options');
    await cardHeading(GUARANTEE, 'en');
    expect(path()).toBe('/en/topics/renting/cards/instruction-guarantee_options');

    cleanup();
    renderApp('/topics/renting/cards/instruction-guarantee_options');
    await cardHeading(GUARANTEE, 'en');
    expect(path()).toBe('/en/topics/renting/cards/instruction-guarantee_options');
  });
});

describe('previous and next', () => {
  it('follow the topic page order, and walk through the topic', async () => {
    const { user } = await signedInAt('/ru/topics/renting');
    await screen.findAllByRole('article');
    const order = screen.getAllByRole('article').map((a) => within(a).getByRole('heading', { level: 3 }).textContent);
    expect(order.length).toBeGreaterThan(2);

    await user.click(screen.getByRole('link', { name: order[0]! }));
    await screen.findByRole('heading', { level: 2, name: order[0]! });
    let nav = within(await screen.findByRole('navigation', { name: ru('cardNavLabel') }));
    expect(nav.queryByRole('link', { name: new RegExp(ru('previousCard')) })).not.toBeInTheDocument();

    await user.click(nav.getByRole('link', { name: new RegExp(ru('nextCard')) }));
    await screen.findByRole('heading', { level: 2, name: order[1]! });
    nav = within(screen.getByRole('navigation', { name: ru('cardNavLabel') }));
    expect(nav.getByRole('link', { name: new RegExp(ru('previousCard')) })).toHaveTextContent(order[0]!);
    expect(nav.getByRole('link', { name: new RegExp(ru('nextCard')) })).toHaveTextContent(order[2]!);

    // Back to the topic through the breadcrumb; its last card has no "next".
    const last = order[order.length - 1]!;
    await user.click(screen.getByRole('link', { name: topicTitle('topic.renting') }));
    await user.click(await screen.findByRole('link', { name: last }));
    await screen.findByRole('heading', { level: 2, name: last });
    nav = within(await screen.findByRole('navigation', { name: ru('cardNavLabel') }));
    expect(nav.queryByRole('link', { name: new RegExp(ru('nextCard')) })).not.toBeInTheDocument();
  });

  it('reuse the topic list already loaded by the topic page', async () => {
    const { user } = await signedInAt('/ru/topics/renting');
    await screen.findAllByRole('article');
    const seen = recordApiRequests();
    await user.click(screen.getByRole('link', { name: cardText(GUARANTEE).title }));
    await screen.findByRole('navigation', { name: ru('cardNavLabel') });
    expect(seen.map((r) => r.path)).toEqual([`/cards/${GUARANTEE}`]);
  });

  it('Q&A: question order, one entry per answer card, titled by the question', async () => {
    // faq_daily_life, public scope: bank_without_cedula (39), mobile_plan (27, and 12 again).
    await signedInAt('/ru/faq/topics/faq_daily_life/cards/faq-bank_without_cedula');
    await cardHeading('card.faq_daily_life.faq.bank_without_cedula');
    const nav = within(await screen.findByRole('navigation', { name: ru('cardNavLabel') }));
    const links = nav.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent(questionText('q.faq_daily_life.q02_mobile_plan'));
    expect(links[0]).toHaveAttribute('href', '/ru/faq/topics/faq_daily_life/cards/faq-mobile_plan');

    cleanup();
    renderApp('/ru/faq/topics/faq_daily_life/cards/faq-mobile_plan');
    await cardHeading('card.faq_daily_life.faq.mobile_plan');
    const back = within(await screen.findByRole('navigation', { name: ru('cardNavLabel') }));
    expect(back.getAllByRole('link')).toHaveLength(1);
    expect(back.getByRole('link', { name: new RegExp(ru('previousCard')) })).toHaveTextContent(
      questionText('q.faq_daily_life.q01_bank_without_cedula'),
    );
  });

  it('are left out when the topic list fails to load', async () => {
    let attempts = 0;
    server.use(
      http.get(api('/topics/:id/cards'), () => {
        attempts += 1;
        return HttpResponse.json({ message: 'down' }, { status: 500 });
      }),
    );
    await signedInAt(GUARANTEE_PATH);
    await cardHeading(GUARANTEE);
    await waitFor(() => expect(attempts).toBe(2)); // the first try + the one retry on 5xx
    await new Promise((r) => setTimeout(r, 20));
    expect(cardNav()).not.toBeInTheDocument();
    expect(screen.getByText(flat(cardText(GUARANTEE).body))).toBeInTheDocument(); // the card itself is fine
  });
});

describe('cards that are not in the public list', () => {
  it('an internal card opens by link, says why it is not listed, and has no previous / next', async () => {
    // Load the topic's (public) list first, so "no previous / next" is not just "not loaded yet".
    const { user, router } = await signedInAt('/ru/topics/residency');
    await screen.findAllByRole('article');
    await act(() => router.navigate('/ru/topics/residency/cards/reference-legal_basis'));
    await cardHeading('card.residency.reference.legal_basis');
    expect(screen.getByRole('note')).toHaveTextContent(ru('hiddenTitle'));
    expect(screen.getByRole('note')).toHaveTextContent(ru('hiddenInternal'));
    expect(screen.getByText(ru('internalBadge'))).toBeInTheDocument();
    expect(cardNav()).not.toBeInTheDocument();

    // With internal cards shown, it is part of the topic list again: previous / next appear.
    await user.click(screen.getByRole('checkbox', { name: ru('showInternal') }));
    expect(await screen.findByRole('navigation', { name: ru('cardNavLabel') })).toBeInTheDocument();
    expect(hiddenNote()).toBeInTheDocument();
  });

  it.each([
    ['/ru/topics/residency/cards/warning-expired_documents', ['hiddenExpertReview'], 'needsExpertNote'],
    ['/ru/topics/banking/cards/community-no_cedula_yet', ['hiddenNeedsReview'], 'needsReviewNote'],
    ['/ru/topics/pets/cards/overview-main', ['hiddenInternal', 'hiddenNeedsReview'], 'needsReviewNote'],
  ] as const)('%s explains why it is hidden', async (url, reasons, caveat) => {
    await signedInAt(url);
    const note = await screen.findByRole('note');
    for (const reason of reasons) expect(note).toHaveTextContent(ru(reason));
    expect(within(screen.getByRole('region', { name: ru('trustTitle') })).getByText(ru(caveat))).toBeInTheDocument();
  });
});

describe('nearly right links are repaired', () => {
  it.each([
    ['trailing full stop (end of a sentence)', `${GUARANTEE_PATH}.`],
    ['trailing bracket and comma', `${GUARANTEE_PATH}),`],
    ['trailing ellipsis', `${GUARANTEE_PATH}%E2%80%A6`],
    ['trailing quotes', `${GUARANTEE_PATH}%22`],
    ['trailing «»', `${GUARANTEE_PATH}%C2%BB`],
    ['trailing space', `${GUARANTEE_PATH}%20`],
    ['trailing slash', `${GUARANTEE_PATH}/`],
    ['capital letters', '/ru/topics/Renting/cards/Instruction-Guarantee_Options'],
    ['the earlier dotted form', '/ru/topics/renting/cards/instruction.guarantee_options'],
    ['dotted form + full stop', '/ru/topics/renting/cards/instruction.guarantee_options.'],
  ])('%s → the card, at its canonical URL', async (_, url) => {
    await signedInAt(url);
    await cardHeading(GUARANTEE);
    expect(path()).toBe(GUARANTEE_PATH);
  });

  it('a Q&A card under /topics moves to /faq/topics (and back)', async () => {
    await signedInAt('/ru/topics/faq_residency/cards/faq-cedula_wait');
    await cardHeading('card.faq_residency.faq.cedula_wait');
    expect(path()).toBe('/ru/faq/topics/faq_residency/cards/faq-cedula_wait');

    cleanup();
    renderApp('/ru/faq/topics/renting/cards/overview-main');
    await cardHeading('card.renting.overview.main');
    expect(path()).toBe('/ru/topics/renting/cards/overview-main');
  });

  it('the redirect replaces the bad URL: Back does not return to it', async () => {
    const { router } = await signedInAt('/ru/topics/renting');
    await screen.findAllByRole('article');
    await act(() => router.navigate(`${GUARANTEE_PATH}.`));
    await cardHeading(GUARANTEE);
    await act(() => router.navigate(-1));
    await screen.findByRole('heading', { level: 2, name: topicTitle('topic.renting') });
    expect(path()).toBe('/ru/topics/renting');
  });
});

describe("a card we don't have", () => {
  const oops = () => screen.findByRole('heading', { level: 2, name: ru('cardNotFoundTitle') });

  it.each([
    ['/ru/topics/renting/cards/warning-does_not_exist', 'an unknown card'],
    ['/ru/topics/renting/cards/overview', 'a card slug without a kind'],
    ['/ru/topics/renting/cards/%D0%BE%D0%B1%D0%B7%D0%BE%D1%80', 'a card slug in another alphabet'],
    ['/ru/topics/no_such_topic/cards/overview-main', 'an unknown topic'],
  ])('%s (%s) → "we don\'t have this card yet"', async (url) => {
    await signedInAt(url);
    expect(await oops()).toBeInTheDocument();
    expect(screen.getByText(ru('cardNotFoundHint'))).toBeInTheDocument();
    expect(screen.queryByText(ru('notFoundTitle'))).not.toBeInTheDocument();
    expect(document.title).toBe(`${ru('cardNotFoundTitle')} — ${ru('appTitle')}`);
    expect(screen.getByRole('link', { name: ru('backToTopics') })).toHaveAttribute('href', '/ru');
  });

  it("suggests the topic's cards, in topic order, and links to the whole topic", async () => {
    const { user } = await signedInAt('/ru/topics/renting');
    const order = (await screen.findAllByRole('article')).map(
      (a) => within(a).getByRole('heading', { level: 3 }).textContent!,
    );
    cleanup();
    renderApp('/ru/topics/renting/cards/warning-does_not_exist');
    await oops();
    const box = (await screen.findByRole('heading', { name: ru('otherCardsInTopic') })).parentElement!;
    expect(within(box).getByText(topicTitle('topic.renting'))).toBeInTheDocument();
    const links = within(box).getAllByRole('link');
    expect(links.slice(0, -1).map((l) => l.textContent)).toEqual(order.slice(0, 5));
    expect(links.at(-1)).toHaveAttribute('href', '/ru/topics/renting');
    expect(links.at(-1)).toHaveTextContent(ru('seeWholeTopic'));

    await user.click(screen.getByRole('link', { name: order[1] }));
    await screen.findByRole('heading', { level: 2, name: order[1] });
  });

  it('also for a card slug beyond repair, as long as the topic is right', async () => {
    await signedInAt('/ru/topics/renting/cards/nonsense');
    await oops();
    expect(await screen.findByRole('heading', { name: ru('otherCardsInTopic') })).toBeInTheDocument();
  });

  it('Q&A: suggests the topic\'s questions and leads back to the Q&A topics', async () => {
    await signedInAt('/ru/faq/topics/faq_daily_life/cards/faq-nothing_here');
    await oops();
    const box = (await screen.findByRole('heading', { name: ru('otherQuestionsInTopic') })).parentElement!;
    expect(within(box).getByRole('link', { name: questionText('q.faq_daily_life.q01_bank_without_cedula') })).toHaveAttribute(
      'href',
      '/ru/faq/topics/faq_daily_life/cards/faq-bank_without_cedula',
    );
    expect(screen.getByRole('link', { name: ru('backToFaqTopics') })).toHaveAttribute('href', '/ru/faq');
    expect(screen.getByRole('searchbox', { name: ru('searchFaqPlaceholder') })).toBeInTheDocument();
  });

  it.each([
    ['/ru/topics/pets/cards/overview-nothing', 'a topic the current scope does not list (pets: internal only)'],
    ['/ru/topics/no_such_topic/cards/overview-main', 'an unknown topic'],
  ])('%s (%s): the popular topics instead of its cards', async (url) => {
    await signedInAt(url);
    await oops();
    const box = (await screen.findByRole('heading', { name: ru('popularTopics') })).parentElement!;
    expect(within(box).getByRole('link', { name: topicTitle('topic.residency') })).toHaveAttribute(
      'href',
      '/ru/topics/residency',
    );
    expect(screen.queryByRole('heading', { name: ru('otherCardsInTopic') })).not.toBeInTheDocument();
  });

  it('searching goes to the search results of the section', async () => {
    const { user } = await signedInAt('/ru/topics/renting/cards/warning-does_not_exist');
    await oops();
    await user.type(screen.getByRole('searchbox', { name: ru('searchPlaceholder') }), 'депозит');
    await user.click(screen.getByRole('button', { name: ru('searchButton') }));
    expect(await screen.findByText(new RegExp(`^\\d+ ${ru('results')}$`))).toBeInTheDocument();
    expect(path()).toBe(`/ru?q=${encodeURIComponent('депозит')}`);
  });

  it('paths the card route does not match keep the general "page not found"', async () => {
    await signedInAt(`${GUARANTEE_PATH}/extra`);
    expect(await screen.findByRole('heading', { name: ru('notFoundTitle') })).toBeInTheDocument();
  });

  it('an API error is shown as such', async () => {
    server.use(http.get(api('/cards/:id'), () => HttpResponse.json({ message: 'boom' }, { status: 500 })));
    await signedInAt(GUARANTEE_PATH);
    expect(await screen.findByText('API 500: boom', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.queryByText(ru('cardNotFoundTitle'))).not.toBeInTheDocument();
  });
});

describe('share', () => {
  it('copies the link to this card, in the current language', async () => {
    const { user } = await signedInAt(GUARANTEE_PATH);
    await cardHeading(GUARANTEE);
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    await user.click(screen.getByRole('button', { name: ru('share') }));
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}${GUARANTEE_PATH}`);
    expect(screen.getByRole('status')).toHaveTextContent(ru('linkCopied'));
  });
});
