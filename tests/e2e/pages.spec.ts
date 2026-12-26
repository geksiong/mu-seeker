import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const library = readdirSync('src/content/library').map(f => `/library/${f.replace('.md', '')}/`);
const pages = ['/', '/about/', '/begin/', '/zen/', '/trace/', '/compare/', '/journal/', '/search/', '/library/', '/library/short-path/', '/inquire/', '/sit/', ...library,
  ...['self', 'stream', 'arrow', 'anger', 'tea', 'choose', 'koan'].map(i => `/inquire/${i}/`), ...['count', 'follow', 'who', 'koan', 'butter', 'goodwill', 'just', 'walk', 'timer', 'chant', 'everyday', 'rounds', 'month'].map(i => `/sit/${i}/`)];

test.beforeEach(({ context }) => context.addInitScript(() => localStorage.setItem('seeker.seen', 'true')));

for (const width of [320, 1000]) {
  test(`every page fits and runs cleanly at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    const problems: string[] = [], links = new Set<string>();
    page.on('pageerror', e => problems.push(`${page.url()} ${e}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`${page.url()} ${m.text()}`); });
    await page.setViewportSize({ width, height: 700 });
    for (const path of pages) {
      expect((await page.goto(path))!.status(), path).toBe(200);
      const found = await page.evaluate(() => {
        document.querySelectorAll('details').forEach(d => { d.open = true; });
        return {
          wide: document.documentElement.scrollWidth - innerWidth,
          stray: /undefined|\[object|NaN|\{koan\}/.test(document.querySelector('main')!.innerText),
          headings: document.querySelectorAll('h1').length,
          links: [...document.querySelectorAll('a')].map(a => a.href).filter(h => h.startsWith(location.origin)),
          unmarked: [...document.querySelectorAll<HTMLAnchorElement>('a[href^=http]')].filter(a => !a.querySelector('.leaves') || a.target !== '_blank').length
        };
      });
      expect(found, path).toMatchObject({ stray: false, headings: 1, unmarked: 0 });
      expect(found.wide, path).toBeLessThanOrEqual(0);
      found.links.forEach(l => links.add(l.split('#')[0]));
    }
    for (const link of links) expect((await page.request.get(link)).status(), link).toBe(200);
    expect(problems).toEqual([]);
  });
}

test('an article can be read without JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/library/heart/');
  await expect(page.locator('article')).toContainText('Form itself is emptiness');
});
