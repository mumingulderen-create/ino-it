// Thema: licht of donker. De keuze wordt onthouden; zonder keuze volgt de site het systeem.
// (Het eerste zetten gebeurt al in <head>, zodat de pagina niet eerst wit flitst.)
(function () {
  const html = document.documentElement;
  const knop = document.querySelector('.theme-btn');
  const gekozen = () => { try { return localStorage.getItem('ino-thema'); } catch (e) { return null; } };
  const zet = (t) => {
    html.setAttribute('data-theme', t);
    if (knop) knop.setAttribute('aria-pressed', String(t === 'dark'));
  };
  zet(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  if (knop) knop.addEventListener('click', () => {
    const t = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    zet(t);
    try { localStorage.setItem('ino-thema', t); } catch (e) { /* opslaan mag mislukken */ }
  });
  const systeem = window.matchMedia('(prefers-color-scheme: dark)');
  const volg = (e) => { if (!gekozen()) zet(e.matches ? 'dark' : 'light'); };
  if (systeem.addEventListener) systeem.addEventListener('change', volg);
})();

// Menu op mobiel
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
const sluitMenu = () => { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', sluitMenu));

// Uitklapmenu's: diensten en taalkeuze
const drops = [...document.querySelectorAll('.nav-drop, .lang-drop')].map((drop) => {
  const knop = drop.querySelector('button');
  const sluit = () => { drop.classList.remove('open'); knop.setAttribute('aria-expanded', 'false'); };
  knop.addEventListener('click', () => {
    const open = drop.classList.toggle('open');
    knop.setAttribute('aria-expanded', String(open));
  });
  return { drop, sluit };
});
document.addEventListener('click', (e) => drops.forEach((d) => { if (!d.drop.contains(e.target)) d.sluit(); }));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { drops.forEach((d) => d.sluit()); sluitMenu(); } });

// Veelgestelde vragen
document.querySelectorAll('.faq-q').forEach((q) => {
  q.addEventListener('click', () => {
    const open = q.nextElementSibling.classList.toggle('open');
    q.setAttribute('aria-expanded', String(open));
  });
});

// Formulier: verstuurt via FormSubmit naar info@ino-it.nl en blijft op de pagina.
// Zonder JavaScript gaat het gewoon via de action van het formulier.
const form = document.getElementById('contact-form');
if (form && form.dataset.ajax) form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const knop = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form));
  if (data._honey) { status.textContent = form.dataset.melding; return; } // spam-robot
  data.pagina = location.href;
  knop.disabled = true;
  status.textContent = form.dataset.bezig;
  try {
    const r = await fetch(form.dataset.ajax, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    const antwoord = await r.json().catch(() => ({}));
    if (!r.ok || String(antwoord.success) !== 'true') throw new Error(antwoord.message || r.status);
    form.reset();
    status.textContent = form.dataset.melding;
  } catch (fout) {
    console.warn('Formulier niet verstuurd:', fout.message);
    status.textContent = form.dataset.fout;
  } finally {
    knop.disabled = false;
  }
});

const jaar = document.getElementById('jaar');
if (jaar) jaar.textContent = new Date().getFullYear();
