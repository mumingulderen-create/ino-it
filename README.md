# ino-it.nl

Website van INO IT, onderdeel van INO Techniek en Installatie (Utrecht). In het Nederlands en Engels, met een licht en donker thema.

- `site/` is de bron: teksten en prijzen in `inhoud.nl.js` en `inhoud.en.js`, opmaak in `assets/`.
- `docs/` is de gebouwde site. GitHub Pages toont deze map. Niet met de hand aanpassen.

## Bouwen

Met Node:

```
node site/build.js                          # concept, werkt ook lokaal als bestand
node site/build.js --live --zonder-concept  # echte versie voor ino-it.nl
```

Het script meldt kapotte links. Tekst tussen `[[ ]]` wordt een geel vak: nog in te vullen.

Deze repository is openbaar. Zet er nooit wachtwoorden, sleutels of klantgegevens in.
