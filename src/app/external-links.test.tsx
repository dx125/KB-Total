// Untrusted resource URLs from the API, through the whole app: on the card page and in the
// related-context panel of a topic page, only safe http(s) links are rendered as links.
import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { t } from '../i18n';
import type { CardDetail, ResourceRef } from '../lib/api';
import { api } from '../test/api-url';
import { renderApp, signIn } from '../test/app';
import { cardText } from '../test/fixtures';
import { server } from '../test/server';

const ru = (key: Parameters<typeof t>[1]) => t('ru', key);
const GUARANTEE = 'card.renting.instruction.guarantee_options';

const resource = (name: string, url: string | null): ResourceRef => ({ name, url, type: 'website', description: null });

/** What a poisoned dataset could hold: script URLs (incl. obfuscated), other schemes, phishing. */
const HOSTILE: ResourceRef[] = [
  resource('Script', 'javascript:alert(document.cookie)'),
  resource('Obfuscated script', '\tjava\nscript:alert(1)'),
  resource('Script with a host', 'javascript://gub.uy/%0aalert(1)'), // "//gub.uy/" is a JS comment
  resource('Data page', 'data:text/html,<script>alert(1)</script>'),
  resource('Protocol-relative', '//evil.example/login'),
  resource('Credentials trick', 'https://gub.uy@evil.example/'),
  resource('Local network', 'http://192.168.0.1/'),
];
const GOOD = resource('Official portal', 'https://www.gub.uy/tramites');

/** GET /cards/:id answers with the guarantee card (ru text), carrying the given resources. */
function serveGuaranteeWith(resources: ResourceRef[]) {
  const text = cardText(GUARANTEE);
  const card: CardDetail = {
    card_id: GUARANTEE,
    topic_id: 'topic.renting',
    topic_title: 'Аренда жилья',
    card_type: 'how_to',
    status: 'active',
    visibility: 'public',
    title: text.title,
    short_body: text.short_body,
    body: text.body,
    confidence: 'medium_high',
    staleness_risk: 'medium',
    needs_review: false,
    sensitivity_tags: null,
    quality_score: 0.86,
    alignment_score: 0.8,
    last_updated: '2026-07-25T00:00:00Z',
    content_category: 'instruction',
    sensitivity_level: 'normal',
    confidence_score: 0.8,
    last_confirmed_date: '2026-07-25',
    stale_after_days: 180,
    source_stats: null,
    keywords: [],
    subtopics: [],
    glossary: [],
    entities: [],
    resources,
  };
  server.use(http.get(api(`/cards/${GUARANTEE}`), () => HttpResponse.json({ locale: 'ru', card })));
}

/** Every link on the page points into the app or to an http(s) URL. */
function expectOnlySafeHrefs() {
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href')!;
    expect(href.startsWith('/') && !href.startsWith('//') ? 'in-app' : new URL(href).protocol).toMatch(
      /^(in-app|https?:)$/,
    );
  }
}

function expectRendered(scope: HTMLElement) {
  for (const { name } of HOSTILE) {
    expect(within(scope).getByText(name!)).toBeInTheDocument(); // still shown, as plain text
    expect(within(scope).queryByRole('link', { name: name! })).not.toBeInTheDocument();
  }
  const good = within(scope).getByRole('link', { name: GOOD.name! });
  expect(good).toHaveAttribute('href', 'https://www.gub.uy/tramites');
  expect(good).toHaveAttribute('target', '_blank');
  expect(good).toHaveAttribute('rel', 'noopener noreferrer');
  expect(within(scope).getByText('· gub.uy')).toBeInTheDocument(); // where it really goes
  expectOnlySafeHrefs();
}

describe('untrusted resource URLs', () => {
  it('card page: unsafe URLs are shown as text, not links', async () => {
    serveGuaranteeWith([...HOSTILE, GOOD]);
    const { user } = renderApp('/ru/topics/renting/cards/instruction-guarantee_options');
    await signIn(user);
    expectRendered(await screen.findByRole('region', { name: ru('resourcesLabel') }));
  });

  it('related-context panel on a topic page: the same', async () => {
    serveGuaranteeWith([...HOSTILE, GOOD]);
    const { user } = renderApp('/ru/topics/renting');
    await signIn(user);
    const card = (await screen.findByRole('heading', { name: cardText(GUARANTEE).title })).closest('article')!;
    await user.click(within(card as HTMLElement).getByRole('button', { name: new RegExp(ru('relatedInfo')) }));
    await within(card as HTMLElement).findByText(GOOD.name!);
    expectRendered(card as HTMLElement);
  });
});
