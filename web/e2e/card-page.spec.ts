// A card's own page in a real browser (mock mode): open it from a topic, reload, move to the
// next card, deep link through the login, and share it (copy on desktop, share sheet on phones).
import { expect, test } from '@playwright/test';
import { ru, signIn, startSignedIn } from './helpers';

const GUARANTEE = '/ru/topics/renting/cards/instruction-guarantee_options';
const GUARANTEE_TITLE = 'Варианты гарантии для аренды';

test('topic → card page; reload keeps it; next card; back returns', async ({ page }) => {
  await startSignedIn(page, '/ru/topics/renting');
  await page.getByRole('link', { name: GUARANTEE_TITLE }).click();
  await expect(page).toHaveURL(new RegExp(`${GUARANTEE}$`));
  await expect(page.getByRole('heading', { level: 2, name: GUARANTEE_TITLE })).toBeVisible();
  await expect(page.getByRole('region', { name: ru('trustTitle') })).toBeVisible();
  await expect(page).toHaveTitle(new RegExp(`^${GUARANTEE_TITLE}`));

  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: GUARANTEE_TITLE })).toBeVisible();

  const nav = page.getByRole('navigation', { name: ru('cardNavLabel') });
  await nav.getByRole('link', { name: new RegExp(ru('nextCard')) }).click();
  await expect(page).toHaveURL(/\/ru\/topics\/renting\/cards\/[a-z0-9_-]+$/);
  await expect(page).not.toHaveURL(new RegExp(`${GUARANTEE}$`));
  await expect(nav.getByRole('link', { name: new RegExp(`${ru('previousCard')}.*${GUARANTEE_TITLE}`) })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('heading', { level: 2, name: GUARANTEE_TITLE })).toBeVisible();
});

test('a shared card link → login → that card', async ({ page }) => {
  await page.goto(GUARANTEE);
  await signIn(page);
  await expect(page.getByRole('heading', { level: 2, name: GUARANTEE_TITLE })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${GUARANTEE}$`));
});

test('a link pasted with a full stop after it (and the old dotted form) opens the card', async ({ page }) => {
  await startSignedIn(page, `${GUARANTEE}.`);
  await expect(page.getByRole('heading', { level: 2, name: GUARANTEE_TITLE })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${GUARANTEE}$`));

  await page.goto('/ru/topics/renting/cards/instruction.guarantee_options');
  await expect(page.getByRole('heading', { level: 2, name: GUARANTEE_TITLE })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${GUARANTEE}$`));
});

test("a card we don't have: suggestions and search", async ({ page }) => {
  await startSignedIn(page, '/ru/topics/renting/cards/warning-does_not_exist');
  await expect(page.getByRole('heading', { level: 2, name: ru('cardNotFoundTitle') })).toBeVisible();
  await expect(page.getByRole('heading', { name: ru('otherCardsInTopic') })).toBeVisible();
  await page.getByRole('searchbox', { name: ru('searchPlaceholder') }).fill('депозит');
  await page.getByRole('button', { name: ru('searchButton') }).click();
  await expect(page).toHaveURL(/\/ru\?q=/);
  await expect(page.getByText(new RegExp(`^\\d+ ${ru('results')}$`))).toBeVisible();
});

test('Q&A: the link next to a question opens its answer card', async ({ page }) => {
  await startSignedIn(page, '/ru/faq');
  await page.getByRole('link', { name: new RegExp(`^${ru('openCard')}: Сколько ждать cédula\\?`) }).click();
  await expect(page).toHaveURL(/\/ru\/faq\/topics\/faq_residency\/cards\/faq-cedula_wait$/);
  await expect(page.getByRole('navigation', { name: ru('breadcrumbLabel') })).toBeVisible();
});

test('share copies the link when there is no share sheet', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    delete (Navigator.prototype as { share?: unknown }).share;
  });
  await startSignedIn(page, GUARANTEE);
  await page.getByRole('button', { name: ru('share') }).click();
  await expect(page.getByRole('status')).toHaveText(ru('linkCopied'));
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL(GUARANTEE, page.url()).href);
});

test('share opens the share sheet on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phones only');
  await page.addInitScript(() => {
    const w = window as unknown as { shared: ShareData[] };
    w.shared = [];
    Object.defineProperty(Navigator.prototype, 'share', {
      configurable: true,
      value: (data: ShareData) => {
        w.shared.push(data);
        return Promise.resolve();
      },
    });
  });
  await startSignedIn(page, GUARANTEE);
  await page.getByRole('button', { name: ru('share') }).click();
  const shared = await page.evaluate(() => (window as unknown as { shared: ShareData[] }).shared);
  expect(shared).toEqual([{ title: GUARANTEE_TITLE, url: new URL(GUARANTEE, page.url()).href }]);
});
