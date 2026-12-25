/* When each line of guidance and each bell comes, in seconds from the start of a sit. */
export type Talk = 'all' | 'few' | 'none';
export interface Cue { at: number; text: string }
export interface Guidance { lines: string[]; seated: boolean; /** Each line leads to the next, so none may be cut off at the end. */ journey?: boolean }

export const OPENING_BELLS = [2, 18, 34];
const FIRST_WORDS = 46; /* after the third bell has mostly faded */
const SETTLING = [
  'Let your weight drop into the seat.',
  'Lengthen the back of your neck. Let your shoulders fall.',
  'Rest one hand in the other, below the navel.',
  'Eyes half open, looking down. Nothing to look at.',
  'Breathe out all the way. Then let the breath come by itself.'
];

export function schedule({ lines, seated, journey }: Guidance, total: number, talk: Talk): Cue[] {
  if (talk === 'none') return [];
  const short = total < 240; /* a three-minute sit has no room for the full settling-in */
  const settling = !seated ? [] : short ? [SETTLING[0], SETTLING.at(-1)!] : SETTLING;
  const gap = short ? 10 : 16;
  const guided = talk !== 'few' ? lines : journey ? lines.filter((_, i) => i % 2 === 0) : lines.slice(0, Math.ceil(lines.length / 2));
  const from = FIRST_WORDS + settling.length * gap, span = total - 25 - from;
  /* closer together at first, then further apart; evenly spaced when time is short */
  const curve = span / guided.length < 20 ? 1 : 1.35;
  return [
    ...settling.map((text, i) => ({ at: FIRST_WORDS + i * gap, text })),
    ...guided.map((text, i) => ({ at: from + span * (i / guided.length) ** curve, text }))
  ];
}
