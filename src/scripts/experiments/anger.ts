/* Looking for anger: bring back a small irritation, look at it in the body, feed it with the story, and look again. */
import { button, h, scrollTo, svg, swap } from '../dom';
import { places, STORY, strengths, whatHappened, type Reading } from './anger-readings';
import type { Experiment } from './types';

const prompts = [
  ['Look for it', 'Leave the story alone for three breaths. Look only in the body. Where is the anger?'],
  ['Look closer', 'Three more breaths. Is it warm, tight, buzzing, heavy? Does it have an edge? Let it do what it likes.'],
  ['Now feed it', 'Tell yourself the story again for three breaths: what they did, and what you should have said.'],
  ['Put the story down', 'Only the body again, for three breaths. The feeling may stay as long as it wants.']
];
const names = ['The body', 'The body, closer', 'The story', 'The body again'];

const wave = (looks: Reading[]) => {
  const at = looks.map((l, i) => [30 + i * 87, 90 - l.strength * 19]);
  return svg('svg', { class: 'wave', viewBox: '0 0 320 104', 'aria-hidden': 'true' },
    svg('line', { x1: 8, y1: 90, x2: 312, y2: 90 }), svg('polyline', { points: at.map(p => p.join()).join(' ') }),
    at.map(([cx, cy], i) => svg('circle', { cx, cy, r: 7, class: i === STORY ? 'told' : '' })));
};

export const start: Experiment = (box, after) => {
  let looks: Reading[] = [];
  const big = (text: string) => h('p', { class: 'big', tabindex: -1, 'data-focus': true }, text);
  const restart = () => { after.hide(); looks = []; begin(); };

  const begin = () => swap(box,
    h('p', {}, 'Think of something that irritated you lately. Keep it small, a two or three out of ten: a remark, a queue, a message. Not someone who has frightened or harmed you.'),
    h('p', {}, 'Go over it once, as you would tell a friend, until you can feel a little of it.'),
    h('p', { class: 'row' }, button('I can feel it', look, 'btn main'), button('Nothing comes', nothing)),
    h('p', { class: 'soft' }, 'You will not be asked to write it down. If it gets bigger than you want, stop, and look round the room.'));

  const nothing = () => {
    swap(box, big('Then there is nothing to cure just now.'),
      h('p', {}, 'You know that you get angry. You went to look for it, and it was not there. Where is it kept in the meantime?'),
      h('p', {}, button('Try with something else', restart)));
    after.show();
  };

  const look = () => {
    const i = looks.length;
    if (i === prompts.length) return result();
    swap(box, h('p', { class: 'soft' }, `${i + 1} of ${prompts.length}`), big(prompts[i][0]), h('p', { class: 'say' }, prompts[i][1]),
      h('p', {}, button('I have looked', where, 'btn main')));
  };

  const read = (place: string, strength: number) => { looks.push({ place, strength }); look(); };

  const where = () => swap(box, big('Where is it most, just now?'),
    h('div', { class: 'ticks' }, places.map(p => button(p, () => howStrong(p), '')), button('I can’t find it', () => read('', 0), '')));

  const howStrong = (place: string) => swap(box, big('How strong is it?'),
    h('div', { class: 'ticks' }, strengths.slice(1).map((s, i) => button(s, () => read(place, i + 1), ''))));

  const result = () => {
    swap(box, big('Four looks at one anger'), wave(looks),
      h('dl', { class: 'heaps' }, looks.map((l, i) => h('div', {}, h('dt', {}, names[i]),
        h('dd', {}, h('span', { class: 'tag' }, l.place || 'Not found', h('b', {}, strengths[l.strength])))))),
      whatHappened(looks).map(line => h('p', {}, line)),
      h('p', {}, 'Before you go on, feel your feet and look at something across the room. Then ask once more: where is it now?'),
      h('p', {}, button('Start again', restart)));
    after.show();
    scrollTo(box);
  };
  begin();
};
