/* Finds pages in the site's own index (src/pages/search.json.ts). Runs in the browser, so what people type stays on their device. */
export interface Passage { heading: string; url: string; text: string }
export interface Doc { kind: string; title: string; url: string; summary: string; passages: Passage[] }

/* Other spellings and words, and what this site calls the same thing. Written without accents, spaces or hyphens. */
export const aliases: Record<string, string> = {
  joshu: 'zhaozhou', kanzan: 'hanshan', jittoku: 'shide', shiwu: 'stonehouse', chaochou: 'zhaozhou', eno: 'huineng', linchi: 'linji', baso: 'mazu', matsu: 'mazu', hyakujo: 'baizhang', paichang: 'baizhang',
  obaku: 'huangbo', huangpo: 'huangbo', unmon: 'yunmen', tozan: 'dongshan', nansen: 'nanquan', eka: 'huike', daruma: 'bodhidharma', mumonkan: 'gateless',
  laotzu: 'laozi', laotse: 'laozi', chuangtzu: 'zhuangzi', tao: 'dao taoism', taoteching: 'daodejing', sunyata: 'emptiness', anatta: 'nonself', anatman: 'nonself',
  kannon: 'avalokiteshvara', guanyin: 'avalokiteshvara', kuanyin: 'avalokiteshvara', amida: 'amitabha', nibbana: 'nirvana',
  reincarnation: 'rebirth', enlightenment: 'awakening', satori: 'awakening', selfless: 'nonself'
};
const small = new Set('a an and are as at be by can do does for from how i in is it its my of on or so that the this to was what when where who why with you'.split(' '));

/** Lower case, without accents. */
export const fold = (s: string) => /^[a-z0-9]*$/.test(s) ? s : s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
/* A word may contain hyphens. Every Chinese character counts as a word. */
const word = /\p{Script=Han}|(?:(?!\p{Script=Han})[\p{L}\p{M}\p{N}])+(?:-(?:(?!\p{Script=Han})[\p{L}\p{M}\p{N}])+)*/gu;
/** Every way to look a word up: "Wabi-sabi" is found as wabisabi, wabi and sabi. */
const forms = (raw: string) => { const parts = fold(raw).split('-'); return parts.length > 1 ? [parts.join(''), ...parts] : parts; };
const words = (text: string) => (text.match(word) ?? []).map(forms);

/** One thing asked for. Any of its spellings will do. */
type Term = string[];
/* Short words must match in full, or Mu would find “music” and tea “teacher”. Longer ones match from the start of a word. */
const hit = (form: string, spelling: string) => form === spelling || form === spelling + 's' ? 2 : spelling.length > 3 && form.startsWith(spelling) ? 1 : 0;
const strength = (word: string[], term: Term) => Math.max(...word.flatMap(f => term.map(s => hit(f, s))));
const singular = (w: string) => w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;

