/* The day and night switch. The saved choice is applied in the page head, before anything is drawn. */
const root = document.documentElement, toggle = document.getElementById('theme')!;
const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const label = () => { toggle.textContent = dark() ? 'Day' : 'Night'; };

toggle.addEventListener('click', () => {
  root.dataset.theme = dark() ? 'light' : 'dark';
  try { localStorage.setItem('seeker.theme', JSON.stringify(root.dataset.theme)); } catch { /* not remembered */ }
  label();
  dispatchEvent(new Event('seeker:theme'));
});
label();
