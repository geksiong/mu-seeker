/* The chanting page: choose a chant, how often and how fast, then begin. */
import { choice, find, pageData } from '../dom';
import { store } from '../store';
import { CHANT_BELL, chantCues, chantLength, type Line } from './chant';
import { sit } from './session';
import { chantWords } from './words';

interface Chant { id: string; name: string; rounds: number; lines: Line[] }
const chants = pageData<Chant[]>(), asked = new URLSearchParams(location.search).get('chant');
const byId = (id: string | null) => chants.find(c => c.id === id);
let chant = byId(asked) ?? byId(store.get('chant', '')) ?? chants[0], pace = store.get('pace', 9);
const rounds = () => store.get('rounds', {})[chant.id] ?? chant.rounds;
let times = rounds();

const length = () => chantLength(chant.lines.length, times, pace);
const show = () => {
  document.querySelectorAll<HTMLElement>('[data-chant]').forEach(e => { e.hidden = e.dataset.chant !== chant.id; });
  find('[data-length]').textContent = length() < 75 ? 'About a minute.' : `About ${Math.round(length() / 60)} minutes.`;
};
const pressTimes = choice(find('[data-choice=rounds]'), String(times), v => { times = Number(v); store.set('rounds', { ...store.get('rounds', {}), [chant.id]: times }); show(); });
choice(find('[data-choice=chant]'), chant.id, v => { chant = byId(v)!; store.set('chant', v); times = rounds(); pressTimes(String(times)); show(); });
choice(find('[data-choice=pace]'), String(pace), v => { pace = Number(v); store.set('pace', pace); show(); });
show();

find('#begin').addEventListener('click', () => sit(find('#stage'), {
  about: `Chant: ${chant.name}`, seconds: length(), breathe: false, bells: [{ at: CHANT_BELL }], words: chantWords(times),
  cues: chantCues(chant.lines, times, pace), chime: cue => cue.again,
  done: 'Listen to the room. The sound has stopped. What has not?', early: 'That was chanting too.'
}));
