// Bouwt de INO IT-site in twee talen (NL op /, EN op /en/) naar ../docs (die map toont GitHub Pages).
// Gebruik: node site/build.js            (de echte site voor ino-it.nl: nette URL's, CNAME, zonder conceptbalk)
//          node site/build.js --concept  (met gele conceptbalk en noindex)
//          node site/build.js --lokaal   (relatieve links, werkt ook door index.html te dubbelklikken)
//
// Teksten staan in inhoud.nl.js, inhoud.en.js en inhoud.tr.js. [[tekst]] wordt een geel vak (nog invullen of bevestigen).
// Elke pagina heeft een vaste sleutel ('home', 'privacy' of 'dienst:<key>'); daarmee worden NL en EN aan
// elkaar gekoppeld (taalknop, hreflang, sitemap). De map docs wordt bij elke build opnieuw gemaakt.
const fs = require('fs');
const path = require('path');

const LIVE = !process.argv.includes('--lokaal');
const CONCEPT = process.argv.includes('--concept');
const DOMEIN = 'https://ino-it.nl';
const TALEN = { nl: require('./inhoud.nl'), en: require('./inhoud.en'), tr: require('./inhoud.tr') };
const out = path.resolve(__dirname, '..', 'docs');

const TEL = '+31684465638';
const TEL_TEKST = '06 84 46 56 38';
const WA = 'https://wa.me/31684465638';
const MAIL = 'info@ino-it.nl';
// Zelfde bedrijf als ino-elektra.nl en ino-lamp.nl (INO Techniek en Installatie)
const KVK = '86669346';
const BTW = 'NL004290158B83';
const ADRES = 'Kaap Hoorndreef 12 B, 3563 AS Utrecht';
// Werkgebied voor Google (gestructureerde gegevens): eerst Utrecht, dan regio Harderwijk
const WERKGEBIED = ['Utrecht', 'Harderwijk', 'Ermelo', 'Putten', 'Nunspeet', 'Elburg', 'Zeewolde'];
// IndexNow (Bing, Yandex, Seznam, Naver): sleutel staat als <sleutel>.txt in de root; melden met node site/indexnow.js
const INDEXNOW_KEY = '6b760e997372f568d89e0f4067afd837';
// Google Analytics: metings-ID (begint met G-, mag openbaar zijn). Laadt pas na toestemming in de cookiemelding.
const GA_ID = 'G-HP8SN1RK2P';
// Taalcode voor Facebook, WhatsApp en LinkedIn (og:locale)
const OG_LOCALE = { nl: 'nl_NL', en: 'en_GB', tr: 'tr_TR' };

