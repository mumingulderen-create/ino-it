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

// Dienstenmenu
const drop = document.querySelector('.nav-drop');
const dropBtn = drop && drop.querySelector('.nav-drop-btn');
const sluitDrop = () => { drop.classList.remove('open'); dropBtn.setAttribute('aria-expanded', 'false'); };
if (dropBtn) {
  dropBtn.addEventListener('click', () => {
    const open = drop.classList.toggle('open');
    dropBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => { if (!drop.contains(e.target)) sluitDrop(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { sluitDrop(); sluitMenu(); } });
}

// Veelgestelde vragen
document.querySelectorAll('.faq-q').forEach((q) => {
  q.addEventListener('click', () => {
    const open = q.nextElementSibling.classList.toggle('open');
    q.setAttribute('aria-expanded', String(open));
  });
});

// Formulier: in het concept nog niet gekoppeld aan een mailbox
const form = document.getElementById('contact-form');
if (form) form.addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('form-status').textContent = form.dataset.melding;
});

const jaar = document.getElementById('jaar');
if (jaar) jaar.textContent = new Date().getFullYear();
