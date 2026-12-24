import { describe, expect, it } from 'vitest';
import { OPENING_BELLS, schedule } from '../../src/scripts/sit/schedule';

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