// Lijn-iconen per dienst (24x24, stroke)
const ICOON = {
  netwerk: '<path d="M4 7h16v6H4zM7 10h.01M10 10h.01M13 10h.01M8 13v4M16 13v4M5 17h14"/>',
  camera: '<path d="M3 8h12l4-2v8l-4-2H3zM7 14v3M4 17h6"/>',
  slim: '<path d="M3 11l9-7 9 7M5 10v10h14V10M13 11l-3 4h4l-3 4"/>',
  pc: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  ai: '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7zM19 16c.3 1.6 1 2.3 2.5 2.5-1.5.2-2.2 1-2.5 2.5-.3-1.5-1-2.3-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5z"/>',
  web: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M9 12l-2 2 2 2M15 12l2 2-2 2"/>',
  beheer: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  reclame: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8M8 14.5l1.6-5 1.6 5M8.5 13h2.2M13.5 9.5v5h1.2a2.5 2.5 0 0 0 0-5z"/>',
  reserve: '<path d="M12 11v10M8.5 21h7M9.2 7.7a4 4 0 0 1 5.6 0M6.4 4.9a8 8 0 0 1 11.2 0"/><circle cx="12" cy="10.5" r="1"/>',
  energie: '<path d="M5 4h14l2 9H3zM4 8.5h16M10 4l-.7 9M14 4l.7 9M12 13v4M8 21h8M13.5 15.5l-2 3h2l-2 3"/>',
  verhuur: '<path d="M12 3L3 20h18zM10 20l2-4 2 4M17.5 6.5a3 3 0 0 1 3 3M17.5 3.5a6 6 0 0 1 6 6"/>',
};
const icoon = (key) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICOON[key]}</svg>`;

// Logo als inline SVG: de kleuren volgen het thema via CSS (.logo-ink, .logo-blue)
const LOGO = '<svg viewBox="0 3 224 76" width="224" height="76" aria-hidden="true" focusable="false">'
  + '<path d="M11.57 20.93 A11 11 0 0 1 28.43 20.93 M5.45 15.79 A19 19 0 0 1 34.55 15.79" fill="none" stroke="#72cf39" stroke-width="5.5" stroke-linecap="round"/>'
  + '<circle cx="20" cy="28" r="5" fill="#72cf39"/>'
  + '<path class="logo-ink" d="M20 42 V70 M44 70 V46 A15 15 0 0 1 74 46 V70" fill="none" stroke="#0e1726" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
  + '<circle class="logo-blue" cx="114" cy="50" r="20" fill="none" stroke="#1d6fe0" stroke-width="10"/>'
  + '<circle class="logo-blue-fill" cx="106.5" cy="50" r="3.6" fill="#1d6fe0"/>'
  + '<circle class="logo-blue-fill" cx="121.5" cy="50" r="3.6" fill="#1d6fe0"/>'
  + '<path class="logo-ink" d="M172 30V70M184 30H216M200 30V70" fill="none" stroke="#0e1726" stroke-width="10" stroke-linecap="round"/>'
  + '</svg>';

const MAAN = '<svg class="ico-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
const ZON = '<svg class="ico-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const PIJL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
// Vlaggen voor de taalkeuze (eigen SVG: Windows toont vlag-emoji niet)
const VLAG = {
  nl: '<svg class="vlag" viewBox="0 0 9 6" preserveAspectRatio="none" aria-hidden="true"><path fill="#AE1C28" d="M0 0h9v2H0z"/><path fill="#fff" d="M0 2h9v2H0z"/><path fill="#21468B" d="M0 4h9v2H0z"/></svg>',
  en: '<svg class="vlag" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#012169" d="M0 0h60v30H0z"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>',
  tr: '<svg class="vlag" viewBox="0 0 1200 800" aria-hidden="true"><path fill="#E30A17" d="M0 0h1200v800H0z"/><circle cx="425" cy="400" r="200" fill="#fff"/><circle cx="475" cy="400" r="160" fill="#E30A17"/><path fill="#fff" d="M583.3 400l180.9 58.8-111.8-153.9v190.2l111.8-153.9z"/></svg>',
};

// Zet het thema vóór de eerste weergave. Standaard licht; donker alleen als de bezoeker dat zelf koos.
const THEMA_SCRIPT = "<script>(function(){var t;try{t=localStorage.getItem('ino-thema')}catch(e){}"
  + "if(t!=='dark')t='light';"
  + "document.documentElement.setAttribute('data-theme',t)})()</script>";

// ---- hulpjes ----
const geel = (s) => String(s).replace(/\[\[(.+?)\]\]/g, '<span class="fill-in">$1</span>');
const kaal = (s) => String(s).replace(/\[\[(.+?)\]\]/g, '$1').replace(/<[^>]+>/g, '');
const attr = (s) => kaal(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const lijst = (arr, fn) => arr.map(fn).join('');
// Eerste letter klein, behalve bij afkortingen (AI, PC, IT)
const klein = (s) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

// ---- adressen ----
const startUrl = (lang) => (lang === 'nl' ? '/' : `/${lang}/`);
const dienstUrl = (lang, d) => `${startUrl(lang)}${TALEN[lang].ui.dienstenPad}/${d.slug}/`;
const dienst = (lang, key) => {
  const d = TALEN[lang].diensten.find((x) => x.key === key);
  if (!d) throw new Error(`Dienst "${key}" ontbreekt in inhoud.${lang}.js`);
  return d;
};

// Prijssoort: thuis = particulier incl. btw, zakelijk = richtprijs excl. btw.
// Een aanbodblok krijgt zijn soort uit de noot ("Inclusief btw…" of "Exclusief btw…").
const soortVan = (lang, noot) => {
  const P = TALEN[lang].ui.prijs;
  if (noot.startsWith(P.inclPrefix)) return 'thuis';
  if (noot.startsWith(P.exclPrefix)) return 'zakelijk';
  return null;
};
const badge = (lang, soort) => (soort ? `<span class="prijs-badge ${soort}">${TALEN[lang].ui.prijs[soort]}</span>` : '');
// Rest van de noot na "Inclusief btw" of "Exclusief btw" (bijv. "per gebruiker per maand"), met hoofdletter
const restNoot = (lang, noot) => {
  const P = TALEN[lang].ui.prijs;
  if (!soortVan(lang, noot)) return noot;
  const rest = noot.replace(P.inclPrefix, '').replace(P.exclPrefix, '').replace(/^[,\s]+/, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

const privacyUrl = (lang) => `${startUrl(lang)}${TALEN[lang].privacy.slug}/`;
// Pagina's zonder eigen contactblok sturen "Contact" naar het formulier op de homepage
const contactLink = (lang, key) => (key === 'home' || key.startsWith('dienst:') ? '#contact' : `${startUrl(lang)}#contact`);

const URLS = { home: {}, privacy: {} };
for (const lang of Object.keys(TALEN)) {
  for (const d of TALEN[lang].diensten) (URLS[`dienst:${d.key}`] ||= {})[lang] = dienstUrl(lang, d);
  URLS.home[lang] = startUrl(lang);
  URLS.privacy[lang] = privacyUrl(lang);
}
for (const [key, u] of Object.entries(URLS)) {
  for (const lang of Object.keys(TALEN)) if (!u[lang]) throw new Error(`Pagina ${key} heeft geen ${lang}-versie`);
}

const akkoordTekst = (c, link) => (c.akkoord.includes('{privacy}') ? c.akkoord.replace('{privacy}', link) : `${c.akkoord} ${link}`);
const andereTalen = (lang) => Object.keys(TALEN).filter((l) => l !== lang);
const taalUrl = (key, l) => (key === '404' ? startUrl(l) : URLS[key][l]);

// Root-relatieve links (/diensten/x/) omzetten naar relatieve links met index.html,
// zodat de site ook werkt door index.html te openen. Met --live blijven de nette URL's staan.
function relatief(html, url) {
  if (LIVE) return html;
  const mappen = url.split('/').filter(Boolean).length - (url.endsWith('/') ? 0 : 1);
  const terug = '../'.repeat(mappen) || './';
  return html.replace(/(href|src|action)="\/(?!\/)([^"]*)"/g, (m, a, p) => {
    const [pad, ...rest] = p.split('#');
    const hash = rest.length ? `#${rest.join('#')}` : '';
    const doel = pad === '' || pad.endsWith('/') ? `${pad}index.html` : pad;
    return `${a}="${terug}${doel}${hash}"`;
  });
}

