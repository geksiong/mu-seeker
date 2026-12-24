/* <journal-note about="Find the self" prompt="..."> : a few words, kept on this device. */
import { button, h } from './dom';
import { store } from './store';

class JournalNote extends HTMLElement {
  connectedCallback() {
    if (this.firstChild) return;
    const about = () => this.getAttribute('about') ?? '';
    const area = h('textarea', { id: 'journal-text', rows: 3, placeholder: 'A few words, or none' });
    const said = h('span', { role: 'status', class: 'soft' });
    const keep = () => {
      const text = area.value.trim();
      if (!text) { said.textContent = 'Nothing written, nothing saved.'; return; }
      const saved = store.set('journal', [{ t: Date.now(), about: about(), text }, ...store.get('journal', [])]);
      if (saved) area.value = '';
      said.textContent = saved ? 'Saved on this device.' : 'This browser would not save it. Copy it somewhere safe.';
    };
    this.append(h('label', { for: 'journal-text' }, this.getAttribute('prompt') || 'What did you notice?'), area, h('div', { class: 'row' }, button('Keep in journal', keep), said));
  }
}
if (!customElements.get('journal-note')) customElements.define('journal-note', JournalNote);
