# ino-it.nl

Website van INO IT, onderdeel van INO Techniek en Installatie (Utrecht). In het Nederlands en Engels, met een licht en donker thema.

- `site/` is de bron: teksten en prijzen in `inhoud.nl.js` en `inhoud.en.js`, opmaak in `assets/`.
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

Deze repository is openbaar. Zet er nooit wachtwoorden, sleutels of klantgegevens in.
