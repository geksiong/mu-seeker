/* Loads only the experiment that this page is about. */
import '../journal-note';
import { find } from '../dom';
import type { Experiment } from './types';

const modules = import.meta.glob<{ start: Experiment }>(['./self.ts', './stream.ts', './arrow.ts', './anger.ts', './tea.ts', './choose.ts']);
const box = find('[data-experiment]'), after = find('[data-after]');
const { start } = await modules[`./${box.dataset.experiment}.ts`]();
start(box, { show: () => { after.hidden = false; }, hide: () => { after.hidden = true; } });
