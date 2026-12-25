/* Offers one everyday practice, the same one all day. "Another one" goes on to the next. */
import { find } from './dom';
const all = [...document.querySelectorAll('.everyday')], box = find('[data-today]'), now = new Date();
let at = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5) % all.length;
const show = () => box.replaceChildren(...[...all[at].children].map(e => e.cloneNode(true)));
find('[data-another]').addEventListener('click', () => { at = (at + 4) % all.length; show(); }); /* four on, for a different kind */
show();
find('.today').hidden = false;
