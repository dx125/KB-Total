// The "Oops" pages for an unknown path and an unknown topic (unknown cards: card-page.test.tsx).
import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { t } from '../i18n';
import { api } from '../test/api-url';
import { renderApp, signIn } from '../test/app';
import { topicTitle } from '../test/fixtures';
import { server } from '../test/server';

const ru = (key: Parameters<typeof t>[1]) => t('ru', key);
const path = () => window.location.pathname + window.location.search;

async function signedInAt(url: string) {
  const app = renderApp(url);
  await signIn(app.user);
  return app;
}

/** Titles of the suggested topics, in order. */
async function popularTopics() {
  const box = (await screen.findByRole('heading', { name: ru('popularTopics') })).parentElement!;
  return within(box)
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')]);
}

describe('an unknown page', () => {
  it('says so kindly, in the tab title too, and leads on: search, popular topics, all topics', async () => {
    await signedInAt('/ru/nothing/here');
    expect(await screen.findByRole('heading', { level: 2, name: ru('notFoundTitle') })).toBeInTheDocument();
    expect(screen.getByText(ru('notFoundHint'))).toBeInTheDocument();
    expect(document.title).toBe(`${ru('notFoundTitle')} — ${ru('appTitle')}`);
    expect(screen.getByRole('searchbox', { name: ru('searchPlaceholder') })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: ru('backToTopics') })).toHaveAttribute('href', '/ru');

    // The knowledge-base topics of the current scope, biggest first (no Q&A topics).
    expect(await popularTopics()).toEqual([
      [topicTitle('topic.renting'), '/ru/topics/renting'],
      [topicTitle('topic.residency'), '/ru/topics/residency'],
      [topicTitle('topic.banking'), '/ru/topics/banking'],
      [topicTitle('topic.healthcare'), '/ru/topics/healthcare'],
      [topicTitle('topic.transport'), '/ru/topics/transport'],
    ]);
  });

  it('searching opens the search results', async () => {
    const { user } = await signedInAt('/ru/nothing/here');
    await user.type(await screen.findByRole('searchbox', { name: ru('searchPlaceholder') }), 'депозит');
    await user.click(screen.getByRole('button', { name: ru('searchButton') }));
    expect(await screen.findByText(new RegExp(`^\\d+ ${ru('results')}$`))).toBeInTheDocument();
    expect(path()).toBe(`/ru?q=${encodeURIComponent('депозит')}`);
  });

  it('an empty search just goes to the topics', async () => {
    const { user } = await signedInAt('/ru/nothing/here');
    await user.click(await screen.findByRole('button', { name: ru('searchButton') }));
    expect(await screen.findByRole('heading', { name: ru('topicsHeading') })).toBeInTheDocument();
    expect(path()).toBe('/ru');
  });

  it('in Q&A: Q&A topics, Q&A search, back to the Q&A topics', async () => {
    const { user } = await signedInAt('/ru/faq/nothing');
    await screen.findByRole('heading', { name: ru('notFoundTitle') });
    expect(screen.getByRole('link', { name: ru('navFaq') })).toHaveAttribute('aria-current', 'page');
    const suggested = await popularTopics();
    expect(suggested.map(([, href]) => href).sort()).toEqual([
      '/ru/faq/topics/faq_daily_life',
      '/ru/faq/topics/faq_residency',
    ]);
    expect(screen.getByRole('link', { name: ru('backToFaqTopics') })).toHaveAttribute('href', '/ru/faq');

    await user.type(screen.getByRole('searchbox', { name: ru('searchFaqPlaceholder') }), 'cédula');
    await user.click(screen.getByRole('button', { name: ru('searchButton') }));
    await screen.findByText(new RegExp(`^\\d+ ${ru('results')}$`));
    expect(path()).toBe(`/ru/faq?q=${encodeURIComponent('cédula')}`);
  });

  it('works without suggestions when the topics cannot be loaded', async () => {
    server.use(http.get(api('/topics'), () => HttpResponse.json({ message: 'down' }, { status: 500 })));
    await signedInAt('/ru/nothing/here');
    expect(await screen.findByRole('heading', { name: ru('notFoundTitle') })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: ru('searchPlaceholder') })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: ru('popularTopics') })).not.toBeInTheDocument();
  });

  it('switching language keeps the address and translates the page', async () => {
    const { user } = await signedInAt('/ru/nothing/here');
    await screen.findByRole('heading', { name: ru('notFoundTitle') });
    await user.selectOptions(screen.getByRole('combobox', { name: ru('language') }), 'en');
    expect(await screen.findByRole('heading', { name: t('en', 'notFoundTitle') })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: t('en', 'popularTopics') })).toBeInTheDocument();
    expect(path()).toBe('/en/nothing/here');
  });
});

describe('an unknown topic', () => {
  it.each(['/ru/topics/does_not_exist', '/ru/topics/Bad-Slug'])(
    '%s: "we don\'t have this topic yet", with the popular topics',
    async (url) => {
      await signedInAt(url);
      expect(await screen.findByRole('heading', { level: 2, name: ru('topicNotFoundTitle') })).toBeInTheDocument();
      expect(screen.getByText(ru('topicNotFoundHint'))).toBeInTheDocument();
      expect(document.title).toBe(`${ru('topicNotFoundTitle')} — ${ru('appTitle')}`);
      expect((await popularTopics()).length).toBe(5);
    },
  );

  it('a Q&A topic we don\'t have suggests Q&A topics', async () => {
    await signedInAt('/ru/faq/topics/faq_nothing');
    await screen.findByRole('heading', { name: ru('topicNotFoundTitle') });
    expect((await popularTopics()).every(([, href]) => href!.startsWith('/ru/faq/topics/'))).toBe(true);
  });
});
