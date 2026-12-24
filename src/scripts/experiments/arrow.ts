/* The second arrow: separate what happened from what the mind added. */
import { button, h, scrollTo, svg, swap } from '../dom';
import type { Experiment } from './types';

const stock = ['This always happens to me.', 'They did it on purpose.', 'I should be over this by now.', 'It shouldn’t have happened.', 'People will think less of me.', 'It will only get worse.', 'It’s my fault.', 'I can’t stand it.'];

const picture = () => svg('svg', { viewBox: '0 0 64 20', width: 64, height: 20, 'aria-hidden': 'true' },
  svg('path', { d: 'M3 10H56M48 4l10 6-10 6M3 10l-2-6M9 10L7 4M3 10l-2 6M9 10l-2 6', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }));

export const start: Experiment = (box, after) => {
  const added = new Set<string>();
  let fact = '';

  const askFact = () => {
    const input = h('input', { id: 'fact', type: 'text', maxlength: 160, autocomplete: 'off', placeholder: 'My message was left unanswered' });
    input.value = fact;
    swap(box, h('p', {}, 'Think of something small that stung this week. Not the biggest hurt of your life. A two or three out of ten.'),
      h('form', { onsubmit: (e: Event) => { e.preventDefault(); fact = input.value.trim(); fact ? askAdded() : input.focus(); } },
        h('label', { for: 'fact' }, 'What happened? Only what a camera would have recorded.'), input,
        h('p', {}, h('button', { class: 'btn main' }, 'Next')), h('p', { class: 'soft' }, 'This stays on the page and is not saved.')));
  };

  const askAdded = () => {
    const list = h('div', { class: 'ticks' });
    const offer = (line: string) => {
      const b = button(line, () => { added.has(line) ? added.delete(line) : added.add(line); b.setAttribute('aria-pressed', String(added.has(line))); }, '');
      b.setAttribute('aria-pressed', String(added.has(line)));
      list.append(b);
    };
    new Set([...stock, ...added]).forEach(offer);
    const own = h('input', { id: 'own', type: 'text', maxlength: 120, autocomplete: 'off', placeholder: 'Something else it said' });
    const warning = h('p', { class: 'soft', role: 'status' });
    const addOwn = (e: Event) => {
      e.preventDefault();
      const line = own.value.trim();
      if (line && !added.has(line)) { added.add(line); offer(line); }
      own.value = '';
    };
    swap(box, h('p', { class: 'big', tabindex: -1, 'data-focus': true }, fact), h('p', {}, 'And what did the mind add? Tap every sentence that was there.'), list,
      h('form', { class: 'row', onsubmit: addOwn }, h('label', { for: 'own', class: 'sr' }, 'Another sentence'), own, h('button', { class: 'btn' }, 'Add')),
      h('p', { class: 'row' }, button('Back', askFact), button('Look at the arrows', () => { if (added.size) look(); else warning.textContent = 'Tap at least one, or write your own.'; }, 'btn main')), warning);
  };

  const look = () => {
    const lines = [...added], guide = h('p', { 'aria-live': 'polite' }, 'Tap each added arrow and ask: is this happening now, or is it being told?');
    const again = h('p', { hidden: true }, button('Try another', () => { after.hide(); added.clear(); fact = ''; askFact(); }));
    let seen = 0;
    const second = (line: string) => {
      const mark = h('small', {}, 'Added');
      const b = h('button', { type: 'button', onclick: () => {
        if (b.classList.contains('out')) return;
        b.classList.add('out'); b.setAttribute('aria-disabled', 'true'); mark.textContent = 'Seen as a story. It may still ache.';
        if (++seen < lines.length) return;
        guide.textContent = `One arrow landed. ${lines.length === 1 ? 'One more was' : `${lines.length} more were`} added. Read the first one again by itself, and feel where in the body it is.`;
        again.hidden = false;
        after.show();
      } }, picture(), h('span', {}, line, mark));
      return h('li', {}, b);
    };
    swap(box, h('ol', { class: 'arrows' },
      h('li', { class: 'first', tabindex: -1, 'data-focus': true }, picture(), h('span', {}, fact, h('small', {}, 'The first arrow. It landed.'))),
      lines.map(second)), guide, again);
    scrollTo(box);
  };
  askFact();
};
