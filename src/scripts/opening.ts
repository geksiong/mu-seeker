/* One breath, one question. */
import { find } from './dom';
import { Enso } from './enso';
import { store } from './store';

const enso = new Enso(find<HTMLCanvasElement>('canvas')), line = find('[data-line]'), enter = find('[data-enter]');
const at = (ms: number, act: () => void) => setTimeout(act, ms);
at(600, () => { line.textContent = 'Breathe in.'; enso.play(4200); });
at(5200, () => { line.textContent = 'And out.'; });
at(10200, () => { line.textContent = 'Who did that?'; });
at(12200, () => { enter.hidden = false; });
store.set('seen', true);
