/* Find the self: sort ten things, then see them laid out as the five aggregates. */
import { button, h, scrollTo, swap } from '../dom';
import type { Experiment } from './types';

type Pick = 'me' | 'mine' | 'not';
/* [thing, which of the five heaps it is nearest to, a question for each answer] */
const things: [string, number, Record<Pick, string>][] = [
  ['Your left hand', 0, { me: 'If you lost it, would you be less you, or you without a hand?', mine: 'Then who is the owner?', not: 'Yet if someone stepped on it, you would say “you hurt me”.' }],
  ['Your name', 2, { me: 'Someone else chose it. Who were you the day before?', mine: 'You could change it tomorrow. What would stay the same?', not: 'Notice what happens when someone calls it across a street.' }],
  ['Your mood right now', 1, { me: 'It was different this morning. Were you?', mine: 'Did you choose it?', not: 'Then who is feeling it?' }],
  ['Your earliest memory', 2, { me: 'Memories are partly rebuilt each time. Does that rebuild you?', mine: 'How would you check that it really happened?', not: 'What would be left of you without any memories?' }],
  ['The bacteria in your gut', 0, { me: 'They outnumber the people on Earth many times over. That is a crowded “me”.', mine: 'Do they know that?', not: 'You could not live well without them. Where is the border?' }],
  ['Your strongest opinion', 3, { me: 'Have you ever changed your mind? Who did that?', mine: 'How much of it came from where and when you were born?', not: 'Watch your chest the next time someone attacks it.' }],
  ['The role you play at work or at home', 3, { me: 'Who are you on holiday?', mine: 'It needs other people to exist. Can it be only yours?', not: 'It still has a say in how you spoke today.' }],
  ['The voice reading this to you', 4, { me: 'Then who is listening to it?', mine: 'Can you make it stop for a minute?', not: 'Whose is it, then? It seems to know the way around.' }],
  ['The one who is choosing these answers', 3, { me: 'Look closely. Did you see a chooser, or only a choice?', mine: 'A chooser who belongs to someone. To whom?', not: 'Then how did the button get pressed?' }],
  ['The awareness of all this', 4, { me: 'Does it have your age? Your nationality?', mine: 'Can you put it down?', not: 'What is it that just said so?' }]
];
const heaps = [['Form', 'the body and physical things'], ['Feeling', 'pleasant, unpleasant, neutral'], ['Perception', 'recognising and labelling'], ['Formations', 'habits, views, intentions'], ['Consciousness', 'knowing that something is there']];
const words: Record<Pick, string> = { me: 'Me', mine: 'Mine', not: 'Not me' };

export const start: Experiment = (box, after) => {
  let picks: Pick[] = [];

  const ask = () => {
    const i = picks.length;
    if (i === things.length) return result();
    const [name, , replies] = things[i];
    const reply = h('div', { class: 'reply', 'aria-live': 'polite' });
    const answers = (Object.keys(words) as Pick[]).map(pick => button(words[pick], e => {
      picks.push(pick);
      answers.forEach(b => { b.disabled = true; b.classList.toggle('picked', b === e.currentTarget); });
      const next = button(i === things.length - 1 ? 'See what you sorted' : 'Next', ask, 'btn main');
      reply.append(h('p', {}, replies[pick]), next);
      next.focus({ preventScroll: true });
    }));
    swap(box, h('p', { class: 'soft' }, `${i + 1} of ${things.length}. Answer quickly, from the gut.`),
      h('p', { class: 'big', tabindex: -1, 'data-focus': true }, name), h('div', { class: 'three' }, answers), reply);
  };

  const result = () => {
    const mine = picks.filter(p => p === 'mine').length;
    swap(box, h('p', { class: 'big', tabindex: -1, 'data-focus': true }, 'Here is everything you sorted.'),
      h('dl', { class: 'heaps' }, heaps.map(([name, gloss], heap) => h('div', {}, h('dt', {}, name, h('small', {}, gloss)),
        h('dd', {}, things.map(([thing, of], i) => of === heap && h('span', { class: `tag ${picks[i]}` }, thing, h('b', {}, words[picks[i]]))))))),
      h('p', {}, mine ? `You called ${mine} of them “mine”. An owner was assumed each time. Which item on the list was the owner?` : 'You called nothing “mine”. So the list has no owner. Who made it?'),
      h('p', {}, button('Sort again', () => { picks = []; after.hide(); ask(); })));
    after.show();
    scrollTo(box);
  };
  ask();
};
