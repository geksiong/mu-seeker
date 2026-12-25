/* One sitting, from the first bell to standing up. The circle is the clock: it closes when time is up. */
import '../journal-note';
import { Bells, type Strike } from '../bells';
import { button, calm, h } from '../dom';
import { Enso } from '../enso';
import { Clock } from './clock';
import type { Cue } from './schedule';
import { WakeLock } from './wake-lock';
import type { Words } from './words';

export interface Bell extends Strike { at: number }
export interface Settings<C extends Cue> {
  /** What the journal calls it. */ about: string;
  seconds: number; breathe: boolean; bells: Bell[]; cues: C[]; words: Words<C>;
  /** Leaves out the closing bell, for somebody who may have fallen asleep. */ quietEnd?: boolean;
  /** Whether a soft chime comes with these words. */ chime: (cue: C) => boolean;
  /** Said at the end, and when it is ended early. */ done: string; early: string;
}

export function sit<C extends Cue>(stage: HTMLElement, { about, breathe, seconds, bells: rung, quietEnd, cues: all, words, chime, done, early }: Settings<C>) {
  const bells = new Bells(), clock = new Clock(), awake = new WakeLock(), cues = [...all];
  const canvas = h('canvas', { 'aria-hidden': 'true' }), disc = h('div', { class: `disc${breathe && !calm() ? ' breathe' : ''}` }, canvas);
  const remaining = h('p', { class: 'time' });
  const others = [...document.body.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e !== stage);
  const returnTo = document.activeElement as HTMLElement | null, listening = new AbortController();
  let forget = 0, over = false;

  const queueBells = () => {
    rung.filter(b => b.at > clock.time).forEach(({ at, ...how }) => bells.strike(at - clock.time, how));
    if (!quietEnd) bells.strike(seconds - clock.time, { length: 26 });
  };
  const tick = () => {
    if (over || clock.paused) return;
    if (clock.time >= seconds) return finish(true);
    enso.to(clock.time / seconds);
    let due: C | undefined;
    while (cues.length && cues[0].at <= clock.time) due = cues.shift();
    if (due) { words.say(due); if (chime(due)) bells.chime(); }
    words.tick?.(clock.time);
    if (clock.time > 120) disc.classList.remove('breathe');
  };
  const pause = () => {
    if (clock.paused) { clock.resume(); bells.wake(); queueBells(); awake.hold(); }
    else { clock.pause(); bells.hush(); awake.release(); }
    pauseButton.textContent = clock.paused ? 'Go on' : 'Pause';
    disc.classList.toggle('held', clock.paused);
  };
  const showTime = () => {
    const left = Math.max(0, Math.round(seconds - clock.time));
    remaining.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left`;
    clearTimeout(forget);
    forget = window.setTimeout(() => { remaining.textContent = ''; }, 4000);
  };
  const finish = (whole: boolean) => {
    if (over) return;
    over = true;
    const sat = Math.round(Math.min(seconds, clock.time) / 60);
    clearInterval(timer); words.stop?.(); clearTimeout(forget); listening.abort(); awake.release();
    if (whole) enso.to(1); else bells.hush();
    disc.classList.remove('breathe', 'held');
    const leave = button('Back to the world', close, 'btn main');
    stage.replaceChildren(disc, h('div', { class: 'after-sit' },
      h('p', { class: 'big' }, whole ? 'Stay a moment before you move.' : early),
      h('p', {}, whole ? done : 'There is nothing to make up for.'),
      document.createElement('journal-note'), leave));
    stage.querySelector('journal-note')!.setAttribute('about', `${about}${sat ? `, ${sat} min` : ''}`);
    leave.focus({ preventScroll: true });
  };
  const close = () => {
    enso.destroy(); stage.hidden = true; stage.replaceChildren();
    document.body.classList.remove('sitting');
    others.forEach(e => { e.inert = false; });
    returnTo?.focus();
  };

  const pauseButton = button('Pause', pause);
  stage.replaceChildren(disc, h('div', { class: 'words' }, words.el, remaining), h('div', { class: 'row' }, pauseButton, button('Time', showTime), button('End now', () => finish(false))));
  stage.hidden = false;
  document.body.classList.add('sitting');
  others.forEach(e => { e.inert = true; });
  pauseButton.focus();
  const enso = new Enso(canvas), timer = setInterval(tick, 250);
  bells.wake(); queueBells(); awake.hold();
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(false); }, listening);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !clock.paused) { awake.hold(); bells.wake(); tick(); } }, listening);
  return { bells };
}