// ---------------------------------------------------------------- gestructureerde gegevens (schema.org)
// Vertelt Google wie INO IT is, waar we werken en welke diensten er zijn (lokale zoekresultaten).
// Home: het bedrijf. Dienstpagina's: bedrijf + dienst + kruimelpad. Privacy en 404: niets.
const BEDRIJF_ID = `${DOMEIN}/#bedrijf`;
function bedrijf(lang) {
  return {
    '@type': 'LocalBusiness',
    '@id': BEDRIJF_ID,
    name: 'INO IT',
    legalName: 'INO Techniek en Installatie',
    url: `${DOMEIN}${startUrl(lang)}`,
    logo: { '@type': 'ImageObject', url: `${DOMEIN}/assets/logo.png`, width: 512, height: 512 },
    image: [`${DOMEIN}/assets/logo.png`, `${DOMEIN}/assets/og-image.png`],
    description: kaal(TALEN[lang].home.meta),
    telephone: TEL,
    email: MAIL,
    vatID: BTW,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Kaap Hoorndreef 12 B',
      postalCode: '3563 AS',
      addressLocality: 'Utrecht',
      addressCountry: 'NL',
    },
    areaServed: WERKGEBIED.map((plaats) => ({ '@type': 'City', name: plaats })),
    knowsLanguage: Object.keys(TALEN),
  };
}

function jsonLd(lang, key) {
  let data;
  if (key === 'home') {
    data = { '@context': 'https://schema.org', ...bedrijf(lang) };
  } else if (key.startsWith('dienst:')) {
    const d = dienst(lang, key.slice('dienst:'.length));
    const url = `${DOMEIN}${dienstUrl(lang, d)}`;
    data = {
      '@context': 'https://schema.org',
      '@graph': [
        bedrijf(lang),
        {
          '@type': 'Service',
          '@id': `${url}#dienst`,
          name: kaal(d.naam),
          description: kaal(d.meta),
          url,
          provider: { '@id': BEDRIJF_ID },
          areaServed: WERKGEBIED.map((plaats) => ({ '@type': 'City', name: plaats })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: kaal(TALEN[lang].ui.home), item: `${DOMEIN}${startUrl(lang)}` },
            { '@type': 'ListItem', position: 2, name: kaal(d.naam), item: url },
          ],
        },
      ],
    };
  } else {
    return '';
  }
  // < als \u003c, zodat tekst nooit de script-tag kan afsluiten
  return `\n<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

// ---------------------------------------------------------------- onderdelen
function header(lang, key) {
  const T = TALEN[lang]; const u = T.ui; const start = startUrl(lang);
  const dienstLinks = lijst(T.diensten, (d) => `<a href="${dienstUrl(lang, d)}"><span class="mini-icon">${icoon(d.key)}</span><span><b>${d.naam}</b><small>${d.kort}</small></span></a>`);
  return `
<a class="skip" href="#inhoud">${u.skip}</a>
${CONCEPT ? `<div class="concept-bar">${u.concept}</div>` : ''}
<header class="site-header">
  <div class="container nav-wrap">
    <a class="brand" href="${start}" aria-label="${u.brandAria}">${LOGO}</a>
    <nav id="menu" aria-label="${u.hoofdmenu}">
      <div class="nav-drop">
        <button class="nav-drop-btn" type="button" aria-expanded="false" aria-controls="dienstmenu">${u.nav.diensten}${PIJL}</button>
        <div class="nav-drop-panel" id="dienstmenu">${dienstLinks}</div>
      </div>
      <a href="${start}#thuis">${u.nav.thuis}</a>
      <a href="${start}#zakelijk">${u.nav.zakelijk}</a>
      <a href="${start}#werkwijze">${u.nav.werkwijze}</a>
      <a href="${start}#werk">${u.nav.werk}</a>
      <a href="${start}#faq">${u.nav.faq}</a>
      <a class="nav-cta" href="${contactLink(lang, key)}">${u.nav.contact}</a>
    </nav>
    <div class="header-tools">
      <div class="lang-drop">
        <button class="lang-btn" type="button" aria-expanded="false" aria-controls="taalmenu" aria-label="${u.taal.kies}: ${u.taal.naam}" title="${u.taal.kies}">${VLAG[lang]}<span>${u.taal.code}</span>${PIJL}</button>
        <div class="lang-panel" id="taalmenu">${lijst(Object.keys(TALEN), (l) => `<a href="${taalUrl(key, l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${VLAG[l]}<span>${TALEN[l].ui.taal.naam}</span></a>`)}</div>
      </div>
      <button class="theme-btn" type="button" aria-pressed="false" aria-label="${u.thema}" title="${u.thema}">${MAAN}${ZON}</button>
    </div>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="${u.menu}">☰</button>
  </div>
