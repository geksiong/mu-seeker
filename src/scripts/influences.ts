/* "Taoist, Buddhist or both?" */
import { button, find, h, pageData } from './dom';

type Origin = 'taoist' | 'buddhist' | 'both';
const ideas = pageData<{ text: string; answer: Origin; why: string }[]>('influences');
const names: Record<Origin, string> = { taoist: 'Taoist', buddhist: 'Buddhist', both: 'Both' };
const box = find('[data-influences]'), pattern = find('[data-pattern]');
let i = 0, agreed = 0;

const ask = () => {
  pattern.hidden = i < ideas.length;
  if (i === ideas.length) {
    box.replaceChildren(h('p', { class: 'big' }, `You and the scholars agreed on ${agreed} of ${ideas.length}.`), button('Go again', () => { i = agreed = 0; ask(); }));
    return;
  }
  const { text, answer, why } = ideas[i], reply = h('div', { class: 'reply' });
  const options = (Object.keys(names) as Origin[]).map(origin => button(names[origin], e => {
    if (origin === answer) agreed++;
    options.forEach(b => { b.disabled = true; });
    (e.currentTarget as Element).classList.add('picked');
    const next = button(++i === ideas.length ? 'See the pattern' : 'Next', ask, 'btn main');
    reply.append(h('p', {}, h('strong', {}, `${names[answer]}. `), why), next);
    next.focus({ preventScroll: true });
  }));
  box.replaceChildren(h('p', { class: 'soft' }, `${i + 1} of ${ideas.length}`), h('p', { class: 'big' }, text), h('div', { class: 'three' }, options), reply);
};
ask();
