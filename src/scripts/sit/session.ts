/* One sitting, from the first bell to standing up. The circle is the clock: it closes when time is up. */
import '../journal-note';
import { Bells } from '../bells';
import { button, calm, h } from '../dom';
import { Enso } from '../enso';
import { Clock } from './clock';
import { OPENING_BELLS, schedule, type Guidance, type Talk } from './schedule';
import { WakeLock } from './wake-lock';

export interface Settings extends Guidance { name: string; breathe: boolean; seconds: number; talk: Talk; chime: boolean }

export function sit(stage: HTMLElement, { name, breathe, seconds, talk, chime, ...guidance }: Settings) {
  const bells = new Bells(), clock = new Clock(), awake = new WakeLock(), cues = schedule(guidance, seconds, talk);
  const canvas = h('canvas', { 'aria-hidden': 'true' }), disc = h('div', { class: `disc${breathe && !calm() ? ' breathe' : ''}` }, canvas);
  const words = h('p', { class: 'prompt', 'aria-live': 'polite' }), remaining = h('p', { class: 'time' });
  const others = [...document.body.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e !== stage);
  const returnTo = document.activeElement as HTMLElement | null, listening = new AbortController();
  let fade = 0, forget = 0, over = false;

  const queueBells = () => {
    OPENING_BELLS.filter(at => at > clock.time).forEach(at => bells.strike(at - clock.time));
    bells.strike(seconds - clock.time, { length: 26 });
  };
  const say = (line: string) => {
    words.classList.remove('on');
    setTimeout(() => { words.textContent = line; words.classList.add('on'); }, 700);
    clearTimeout(fade);
    fade = window.setTimeout(() => words.classList.remove('on'), 15000);
  };
  const tick = () => {
    if (over || clock.paused) return;
    if (clock.time >= seconds) return finish(true);
    enso.to(clock.time / seconds);
    let due: string | undefined;
    while (cues.length && cues[0].at <= clock.time) due = cues.shift()!.text;
    if (due) { say(due); if (chime) bells.chime(); }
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
    clearInterval(timer); clearTimeout(fade); clearTimeout(forget); listening.abort(); awake.release();
    if (whole) enso.to(1); else bells.hush();
    disc.classList.remove('breathe', 'held');
    const leave = button('Back to the world', close, 'btn main');
    stage.replaceChildren(disc, h('div', { class: 'after-sit' },
      h('p', { class: 'big' }, whole ? 'Stay a moment before you move.' : 'That was sitting too.'),
      h('p', {}, whole ? 'Rock gently from side to side. Stand up slowly. What you do next is also practice.' : 'There is nothing to make up for.'),
      document.createElement('journal-note'), leave));
    stage.querySelector('journal-note')!.setAttribute('about', `Sit: ${name}${sat ? `, ${sat} min` : ''}`);
    leave.focus({ preventScroll: true });
  };
  const close = () => {
    enso.destroy(); stage.hidden = true; stage.replaceChildren();
    document.body.classList.remove('sitting');
    others.forEach(e => { e.inert = false; });
    returnTo?.focus();
  };

  const pauseButton = button('Pause', pause);
  stage.replaceChildren(disc, h('div', { class: 'words' }, words, remaining), h('div', { class: 'row' }, pauseButton, button('Time', showTime), button('End now', () => finish(false))));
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
