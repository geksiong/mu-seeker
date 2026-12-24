import { describe, expect, it } from 'vitest';
import { places, strengths, whatHappened } from '../../src/scripts/experiments/anger-readings';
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

describe('looking for anger', () => {
  const looks = (...force: number[]) => force.map(strength => ({ place: strength ? 'Chest' : '', strength }));
  const said = (...force: number[]) => whatHappened(looks(...force)).join(' ');
  it('reports what the looks show, and does not promise calm', () => {
    expect(said(3, 2, 3, 1)).toMatch(/weaker at the end.*grew when you told the story/);
    expect(said(1, 1, 2, 3)).toContain('stronger at the end');
    expect(said(2, 3, 2, 2)).toMatch(/as strong as it began.*did not grow/);
    expect(said(2, 2, 2, 2)).toContain('stayed where it was');
    expect(said(2, 2, 2, 2)).not.toContain('moved');
  });
  it('counts the places it was found in, not the times it was missing', () => {
    expect(whatHappened([{ place: 'Chest', strength: 2 }, { place: 'Throat', strength: 2 }, { place: 'Chest', strength: 2 }, { place: '', strength: 0 }]).join(' ')).toContain('in 2 different places');
  });
  it('has something to say when it was never found', () => expect(said(0, 0, 0, 0)).not.toContain('stayed where'));
  it('offers a word for every strength', () => { expect(strengths).toHaveLength(5); expect(new Set(places).size).toBe(places.length); });
});