</header>`;
}

function footer(lang, key) {
  const T = TALEN[lang]; const u = T.ui; const f = u.footer;
  return `
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <div class="footer-logo" role="img" aria-label="INO IT">${LOGO}</div>
      <p>${f.over}</p>
    </div>
    <div>
      <h4>${f.diensten}</h4>
      ${lijst(T.diensten, (d) => `<a href="${dienstUrl(lang, d)}">${d.naam}</a>`)}
    </div>
    <div>
      <h4>${f.ook}</h4>
      <a href="https://ino-elektra.nl">${f.elektra}</a>
      <a href="https://ino-lamp.nl">${f.lamp}</a>
      ${lijst(andereTalen(lang), (l) => `<a class="taal-link" href="${taalUrl(key, l)}" hreflang="${l}" lang="${l}">${VLAG[l]}${TALEN[l].ui.taal.naam}</a>`)}
    </div>
    <div>
      <h4>${f.gegevens}</h4>
      <p>Kaap Hoorndreef 12 B<br>3563 AS ${f.plaats}<br>${MAIL}<br>${f.kvk} ${KVK}<br>${f.btw} ${BTW}</p>
    </div>
  </div>
  <p class="copyright">© <span id="jaar">2026</span> INO Techniek en Installatie · <a href="${privacyUrl(lang)}">${f.privacy}</a> · ${cookieKnop(lang)}</p>
</footer>
<nav class="mobile-bar" aria-label="${u.mobiel.aria}">
  <a href="tel:${TEL}">${u.mobiel.bel}</a>
  <a href="${WA}">${u.mobiel.whatsapp}</a>
  <a href="${contactLink(lang, key)}">${u.mobiel.contact}</a>
</nav>
${cookiemelding(lang)}`;
}

// Cookiemelding. Accepteren en weigeren staan naast elkaar en zien er gelijk uit, en het vinkje staat
// standaard uit: dat eist de Autoriteit Persoonsgegevens. Gedrag en opslag: zie assets/script.js.
const cookieKnop = (lang) => `<button class="cookie-open" type="button" aria-controls="cookiemelding">${TALEN[lang].ui.cookies.instellingen}</button>`;
function cookiemelding(lang) {
  const c = TALEN[lang].ui.cookies;
  return `<section class="cookie" id="cookiemelding" aria-labelledby="cookie-titel" data-ga="${GA_ID}" hidden>
  <h2 id="cookie-titel" tabindex="-1">${c.titel}</h2>
  <p>${c.tekst} <a href="${privacyUrl(lang)}">${c.meer}</a></p>
  <div class="cookie-keuzes" id="cookie-keuzes" hidden>
    <label class="cookie-keuze"><input type="checkbox" checked disabled><span><b>${c.nodigTitel}</b>${c.nodigTekst}</span></label>
    <label class="cookie-keuze"><input type="checkbox" name="statistieken"><span><b>${c.statTitel}</b>${c.statTekst}</span></label>
    <button class="btn btn-ghost full" type="button" data-cookie="opslaan">${c.opslaan}</button>
  </div>
  <div class="cookie-knoppen">
    <button class="btn btn-primary" type="button" data-cookie="alles">${c.alles}</button>
    <button class="btn btn-primary" type="button" data-cookie="nodig">${c.nodig}</button>
  </div>
  <button class="cookie-zelf" type="button" aria-expanded="false" aria-controls="cookie-keuzes">${c.zelf}</button>
</section>`;
}

function faq(vragen) {
  return `<div class="faq">${lijst(vragen, ([v, a]) => `
      <button class="faq-q" type="button" aria-expanded="false">${v}<span aria-hidden="true">+</span></button>
      <div class="faq-a"><p>${a}</p></div>`)}
    </div>`;
}

function contact(lang, onderwerp) {
  const c = TALEN[lang].ui.contact;
  return `
<section class="section soft" id="contact">
  <div class="container form-layout">
    <div>
      <p class="eyebrow">${c.eyebrow}</p>
      <h2>${c.titel}</h2>
      <p class="lead">${c.lead}</p>
      <div class="contact-list">
        <a href="tel:${TEL}"><strong>${c.bel}</strong><span>${TEL_TEKST}</span></a>
        <a href="${WA}"><strong>${c.whatsapp}</strong><span>${c.whatsappSub}</span></a>
        <a href="mailto:${MAIL}"><strong>${c.mail}</strong><span>${MAIL}</span></a>
      </div>
    </div>
    <form class="quote-form" id="contact-form" action="https://formsubmit.co/${MAIL}" method="POST" data-ajax="https://formsubmit.co/ajax/${MAIL}" data-melding="${attr(c.melding)}" data-bezig="${attr(c.bezig)}" data-fout="${attr(c.fout)}">
      <input type="hidden" name="_subject" value="Aanvraag via ino-it.nl${{ en: ' (Engelstalig)', tr: ' (Turkstalig)' }[lang] || ''}">
      <input type="hidden" name="_template" value="table">
      <input type="text" name="_honey" class="honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="two-col">
        <label>${c.naam}<input name="naam" autocomplete="name" required></label>
        <label>${c.telefoon}<input name="telefoon" type="tel" autocomplete="tel"></label>
      </div>
      <label>${c.email}<input name="email" type="email" autocomplete="email" required></label>
      <div class="two-col">
        <label>${c.voor}
          <select name="klant">${lijst(c.voorOpties, (o) => `<option>${o}</option>`)}</select>
        </label>
        <label>${c.onderwerp}
          <select name="onderwerp">${lijst(c.onderwerpen, ([k, o]) => `<option data-k="${k}"${k === onderwerp ? ' selected' : ''}>${o}</option>`)}</select>
        </label>
      </div>
      <label>${c.vraag}<textarea name="bericht" rows="5" required></textarea></label>
      <label class="check"><input type="checkbox" required> ${akkoordTekst(c, `<a href="${privacyUrl(lang)}" target="_blank" rel="noopener">${c.privacy}</a>`)}.</label>
      <button class="btn btn-primary full" type="submit">${c.verstuur}</button>
      <p class="form-note" id="form-status" role="status"></p>
    </form>
  </div>
