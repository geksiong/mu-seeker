/* Fixed sets of values that both the content and the pages rely on. */
export const groups = [
  { id: 'start', name: 'Start here' },
  { id: 'texts', name: 'The core texts', about: 'What each one covers, why Zen cares about it, and how to approach it. The Heart Sutra is here in full, and the Platform Sutra in an abridged translation.' },
  { id: 'ideas', name: 'The ideas', about: 'What the rest of Zen depends on, and what its best-known phrases mean.' },
  { id: 'practice', name: 'Practice' },
  { id: 'schools', name: 'The schools', about: 'Zen’s relatives, its own branches, and whether you have to choose between them.' },
  { id: 'arts', name: 'Zen and beauty', about: 'Tea, gardens, ink and worn-out bowls: what Zen gave them, and what was added later.' },
  { id: 'beside', name: 'Beside Zen', about: 'Other traditions that asked the same questions: where they agree with Zen, and where the likeness ends.' },
  { id: 'history', name: 'Zen then and now', about: 'Its real history, and its life in the modern world.' }
] as const;

export const lanes = [
  { id: 'india', name: 'India and beyond' },
  { id: 'china', name: 'China' },
  { id: 'korea-vietnam', name: 'Korea and Vietnam' },
  { id: 'japan', name: 'Japan' },
  { id: 'west', name: 'The West' }
] as const;

export const kinds = [
  { id: 'person', name: 'People' },
  { id: 'text', name: 'Texts' },
  { id: 'family', name: 'Wider family' }
] as const;

/** When an everyday practice fits in. */
export const moments = [
  { id: 'breath', name: 'In a breath or two' },
  { id: 'hands', name: 'With your hands' },
  { id: 'people', name: 'With other people' },
  { id: 'week', name: 'For a week' }
] as const;

export const origins = ['taoist', 'buddhist', 'both'] as const;

/** The main areas of the site, in the order they are shown. `tab` puts one in the main navigation. */
export const areas = [
  { path: '/inquire/', mark: '問', name: 'Inquire', about: 'Experiments on the self', tab: true },
  { path: '/sit/', mark: '坐', name: 'Sit', about: 'Guided meditation, text and bells', tab: true },
  { path: '/trace/', mark: '流', name: 'Trace', about: 'From India to your screen', tab: true },
  { path: '/compare/', mark: '比', name: 'Compare', about: 'Beside Taoism, the Stoics and others', tab: true },
  { path: '/library/', mark: '經', name: 'Library', about: 'The core texts and ideas, explained in full', tab: true },
  { path: '/zen/', mark: '地', name: 'What is Zen?', about: 'And why it is still Buddhism', tab: false }
];
