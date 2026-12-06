import { describe, expect, it } from 'vitest';
import { cards, topics } from '../mocks/fixtures';
import {
  cardIdFromSlugs,
  cardLocation,
  cardPath,
  homePath,
  isLocale,
  repairCardId,
  splitLang,
  swapLang,
  topicIdFromSlug,
  topicPath,
  topicSlug,
} from './paths';

describe('topic slugs', () => {
  it('round-trips every fixture topic id', () => {
    for (const { topic_id } of topics) {
      expect(topicIdFromSlug(topicSlug(topic_id))).toBe(topic_id);
    }
  });

  it('drops the topic. prefix', () => {
    expect(topicSlug('topic.residency_cedula_immigration')).toBe('residency_cedula_immigration');
    expect(topicSlug('topic.faq_daily_life')).toBe('faq_daily_life');
  });

  it.each([undefined, '', 'Renting', 'a/b', '..', 'a b', 'topic.renting', 'a-b', 'x%2Fy', 'ü'])(
    'rejects %j',
    (slug) => {
      expect(topicIdFromSlug(slug)).toBeNull();
    },
  );
});

describe('path builders', () => {
  it('builds section homes', () => {
    expect(homePath('ru')).toBe('/ru');
    expect(homePath('en', 'faq')).toBe('/en/faq');
    expect(homePath('de', 'kb', 'cédula & co')).toBe('/de?q=c%C3%A9dula+%26+co');
  });

  it('puts Q&A topics under /faq', () => {
    expect(topicPath('ru', 'topic.renting')).toBe('/ru/topics/renting');
    expect(topicPath('es', 'topic.faq_residency')).toBe('/es/faq/topics/faq_residency');
    expect(topicPath('pt', 'topic.renting', 'garantia')).toBe('/pt/topics/renting?q=garantia');
  });
});

describe('card paths', () => {
  it('put a card under its topic; Q&A cards under /faq', () => {
    expect(cardPath('ru', 'card.renting.overview.main')).toBe('/ru/topics/renting/cards/overview-main');
    expect(cardPath('en', 'card.residency.advice.40')).toBe('/en/topics/residency/cards/advice-40');
    expect(cardPath('es', 'card.faq_residency.faq.cedula_wait')).toBe(
      '/es/faq/topics/faq_residency/cards/faq-cedula_wait',
    );
  });

  it('never contain a dot (static hosts take a dotted last segment for a file)', () => {
    for (const { card_id } of cards) expect(cardPath('ru', card_id)).not.toContain('.');
  });

  it('split a card id into topic and card slug', () => {
    expect(cardLocation('card.renting.overview.main')).toEqual({ topicId: 'topic.renting', cardSlug: 'overview-main' });
  });

  it('round-trip every fixture card id through its path', () => {
    for (const { card_id, topic_id } of cards) {
      const path = cardPath('ru', card_id)!;
      const [, topicSlugParam, cardSlug] = /\/topics\/([^/]+)\/cards\/([^/]+)$/.exec(path)!;
      expect(cardIdFromSlugs(topicSlugParam, cardSlug)).toBe(card_id);
      expect(topicIdFromSlug(topicSlugParam)).toBe(topic_id);
    }
  });

  it.each(['', 'card', 'card.renting', 'card.renting.overview', 'topic.renting.a.b', 'card.Renting.a.b', 'card.a/b.c.d', 'card.a.b-c.d'])(
    'has no page for the id %j',
    (id) => {
      expect(cardPath('ru', id)).toBeNull();
      expect(cardLocation(id)).toBeNull();
    },
  );

  it.each([
    ['renting', undefined],
    [undefined, 'overview-main'],
    ['renting', ''],
    ['renting', 'overview'],
    ['renting', 'overview.main'],
    ['renting', 'Overview-main'],
    ['renting', 'overview--main'],
    ['renting', '-overview'],
    ['renting', 'overview-main-'],
    ['renting', 'overview-main.'],
    ['renting', 'a%2Fb-c'],
    ['Renting', 'overview-main'],
    ['topic.renting', 'overview-main'],
  ])('only the canonical form is exact: rejects topic %j + card %j', (topicSlugParam, cardSlug) => {
    expect(cardIdFromSlugs(topicSlugParam, cardSlug)).toBeNull();
  });

  it('swapping the language keeps the card', () => {
    expect(swapLang({ pathname: '/ru/topics/renting/cards/overview-main' }, 'de')).toBe(
      '/de/topics/renting/cards/overview-main',
    );
  });
});

describe('repairing nearly right card URLs', () => {
  const MAIN = 'card.renting.overview.main';

  it.each([
    ['overview-main', MAIN],
    ['overview-main.', MAIN],
    ['overview-main...', MAIN],
    ['overview-main),', MAIN],
    ['overview-main!?', MAIN],
    ['overview-main;:', MAIN],
    ['overview-main"', MAIN],
    ["overview-main'", MAIN],
    ['overview-main»', MAIN],
    ['overview-main”', MAIN],
    ['overview-main…', MAIN],
    ['overview-main]', MAIN],
    ['overview-main>', MAIN],
    ['overview-main*', MAIN],
    ['overview-main ', MAIN],
    ['Overview-Main', MAIN],
    ['overview.main', MAIN],
    ['OVERVIEW.MAIN.', MAIN],
  ])('%j → %s', (cardSlug, id) => {
    expect(repairCardId('renting', cardSlug)).toBe(id);
  });

  it('fixes the topic slug case too', () => {
    expect(repairCardId('Renting', 'overview-main')).toBe(MAIN);
  });

  it.each([
    ['renting', 'overview'],
    ['renting', 'overview-'],
    ['renting', 'обзор-main'],
    ['renting', 'overview-ma in'],
    ['renting', '(overview-main'],
    ['rent ing', 'overview-main'],
    [undefined, 'overview-main'],
    ['renting', undefined],
  ])('gives up on topic %j + card %j', (topicSlugParam, cardSlug) => {
    expect(repairCardId(topicSlugParam, cardSlug)).toBeNull();
  });
});

describe('language prefix', () => {
  it('recognises only supported locales', () => {
    expect(['ru', 'en', 'es', 'de', 'pt'].every(isLocale)).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale('EN')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it('splits the prefix from the rest', () => {
    expect(splitLang('/ru')).toEqual({ lang: 'ru', rest: '' });
    expect(splitLang('/ru/')).toEqual({ lang: 'ru', rest: '/' });
    expect(splitLang('/en/faq/topics/faq_residency')).toEqual({ lang: 'en', rest: '/faq/topics/faq_residency' });
    expect(splitLang('/')).toEqual({ lang: null, rest: '' });
    expect(splitLang('/topics/renting')).toEqual({ lang: null, rest: '/topics/renting' });
    expect(splitLang('/fr/topics')).toEqual({ lang: null, rest: '/fr/topics' });
  });

  it('swaps the language and keeps path, query and hash', () => {
    expect(swapLang({ pathname: '/ru/topics/renting', search: '?q=x', hash: '#top' }, 'en')).toBe(
      '/en/topics/renting?q=x#top',
    );
    expect(swapLang({ pathname: '/ru' }, 'de')).toBe('/de');
    expect(swapLang({ pathname: '/topics/renting' }, 'pt')).toBe('/pt/topics/renting');
    expect(swapLang({ pathname: '/' }, 'es')).toBe('/es');
  });
});
