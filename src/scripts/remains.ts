/* "Take the Buddhism out": tap a part to remove it. */
import { find, h } from './dom';
import { PARTS, whatRemains } from './what-remains';

const on = new Set(PARTS), out = find('[data-remains]');
const paint = () => { const [verdict, ...rest] = whatRemains(on); out.replaceChildren(h('p', { class: 'big' }, verdict), ...rest.map(r => h('p', {}, r))); };
document.querySelectorAll<HTMLButtonElement>('[data-part]').forEach(b => b.addEventListener('click', () => {
  const part = b.dataset.part!;
  on.has(part) ? on.delete(part) : on.add(part);
  b.setAttribute('aria-pressed', String(on.has(part)));
  paint();
}));
paint();
