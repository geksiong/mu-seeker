/* The page before a sit: remembers choices, then begins. */
import { choice, find, pageData } from '../dom';
import { store } from '../store';
import { HALFWAY_FROM, openingBells, schedule, type Posture, type Talk } from './schedule';
import { sit } from './session';
import { prompts } from './words';

interface Data { id: string; name: string; minutes: number; seated: boolean; breathe: boolean; journey?: boolean; lines: string[]; koans?: { id: string; phrase: string }[] }
const data = pageData<Data>();
/* a link can ask for a length, which is not remembered */
const asked = Number(new URLSearchParams(location.search).get('minutes'));
const offered = [...document.querySelectorAll<HTMLButtonElement>('[data-choice=minutes] button')].map(b => Number(b.value));
let minutes = offered.includes(asked) ? asked : store.get('sit', {})[data.id] ?? data.minutes, posture: Posture = data.seated ? store.get('posture', 'sit') : 'sit', talk: Talk = store.get('talk', 'all');
let koan = data.koans?.find(k => k.id === store.get('koan', '')) ?? data.koans?.[0];

const group = (name: string) => document.querySelector(`[data-choice=${name}]`);
choice(group('minutes')!, String(minutes), v => { minutes = Number(v); store.set('sit', { ...store.get('sit', {}), [data.id]: minutes }); show(); });
if (group('talk')) choice(group('talk')!, talk, v => { talk = v as Talk; store.set('talk', talk); show(); });
if (group('posture')) choice(group('posture')!, posture, v => { posture = v as Posture; store.set('posture', posture); show(); });
if (koan) choice(group('koan')!, koan.id, v => { koan = data.koans!.find(k => k.id === v); store.set('koan', v); });
/** A tick box that is remembered. Not every sit has every box, and a hidden one does not count. */
const tick = (key: 'chime' | 'halfway' | 'quietEnd', fallback: boolean) => {
  const box = document.querySelector<HTMLInputElement>(`#${key}`);
  if (box) { box.checked = store.get(key, fallback); box.addEventListener('change', () => { store.set(key, box.checked); show(); }); }
  return { show: (on: boolean) => { if (box) box.closest('label')!.hidden = !on; }, get on() { return !!box?.checked && !box.closest('label')!.hidden; } };
};
const quietEnd = tick('quietEnd', false), chime = tick('chime', true), halfway = tick('halfway', false);
const silent = () => !data.lines.length || talk === 'none';
/** Shows only the boxes that mean something for the present choices. */
function show() {
  quietEnd.show(posture === 'lie');
  chime.show(!silent() && !quietEnd.on);
  halfway.show(silent() && minutes >= HALFWAY_FROM && !quietEnd.on);
}
show();
const DONE: Record<Posture, string> = {
  sit: 'Rock gently from side to side. Stand up slowly. What you do next is also practice.',
  stand: 'Shift your weight from foot to foot. What you do next is also practice.',
  lie: 'If you are getting up, roll on to your side first and rest there. If you are going to sleep, good night.'
};

find('#begin').addEventListener('click', () => {
  const seconds = minutes * 60, lines = data.lines.map(l => l.replace('{koan}', koan?.phrase ?? ''));
  sit(find('#stage'), {
    about: `Sit: ${data.name}`, seconds, breathe: data.breathe, words: prompts(), quietEnd: quietEnd.on,
    bells: [...openingBells(seconds).map(at => ({ at })), ...halfway.on ? [{ at: seconds / 2, pitch: 260, gain: 0.15, length: 12 }] : []],
    cues: schedule({ lines, seated: data.seated, posture, journey: data.journey }, seconds, talk), chime: () => chime.on,
    done: DONE[posture], early: 'That was sitting too.'
  });
});
