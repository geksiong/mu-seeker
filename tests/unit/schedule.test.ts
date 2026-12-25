import { describe, expect, it } from 'vitest';
import { OPENING_BELLS, openingBells, schedule } from '../../src/scripts/sit/schedule';
import { CHANT_BELL, chantCues, chantLength } from '../../src/scripts/sit/chant';
import { hall } from '../../src/scripts/sit/rounds';
import { breathLeft } from '../../src/scripts/sit/words';

const lines = Array.from({ length: 10 }, (_, i) => `line ${i}`), seated = { lines, seated: true };

describe('the timing of a sit', () => {
  it('stays silent when asked to', () => expect(schedule(seated, 600, 'none')).toEqual([]));
  it('gives half the lines when sparse', () => {
    expect(schedule({ lines, seated: false }, 600, 'few')).toHaveLength(5);
    expect(schedule({ lines, seated: false }, 600, 'all')).toHaveLength(10);
  });
  it('settles in briefly when there are only three minutes', () => {
    expect(schedule(seated, 180, 'all')).toHaveLength(12);
    expect(schedule(seated, 300, 'all')).toHaveLength(15);
  });
  it.each([180, 300, 600, 2700])('keeps words after the opening bells, in order and readable, in %i seconds', total => {
    const at = schedule(seated, total, 'all').map(c => c.at);
    expect(at[0]).toBeGreaterThan(OPENING_BELLS.at(-1)!);
    at.slice(1).forEach((t, i) => expect(t - at[i]).toBeGreaterThan(5));
    expect(at.at(-1)).toBeLessThan(total - 25);
  });
  it('has nothing to say without lines', () => expect(schedule({ lines: [], seated: false }, 900, 'all')).toEqual([]));
});

describe('sparse guidance that leads somewhere', () => {
  it('skips lines but still arrives', () => {
    const few = schedule({ lines: lines.slice(0, 9), seated: false, journey: true }, 600, 'few').map(c => c.text);
    expect(few).toEqual(['line 0', 'line 2', 'line 4', 'line 6', 'line 8']);
  });
});

describe('the timing of a chant', () => {
  const four = ['a', 'b', 'c', 'd'].map(text => ({ text })), cues = chantCues(four, 3, 9);
  it('gives every line one breath, after the bell', () => {
    expect(cues).toHaveLength(13);
    expect(cues[0].at).toBeGreaterThan(CHANT_BELL);
    cues.slice(1).forEach((c, i) => expect(c.at + c.seconds).toBe(cues[i + 2]?.at ?? chantLength(4, 3, 9) - 3));
  });
  it('shows what comes next, and marks each new round', () => {
    expect(cues.map(c => c.next ?? '-').join('')).toBe('abcdabcdabcd-');
    expect(cues.filter(c => c.again).map(c => c.round)).toEqual([2, 3]);
  });
  it('does not chime between repeats of a single line', () => expect(chantCues([{ text: 'a' }], 21, 9).some(c => c.again || (c.round && c.next))).toBe(false));
  it('empties with the voice and fills with the in-breath', () => {
    expect([0, 7.02, 9].map(t => Math.round(breathLeft(t, 9)))).toEqual([1, 0, 1]);
  });
});

describe('one minute', () => {
  it('has one bell to open it and three lines', () => {
    expect(openingBells(60)).toEqual([2]);
    expect(openingBells(180)).toEqual(OPENING_BELLS);
    const cues = schedule(seated, 60, 'all');
    expect(cues.map(c => c.text)).toEqual(['line 0', 'line 1', 'line 2']);
    expect(cues.at(-1)!.at).toBeLessThan(50);
  });
});

describe('posture', () => {
  it('never tells someone lying down about a seat', () => {
    expect(schedule({ ...seated, posture: 'lie' }, 600, 'all').map(c => c.text).join(' ')).not.toMatch(/seat|sit/i);
    expect(schedule({ ...seated, posture: 'lie' }, 600, 'all').map(c => c.at)).toEqual(schedule(seated, 600, 'all').map(c => c.at));
  });
});

describe('rounds', () => {
  const { seconds, bells, cues } = hall({ sitting: 10, walking: 5, times: 2 });
  it('rings three to sit, two to walk and one to come back', () => {
    expect(bells).toEqual([2, 18, 34, 600, 612, 900, 947, 963, 979]);
    expect(seconds).toBe(1545);
  });
  it('keeps bells and words in order, before the closing bell', () => {
    for (const at of [bells, cues.map(c => c.at)]) expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(Math.max(...bells, ...cues.map(c => c.at))).toBeLessThan(seconds);
  });
});
