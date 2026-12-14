# Rob Mouwen Putt Academy: nieuwe website

Vernieuwde site voor de Rob Mouwen Putt Academy, de puttingstudio op Golfbaan Het Woold (Heusden, gemeente Asten). Vijf pagina's, platte HTML, CSS en JavaScript, zonder dependencies.

## Bekijken

```
node server.js
```
Daarna http://localhost:8781. In de Claude-app staat hij in `.claude/launch.json` als `robmouwen-website`.

Pagina's aanpassen: alles wordt gebouwd uit `_bouw/bouw.mjs` (teksten, prijzen, masterclass-data, reviews). Na een wijziging: `node _bouw/bouw.mjs`. Uitrollen: map uploaden naar Vercel of een andere statische host.

## Het concept

"Waar anderen gissen, gaan wij meten": Robs eigen zin. De site oogt als een meetstudio op de green, in studiozwart en koel wit met limegroene meetlijnen. Lime en navy komen van zijn huidige site; antraciet en wit van de gevel van de academy.

- **Wow-moment:** over het gras van de headerfoto (uit de bijlage) rolt een putt langs een limegroene breaklijn de hole in. Onderweg verschijnen de drie meetpunten van de methode: vertrekrichting, snelheid en break.
- **De Mouwen Methode:** een bal rolt bij het scrollen langs de drie modules naar de hole.
- **Sessiekiezer:** zes sessies met prijs, duur en wat je krijgt, met een boekknop per sessie.
- **Masterclass-data** met het aantal vrije plekken; verlopen data verdwijnen vanzelf.
- Letters: Sora (breed en geometrisch, zoals het logo), Geist en Geist Mono voor meetlabels. Kaarten met limegroene meet-hoekjes, bullets met het bal-en-hole-teken uit het logo. Het logo is opnieuw getekend als SVG; het origineel bestond alleen als kleine png of als jpg op wit.
- **WhatsApp-widget** met Robs 06-nummer, plus een vaste actiebalk op mobiel.

## Ronde 2 (feedback 7 december)

De kop "Minder putts, een lagere score" is vervangen door "Leer putten als een tourspeler": positief en direct. De bullets in de header zijn ingekort zodat ze op elke telefoon op één regel passen.

## Pagina's

| Pagina | Doel |
|---|---|
| index.html | Belofte, drie redenen, sessiekiezer, methode, Rob, masterclasses, reviews, studio |
| aanbod.html | Alle sessies met prijzen, masterclass-data, fitting, teams, accreditatie voor pro's, zo boek je |
| methode.html | Drie modules, trainingscirkel, routine in zes blikken, techniek in de studio, de MyPlatfrm-app |
| over-rob.html | Achtergrond, tourspelers, erkenning en media |
| contact.html | Bericht via WhatsApp of mail, locatie en praktisch, acht veelgestelde vragen |

## Boeken

Alle boekknoppen gaan naar de bestaande live agenda (Amelia met Mollie, iDEAL/Wero) op robmouwenputtacademy.com/agendaamelia/, en "Afspraak beheren" naar /myacademy/. **Let op:** draait de nieuwe site straks op hetzelfde domein, dan moet de WordPress-installatie met de agenda blijven bestaan, bijvoorbeeld op boeken.robmouwenputtacademy.com. Pas dan `AGENDA` en `BEHEER` bovenin `_bouw/bouw.mjs` aan en bouw opnieuw.

## Beeld

Eigen beeld: de headerfoto uit de bijlage (1672 breed, met lanczos opgeschaald naar 1920 en licht verscherpt), en van de huidige site het portret, de studio, SAM PuttStudio, het gebouw, het competitieteam, Rob met Joost Luiten, Anne van Dam en de putters. Vijf sfeerfoto's van putten komen van Unsplash (vrije licentie, zie `_bouw/stock/bronnen.md`). Ze staan nooit bij een review en doen zich niet voor als de studio. De AI-beelden van de huidige site heb ik niet gebruikt.

## Keuring

- `keuring.mjs`: 0 fouten. Opgelost: drie te zware beelden (headerfoto van 519 naar 271 kB), een tokennaam die de checker als onleesbare tekstkleur zag, en een holle zin.
- Contrastmeting in de browser: limegroene labels haalden 6,7:1 op de getinte achtergrond, nu donkerder (#324700). In het navy blok voor pro's stond donkere tekst, nu licht. Het label in de slotband is nu lime op zwart. Meldingen over de header gaan over de transparante balk boven de foto; de meter ziet de foto niet.
- Mobiel (375 breed): geen horizontale scroll, elke bullet op één regel, links en knoppen minstens 44 pixels. Op mobiel staat de putt-animatie rechtsonder bij de hole, zonder labels.

## Open punten

1. **Joost Luiten:** de huidige site zegt "coach van Joost Luiten". Volgens nieuws.nl koos Luiten in januari 2021 weer voor Rob; recentere bronnen zijn niet eenduidig. Laat Rob bevestigen dat dit nog klopt, of maak er "werkte met" van.
2. **Prijzen bevestigen:** de homepage van de huidige site noemt € 120 per uur voor screening en coaching, de dienstpagina's € 180 per 90 minuten en € 540 voor drie sessies. Ik heb de dienstpagina's aangehouden, die kloppen met de boekingsmodule.
3. **Korting op putters:** de site noemt 10%, de boekingsmodule 15%, en een artikel zegt dat de fitting niet wordt verrekend. Nu staat er alleen "korting bij aanschaf". Graag één percentage.
4. **Masterclass-data:** stand 13 november 2026 uit de agenda. Werk de lijst in `bouw.mjs` (MASTERCLASSES) bij of laat hem leeg als de agenda leidend is.
5. **Score:** 4,8 op Google uit 18 reviews (opgave). Onder de twintig toont de site alleen de score. Zet de reviewlink op de profiel-URL van Google Maps als die er is.
6. **Studiofoto's:** er is geen goede foto van het interieur met de SAM PuttStudio op Het Woold (de SAM-foto is van een beurs). Een fotoshoot in de studio, met Rob aan het werk, is de beste vervolgstap.
7. **Tourspelers:** Maarten Lafeber, Pornanong Phatlum en Dylan Boshart komen van een oude pagina uit 2020/2021. Laat Rob de lijst bevestigen.
8. **Accreditatie:** 26 februari 2027, € 249 exclusief btw. In de aanmeldmail van de huidige site staat nog 28 oktober 2026.
9. **Verouderde inhoud niet overgenomen:** golfreizen, cursussen uit 2020, de wintercursus 2025-2026, jaarprogramma's en de pagina's van de golfopleiding (Nick en Stijn). Moet daar iets van terug, dan hoor ik het.
