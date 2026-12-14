# Sai Gon Nail Spa, Den Bosch

Site voor de nagelsalon aan de Orthenstraat 4, met een eigen reserveringssysteem (powered by Mettafel). Vijf pagina's, platte HTML/CSS/JS plus één Node-bestand als server. Gebouwd 28 september 2026, ronde 2 op 7 december 2026.

## Het concept

**Kernbelofte:** een luxe nagelsalon midden in Den Bosch waar je nagels weken mooi blijven, je in drie kwartier klaar bent en je zeven dagen per week terechtkunt. Elke claim komt uit de reviews van de eigenaar of uit de prijslijst.

**Het ene idee: de waaier.** Vijf echte klantfoto's staan als een kleurwaaier van nageltips. Hij klapt bij het scrollen volledig open, zodat alle vijf reviews naast elkaar leesbaar zijn. Op mobiel is het een swipe-carrousel.

**Vormgeving (ronde 2):**
- Header met een foto over de volle breedte, tekst links en hoog, kop op twee regels: "Luxe nagelsalon in Den Bosch".
- Lettertype Raleway voor koppen (de kopletter van hun eigen oude site, nu goed ingezet) en Mulish voor tekst. Geen schreefletter en geen cursieve accentwoorden meer; het accentwoord krijgt alleen kleur.
- Alle sectiekoppen op één regel, ook op mobiel.
- Elk bulletpunt een eigen pictogram in de vorm van een nageltip met gouden rand.
- Kleur: porselein #f8f4ee, espresso #2b1d16, brons #5f3d10 (tekst en knop), goud #e2b96a (op donker).

## Pagina's

- `index.html`: header, drie redenen (ingelijste kaarten met een review als bewijs), vier prijskaarten, de waaier, galerijstroken, over de salon, openingstijden met kaart, slotband met de eerstvolgende vrije tijden.
- `afspraak.html`: het reserveringssysteem.
- `behandelingen.html`: alle 29 behandelingen, zes groepen, de eerste open.
- `reviews.html`: 17 reviews, elk met een foto.
- `contact.html`: adres, tijden, WhatsApp-formulier, kaart, veelgestelde vragen.

`python3 _bouw/genereer.py` bouwt de vier subpagina's en `js/agenda.js` uit `index.html` (header en footer), `_bouw/catalogus.json` (prijslijst) en `_bouw/reviews.json`. Draai het na elke wijziging in header, prijzen of reviews.

## Het reserveringssysteem

Vervangt de oude Setmore-knop. Vier stappen op één pagina: behandeling (zes groepen, met prijs), dag, tijd, naam en nummer. Daarna een bevestiging met afspraaknummer en een agenda-bestand.

- **Eén bron:** `js/agenda.js` bevat openingstijden, diensten, duur en de slotberekening. De browser en de server gebruiken hetzelfde bestand.
- **Met server** (`node server.js`): beschikbaarheid en opslag via `api/agenda`, `api/dagen`, `api/beschikbaar` en `api/boeking`. Dubbele boekingen worden geweigerd. De salon ziet alles op `/beheer?token=...` en zet daar de status.
- **Zonder server** (statische host of demo-link): dezelfde tijden worden in de browser uitgerekend. De afspraak wordt op het toestel bewaard en de klant stuurt hem met één tik via WhatsApp naar de salon. Zo werkt boeken overal.
- Dagen zonder vrije tijd zijn doorgestreept; de eerste vrije dag wordt vanzelf gekozen.
- Op de homepage toont de slotband live de eerstvolgende vrije tijden; een tik opent de boekpagina met alles al ingevuld.

Instellingen staan in `_bouw/agenda-sjabloon.js`. In productie: zet `BEHEER_TOKEN` en eventueel `MELDING_URL` (webhook bij elke nieuwe afspraak).

**Aannames die de eigenaar moet bevestigen:** drie afspraken tegelijk (`stoelen: 3`), 60 minuten per behandeling en 30 voor alleen verwijderen (zo stond het in Setmore), tijden per half uur.

## Beeld

- `assets/img/reviews/klant-01..10.webp`: de klantfoto's uit de bijlage.
- `assets/img/galerij/salon-1..5.webp`, `gevel.webp`, `logo.png`: uit het oude boekingsprofiel van de salon.
- `assets/img/stock/`: sfeerbeelden van Pexels en Unsplash, waaronder de headerfoto. Bronnen in `_bouw/stock/bronnen.md`. Nooit bij een review.

## Draaien en uitrollen

```bash
node websites/saigon-website/server.js
```

Dan http://localhost:8180, beheer op http://localhost:8180/beheer?token=saigon. Voor het volledige systeem is een Node-host nodig (Railway, Render, een VPS) met een blijvende map `_data/`. Op een statische host werkt de site ook, dan met de WhatsApp-bevestiging.

## Keuring

`keuring.mjs`: 0 fouten. In de browser gecontroleerd met animaties aan op 1024, 1440 en 375: koppen op één regel (header twee), niets blijft onzichtbaar, geen horizontale scroll. Boeken getest met en zonder server, tot en met de bevestiging. Waarschuwingen die blijven: de bronskleur lijkt op eerdere sites (komt uit hun logo), en op een statische host geeft de eerste API-controle één 404 in de console.

## Open punten voor de eigenaar

1. **Google-score en aantal reviews**: niet geverifieerd (directories noemen 3,8 tot 3,9), dus nergens een cijfer.
2. **Vier reviews noemen "VIP Nails & Spa"** (een andere salon). Niet geplaatst.
3. **Openingstijden** ma, za en zo verschillen tussen de oude site en Setmore; Setmore is aangehouden.
4. **Prijzen** en de drie aannames van het boekingssysteem bevestigen.
5. **Setmore opzeggen of laten staan**: de site linkt er niet meer naar.
6. **Eigen foto's** van de salon en het team; de header is nu een sfeerbeeld.
7. **Meldingen**: wil de salon een appje of mail bij elke nieuwe afspraak, dan `MELDING_URL` koppelen.
