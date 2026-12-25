/* Sitting and walking by turns, as in a Zen hall: three bells to sit, two to walk, one to come back or to end. */
import { OPENING_BELLS, type Cue } from './schedule';

export interface Hall { /** Minutes of each sitting. */ sitting: number; /** Minutes of each walk. */ walking: number; /** How many times you sit. */ times: number }
const RETURN = 45; /* seconds to walk back to your seat and settle */

export function hall({ sitting, walking, times }: Hall) {
  const bells: number[] = [], cues: Cue[] = [];
  let at = 0;
  for (let i = 0; i < times; i++) {
    bells.push(...OPENING_BELLS.map(b => at + b));
    cues.push({ at: at + 46, text: i ? 'The same seat, and not the same. Begin again.' : 'Count the breath, or follow it, or take up your question. One thing, for all the rounds.' });
    at += sitting * 60;
    if (i === times - 1) break; /* the last sitting ends with the closing bell */
    bells.push(at, at + 12);
    cues.push({ at: at + 1, text: 'Rock from side to side. Stand up slowly.' }, { at: at + 30, text: 'Walk. Eyes down, one steady pace.' });
    at += walking * 60;
    bells.push(at);
    cues.push({ at: at + 1, text: 'Walk back to your seat and settle.' });
    at += RETURN;
  }
  return { seconds: at, bells, cues };
}
