# ROMO Zwembaden: nieuwe website

Gebouwd in de nacht van 12 op 13 november 2026 met de website-bouwen-skill. De opdrachtgever sliep en liet alle keuzes aan mij.

## Concept

**Van tekening tot eerste duik.** Een donkere, architectonische site: nachtblauw als tekenvel, goud als lijnwerk. ROMO bouwt op tekening (soms die van de klant zelf), met nullijn, diepte en maatvoering, en dat zie je overal terug: gouden maatlijnen met eindstrepen, tekenkruisjes in de hoeken van beelden, kaarten als tekenbladen met een titelblok ("Blad 01 · All-in"), en de signatuur: **de doorsnede**. In "Zo bouwen we jouw zwembad" plakt een gouden lijntekening van een zwembad in doorsnede naast de vier stappen. Bij elke stap groeit de tekening (maaiveld en nullijn, ontwerp met maatvoering, bouwput met fundering) en bij de laatste stap loopt het bad vol water. Op mobiel bouwt de tekening zichzelf op zodra hij in beeld komt.

Kernbelofte: je zwembad of plunge pool volledig op maat, all-in gebouwd en zwemklaar opgeleverd, met één vast aanspreekpunt.

- Kleuren: nachtblauw `#16172e` (vrijwel gelijk aan het `#18182f` van de huidige site), diep `#0e0f20`, goud `#cea752` (ongewijzigd), goud op donker `#dcc07a`, papier `#f4f2ec` voor de lichte ritmebrekers (prijzen, reviews, kennisbank).
- Letters: Mona Sans, één familie in twee rollen: koppen in brede snit (125%), tekst normaal. Poppins van de oude site is vervangen.
- Logo: het bestaande PNG-logo (vrijstaand, wit woordmerk op goud vierkant), op donker zoals bedoeld.
- Bewust anders dan de Revie Pools-site uit dezelfde nacht (ook navy en goud): ROMO is donker, grotesk en lijnwerk; Revie licht, serif en lichtnet.

## Pagina's (27)

`index`, `zwembaden`, `plunge-pools`, `zwemvijvers`, `prijsindicatie`, `aanpak`, `portfolio`, `zwembad-onderhoud`, `blog` (kennisbank) plus 13 artikelen, `over-ons` (met alle reviews), `vacature` (met sollicitatieformulier), `contact`, `offerte-aanvragen`, `privacyverklaring`.

De URL's volgen de oude site (`/zwembaden/`, `/prijsindicatie/`, `/aanpak/`, de blogslugs enz.), dus vrijwel alles blijft vindbaar. Afwijkend: `/__trashed/` heet nu `/plunge-pool-bouwen-en-aanleggen`, `/zwembad-onderhoud/` was zowel pagina als blog en is nu één pagina.

**Niet opnieuw gebouwd:** de ongeveer 40 plaatspagina's ("inbouw zwembad Amersfoort" enz.) en de SEO-landingspagina's (`/zwembadbouwer-den-bosch/`, `/klein-inbouw-zwembad/` en dergelijke). Die bevatten bijna dezelfde tekst en Google ziet dat als dubbele inhoud. Advies: bij livegang 301 naar de best passende pagina (home, zwembaden of plunge pools). Als ROMO ze toch wil houden, kan de generator ze uit `_bouw/onderzoek-site.md` maken.

## Waar de inhoud vandaan komt

