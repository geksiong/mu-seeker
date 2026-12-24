import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { plain, sections } from '../../src/lib/plain';
import { aliases, distance, excerpt, fold, mark, searcher, terms, type Doc } from '../../src/lib/search';

const doc = (title: string, summary = '', text = '', heading = ''): Doc => ({ kind: 'Article', title, url: title, summary, passages: text ? [{ heading, url: `${title}#1`, text }] : [] });
const docs = [
  doc('Dōgen and the Genjōkōan', 'On self, practice and firewood.', 'He came home from China with empty hands.'),
  doc('Wabi-sabi', 'Worn-out bowls.', 'Rikyū chose a plain room. Much of it is music to nobody.'),
  doc('Zhaozhou’s dog', 'A monk asks a question.', 'Zhaozhou said: Mu.'),
  doc('Mantras and dharanis', 'What they are for.', 'The Heart Sutra ends with a mantra. 色不異空'),
  doc('Huineng', 'The sixth ancestor.', 'He heard a sutra and his heart opened.')
];
const find = searcher(docs), titles = (q: string) => find(q).results.map(r => r.doc.title);

describe('search', () => {
  it('ignores accents and case', () => { expect(fold('Rikyū Đạo')).toBe('rikyu dao'); expect(titles('DOGEN')).toEqual([docs[0].title]); });
  it('finds hyphenated words however they are typed', () => ['wabi-sabi', 'wabisabi', 'wabi sabi', 'sabi'].forEach(q => expect(titles(q)).toEqual(['Wabi-sabi'])));
  it('matches from the start of a word, but short words in full', () => { expect(titles('firew')).toEqual([docs[0].title]); expect(titles('mu')).toEqual(['Zhaozhou’s dog']); expect(titles('wood')).toEqual([]); });
  it('needs every word that carries meaning', () => { expect(titles('what is the mantra for?')).toEqual(['Mantras and dharanis']); expect(titles('mantra bowls')).toEqual([]); });
  it('puts an exact phrase before scattered words', () => expect(titles('heart sutra')).toEqual(['Mantras and dharanis', 'Huineng']));
  it('puts a page with that very title first', () => expect(searcher([doc('Zen and tea', 'Zen, what is it?', 'Zen zen zen.'), doc('What is Zen?')])('what is zen').results[0].doc.title).toBe('What is Zen?'));
  it('knows other spellings', () => { expect(titles('Jōshū')).toEqual(['Zhaozhou’s dog']); expect(titles('hui neng')).toEqual(['Huineng']); expect(terms('lao tzu')).toEqual([['laotzu', 'laozi']]); });
  it('finds Chinese characters', () => expect(titles('不異')).toEqual(['Mantras and dharanis']));
  it('mends a slip and says so', () => expect(find('dharnis')).toMatchObject({ instead: 'dharani', results: [{ doc: { title: 'Mantras and dharanis' } }] }));
  it('gives nothing for nothing', () => ['', '  ', '?!', 'xylophone'].forEach(q => expect(titles(q)).toEqual([])));
  it('counts a swap as one slip', () => expect([distance('rinzia', 'rinzai'), distance('zen', 'zen'), distance('', 'abc')]).toEqual([1, 0, 3]));
  it('marks words without losing any text', () => {
    const text = 'Dōgen sat. “Dōgen!”', pieces = mark(text, terms('dogen'));
    expect(pieces.map(p => p.text).join('')).toBe(text);
    expect(pieces.filter(p => p.found)).toHaveLength(2);
  });
  it('cuts an excerpt around the words', () => {
    const cut = excerpt(`${'before '.repeat(60)}the lantern ${'after '.repeat(60)}`, terms('lantern'));
    expect(cut).toContain('lantern'); expect(cut.length).toBeLessThan(180); expect(cut).toMatch(/^… .* …$/);
  });
});

describe('the text that is searched', () => {
  it('loses its markup', () => expect(plain('> *Form* is\\\n> [empty](/x/).\n\n- **one**\n1. two <span lang="zh">色</span>')).toBe('Form is empty. one two 色'));
  it('gets the same quotation marks as the articles', () => expect(plain('He said, "It\'s *here*."')).toBe('He said, “It’s here.”'));
  it('is paired with its headings', () => expect(sections('Lead.\n\n## A\n\nOne.\n\n### B\n\nTwo.', [{ slug: 'a', text: 'A' }, { slug: 'b', text: 'B' }]).map(s => `${s.slug}:${s.text}`)).toEqual([':Lead.', 'a:One.', 'b:Two.']));
  it('contains every name that another spelling leads to', () => {
    const root = new URL('../../src/', import.meta.url);
    const text = fold(['content/library', 'data'].flatMap(d => readdirSync(new URL(d, root)).map(f => readFileSync(new URL(`${d}/${f}`, root), 'utf8'))).join(' ')).replace(/-/g, '');
    expect([...new Set(Object.values(aliases).flatMap(a => a.split(' ')))].filter(name => !text.includes(name))).toEqual([]);
  });
});
