/* What four looks at an irritation add up to. */
export const strengths = ['Gone', 'Faint', 'Clear', 'Strong', 'Fierce'] as const;
export const places = ['Jaw or face', 'Throat', 'Chest', 'Stomach', 'Hands or arms', 'Somewhere else'] as const;
export interface Reading { place: string; strength: number }

/** The looks are: body, body, story, body. */
export const STORY = 2;

/** Says only what the readings show, whichever way they went. */
export function whatHappened(looks: Reading[]): string[] {
  const force = looks.map(l => l.strength), [first] = force, last = force.at(-1)!, told = force[STORY] - force[STORY - 1];
  const where = new Set(looks.filter(l => l.strength).map(l => l.place));
  if (!where.size) return ['You could not find it once. It was easy to name and hard to catch.'];
  const said: string[] = [];
  if (new Set(force).size === 1 && where.size === 1) said.push('It stayed where it was, as strong as it was. That is a fair result. A few breaths are not long, and some irritations take an afternoon.');
  else if (last < first) said.push('It was weaker at the end than at the start, and nobody pushed it out.');
  else if (last > first) said.push('It was stronger at the end than at the start. Looking does not always calm things down. It still did not hold still.');
  else said.push('It ended about as strong as it began, but it did not hold still in between.');
  if (told > 0) said.push('It grew when you told the story again. Nothing new had happened. The telling was enough.');
  else if (told < 0) said.push('It did not grow when you told the story again. Perhaps the story had already lost some of its heat.');
  if (where.size > 1) said.push(`It also moved: you found it in ${where.size} different places.`);
  return said;
}
