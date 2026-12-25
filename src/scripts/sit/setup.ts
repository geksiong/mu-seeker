/* The page before a sit: remembers choices, then begins. */
import { choice, find, pageData } from '../dom';
import { store } from '../store';
import { OPENING_BELLS, schedule, type Talk } from './schedule';
import { sit } from './session';
import { prompts } from './words';

interface Data { id: string; name: string; minutes: number; seated: boolean; breathe: boolean; journey?: boolean; lines: string[]; koans?: { id: string; phrase: string }[] }
const data = pageData<Data>();
let minutes = store.get('sit', {})[data.id] ?? data.minutes, talk: Talk = store.get('talk', 'all');
let koan = data.koans?.find(k => k.id === store.get('koan', '')) ?? data.koans?.[0];

const group = (name: string) => document.querySelector(`[data-choice=${name}]`);
choice(group('minutes')!, String(minutes), v => { minutes = Number(v); store.set('sit', { ...store.get('sit', {}), [data.id]: minutes }); });
if (group('talk')) choice(group('talk')!, talk, v => { talk = v as Talk; store.set('talk', talk); });
if (koan) choice(group('koan')!, koan.id, v => { koan = data.koans!.find(k => k.id === v); store.set('koan', v); });
const chime = document.querySelector<HTMLInputElement>('#chime');
if (chime) { chime.checked = store.get('chime', true); chime.addEventListener('change', () => store.set('chime', chime.checked)); }

find('#begin').addEventListener('click', () => {
  const seconds = minutes * 60, lines = data.lines.map(l => l.replace('{koan}', koan?.phrase ?? ''));
  sit(find('#stage'), {
    about: `Sit: ${data.name}`, seconds, breathe: data.breathe, opening: OPENING_BELLS, words: prompts(),
    cues: schedule({ lines, seated: data.seated, journey: data.journey }, seconds, talk), chime: () => chime?.checked ?? false,
    done: 'Rock gently from side to side. Stand up slowly. What you do next is also practice.', early: 'That was sitting too.'
  });
});
