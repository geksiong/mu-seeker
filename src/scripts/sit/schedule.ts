/* When each line of guidance and each bell comes, in seconds from the start of a sit. */
export type Talk = 'all' | 'few' | 'none';
export interface Cue { at: number; text: string }
export type Posture = 'sit' | 'stand' | 'lie';
export interface Guidance { lines: string[]; seated: boolean; /** Sitting, unless something else was chosen. */ posture?: Posture; /** Each line leads to the next, so none may be cut off at the end. */ journey?: boolean }

export const OPENING_BELLS = [2, 18, 34];
/** A one-minute sit has room for a single bell. */
export const openingBells = (total: number) => total < 120 ? OPENING_BELLS.slice(0, 1) : OPENING_BELLS;
/** Long enough for a bell halfway to be of use. */
export const HALFWAY_FROM = 10;
const FIRST_WORDS = 46; /* after the third bell has mostly faded */
const BREATHE = 'Breathe out all the way. Then let the breath come by itself.';
const SETTLING: Record<Posture, string[]> = {
  sit: [
    'Let your weight drop into the seat.',
    'Lengthen the back of your neck. Let your shoulders fall.',
    'Rest one hand in the other, below the navel.',
    'Eyes half open, looking down. Nothing to look at.',
    BREATHE
  ],
  stand: [
    'Let your weight drop through both feet into the floor.',
    'Unlock your knees. Let your shoulders fall.',
    'Rest your hands on your belly, or let them hang.',
    'Eyes open, looking down a little way ahead.',
    BREATHE
  ],
  lie: [
    'Let the bed or the floor carry all of your weight.',
    'Let your legs roll outward. Let your jaw loosen.',
    'Rest your hands on your belly, or at your sides.',
    'Eyes open or closed, whichever is kinder today.',
    BREATHE
  ]
};

export function schedule({ lines, seated, posture = 'sit', journey }: Guidance, total: number, talk: Talk): Cue[] {
  if (talk === 'none') return [];
  if (total < 120) return lines.slice(0, 3).map((text, i) => ({ at: 14 + i * 14, text }));
  const short = total < 240; /* a three-minute sit has no room for the full settling-in */
  const settling = !seated ? [] : short ? [SETTLING[posture][0], BREATHE] : SETTLING[posture];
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
