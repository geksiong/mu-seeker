/* What is written under the circle: the guidance of a sit, or the lines of a chant. */
import { h } from '../dom';
import type { ChantCue } from './chant';
import type { Cue } from './schedule';

export interface Words<C extends Cue> {
  el: HTMLElement;
  say(cue: C): void;
  /** Called a few times a second with the time since the start. */
  tick?(time: number): void;
  stop?(): void;
}

/** Fades in, stays long enough to be read, and leaves you alone. */
export function prompts(): Words<Cue> {
  const el = h('p', { class: 'prompt', 'aria-live': 'polite' });
  let fade = 0;
  return {
    el,
    say({ text }) {
      el.classList.remove('on');
      setTimeout(() => { el.textContent = text; el.classList.add('on'); }, 700);
      clearTimeout(fade);
      fade = window.setTimeout(() => el.classList.remove('on'), 15000);
    },
    stop: () => clearTimeout(fade)
  };
}

/** Always there to read from. The bar runs out as you chant, and fills again while you breathe in. */
export function chantWords(rounds: number): Words<ChantCue> {
  const line = h('p', { class: 'prompt on', 'aria-live': 'polite' }), say = h('p', { class: 'say' }), next = h('p', { class: 'next' });
  const fill = h('i'), bar = h('div', { class: 'breath-bar', 'aria-hidden': 'true' }, fill), count = h('p', { class: 'time' });
  let now: ChantCue | undefined;
  return {
    el: h('div', { class: 'chanting' }, line, say, bar, next, count),
    say(cue) {
      now = cue;
      line.textContent = cue.text; say.textContent = cue.say ?? '';
      next.textContent = cue.next ? `Next: ${cue.next}` : '';
      count.textContent = cue.round ? `${cue.round} of ${rounds}` : '';
    },
    tick(time) { if (now) fill.style.transform = `scaleX(${breathLeft(time - now.at, now.seconds)})`; }
  };
}

const VOICE = 0.78; /* the share of each breath spent chanting */
export const breathLeft = (into: number, seconds: number) => {
  const part = Math.min(1, Math.max(0, into / seconds));
  return part < VOICE ? 1 - part / VOICE : (part - VOICE) / (1 - VOICE);
};
