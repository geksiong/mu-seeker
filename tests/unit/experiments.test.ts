import { describe, expect, it } from 'vitest';
import { CUP, everything, lostWithout } from '../../src/scripts/experiments/tea-web';
import { PARTS, whatRemains } from '../../src/scripts/what-remains';

describe('a cup of tea', () => {
  it('cannot survive losing any one of its conditions', () => {
    for (const thing of everything) expect(lostWithout(thing), thing).toContain(CUP);
  });
  it('leaves the rest of the world when only the cup goes', () => expect([...lostWithout(CUP)]).toEqual([CUP]));
  it('takes only what depends on the missing thing', () => {
    expect(lostWithout('fuel')).toEqual(new Set(['fuel', 'fire', CUP]));
  });
});

describe('take the Buddhism out', () => {
  it('has something to say about every combination', () => {
    for (let mask = 0; mask < 2 ** PARTS.length; mask++) {
      const on = new Set(PARTS.filter((_, i) => mask & (1 << i)));
      expect(whatRemains(on).length).toBeGreaterThan(1);
    }
  });
  it('knows meditation on its own', () => expect(whatRemains(new Set(['meditation']))[0]).toBe('An attention exercise.'));
});
