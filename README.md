# ino-it.nl

Website van INO IT, onderdeel van INO Techniek en Installatie (Utrecht). In het Nederlands, Engels en Turks, met een licht en donker thema.

- `site/` is de bron: teksten en prijzen in `inhoud.nl.js`, `inhoud.en.js` en `inhoud.tr.js`, opmaak in `assets/`.
- `docs/` is de gebouwde site. GitHub Pages toont deze map. Niet met de hand aanpassen.

## Bouwen

Met Node:

```
node site/build.js            # de echte site voor ino-it.nl
node site/build.js --concept  # met gele conceptbalk en noindex
node site/build.js --lokaal   # werkt ook door docs/index.html te openen
```

Het script meldt kapotte links. Tekst tussen `[[ ]]` wordt een geel vak: nog in te vullen.

Het contactformulier gaat via FormSubmit naar info@ino-it.nl.

Google Analytics laadt alleen na toestemming in de cookiemelding. Het metings-ID staat als `GA_ID` in `site/build.js`, het gedrag in `site/assets/script.js`. Komt er een cookie of meetdienst bij, pas dan ook de melding (`ui.cookies`) en de privacyverklaring aan, in alle drie de talen.

Deze repository is openbaar. Zet er nooit wachtwoorden, sleutels of klantgegevens in.
