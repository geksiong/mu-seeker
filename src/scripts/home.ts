import { find } from './dom';
import { Enso } from './enso';
const enso = new Enso(find<HTMLCanvasElement>('.brush canvas'));
enso.play();
find('.brush').addEventListener('click', () => enso.play());