</section>`;
}

function dienstKaart(lang, key, metPunten) {
  const d = dienst(lang, key); const u = TALEN[lang].ui;
  return `
      <a class="service-card" href="${dienstUrl(lang, d)}">
        <div class="service-icon">${icoon(d.key)}</div>
        <h3>${d.naam}</h3>
        <p>${d.kort}</p>
        ${metPunten ? `<ul>${lijst(d.punten, (p) => `<li>${p}</li>`)}</ul>` : ''}
        <span class="more">${u.meerOver.includes('{dienst}') ? u.meerOver.replace('{dienst}', d.naam) : `${u.meerOver} ${klein(d.naam)}`} →</span>
      </a>`;
}

// Pakketkaart: prijs, voor wie, wat erin zit en wat niet, met knoppen om direct te plannen of te appen.
// Gebruikt op de homepage (Snel geregeld) en op dienstpagina's met pakketten.
function pakketKaart(lang, p) {
  const P = TALEN[lang].ui.prijs;
  const wa = `${WA}?text=${encodeURIComponent(P.waTekst.replace('{pakket}', kaal(p.naam)))}`;
  const naam = p.dienst ? `<a href="${dienstUrl(lang, dienst(lang, p.dienst))}">${p.naam}</a>` : p.naam;
  return `
      <article class="deal${p.uitgelicht ? ' highlight' : ''}">
        ${badge(lang, p.soort)}
        <h3>${naam}</h3>
        ${p.voor ? `<p class="deal-voor">${p.voor}</p>` : ''}
        <p class="deal-prijs">${p.prijs}${p.per ? ` <small>${p.per}</small>` : ''}</p>
        <p class="deal-kop">${P.wel}</p>
        <ul class="deal-wel">${lijst(p.wel, (w) => `<li>${w}</li>`)}</ul>
        ${p.niet && p.niet.length ? `<p class="deal-kop">${P.niet}</p>
        <ul class="deal-niet">${lijst(p.niet, (w) => `<li>${w}</li>`)}</ul>` : ''}
        <div class="deal-knoppen">
          <a class="btn btn-primary" href="#contact" data-onderwerp="${p.onderwerp || ''}" data-vraag="${attr(P.vraagTekst.replace('{pakket}', kaal(p.naam)))}">${P.plan}</a>
          <a class="btn btn-ghost" href="${wa}">${P.app}</a>
        </div>
      </article>`;
}
function pakkettenSectie(lang, s, extraKlasse) {
  return `
<section class="section${extraKlasse}" id="${s.id || 'pakketten'}">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${s.eyebrow}</p>
      <h2>${s.h2}</h2>
      <p>${s.p}</p>
    </div>
    <div class="deal-grid">${lijst(s.items, (p) => pakketKaart(lang, p))}
    </div>${s.noot ? `
    <p class="niet-in">${s.noot}</p>` : ''}
  </div>
</section>`;
}
function pagina(lang, key, url, titel, meta, body) {
  const alternatief = key === '404' ? '' : `
<link rel="canonical" href="${DOMEIN}${url}">
${lijst(Object.keys(TALEN), (l) => `<link rel="alternate" hreflang="${l}" href="${DOMEIN}${URLS[key][l]}">\n`)}<link rel="alternate" hreflang="x-default" href="${DOMEIN}${URLS[key].nl}">`;
  // Voorbeeld bij delen via WhatsApp, Facebook, LinkedIn en X
  const delen = key === '404' ? '' : `
