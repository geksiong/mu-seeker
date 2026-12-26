/* Checks the site's own content: every link leads somewhere, and nothing is left over from editing. */
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { PARTS } from '../../src/scripts/what-remains';

const read = (path: string) => readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8');
const data = (name: string): any[] => parse(read(`data/${name}.yaml`));
const ids = (name: string) => data(name).map(e => e.id);
const articles = readdirSync(new URL('../../src/content/library', import.meta.url)).map(file => {
  const [, front, body] = read(`content/library/${file}`).split(/^---$/m);
  return { id: file.replace('.md', ''), body, ...parse(front) };
});
const pages = new Set(['/', '/about/', '/zen/', '/trace/', '/compare/', '/journal/', '/library/', '/library/short-path/', '/inquire/', '/sit/', '/sit/chant/', '/sit/everyday/', '/sit/rounds/', '/sit/month/',
  ...articles.map(a => `/library/${a.id}/`), ...ids('experiments').map(i => `/inquire/${i}/`), ...ids('sits').map(i => `/sit/${i}/`)]);
/* Links may also point at a section of an article, by its heading. */
for (const { id, body } of articles) for (const [, heading] of body.matchAll(/^##+ (.+)$/gm))
  pages.add(`/library/${id}/#${heading.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/ /g, '-')}`);

describe('articles', () => {
  it.each(articles)('$id links only to pages that exist', ({ body, read }) => {
    const links = [...body.matchAll(/\]\((\/[^)]*)\)/g)].map(m => m[1]).concat(read.map((r: any) => r.url).filter((u?: string) => u?.startsWith('/')));
    expect(links.filter((l: string) => !pages.has(l))).toEqual([]);
  });
  it.each(articles)('$id suggests other articles to read next', ({ id, next }) => {
    expect(next.filter((n: string) => n === id || !articles.some(a => a.id === n))).toEqual([]);
  });
  it('have an order of their own', () => expect(new Set(articles.map(a => a.order)).size).toBe(articles.length));
});

describe('data', () => {
  it.each(['experiments', 'koans', 'sits', 'lineage', 'traditions', 'questions', 'influences', 'verse', 'teachings', 'branches', 'parts', 'modern', 'chants', 'everyday', 'month', 'shelfpath'])('%s has unique ids', name => {
    expect(new Set(ids(name)).size).toBe(data(name).length);
  });
  it('lists ancestors before their descendants', () => {
    const seen = new Set();
    for (const { id, from } of data('lineage')) { from.forEach((f: string) => expect(seen, `${id} from ${f}`).toContain(f)); seen.add(id); }
  });
  it('answers every question for every tradition', () => data('questions').forEach(q => expect(Object.keys(q.answers).sort()).toEqual(ids('traditions').sort())));
  it('names the same removable parts as the code', () => expect(ids('parts')).toEqual(PARTS));
  it('has no sit named after another page', () => ['chant', 'everyday', 'rounds', 'month'].forEach(i => expect(ids('sits')).not.toContain(i)));
  it('has no article named after the short path', () => expect(articles.map(a => a.id)).not.toContain('short-path'));
  it('gives each stop on the short path one thing to do', () => data('shelfpath').forEach(s => expect([s.sit, s.experiment].filter(Boolean), s.id).toHaveLength(1)));
  it('asks in the first month only for lengths that are offered', () => {
    for (const m of data('month')) for (const s of m.sits) expect([3, 5, 10, 15, 20, 30, 45], `${m.id} ${s.sit}`).toContain(s.minutes);
  });
  it('uses {koan} only in the koan sit', () => data('sits').forEach(s => expect(JSON.stringify(s.lines).includes('{koan}')).toBe(s.koan)));
});
