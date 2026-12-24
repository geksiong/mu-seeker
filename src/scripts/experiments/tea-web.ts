/* What a cup of tea depends on, and what is lost when one thing is taken away. */
export const CUP = 'cup of tea';
export const needs: Record<string, string[]> = {
  'cup of tea': ['water', 'tea leaves', 'bowl', 'fire', 'you'],
  water: ['rain', 'pipes'], 'tea leaves': ['tea bush', 'picker'], bowl: ['clay', 'potter'], fire: ['fuel'], you: ['breath', 'ancestors'],
  rain: ['sea', 'sun'], pipes: ['strangers'], 'tea bush': ['soil', 'sun', 'rain'], picker: ['food', 'ancestors'], potter: ['food', 'ancestors'],
  clay: ['mountains'], fuel: ['old forests'], breath: ['trees'], ancestors: ['food'], strangers: ['food'],
  food: ['soil', 'sun', 'rain'], 'old forests': ['sun', 'rain'], trees: ['sun', 'soil', 'rain'], soil: ['mountains']
};
export const everything = new Set([CUP, ...Object.values(needs).flat()]);

/** Everything that cannot be here without `name`, including itself. */
export function lostWithout(name: string): Set<string> {
  const gone = new Set([name]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [thing, conditions] of Object.entries(needs)) {
      if (!gone.has(thing) && conditions.some(c => gone.has(c))) { gone.add(thing); grew = true; }
    }
  }
  return gone;
}
