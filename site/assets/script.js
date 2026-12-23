// Thema: standaard licht. Kiest de bezoeker donker, dan wordt die keuze onthouden.
// (Het eerste zetten gebeurt al in <head>, zodat de pagina niet eerst wit flitst.)
(function () {
  const html = document.documentElement;
  const knop = document.querySelector('.theme-btn');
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
})();

// Cookiemelding en Google Analytics.
// Zonder toestemming laadt er niets van Google. De keuze staat in localStorage (ino-cookies) en geldt
// 6 maanden; daarna vragen we het opnieuw. Advertentiefuncties van Google staan altijd uit.
(function () {
  const melding = document.getElementById('cookiemelding');
  if (!melding) return;
  const SLEUTEL = 'ino-cookies';
  const GELDIG = 180 * 24 * 60 * 60; // in seconden
  const id = melding.dataset.ga;
  const vinkje = melding.querySelector('[name="statistieken"]');
  const keuzes = melding.querySelector('.cookie-keuzes');
  const zelf = melding.querySelector('.cookie-zelf');
  let geladen = false;
  let opener = null; // knop waarmee de bezoeker de melding zelf opende

  function gtag() { window.dataLayer.push(arguments); }

  const lees = () => {
    try {
      const k = JSON.parse(localStorage.getItem(SLEUTEL));
      if (k && typeof k.statistieken === 'boolean' && Date.now() - k.tijd < GELDIG * 1000) return k;
    } catch (e) { /* geen of een onleesbare keuze: opnieuw vragen */ }
    return null;
  };

  const metenAan = () => {
    if (!id) return;
    window[`ga-disable-${id}`] = false;
    if (geladen) { gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
    geladen = true;
    // De _ga-cookies lopen tegelijk af met de toestemming, ook als iemand vaker terugkomt
    const k = lees();
    const rest = k ? GELDIG - Math.floor((Date.now() - k.tijd) / 1000) : GELDIG;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: rest });
    if (!/(^|\.)ino-it\.nl$/.test(location.hostname)) return; // testen op je eigen computer telt niet mee
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(s);
  };

  const metenUit = () => {
    if (id) window[`ga-disable-${id}`] = true;
    if (geladen) gtag('consent', 'update', { analytics_storage: 'denied' });
    document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => /^_ga(_|$)/.test(n)).forEach((n) => {
      ['', '; domain=.ino-it.nl', `; domain=${location.hostname}`].forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/${d}`; });
    });
  };

  const toonKeuzes = (open) => {
    keuzes.hidden = !open;
    zelf.setAttribute('aria-expanded', String(open));
  };

  const kies = (statistieken) => {
    try { localStorage.setItem(SLEUTEL, JSON.stringify({ statistieken, tijd: Date.now() })); } catch (e) { /* opslaan mag mislukken */ }
    if (statistieken) metenAan(); else metenUit();
    melding.hidden = true;
    if (opener) opener.focus();
    opener = null;
  };

  melding.addEventListener('click', (e) => {
    const knop = e.target.closest('[data-cookie]');
    if (knop) kies(knop.dataset.cookie === 'alles' || (knop.dataset.cookie === 'opslaan' && vinkje.checked));
  });
  zelf.addEventListener('click', () => toonKeuzes(keuzes.hidden));
  document.querySelectorAll('.cookie-open').forEach((knop) => knop.addEventListener('click', () => {
    const k = lees();
    opener = knop;
    vinkje.checked = Boolean(k && k.statistieken);
    toonKeuzes(true);
    melding.hidden = false;
    document.getElementById('cookie-titel').focus();
  }));

  const keuze = lees();
  if (keuze && keuze.statistieken) metenAan(); else metenUit();
  melding.hidden = Boolean(keuze);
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

// Knop "Plan dit" bij een pakket: onderwerp kiezen en de vraag alvast invullen.
// Bij een ander pakket wisselt alleen de standaardzin; wat de bezoeker zelf typte, blijft staan.
const planKnoppen = [...document.querySelectorAll('[data-vraag]')];
planKnoppen.forEach((a) => a.addEventListener('click', () => {
  if (!form) return;
  const optie = a.dataset.onderwerp && form.querySelector(`option[data-k="${a.dataset.onderwerp}"]`);
  if (optie) optie.selected = true;
  const vak = form.querySelector('textarea');
  if (!vak) return;
  const vorige = planKnoppen.map((k) => k.dataset.vraag).find((v) => vak.value.startsWith(v));
  if (vorige) vak.value = a.dataset.vraag + vak.value.slice(vorige.length);
  else if (!vak.value.trim()) vak.value = a.dataset.vraag;
}));

const jaar = document.getElementById('jaar');
if (jaar) jaar.textContent = new Date().getFullYear();
