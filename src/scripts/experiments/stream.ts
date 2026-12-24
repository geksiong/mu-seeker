/* Thought stream: write thoughts and watch them go, then try to have none. */
import { button, calm, h, scrollTo, swap } from '../dom';
import type { Experiment } from './types';

const remarks: Record<number, string> = {
  1: 'And the next one?',
  3: 'Did you choose that one, or did it turn up?',
  5: 'Try to say what your next thought will be, before you have it.',
  7: 'They leave by themselves too. Did you have to push?',
  8: 'Enough to go on. Now try the opposite.'
};
const ENOUGH = 8, SECONDS = 20;

export const start: Experiment = (box, after) => {
  const write = () => {
    let count = 0;
    const water = h('div', { class: 'water', 'aria-hidden': 'true' });
    const say = h('p', { class: 'say', 'aria-live': 'polite' }, 'Write the thought you are having now. A word is enough.');
    const input = h('input', { id: 'thought', type: 'text', autocomplete: 'off', enterkeyhint: 'send', maxlength: 120, placeholder: 'Whatever is there' });
    const next = h('div');
    const release = (e: Event) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = ''; count++;
      drift(water, text);
      say.textContent = remarks[count] ?? say.textContent;
      if (count === ENOUGH) next.append(button(`Have no thoughts for ${SECONDS} seconds`, beQuiet, 'btn main'));
    };
    swap(box, say, water, h('form', { class: 'row', onsubmit: release }, h('label', { for: 'thought', class: 'sr' }, 'Your thought'), input, h('button', { class: 'btn' }, 'Let go')), next);
  };

  const beQuiet = () => {
    let left = SECONDS, caught = 0;
    const count = h('p', { class: 'big' }, '0'), time = h('p', { class: 'soft' }, `${left} seconds`);
    const tap = button('A thought', () => { count.textContent = String(++caught); }, 'tapper');
    tap.dataset.focus = '';
    swap(box, h('p', { class: 'say' }, 'Do not think. Tap whenever a thought gets through. “Am I doing this right?” counts.'), tap, count, time);
    const timer = setInterval(() => {
      time.textContent = `${--left} seconds`;
      if (left <= 0) { clearInterval(timer); result(caught); }
    }, 1000);
  };

  const result = (caught: number) => {
    swap(box, h('p', { class: 'big', tabindex: -1, 'data-focus': true }, caught ? `${caught} got through.` : 'None that you caught.'),
      h('p', {}, caught ? 'You were trying to stop them, and they came anyway. Whoever is in charge of thinking, it does not seem to be the one who was trying.' : 'Either it was quiet, or a thought was busy watching for thoughts. Both are worth another look.'),
      h('p', { class: 'soft' }, 'The thoughts you typed were not saved anywhere.'),
      h('p', {}, button('Start again', () => { after.hide(); write(); })));
    after.show();
    scrollTo(box);
  };
  write();
};

function drift(water: Element, text: string) {
  const thought = h('span', { style: `left:${6 + Math.random() * 38}%` }, text);
  water.append(thought);
  const frames: Keyframe[] = calm() ? [{ opacity: 1 }, { opacity: 0 }] : [
    { transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.85, offset: 0.5 },
    { transform: `translate(${Math.random() * 60 - 30}px,-300px)`, opacity: 0, filter: 'blur(5px)' }
  ];
  thought.animate(frames, { duration: 11000, easing: 'ease-out' }).onfinish = () => thought.remove();
}
