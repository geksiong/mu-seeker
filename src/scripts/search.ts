/* The search page: answers as you type and keeps the question in the address, so that "back" returns to it. */
import { excerpt, mark, searcher, type Doc, type Found, type Result } from '../lib/search';
import { vietnameseWord } from '../lib/vietnamese';
import { find, h } from './dom';

const input = find<HTMLInputElement>('#q'), count = find('[data-count]'), start = find('[data-start]'), box = find('.results'), all = find<HTMLButtonElement>('[data-all]');
const few = 12;

type Terms = Found['terms'];
const words = (text: string) => text.split(vietnameseWord).map((part, i) => i % 2 ? h('span', { lang: 'vi' }, part) : part);
const marked = (text: string, terms: Terms) => mark(text, terms).map(p => p.found ? h('mark', {}, words(p.text)) : words(p.text));
const item = ({ doc, passages }: Result, terms: Terms) => h('li', {},
  h('a', { href: doc.url }, h('small', {}, doc.kind), h('strong', {}, marked(doc.title, terms)), doc.summary && h('span', {}, marked(doc.summary, terms))),
  passages.map(p => p.heading
    ? h('a', { href: p.url, class: 'passage' }, h('b', {}, marked(p.heading, terms)), p.text && h('span', {}, marked(excerpt(p.text, terms), terms)))
    : h('a', { href: p.url, class: 'passage' }, h('span', {}, marked(excerpt(p.text, terms), terms)))));

let search: ReturnType<typeof searcher> | undefined;
const show = () => {
  const query = input.value.trim();
  start.hidden = !!query;
  box.replaceChildren(); all.hidden = true;
  if (!query) { count.textContent = ''; return; }
  if (!search) { count.textContent = 'Looking…'; return; }
  const { results, terms, instead } = search(query), n = results.length;
  const tally = n === 1 ? '1 result' : `${n} results`;
  count.textContent = !n ? `Nothing found for “${query}”. Try a single word or another spelling.` : instead ? `Nothing found for “${query}”. ${tally} for “${instead}”.` : tally;
  box.append(...results.slice(0, few).map(r => item(r, terms)));
  all.hidden = n <= few;
  all.textContent = `Show all ${n}`;
  all.onclick = () => {
    all.hidden = true;
    const rest = results.slice(few).map(r => item(r, terms));
    box.append(...rest);
    rest[0].querySelector('a')!.focus();
  };
};

input.value = new URLSearchParams(location.search).get('q') ?? '';
if (!input.value) input.focus();
const changed = () => { history.replaceState(null, '', input.value.trim() ? `?q=${encodeURIComponent(input.value.trim())}` : location.pathname); show(); };
let wait = 0;
input.addEventListener('input', () => { clearTimeout(wait); wait = window.setTimeout(changed, 120); });
find('.search').addEventListener('submit', e => { e.preventDefault(); clearTimeout(wait); changed(); input.blur(); });
show();

try {
  const answer = await fetch(box.dataset.index!);
  if (!answer.ok) throw new Error(String(answer.status));
  search = searcher(await answer.json() as Doc[]);
  show();
} catch {
  count.textContent = 'The search list could not be loaded. Check your connection and open this page again.';
}
