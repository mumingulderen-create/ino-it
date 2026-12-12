// Meldt alle pagina's uit docs/sitemap.xml bij IndexNow (Bing, Yandex, Seznam, Naver; zij delen de meldingen).
// Gebruik: na een push, als de site live is: node site/indexnow.js
// De sleutel staat in build.js (INDEXNOW_KEY) en wordt als <sleutel>.txt in de root van de site gezet.
const fs = require('fs');
const path = require('path');

const HOST = 'ino-it.nl';
const bron = fs.readFileSync(path.join(__dirname, 'build.js'), 'utf8');
const KEY = (bron.match(/const INDEXNOW_KEY = '([0-9a-f]+)'/) || [])[1];
if (!KEY) throw new Error('INDEXNOW_KEY niet gevonden in build.js');

const sitemap = fs.readFileSync(path.join(__dirname, '..', 'docs', 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

(async () => {
  // Eerst controleren of het sleutelbestand live staat, anders weigert IndexNow de melding
  const keyUrl = `https://${HOST}/${KEY}.txt`;
  const check = await fetch(keyUrl, { cache: 'no-store' });
  const inhoud = check.ok ? (await check.text()).trim() : '';
  if (inhoud !== KEY) {
    console.error(`Sleutelbestand nog niet live (${keyUrl}: ${check.status}). Eerst pushen en wachten tot GitHub Pages klaar is.`);
    process.exit(1);
  }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: keyUrl, urlList: urls }),
  });
  // 200 = ontvangen, 202 = ontvangen en sleutel wordt nog gecontroleerd
  console.log(`${urls.length} pagina's gemeld bij IndexNow: ${res.status} ${res.statusText}`);
  if (res.status >= 300) { console.error(await res.text()); process.exit(1); }
})();
