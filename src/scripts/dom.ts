/* Small helpers for building and swapping parts of a page. */
type Child = Node | string | false | null | undefined | Child[];
type Attrs = Record<string, string | number | boolean | null | undefined | ((e: any) => void)>;

const apply = (el: Element, attrs: Attrs, kids: Child[]) => {
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (typeof value === 'function') el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : String(value));
  }
  el.append(...(kids.flat(9) as Child[]).filter((k): k is Node | string => k != null && k !== false && !Array.isArray(k)));
};

/** Builds an HTML element. Text is always added as text, never as markup. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  apply(el, attrs, kids);
  return el;
}
export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: Child[]): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  apply(el, attrs, kids);
  return el;
}

/** Finds an element that the page is known to contain. */
export function find<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

/** Replaces a box's contents and moves focus to [data-focus], for keyboard and screen reader users. */
export const swap = (box: Element, ...kids: Child[]) => {
  box.replaceChildren(...(kids.flat(9) as Child[]).filter((k): k is Node | string => !!k && !Array.isArray(k)));
  box.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true });
};

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const scrollTo = (el: Element) => el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });

export const button = (label: string, onclick: (e: MouseEvent) => void, look = 'btn') => h('button', { type: 'button', class: look, onclick }, label);

/** Reads the JSON a page has left for its script. */
export const pageData = <T>(id = 'data'): T => JSON.parse(find(`#${id}`).textContent!);

/** Wires up a server-rendered <Choice>: one button of the group is pressed at a time. */
export function choice(group: Element, value: string, onpick: (value: string) => void) {
  const buttons = [...group.querySelectorAll<HTMLButtonElement>('button')];
  const press = (v: string) => buttons.forEach(b => b.setAttribute('aria-pressed', String(b.value === v)));
  buttons.forEach(b => b.addEventListener('click', () => { press(b.value); onpick(b.value); }));
  press(value);
  /* a row that scrolls sideways starts with the chosen button in view */
  const chosen = buttons.find(b => b.value === value);
  if (chosen) group.scrollLeft = chosen.offsetLeft - (group as HTMLElement).offsetLeft - (group.clientWidth - chosen.offsetWidth) / 2;
  return press;
}
