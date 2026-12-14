# Relaxani website

Vernieuwde site voor Relaxani, pools & wellness (Stefan Thijs, Sint-Truiden). Gebouwd in de nacht van 12 op 13 nov 2026.

## Concept
**Vakantiegevoel in je eigen tuin, zorgeloos geregeld.** De naam belooft rust, dus de site ademt: koel steenwit, diep dennen-teal, het teal van hun logo en warm natuursteen. Het golfmerk uit het logo is de rode draad: het tekent zich als lijn in de hero en keert terug in de iconen.

- **Hero:** de professionele fotoreeks (studiopsg.be) die al in hun mediabibliotheek stond maar nooit live kwam, full-bleed. Kop uit de review van Carine Sioulants ("een heerlijk vakantiegevoel in onze eigen tuin"), vier bullets met eigen iconen, knoppen plaatsbezoek en realisaties.
- **USP's:** drie kaarten met een golvende waterlijn onder de foto en een verloop-omlijning: zes keer bekroond, Stefan volgt alles zelf op, geen verrassingen in de offerte.
- **Aanbod:** tegelvloer met zeven echte projectfoto's.
- **Signatuur, voor en na:** schuifregelaar over drie echte renovaties (Sint-Truiden, Zoutleeuw, Moresnet). Ademt één keer heen en weer als hij in beeld komt. Werkt met muis, touch en pijltjestoetsen.
- **Podium:** de zes medailles van Zwembadbouwer van het jaar (2019-2023), met de juiste categorie per seizoen.
- Werkwijze in acht stappen (letterlijk van de oude site), Stefan met citaat en waarden, reviews (uitgelicht plus kaarten, carrousel op mobiel), mozaïek, donkere slotband.
- WhatsApp-widget op 0485 94 45 10, vaste actiebalk op mobiel (bellen, WhatsApp, plaatsbezoek).

## Keuzes
- **Typografie:** Belleza (koppen) en Cabin (tekst). Beide humanistisch met trekken van Gill Sans, het lettertype van hun huidige site en logo. Belleza is nog nooit in het archief gebruikt.
- **Kleur:** het logo-teal #009da5 blijft voor vlakken en accenten; voor tekst een donkerder teal (#004e53, 7:1), want het originele teal haalt maar 2,3:1 op wit. Puur wit en zwart zijn gebroken.
- **Logo:** hun eigen logo (vrijstaande PNG van de site), in kleur en in wit. Het golfmerk in de hero is een nagetekende SVG van hetzelfde merk.
- **Verschil met de andere zwembadsites in deze reeks** (HVD Aqua, D-Max, A L'eau): ander lettertype, pil-knoppen, teal en zand in plaats van blauw of cyaan, en een eigen signatuur (voor/na en podium).

## Pagina's
`index.html`, `zwembaden.html` (buiten: monoblock, polypropyleen, bouwkundig; binnen met ontvochtiging; semipubliek), `renovatie.html` (voor/na, renovatie op maat, totaalrenovatie, zwemvijver ombouwen), `wellness.html`, `techniek-en-onderhoud.html` (zes technieken, glas tegen zand, onderhoudstarieven 2023), `realisaties.html` (48 foto's, filter en lichtbak), `over-relaxani.html` (missie, waarden, awards, alle 30 reviews), `contact.html` (aanvraagformulier, gegevens, FAQ met FAQPage-JSON-LD, werkwijze).

Alle pagina's komen uit `_bouw/bouw.mjs`. Teksten aanpassen: daar, daarna `node _bouw/bouw.mjs`.

## Beeld
- Alles is eigen beeld van relaxani.be (`_bouw/bron-beeld/`, 144 bestanden), omgezet naar webp 800/1600 via `_bouw/beeld-lijst.txt`. Geen stockbeeld, geen AI-beeld.
- De sfeerreeks met drone is van studiopsg.be (vermeld in de footer).
- `Relaxani.mp4` uit hun mediabibliotheek is generiek stockbeeld (villa met palmbomen) en is bewust niet gebruikt.
- Stefan: `Welkom-bij-Relaxani.png` en een still uit de Kanaal Z-reportage, bijgesneden zonder de tv-balk.

## Draaien en uitrollen
```
node server.js            # http://localhost:8680
```
Staat in `.claude/launch.json` als `relaxani-website`. De server (Mettafel) bewaart aanvragen in `_data/aanvraag.json` en toont ze op `/beheer?token=...`. Zet in productie `BEHEER_TOKEN`, en optioneel `MELDING_URL` voor een melding per aanvraag. Valt de server weg, dan biedt het formulier WhatsApp en bellen aan.

`vercel.json` bevat `cleanUrls` en 301-redirects van alle oude WordPress-adressen (`/buitenzwembaden/`, `/realisaties-2/`, `/contact-2/`, `/blog/...`, `/fr/...`).

## Keuring
`keuring.mjs --streng`: 0 fouten. Opgeloste fouten: twee beelden boven 300 kB (opnieuw gecomprimeerd, ongebruikte beelden verwijderd). Gerepareerd na de browsermeting: een klassebotsing (`.klaar` van het formulier kaapte de motion-vangnetklasse en maakte de mobiele pagina 1359 px breed), contrast van labels op papier-2 en in de slotband, tikdoelen op mobiel. Resterende meldingen zijn bewust: tekst op foto's (meetscript ziet de donkere overlay niet), de verborgen mobiele menu-overlay.

## Open punten
- **Google-score en aantal reviews**: nu alleen vijf sterren getoond, met link naar Google. Graag het echte cijfer, dan zet ik het in de topbalk en de JSON-LD.
- **Onderhoudstarieven** zijn die van 2023 (PDF van de oude site): actuele prijzen bevestigen.
- **Prijsindicaties voor zwembaden**: de oude FAQ verwees naar een prijstabel die niet meer bestaat. Een "vanaf"-prijs per type zou veel twijfel wegnemen.
- **Openingstijden of bereikbaarheid**: nergens vermeld.
- **Toestemming studiopsg.be** voor gebruik van de fotoreeks bevestigen.
- **Vereniging**: Over ons noemt BSPA, het footerlogo is de Belgische Federatie van Zwembad- en Wellnessprofessionals. Welke naam is juist?
- **Awards per project**: welke realisatie hoort bij welke medaille? Dan kan de voor/na-slider de juiste medaille tonen.
- Franse versie niet gebouwd (de oude /fr/ toonde Nederlandse tekst).
