import './site.css';

// Seasonal skin: December to early January = parol (lantern night). Add ?season=fiesta or ?season=parol to preview.
const m = new Date().getMonth(); // 0 = January
const d = new Date().getDate();
const auto = m === 11 || (m === 0 && d <= 6) ? 'parol' : 'fiesta';
const forced = new URLSearchParams(location.search).get('season');
document.documentElement.dataset.season = forced === 'parol' || forced === 'fiesta' ? forced : auto;

// Work page filters (progressive: without JS every project is simply shown).
const chips = document.querySelectorAll('.filters button');
chips.forEach((b) => b.addEventListener('click', () => {
  chips.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const f = b.dataset.filter;
  document.querySelectorAll('[data-cat]').forEach((c) => { c.hidden = f !== 'all' && c.dataset.cat !== f; });
}));

// Contact form: opens the visitor's email app with the message filled in (no server needed).
const form = document.querySelector('form.contact');
if (form) form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const body = encodeURIComponent(`${f.get('message')}\n\n- ${f.get('name')}`);
  location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Hello from your portfolio')}&body=${body}`;
});
