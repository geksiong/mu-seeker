/* When each line of a chant comes. One line is one breath. */
import type { Cue } from './schedule';

export interface Line { text: string; say?: string }
export interface ChantCue extends Cue { say?: string; next?: string; /** Counted from one. Missing while getting ready. */ round?: number; /** The first line of a later round. */ again: boolean; seconds: number }

export const CHANT_BELL = [2];
const READY = 6, START = 14, REST = 3;

export function chantCues(lines: Line[], rounds: number, seconds: number): ChantCue[] {
  const all = Array.from({ length: rounds }, (_, r) => lines.map((line, i) => ({ ...line, round: r + 1, again: r > 0 && i === 0 && lines.length > 1 }))).flat();
  return [
    { at: READY, text: 'Sit or stand tall. Breathe in with the bar.', next: lines[0].text, again: false, seconds: START - READY },
    /* a chant of one line needs no reminder of what comes next */
    ...all.map((line, i) => ({ ...line, at: START + i * seconds, next: lines.length > 1 ? all[i + 1]?.text : undefined, seconds }))
  ];
}
export const chantLength = (lines: number, rounds: number, seconds: number) => START + lines * rounds * seconds + REST;