export function terms(query: string): Term[] {
  const asked = words(query.replace(/['’]s\b/g, '')).map(f => f[0]), joined: string[] = [];
  for (let i = 0; i < asked.length; i++) {
    /* names typed as two or three words: Lao Tzu, Tao Te Ching */
    const run = [3, 2].find(n => i + n <= asked.length && asked.slice(i, i + n).join('') in aliases) ?? 1;
    joined.push(asked.slice(i, i + run).join('')); i += run - 1;
  }
  const telling = joined.filter(w => !small.has(w));
  return [...new Set(telling.length ? telling : joined)].map(w => [singular(w), ...(aliases[w]?.split(' ') ?? [])]);
}

interface Field { words: string[][]; line: string }
const field = (text: string): Field => { const w = words(text); return { words: w, line: ` ${w.map(f => f[0]).join(' ')} ` }; };
const best = (f: Field, term: Term) => { let top = 0; for (const w of f.words) { const s = strength(w, term); if (s > top) top = s; if (top === 2) break; } return top; };
const count = (f: Field, term: Term) => { let n = 0; for (const w of f.words) if (strength(w, term)) n++; return n; };

export interface Result { doc: Doc; passages: Passage[] }
export interface Found { results: Result[]; terms: Term[]; /** What was searched for instead, when the words typed were not found. */ instead?: string }

export function searcher(docs: Doc[]) {
  const index = docs.map(doc => ({ doc, title: field(doc.title), summary: field(doc.summary), passages: doc.passages.map(p => ({ passage: p, heading: field(p.heading), text: field(p.text) })) }));

  const look = (asked: Term[], phrase: string): Result[] => {
    const holds = (f: Field) => phrase.includes(' ') && f.line.includes(` ${phrase} `);
    return index.map(({ doc, title, summary, passages }) => {
      let score = 0;
      const rated = passages.map(p => ({ passage: p.passage, terms: 0, score: (holds(p.heading) ? 25 : 0) + (holds(p.text) && !p.passage.url.endsWith('#go-further') ? 15 : 0) }));
      for (const term of asked) {
        const inTitle = best(title, term), inSummary = best(summary, term);
        let inBody = 0;
        passages.forEach((p, i) => {
          const h = best(p.heading, term), n = count(p.text, term);
          if (!h && !n) return;
          /* a list of books comes last */
          const s = (h * 6 + Math.min(n, 5)) / (p.passage.url.endsWith('#go-further') ? 10 : 1);
          rated[i].terms++; rated[i].score += s; inBody += s;
        });
        if (!inTitle && !inSummary && !inBody) return null;
        score += inTitle * 20 + inSummary * 4 + Math.min(inBody, 24);
      }
      /* the more of a title was asked for, the better */
      score += (title.line === ` ${phrase} ` ? 10 : 0) + 10 * asked.filter(term => best(title, term)).length / (title.words.length || 1);
      score += (holds(title) ? 60 : 0) + (holds(summary) ? 12 : 0) + Math.max(0, ...rated.map(r => r.score >= 15 && r.terms === asked.length ? 10 : 0));
      const top = rated.filter(r => r.terms).sort((a, b) => b.terms - a.terms || b.score - a.score);
      return { score, result: { doc, passages: top.filter(r => r.terms === top[0].terms).slice(0, 2).map(r => r.passage) } };
    }).filter(r => r !== null).sort((a, b) => b.score - a.score).map(r => r.result);
  };

  let known: Set<string> | undefined;
  const vocabulary = () => known ??= new Set(index.flatMap(d => [d.title, d.summary, ...d.passages.flatMap(p => [p.heading, p.text])]).flatMap(f => f.words.flat()));

  return (query: string): Found => {
    const asked = terms(query), phrase = words(query).map(f => f[0]).join(' ');
    if (!asked.length) return { results: [], terms: [] };
    const results = look(asked, phrase);
    if (results.length) return { results, terms: asked };
    /* nothing: try names written apart, then the nearest spelling of each word */
    const whole = asked.map(t => t[0]).join('');
    if (asked.length > 1 && [...vocabulary()].some(w => w === whole)) return { results: look([[whole]], whole), terms: [[whole]], instead: whole };
    const mended = asked.map(t => [...vocabulary()].some(w => t.some(s => hit(w, s))) ? t : [nearest(t[0], vocabulary()) ?? t[0]]);
    const instead = mended.map(t => t[0]).join(' ');
    if (instead === asked.map(t => t[0]).join(' ')) return { results, terms: asked };
    return { results: look(mended, instead), terms: mended, instead };
  };
}

/** The closest known word, if it is close enough to be a slip. */
function nearest(typed: string, known: Iterable<string>) {
  const allowed = typed.length < 5 ? 0 : typed.length < 8 ? 1 : 2;
  let found: string | undefined, least = allowed + 1;
  for (const form of known) {
    const w = singular(form);
    if (Math.abs(w.length - typed.length) >= least) continue;
    const d = distance(typed, w);
    if (d < least) { least = d; found = w; }
  }
  return found;
}
/** How many letters must be added, dropped, changed or swapped to get from one word to the other. */
export function distance(a: string, b: string) {
  let before: number[] = [], row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row; row = next;
  }
  return row[b.length];
}

/** Cuts text into pieces, marking the words that were asked for. */
export function mark(text: string, asked: Term[]): { text: string; found: boolean }[] {
  const pieces: { text: string; found: boolean }[] = [];
  let at = 0;
  for (const m of text.matchAll(word)) {
    if (!asked.some(t => strength(forms(m[0]), t))) continue;
    if (m.index > at) pieces.push({ text: text.slice(at, m.index), found: false });
    pieces.push({ text: m[0], found: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) pieces.push({ text: text.slice(at), found: false });
  return pieces;
}

/** The part of a text that holds the most of what was asked for. */
export function excerpt(text: string, asked: Term[], length = 170) {
  if (text.length <= length) return text;
  const hits = [...text.matchAll(word)].flatMap(m => asked.flatMap((t, term) => strength(forms(m[0]), t) ? [{ at: m.index, term }] : []));
  let start = 0, most = 0;
  for (const { at } of hits) {
    const near = hits.filter(h => h.at >= at && h.at < at + length - 50), value = new Set(near.map(h => h.term)).size * 10 + Math.min(near.length, 9);
    if (value > most) { most = value; start = at; }
  }
  start = Math.max(0, Math.min(start - 40, text.length - length));
  const end = start + length;
  const from = start ? text.indexOf(' ', start) + 1 : 0, to = end < text.length ? text.lastIndexOf(' ', end) : text.length;
  return (from ? '… ' : '') + text.slice(from, to > from ? to : end) + (to < text.length ? ' …' : '');
}
