// Security headers in a real browser, served by `vite preview` from the generated dist/_headers
// (the file Cloudflare Pages / Netlify would serve; other hosts get the same values configured): the app works under the strict CSP, and the CSP
// stops a `javascript:` link even if one ever got past <ExternalLink>.
import { expect, test, type Page } from '@playwright/test';
import { ru, startSignedIn } from './helpers';

/** Collect CSP violations from the start of every page load. */
async function recordViolations(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { cspViolations: string[] };
    w.cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      w.cspViolations.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
  return () => page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations);
}

test('every page comes with a strict CSP and the other security headers', async ({ page }) => {
  const response = await page.goto('/ru/topics/renting/cards/overview-main');
  const headers = response!.headers();
  const csp = headers['content-security-policy'];
  expect(csp).toContain("script-src 'self'");
  expect(csp).not.toContain('unsafe-inline');
  expect(csp).not.toContain('unsafe-eval');
  expect(csp).toContain("object-src 'none'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['x-frame-options']).toBe('DENY');
});

test('the whole app runs under the CSP without a single violation', async ({ page }) => {
  const violations = await recordViolations(page);
  await startSignedIn(page, '/ru/topics/renting');
  await page.getByRole('link', { name: 'Варианты гарантии для аренды' }).click();
  await expect(page.getByRole('region', { name: ru('resourcesLabel') })).toBeVisible();
  await page.getByRole('link', { name: ru('navFaq') }).click();
  await expect(page.getByRole('heading', { name: ru('mostAsked') })).toBeVisible();
  await page.goto('/ru/topics/renting/cards/warning-does_not_exist');
  await expect(page.getByRole('heading', { name: ru('otherCardsInTopic') })).toBeVisible();
  expect(await violations()).toEqual([]);
});

test('a javascript: link that reached the page is refused by the browser', async ({ page }) => {
  const violations = await recordViolations(page);
  await startSignedIn(page, '/ru/topics/renting/cards/instruction-guarantee_options');
  // Simulate a link that slipped past every check, and click it like a user would.
  await page.evaluate(() => {
    const a = document.createElement('a');
    a.href = 'javascript:window.pwned = true';
    a.textContent = 'Official site';
    a.id = 'evil';
    document.querySelector('main')!.append(a);
  });
  await page.locator('#evil').click();
  await expect.poll(violations).toContainEqual(expect.stringMatching(/^script-src(-elem)? inline$/));
  expect(await page.evaluate(() => (window as unknown as { pwned?: boolean }).pwned)).toBeUndefined();
});
