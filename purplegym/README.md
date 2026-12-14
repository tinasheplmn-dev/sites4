# Purple Gym: nieuwe website

Boutique gym in Rosmalen (Groote Vlietlaan 9). Zeven pagina's, platte HTML, CSS en JavaScript, plus een kleine Node-server voor de formulieren.

## Concept
**Stille luxe.** Leden noemen bijna allemaal hetzelfde: rust. De site voelt daarom als een boetiekhotel, niet als een sportschool. De signatuur komt uit de gym zelf: de ronde spiegels met een paars-roze lichtrand.

- **De halo**: een dunne lichtring die zacht ademt rond de kop in de hero, terugkomt bij reviews, prijzen en de slotband, en als merkteken achter elk bullet-icoon.
- **Bogen**: beeld staat in boogkaders, zoals de spiegels in de zaal.
- **Het spiegelmoment** (homepage): bij scrollen zwelt een cirkel open tot de hele zaal in beeld is, met de zin "Gewoon jij, je schema en de stilte."

Kleuren: aubergine-zwart #1d1724, lila-wit #f5f3f6, paars #5a3786 (het paars van de huidige site, verdiept zodat het als tekst leesbaar is), lavendel #c9b2ea op donker, halo-verloop als omlijning. Letters: Tenor Sans (koppen: een elegante schreefloze letter die aansluit op het dunne woordmerk; bewust geen schreefletter met cursieve accenten) en Manrope (tekst, sluit aan op Proxima Nova en het logo).

## Pagina's
| Pagina | Doel |
|---|---|
| index.html | Overtuigen en de proefperiode starten |
| lidmaatschap.html | Flex €59,99 en Daluren €50,99, wat erbij zit, Switch Deal, bedrijfsfitness, vragen |
| slim-trainen.html | Hoe EGYM, het bandje en de app werken |
| de-gym.html | Ruimte, faciliteiten, voor wie, huisregels, het verhaal van de naam |
| ervaringen.html | Alle 34 aangeleverde reviews |
| aanmelden.html | Proefperiode van twee weken aanvragen |
| contact.html | Tijden, bemande uren, route, vragenformulier, veelgestelde vragen |

## Draaien
```bash
node websites/purplegym-website/server.js
```
Daarna http://localhost:8350. In de Claude-app: preview `purplegym-website`.

Pagina's aanpassen gebeurt in `_bouw/bouw.mjs` (alle teksten, gegevens en prijzen op één plek), daarna `node _bouw/bouw.mjs` om de HTML opnieuw te maken. Reviews staan in `_bouw/reviews.json`.

## Formulieren en beheer (powered by Mettafel)
De proefperiode-aanvraag en het vragenformulier gaan naar de eigen server (`server.js`) en komen in `_data/`. De eigenaar ziet alles op `/beheer?token=...` met een status per aanvraag. Lukt versturen niet, dan opent de site een mail met alles ingevuld, zodat er nooit iets verloren gaat.

## Uitrollen
De site heeft een Node-host nodig vanwege de formulieren (Railway, Render, Fly of een VPS). Zet de omgevingsvariabelen:
- `BEHEER_TOKEN`: verplicht, een lang geheim woord voor de beheerpagina (standaard staat er een testwaarde)
- `MELDING_URL`: optioneel, een webhook die een melding stuurt bij een nieuwe aanvraag

Alleen statisch (Vercel) kan ook: `vercel.json` staat klaar. De formulieren vallen dan terug op de mail.

## Beeld
- Aangeleverd (12 foto's): zaal, EGYM, dumbbells, deadlift, team, lounge, uitleg bij het EGYM-scherm. De bestandsnamen ("ChatGPT Image") wijzen op bewerking; gebruikt zoals aangeleverd.
- Huidige site (professionele shoot): de hero met de ronde spiegels (horizontaal gespiegeld zodat de ringen rechts staan en de tekst links leesbaar is), lounge, Ziva-dumbbells, portretwand, EGYM-tablet, cardio, krachthoek, plantenwand, poortjes.
- Logo: het beeldmerk van de huidige site (PNG) als masker, met het woordmerk in Manrope. Eén component in `_bouw/bouw.mjs` (`logo-merk`), dus in één keer te vervangen door een SVG als die er is.
- Geen stockbeeld gebruikt.

## Keuring
- `keuring.mjs`: 0 fouten. Opgelost: een te zwaar OG-beeld (566 kB, nu 151 kB jpg) en een hero-webp boven 300 kB. Blijft staan: de melding "geen duidelijke knop in de hero" is vals alarm (de hero heeft twee knoppen; het script leest de hero-sectie te kort) en "README ontbreekt" was er vóór dit bestand.
- In de browser gemeten op alle 7 pagina's, op 1440 en 390 breed: contrast schoon (paars verdiept naar #5a3786, eyebrows op donker lichter gemaakt, sterren donkerder), geen horizontale scroll, tikdoelen 44 px op mobiel, bodytekst minimaal 16 px. De enige "onzichtbare inhoud" is het dichtgeklapte mobiele menu.
- Formulieren getest tot en met de bevestiging en de opslag; testdata weer verwijderd.

## Open punten voor de eigenaar
1. **Bemande uren**: de huidige site noemt vier verschillende versies. Op de nieuwe site staat: ma t/m za 08.30-12.30 en ma t/m do 17.30-21.30 (uit de FAQ). Graag bevestigen.
2. **WhatsApp-nummer**: op de huidige site staat `wa.me/616142240` zonder landcode. Gebruikt: 31616142240 (06-16142240). Graag bevestigen.
3. **Telefoonnummer**: niet gepubliceerd; daarom geen belknop. Wil je er een, geef het nummer door.
4. **Prijzen en actie**: Flex €59,99 en Daluren €50,99 overgenomen. Is "twee weken gratis" blijvend (de huidige site noemt het een tijdelijke actie)? Klopt het inschrijfgeld van €39 (nu tijdelijk €0)?
5. **Handdoekservice en zonnebank** (€9,00 per 4 weken) staan alleen in het huidige aanmeldformulier. Bestaan ze echt? Zo niet, dan haal ik de regel weg.
6. **Purple Switch Deal**: staat op een verborgen pagina. Loopt de actie nog?
7. **Inschrijven in Dewi**: nu vraagt de site de proefperiode aan via een eigen formulier. Wil je dat nieuwe leden zich direct in Dewi inschrijven, lever dan de insluitcode of de link van het Dewi-aanmeldformulier aan, dan koppel ik die.
8. **Team**: namen van de hosts op de teamfoto, en of de man bij het EGYM-scherm Nino is (hij wordt in een review genoemd).
9. **Foto van de massagestoelen** ontbreekt; nu een donker vlak met tekst. Eén foto maakt dat af.
10. **Rechtsvorm**: de voorwaarden zeggen Purple Gym Nederland B.V., de privacyverklaring Purple Gym B.V. In de footer staat de eerste.
11. **Vestiging Den Bosch** (vanaf 1 december 2026, alleen genoemd op een verborgen pagina): bewust niet op de site gezet tot het bevestigd is.
12. **Algemene voorwaarden, huisregels en privacyverklaring**: nog niet als pagina's overgezet; de footer verwijst nu naar de club en de mail. Zeg het als ze er als pagina bij moeten.
13. **Google-reviews**: 4,9 uit 144 (gemeten 23-10-2026). Het aantal staat op één plek in `_bouw/bouw.mjs` (`G.aantal`).
