/* The page of rounds: choose how long and how often, then begin. */
import { choice, find } from '../dom';
import { store } from '../store';
import { hall, type Hall } from './rounds';
import { sit } from './session';
import { prompts } from './words';

const plan: Hall = store.get('hall', { sitting: 10, walking: 5, times: 2 });
const show = () => { find('[data-length]').textContent = `About ${Math.round(hall(plan).seconds / 60)} minutes in all.`; };
for (const key of ['sitting', 'walking', 'times'] as const)
  choice(find(`[data-choice=${key}]`), String(plan[key]), v => { plan[key] = Number(v); store.set('hall', plan); show(); });
show();

find('#begin').addEventListener('click', () => {
  const { seconds, bells, cues } = hall(plan);
  sit(find('#stage'), {
    about: 'Rounds', seconds, breathe: false, bells: bells.map(at => ({ at })), cues, words: prompts(), chime: () => false,
    done: 'Rock gently from side to side. Stand up slowly. What you do next is also practice.', early: 'That was sitting too.'
  });
});
