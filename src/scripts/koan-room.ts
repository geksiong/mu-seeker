/* The koan room: choose a koan, answer it, and find the question still there. */
import './journal-note';
import { calm, choice, find, h } from './dom';
import { store } from './store';

const rooms = [...document.querySelectorAll<HTMLElement>('[data-koan]')];
const enter = (id: string) => { rooms.forEach(r => { r.hidden = r.dataset.koan !== id; }); store.set('koan', id); find('journal-note').setAttribute('about', `Koan: ${rooms.find(r => !r.hidden)!.dataset.name}`); };

/* a link can ask for a koan; otherwise the last one is still open */
const wanted = [new URLSearchParams(location.search).get('koan'), store.get('koan', '')];
const first = wanted.find(id => rooms.some(r => r.dataset.koan === id)) ?? rooms[0].dataset.koan!;
choice(find('[data-choice=koan]'), first, enter);
enter(first);

const words = find('.koan-words'), said = find('[data-said]'), input = find<HTMLInputElement>('#answer');
find('#offer').addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) { said.textContent = 'Silence. Also a response.'; return; }
  input.value = '';
  const line = h('span', {}, text);
  words.replaceChildren(line);
  line.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0, filter: calm() ? 'none' : 'blur(8px)' }], { duration: 5000, fill: 'forwards' });
  said.textContent = 'The question is still here.';
});
