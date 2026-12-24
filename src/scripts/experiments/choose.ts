/* Picking and choosing: judge six things, meet each again in a new light, then try to keep only the good end of a stick. */
import { button, h, scrollTo, svg, swap } from '../dom';
import type { Experiment } from './types';

type Verdict = 'like' | 'dislike';
const words: Record<Verdict, string> = { like: 'Like', dislike: 'Dislike' };

/* Each thing has a circumstance that pushes against the first verdict. */
const things: { name: string; like: string; dislike: string }[] = [
  { name: 'Rain', like: 'on the one day you had planned to be outside', dislike: 'after four months of drought' },
  { name: 'Silence', like: 'from a friend who usually replies at once', dislike: 'after a day of drilling next door' },
  { name: 'Your phone ringing', like: 'at three in the morning', dislike: 'when you have lost it somewhere in the house' },
  { name: 'Being alone', like: 'on your birthday, when you had hoped for company', dislike: 'after a week with a house full of guests' },
  { name: 'Cake', like: 'the fourth slice', dislike: 'baked for you by a five-year-old, who is watching' },
  { name: 'A compliment', like: 'from someone who wants something from you', dislike: 'from someone who hardly ever gives one' }
];
const cuts = [
  'Shorter. But it still has a far end, and now that is the one you do not want.',
  'Again. What was the middle a moment ago is now the end you would rather be without.',
  'You could go on until there is no stick left. Then there would be no good end either.'
];

export const start: Experiment = (box, after) => {
  let first: Verdict[] = [], second: Verdict[] = [];

  const ask = (note: string, name: string, twist: string, given: Verdict[], next: () => void) => swap(box,
    h('p', { class: 'soft' }, note),
    h('p', { class: 'big', tabindex: -1, 'data-focus': true }, name, twist && h('span', { class: 'twist' }, twist)),
    h('div', { class: 'two' }, (Object.keys(words) as Verdict[]).map(v => button(words[v], () => { given.push(v); next(); }))));

  const judge = () => {
    const i = first.length;
    if (i === things.length) return again();
    ask(`${i + 1} of ${things.length}. Answer at once. There is no neutral button. Notice if you look for one.`, things[i].name, '', first, judge);
  };

  const again = () => {
    const i = second.length;
    if (i === things.length) return result();
    ask(`${i + 1} of ${things.length}. The same things again, in a particular moment.`, things[i].name, things[i][first[i]], second, again);
  };

  const result = () => {
    const changed = things.filter((_, i) => first[i] !== second[i]).length;
    swap(box, h('p', { class: 'big', tabindex: -1, 'data-focus': true }, changed ? `${changed} of ${things.length} changed sides.` : 'None of them changed sides.'),
      h('dl', { class: 'heaps' }, things.map(({ name }, i) => h('div', {}, h('dt', {}, name, h('small', {}, things[i][first[i]])),
        h('dd', {}, h('span', { class: 'tag' }, 'At first', h('b', {}, words[first[i]])), h('span', { class: 'tag' }, 'Then', h('b', {}, words[second[i]])))))),
      h('p', {}, changed ? 'The things themselves are the same either way. What changed was what you wanted from them. So was the “like” in the thing, or in the meeting between you and it?'
        : 'You held your ground every time. Did the second verdict feel the same as the first, or did part of you have to defend it?'),
      h('p', {}, button('One more thing', stick, 'btn main')));
    scrollTo(box);
  };

  const stick = () => {
    let done = 0;
    const say = h('p', { class: 'say', 'aria-live': 'polite' }, 'Here is a stick. One end is everything you like. The other is everything you do not. Keep only the good end.');
    const wood = svg('line', { x1: 20, y1: 30, x2: 300, y2: 30 }), bad = svg('text', { x: 300, y: 62, 'text-anchor': 'end' }, words.dislike);
    const cut = button('Cut off the end you dislike', () => {
      const end = 300 - 62 * ++done;
      wood.setAttribute('x2', String(end)); bad.setAttribute('x', String(end));
      say.textContent = cuts[done - 1];
      if (done < cuts.length) return;
      const restart = button('Start again', () => { after.hide(); first = []; second = []; judge(); });
      cut.replaceWith(restart);
      restart.focus({ preventScroll: true });
      after.show();
    }, 'btn main');
    cut.dataset.focus = '';
    swap(box, say, svg('svg', { class: 'stick', viewBox: '0 0 320 76', role: 'img', 'aria-label': 'A stick with an end marked Like and an end marked Dislike' }, wood, svg('text', { x: 20, y: 62 }, words.like), bad), h('p', {}, cut));
    scrollTo(box);
  };
  judge();
};