<meta property="og:type" content="website">
<meta property="og:site_name" content="INO IT">
<meta property="og:title" content="${attr(titel)}">
<meta property="og:description" content="${attr(meta)}">
<meta property="og:url" content="${DOMEIN}${url}">
<meta property="og:image" content="${DOMEIN}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="INO IT">
<meta property="og:locale" content="${OG_LOCALE[lang]}">
${lijst(andereTalen(lang), (l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}">\n`)}<meta name="twitter:card" content="summary_large_image">`;
  const html = `<!DOCTYPE html>
<html lang="${lang}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${kaal(titel)}</title>
<meta name="description" content="${attr(meta)}">
${CONCEPT || key === '404' ? '<meta name="robots" content="noindex">' : ''}${alternatief}${delen}${jsonLd(lang, key)}
${THEMA_SCRIPT}
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/style.css">
</head>
<body>
${header(lang, key)}
<main id="inhoud">
${body}
</main>
${footer(lang, key)}
<script src="/assets/script.js"></script>
</body>
</html>
`;
  return relatief(geel(html), url);
}

// ---------------------------------------------------------------- homepage
function homePagina(lang) {
  const T = TALEN[lang]; const H = T.home; const start = startUrl(lang);
  const knooppunten = [
    '<path d="M-8 -12v-8M8 -12v-8M-15 -12h30v8a15 15 0 0 1-30 0zM0 11v9" class="hv-ico"/>',
    '<path d="M-16 -6h32v14h-32zM-10 1h2M-4 1h2M2 1h2M8 1h2M-8 -6l-6 -10M8 -6l6 -10" class="hv-ico"/>',
    '<path d="M-18 -4a26 26 0 0 1 36 0M-11 3a16 16 0 0 1 22 0M-4 10a6 6 0 0 1 8 0" class="hv-ico"/>',
    '<path d="M-15 5a9 9 0 0 1 2-17 12 12 0 0 1 23 2 8 8 0 0 1 0 15z" class="hv-ico"/>',
  ];
  const visual = lijst(H.visual.items, ([label, sub], i) => {
    const y = 60 + i * 90;
    return `
        <g class="hv-node${i === 3 ? ' hv-node-blue' : ''}" transform="translate(60 ${y})"><circle r="34"/>${knooppunten[i]}</g>
        <text x="112" y="${y - 4}" class="hv-label">${label}</text>
        <text x="112" y="${y + 16}" class="hv-sub">${sub}</text>`;
  });
  const pakket = (p) => {
    const inhoud = `<h3>${p.naam}</h3><p>${p.tekst}</p><p class="package-price"><span>${p.prijs}</span>${p.dienst ? '<small>→</small>' : ''}</p>`;
    return p.dienst
      ? `<a class="package" href="${dienstUrl(lang, dienst(lang, p.dienst))}">${inhoud}</a>`
      : `<a class="package" href="#contact">${inhoud}</a>`;
  };
  const prijskaart = (k) => `
      <a class="price-card${k.uitgelicht ? ' highlight' : ''}" href="${dienstUrl(lang, dienst(lang, k.dienst))}">
        <h3>${k.naam}</h3>
        <p class="price">${k.prijs}</p>
        <p>${k.tekst}</p>
      </a>`;
  const project = (p) => p.url
    ? `<a class="project-card" href="${p.url}" rel="noopener"><span class="tag">${p.tag}</span><h3>${p.naam}</h3><p>${p.tekst}</p><span class="mini-link">${p.link}</span></a>`
    : `<div class="project-card fill-in"><span class="tag">${p.tag}</span><h3>${p.naam}</h3><p>${p.tekst}</p></div>`;
  // Een project zonder link is nog een invulvak: alleen tonen in de conceptversie
  const projecten = H.werk.projecten.filter((p) => p.url || CONCEPT);

  const body = `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <p class="eyebrow">${H.hero.eyebrow}</p>
      <h1>${H.hero.h1} <span>${H.hero.h1span}</span></h1>
      <p class="lead">${H.hero.lead}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#contact">${H.hero.knop1}</a>
        <a class="btn btn-ghost" href="${WA}">${H.hero.knop2}</a>
      </div>
      <ul class="trust-row">${lijst(H.hero.trust, (t) => `<li>${t}</li>`)}</ul>
    </div>
    <figure class="hero-visual" aria-label="${H.visual.aria}">
      <svg viewBox="0 0 360 380" role="img" aria-labelledby="hv-title">
        <title id="hv-title">${H.visual.titel}</title>
        <path class="hv-line" d="M60 60 V 330"/>${visual}
      </svg>
    </figure>
  </div>
</section>

<section class="usp usp-groot" id="waarom">
  <div class="container">
    <div class="usp-intro">
      <p class="eyebrow">${H.usp.eyebrow}</p>
      <h2>${H.usp.h2}</h2>
      <p>${H.usp.p}</p>
    </div>
    <div class="usp-kolommen">${lijst(H.usp.kolommen, ([titel, items]) => `
      <div class="usp-kolom"><h3>${titel}</h3><ul>${lijst(items, (i) => `<li>${i}</li>`)}</ul></div>`)}
    </div>
    <div class="usp-slot"><p>${H.usp.slot}</p><a class="btn btn-primary" href="#contact">${H.usp.knop}</a></div>
  </div>
</section>
${pakkettenSectie(lang, { ...H.snel, id: 'snel' }, ' soft')}

<section class="section" id="diensten">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${H.diensten.eyebrow}</p>
      <h2>${H.diensten.h2}</h2>
      <p>${H.diensten.p}</p>
    </div>
    <div class="service-grid">${lijst(T.diensten, (d) => dienstKaart(lang, d.key, true))}
    </div>
  </div>
</section>

<section class="section soft" id="thuis">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${H.thuis.eyebrow}</p>
      <h2>${H.thuis.h2}</h2>
      ${badge(lang, 'thuis')}
      <p>${H.thuis.p}</p>
    </div>
    <div class="package-grid">${lijst(H.thuis.pakketten, pakket)}</div>
    <div class="helper-banner">
      <div>
        <p class="eyebrow">${H.thuis.helper.eyebrow}</p>
        <h3>${H.thuis.helper.h3}</h3>
        <p>${H.thuis.helper.p} <a href="${dienstUrl(lang, dienst(lang, 'beheer'))}" aria-label="${attr(H.thuis.helper.h3)}">→</a></p>
      </div>
      <div class="helper-price">
        <span>${H.thuis.helper.prijs}</span>
        <small>${H.thuis.helper.per}</small>
      </div>
    </div>
  </div>
</section>

<section class="section" id="zakelijk">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${H.zakelijk.eyebrow}</p>
      <h2>${H.zakelijk.h2}</h2>
      ${badge(lang, 'zakelijk')}
      <p>${H.zakelijk.p}</p>
    </div>
    <div class="price-grid">${lijst(H.zakelijk.kaarten, prijskaart)}
    </div>
    <p class="form-note">${H.zakelijk.noot}</p>
  </div>
</section>

<section class="dark-section" id="werkwijze">
  <div class="container">
    <div class="section-heading light">
      <p class="eyebrow">${H.werkwijze.eyebrow}</p>
      <h2>${H.werkwijze.h2}</h2>
    </div>
    <ol class="steps">${lijst(H.werkwijze.stappen, ([t, p], i) => `<li class="step"><b>0${i + 1}</b><h3>${t}</h3><p>${p}</p></li>`)}</ol>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${H.afspraken.eyebrow}</p>
      <h2>${H.afspraken.h2}</h2>
    </div>
    <div class="promise-grid">${lijst(H.afspraken.items, ([t, p]) => `<div class="promise"><h3>${t}</h3><p>${p}</p></div>`)}</div>
  </div>
</section>

<section class="section soft" id="werk">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${H.werk.eyebrow}</p>
      <h2>${H.werk.h2}</h2>
    </div>
    <div class="project-grid${projecten.length === 2 ? ' twee' : ''}">${lijst(projecten, project)}</div>
  </div>
</section>

<section class="section" id="faq">
  <div class="container narrow">
    <div class="section-heading">
      <p class="eyebrow">${H.faq.eyebrow}</p>
      <h2>${H.faq.h2}</h2>
    </div>
    ${faq(H.faq.vragen)}
  </div>
</section>
${contact(lang, null)}`;
  return pagina(lang, 'home', start, H.titel, H.meta, body);
}

// ---------------------------------------------------------------- dienstpagina
function dienstPagina(lang, d) {
  const T = TALEN[lang]; const u = T.ui; const D = u.dienst; const start = startUrl(lang);
  const url = dienstUrl(lang, d);
  const body = `
<section class="page-hero">
  <div class="container">
    <nav class="crumbs" aria-label="${u.kruimelpad}">
      <a href="${start}">${u.home}</a><span aria-hidden="true">/</span>
      <a href="${start}#diensten">${u.nav.diensten}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${d.naam}</span>
    </nav>
    <div class="page-hero-grid">
      <div>
        <p class="eyebrow eyebrow-icon"><span class="service-icon">${icoon(d.key)}</span>${D.eyebrow} · ${d.naam}</p>
        <h1>${d.h1} <span>${d.h1span}</span></h1>
        <p class="lead">${d.intro}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#contact">${D.knop1}</a>
          <a class="btn btn-ghost" href="${WA}">${D.knop2}</a>
        </div>
      </div>
      <aside class="facts-card" aria-labelledby="kort-titel">
        <h2 id="kort-titel">${D.kort}</h2>
        ${lijst(d.kortRijen, ([l, p]) => `<div class="fact-row"><span>${l}</span><b>${p}</b></div>`)}
        <ul>${lijst(d.kortChecks, (c) => `<li>${c}</li>`)}</ul>
        <p class="facts-noot">${u.prijs.kortNoot}</p>
      </aside>
    </div>
  </div>
</section>
<section class="usp">
  <div class="container usp-grid"><p>${D.usp}</p></div>
</section>
${d.pakketten ? pakkettenSectie(lang, d.pakketten, ' soft') : ''}
<section class="section">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${D.wat}</p>
      <h2>${d.watH2}</h2>
    </div>
    <div class="block-grid">${lijst(d.wat, ([t, p]) => `
      <article class="block"><h3>${t}</h3><p>${p}</p></article>`)}
    </div>
  </div>
</section>

<section class="section soft">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${D.aanbod}</p>
      <h2>${D.aanbodH2}</h2>
      <p>${D.aanbodP}</p>
    </div>
    <div class="offer-grid">${lijst(d.aanbod, (k) => `
      <div class="offer">
        <div class="offer-kop"><h3>${k.titel}</h3>${badge(lang, soortVan(lang, k.noot))}</div>
        ${restNoot(lang, k.noot) ? `<p>${restNoot(lang, k.noot)}</p>` : ''}${lijst(k.items, ([n, pr, t]) => `
        <div class="offer-item"><b>${n}</b><span class="op">${pr}</span><p>${t}</p></div>`)}
      </div>`)}
    </div>
    <p class="niet-in"><b>${u.prijs.nietInKop}</b> ${d.nietIn ? `${d.nietIn} ` : ''}${u.prijs.nietInAlgemeen}</p>
  </div>
</section>

<section class="dark-section">
  <div class="container">
    <div class="section-heading light">
      <p class="eyebrow">${D.goed}</p>
      <h2>${d.goedH2}</h2>
    </div>
    <div class="fact-list">${lijst(d.goed, ([k, t]) => `
      <div class="fact"><b>${k}</b><p>${t}</p></div>`)}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${D.aanpak}</p>
      <h2>${D.aanpakH2}</h2>
    </div>
    <ol class="steps">${lijst(d.aanpak, ([t, p], i) => `<li class="step"><b>0${i + 1}</b><h3>${t}</h3><p>${p}</p></li>`)}</ol>
  </div>
</section>

<section class="section soft">
  <div class="container narrow">
    <div class="section-heading">
      <p class="eyebrow">${D.faq}</p>
      <h2>${D.faqH2}</h2>
    </div>
    ${faq(d.faq)}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-heading">
      <p class="eyebrow">${D.verwant}</p>
      <h2>${D.verwantH2}</h2>
    </div>
    <div class="related-grid">${lijst(d.verwant, (k) => dienstKaart(lang, k, false))}
    </div>
  </div>
</section>
${contact(lang, d.key)}`;
  return pagina(lang, `dienst:${d.key}`, url, `${d.titel} | INO IT`, d.meta, body);
}

// ---------------------------------------------------------------- 404 (GitHub Pages toont /404.html)
function nietGevondenPagina() {
  const n = TALEN.nl.ui.nietGevonden;
  const body = `
<section class="notfound">
  <div class="container narrow">
    <p class="eyebrow">404</p>
    <h1>${n.h1}</h1>
    <p class="lead" style="margin:0 auto">${n.p}</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="/">${n.knop1}</a>
      <a class="btn btn-ghost" href="/#diensten">${n.knop2}</a>
    </div>
    ${lijst(andereTalen('nl'), (l) => `<p lang="${l}">${VLAG[l]} ${TALEN[l].ui.nietGevonden.zoek} <a class="mini-link" href="${startUrl(l)}">${TALEN[l].ui.nietGevonden.knop1} →</a></p>`)}
  </div>
</section>`;
  return pagina('nl', '404', '/404.html', n.titel, n.p, body);
}

// ---------------------------------------------------------------- privacyverklaring
function privacyPagina(lang) {
  const u = TALEN[lang].ui; const P = TALEN[lang].privacy; const start = startUrl(lang);
  const vul = (s) => s
    .replace(/\{mail\}/g, `<a href="mailto:${MAIL}">${MAIL}</a>`)
    .replace(/\{tel\}/g, `<a href="tel:${TEL}">${TEL_TEKST}</a>`)
    .replace(/\{cookieknop\}/g, cookieKnop(lang))
    .replace(/\{adres\}/g, ADRES).replace(/\{kvk\}/g, KVK).replace(/\{btw\}/g, BTW);
  const body = `
<section class="page-hero">
  <div class="container narrow">
    <nav class="crumbs" aria-label="${u.kruimelpad}">
      <a href="${start}">${u.home}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${P.h1}</span>
    </nav>
    <h1>${P.h1}</h1>
    <p class="lead">${P.intro}</p>
    <p class="updated">${P.bijgewerkt}</p>
  </div>
</section>
<section class="section">
  <div class="container narrow prose">
    ${lijst(P.secties, ([kop, tekst]) => `<h2>${kop}</h2>\n    ${vul(tekst)}\n    `)}
  </div>
</section>`;
  return pagina(lang, 'privacy', privacyUrl(lang), P.titel, P.meta, body);
}

// ---------------------------------------------------------------- bouwen
function schrijf(url, html) {
  const bestand = url.endsWith('/') ? path.join(out, url, 'index.html') : path.join(out, url);
  fs.mkdirSync(path.dirname(bestand), { recursive: true });
  fs.writeFileSync(bestand, html);
}

// De privacyverklaring noemt Google Analytics, dus zonder metings-ID klopt de site niet
if (LIVE && !CONCEPT && !/^G-[A-Z0-9]+$/.test(GA_ID)) throw new Error('Vul GA_ID in (metings-ID van Google Analytics, begint met G-). Bekijken kan met --concept.');
if (path.basename(out) !== 'docs') throw new Error(`Onverwachte uitvoermap: ${out}`);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

let aantal = 0;
for (const lang of Object.keys(TALEN)) {
  schrijf(startUrl(lang), homePagina(lang)); aantal++;
  for (const d of TALEN[lang].diensten) { schrijf(dienstUrl(lang, d), dienstPagina(lang, d)); aantal++; }
  schrijf(privacyUrl(lang), privacyPagina(lang)); aantal++;
}
schrijf('/404.html', nietGevondenPagina()); aantal++;

fs.cpSync(path.join(__dirname, 'assets'), path.join(out, 'assets'), { recursive: true });

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(URLS).flatMap((u) => Object.values(u).map((loc) => `  <url><loc>${DOMEIN}${loc}</loc>${lijst(Object.entries(u), ([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${DOMEIN}${h}"/>`)}</url>`)).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(out, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${DOMEIN}/sitemap.xml\n`);
if (LIVE) fs.writeFileSync(path.join(out, 'CNAME'), 'ino-it.nl\n');
// favicon.ico in de root: Bing en oudere browsers vragen daar altijd naar
fs.copyFileSync(path.join(__dirname, 'assets', 'favicon.ico'), path.join(out, 'favicon.ico'));
// IndexNow: sleutelbestand bewijst dat de meldingen van deze site komen
if (LIVE) fs.writeFileSync(path.join(out, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
// Google Search Console: verificatiebestand moet blijven staan, anders vervalt de verificatie
if (LIVE) fs.writeFileSync(path.join(out, 'google2ec1eb6d6aa79d6b.html'), 'google-site-verification: google2ec1eb6d6aa79d6b.html');
fs.writeFileSync(path.join(out, '.nojekyll'), ''); // GitHub Pages: bestanden zo tonen, zonder Jekyll

// Controle: geen kapotte interne links
let fouten = 0;
const alle = [];
(function loop(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) loop(p); else if (f.name.endsWith('.html')) alle.push(p);
  }
})(out);
for (const bestand of alle) {
  const html = fs.readFileSync(bestand, 'utf8');
  for (const [, , doel] of html.matchAll(/(href|src)="([^"#:]+)(#[^"]*)?"/g)) {
    // Nette URL's (/diensten/x/) wijzen naar de map in docs, relatieve links naar het bestand
    let pad = doel.startsWith('/') ? path.join(out, doel) : path.resolve(path.dirname(bestand), doel);
    if (doel.endsWith('/')) pad = path.join(pad, 'index.html');
    if (!fs.existsSync(pad)) { fouten++; console.log(`Kapotte link in ${path.relative(out, bestand)}: ${doel}`); }
  }
}
console.log(`${aantal} pagina's gebouwd in ${path.relative(process.cwd(), out) || out}${LIVE ? '' : ' (lokaal)'}${CONCEPT ? ' (concept)' : ''}. Kapotte links: ${fouten}.`);
if (fouten) process.exitCode = 1;
