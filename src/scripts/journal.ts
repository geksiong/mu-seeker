/* The journal page: read, let go (with undo) and download. */
import { button, find, h } from './dom';
import { store, type JournalEntry } from './store';

const list = find('.entries'), empty = find('[data-empty]'), full = find('[data-full]');
const when = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
const same = (a: JournalEntry) => (b: JournalEntry) => a.t === b.t && a.text === b.text;

const paint = () => {
  const entries = store.get('journal', []);
  empty.hidden = entries.length > 0; full.hidden = !entries.length;
  list.replaceChildren(...entries.map(entry => {
    const item = h('li', {}, h('small', {}, `${when(entry.t)} · ${entry.about}`), h('p', {}, entry.text), button('Let go', () => letGo(entry, item), 'link'));
    return item;
  }));
};
const letGo = (entry: JournalEntry, item: HTMLElement) => {
  const entries = store.get('journal', []), at = entries.findIndex(same(entry));
  if (at < 0) return paint();
  store.set('journal', entries.toSpliced(at, 1));
  item.replaceChildren(h('p', { class: 'soft' }, 'Let go. ', button('Undo', () => { store.set('journal', store.get('journal', []).toSpliced(at, 0, entry)); paint(); }, 'link')));
};
find('#download').addEventListener('click', () => {
  const text = store.get('journal', []).map(e => `${when(e.t)}: ${e.about}\n${e.text}\n`).join('\n');
  const link = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: 'seeker-journal.txt' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
paint();
