/* What is left of Zen when parts of it are removed. The first line returned is a verdict. */
export const PARTS = ['meditation', 'insight', 'ethics', 'compassion', 'sangha', 'ritual'];

export function whatRemains(on: ReadonlySet<string>): string[] {
  const has = (part: string) => on.has(part), lost = PARTS.length - on.size;
  if (!lost) return ['Zen, more or less as a monastery would know it.', 'Now take something out. Most of us practise with some of these missing. What changes?'];
  if (!on.size) return ['Nothing left.', 'Letting go of forms can be part of the path. But there has to be something to practise first, or this is only an idea about letting go.'];
  if (on.size === 1 && has('meditation')) return ['An attention exercise.', 'This is roughly what many apps offer. It can really help with stress and focus. It has nothing to say about what the attention is for: a sniper can have it too.'];
  const n: string[] = [];
  if (!has('meditation')) n.push('Without sitting, the rest risks being a philosophy you agree with.');
  if (!has('insight')) n.push('Without looking into the self, practice becomes self-improvement, and the self is very willing to be improved.');
  if (!has('ethics')) n.push('Without precepts, insight has no guard rails. Zen’s own history has teachers who proved it.');
  if (!has('compassion')) n.push('Without the vow, it is a private hobby. The ox-herder never goes back to the market.');
  if (!has('sangha')) n.push('Without a teacher or companions, nobody can tell you when you are fooling yourself.');
  if (!has('ritual')) n.push('Without ritual, little may seem lost, and many secular groups do well. But a bow teaches the body something that ideas do not.');
  return [lost === 1 ? 'Still recognisable, with a gap.' : on.size <= 2 ? 'Something useful. Would you call it Zen?' : 'A modern, partial practice. Like most people’s.', ...n];
}