- Alle teksten van romozwembaden.nl (103 URL's uitgelezen, `_bouw/onderzoek-site.md`). Prijzen exact: zwembad vanaf €35.000 (vanaf 3 × 5 m), plunge pool vanaf €30.000 (vanaf 4 × 2,5 m), onderhoud €495 en €995 per jaar, opties en de kostenopbouw uit het blog.
- Kennisbank: de 13 blogs volledig overgenomen, met de prijstabellen als echte tabellen (`_bouw/kennisbank.json`).
- Reviews: alle 9 uit de Word-bijlage, verbatim. Google-score 4,9 (10 reviews, Google Maps 13-11-2026); het aantal staat niet zichtbaar op de site omdat 10 nog weinig is.
- Beeld: alles van de huidige site. Let op: de beelden `ontwerp-*` en de hero zijn 3D-ontwerpvisualisaties van ROMO, geen foto's. Ze staan alleen op plekken waar het over ontwerp gaat, met het label "Ontwerpvisualisatie". Echte projecten tonen echte foto's.
- Video: de drone-opname van de oude site (1280 × 720, 5,7 s) is te zacht voor een volle hero en staat nu als bovenaanzicht-paneel op de home.

## Contact en WhatsApp

- WhatsApp-widget rechtsonder (06 30 29 28 83), plus vaste actiebalk op mobiel (Bel, App, Offerte).
- Formulieren (contact, offerte met alle oude velden, sollicitatie) stellen een bericht samen en openen WhatsApp of het mailprogramma (info@romozwembaden.nl). Geen backend nodig. Het cv-uploadveld van de oude vacaturepagina is vervangen door "voeg je cv toe in de mail".

## Draaien en uitrollen

```bash
node websites/romo-website/server.js
```

Daarna http://localhost:8661. Bewerken in `_bouw/stijl.css`, `_bouw/main.js` en `_bouw/bouw.mjs`, daarna `node _bouw/bouw.mjs`. Statisch uit te rollen (Vercel, `vercel.json` staat klaar).

## Keuring

- `keuring.mjs`: 0 fouten. Laten staan: "geen knop in de hero" (vals alarm, de knoppen staan in een extra div) en "holle zin: de beste keuze" in het overgenomen blog over winterafdekking (tekst van ROMO zelf).
- Browsermeting op 1440 en 375: geen horizontale scroll, alle bullets op één regel, gouden tekst op licht donkerder gemaakt, tikdoelen vergroot. De meting vraagt bij de koppen om positieve letterspatiëring; dat geldt voor serif en kapitalen, niet voor deze brede grotesk, dus bewust zo gelaten. De home heeft ruim 900 DOM-elementen door de doorsnede-tekening; nog snel genoeg, maar het is de zwaarste pagina.

## Open punten voor de eigenaar

1. **Plunge pool vanaf €30.000 of €27.500?** De oude site noemt beide. De nieuwe site gebruikt €30.000 (prijsindicatiepagina).
2. **Prefab polypropyleen:** eigen productiehal of leverancier Solpool? De oude site zegt allebei. De nieuwe site noemt geen van beide.
3. **Privacyverklaring** bevat nog een sjabloonstuk "neemt [wel / niet] ... besluiten". Letterlijk overgenomen, moet ROMO invullen.
4. **Foto's van Tjerk en het team**, en korte beschrijvingen bij projecten (de oude projectpagina's waren leeg).
5. **Brochure-PDF** ontbreekt (zat achter een formulier); daarom geen brochureknop.
6. **Doorlooptijd van offerte tot start** en het werkgebied in één zin.
7. 301's voor de plaatspagina's (zie boven).
8. **Let op bij het vergelijken:** in dezelfde nacht bouwde een andere sessie de site van D-Max Zwembaden (Westerlo), ook donker en ook met een zwembaddoorsnede. Die van D-Max is een interactieve tekening in cyaan waarin je op onderdelen tikt; die van ROMO is een gouden bouwtekening die per bouwstap groeit en volloopt. Andere klant en regio, maar wie ze naast elkaar legt ziet het verwante idee. Als je dat te dichtbij vindt, is het alternatief voor ROMO de bovenaanzicht-video als signatuur met maatlijnen die zich over het bad tekenen.

## Wijzigingen na feedback (7 dec 2026)

- De sectie "Waar zit je geld in?" (kostenopbouw 8 × 3 m) is van `prijsindicatie.html` gehaald: de hoge totaalbedragen kunnen bezoekers afschrikken. Om dezelfde reden is op de home de verwijzing naar "rond de €60.000" weg en staat in het kennisbankblok een ander artikel. Het artikel zelf staat nog wel in de kennisbank.
