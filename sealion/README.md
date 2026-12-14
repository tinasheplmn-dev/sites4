# Sealion Yachts, nieuwe website

Gebouwd op 14 november 2026 met de website-bouwen skill, op basis van sealionyachts.nl (alle Nederlandse pagina's, 8 boten, 6 Astus-modellen, 83 verkochte boten), de eigen YouTube-walkarounds en de 12 Google-reviews uit de bijlage.

Let op: Sealion Yachts is geen werf maar een **jachtmakelaar** (Daniel Leeuw) en dealer van Astus Boats. De site draait daarom om verkopen vanuit je eigen haven, met kopen en Astus als tweede en derde lijn.

## Bekijken

```bash
node websites/sealion-website/server.js
```

Open daarna http://localhost:8891. Uitrollen naar Vercel kan direct (`vercel.json` staat klaar). Opnieuw bouwen: `node _bouw/bouw.mjs`. Het aanbod staat in `_bouw/catalogus.json` (letterlijk van de huidige site); een boot erbij of eraf is daar één blok.

## Concept

**Kernbelofte:** je boot verkocht vanuit je eigen haven, no cure no pay, met foto's en video die verkopen.

**Het idee: de koers van je verkoop.** De werkwijze is een route over een zeekaart: zes genummerde boeien van kennismaken aan boord tot de overdracht, verbonden door een stippellijn die zich tekent, als zes rustige kaarten in twee rijen (op mobiel een carrousel) met daaronder de balk "Verkocht: pas nu betaal je courtage". De USP's hangen als **verkoopborden met QR-code aan de reling**, precies het bord dat Daniel echt aan boten hangt.

**Wow-moment:** de hero is Daniels eigen walkaround-film (de Gillissen Vlet die over het water vaart), met daaronder een lopende band van 40 boten die al verkocht zijn.

**Kleur en letter:** diepzee-navy en het cyaan uit het logo; een donkere site, wat zeldzaam is in het archief. Wix Madefor Display en Text, zelf gehost.

**WhatsApp:** het 06-nummer (06 17 00 53 99) heeft een widget rechtsonder met een kaartje "Daniel Leeuw", plus WhatsApp in de actiebalk, de topbalk en op elke bootpagina. De formulieren zetten het bericht klaar in WhatsApp of in het mailprogramma.

## Pagina's

Home, boot verkopen (14 diensten, koers, kosten, zekerheid, kwaliteit), tarieven (courtage 6% tot 3% en alle overige tarieven), aanbod met filter en 8 bootpagina's (12 foto's met lichtbak, walkaround-video die pas na een klik laadt, alle specificaties inklapbaar), Astus-overzicht en 4 modelpagina's, boot kopen, ervaringen (alle 30 reviews), over Daniel (met beurzen 2026 en Zeilen met Visie), contact, privacy en disclaimer.

## Beeld

- Bootfoto's en Astus-foto's: van sealionyachts.nl, in de grootste versie.
- Hero: fragment uit de eigen YouTube-video van de Gillissen Vlet (2,3 MB). Videothumbnails lokaal opgeslagen.
- Stock (Unsplash, gratis licentie): open water, kikker met landvast, jachthaven bij schemer en gouden uur, zeekaart met sextant. Bronnen in `_bouw/stock/bronnen.md`. Nooit bij reviews of als foto van Daniel.
- Logo: het originele PNG, plus een lichte variant (navy wordt wit) voor de donkere header.

## Keuring

`keuring.mjs`: 0 fouten. Opgelost: lichtbakbeeld zonder maten, YouTube-thumbnails die van buiten kwamen (nu lokaal), te lange titels en omschrijvingen, gedachtestreepjes uit de catalogus, negen beelden boven 300 kB. Blijven staan, met reden:
- "Holle zin: no cure no pay": dit is de echte verkoopvoorwaarde van Sealion, geen loze kreet.
- "Geen duidelijke knop in de hero": vals alarm, er staan twee knoppen.
- Sitemap 21 van 22: privacy bewust niet.
- Media samen 30 MB: 12 foto's per boot; elke pagina laadt alleen zijn eigen beelden, lazy.

Contrast en maten gemeten in de browser op 1440 en 375 breed; resterende meldingen gaan over tekst op foto's en verlopen (met het oog gecontroleerd). Geen horizontale scroll op mobiel.

## Open punten (eigenaar bevestigt of levert aan)

1. **Foto van Daniel.** Er is geen portret; de "over"-secties gebruiken nu een zeilfoto. Een echte foto van Daniel aan boord zou veel vertrouwen geven.
2. **Google-score.** Niet gemeten, dus niet op de site. De 12 reviews uit de bijlage zijn allemaal 5 sterren. Een link naar het echte Google-profiel ontbreekt nog: graag de Maps-URL aanleveren (nu wijst de knop naar een zoekopdracht).
3. **"Ruim 75 boten verkocht":** geteld uit de lijst verkochte boten op de huidige site (78 unieke namen). Klopt dit getal, of is het meer?
4. **Prijzen** van het aanbod en de Astus-modellen zijn overgenomen; graag bevestigen voor livegang. De Kielstra Kotter staat als "onder bod".
5. **Astus 14.5 en 24** stonden verborgen op de oude site met verouderde prijzen; die zijn weggelaten.
6. **Straatadres** staat nergens op de site; nu staat er alleen Rotterdam. Gewenst?
7. **Engelse versie:** de oude site had er een. De nieuwe is nu alleen Nederlands; een Engelse versie kan als tweede stap.
8. **Nieuwsbrief (Laposta):** het aanmeldformulier is niet overgenomen. Graag de Laposta-link als je hem terug wilt.
9. **Hero-film:** de Gillissen Vlet is nu te koop; zodra hij verkocht is, wil je misschien een andere boot in de hero. Vervangen: nieuw fragment in `assets/video/hero-vaart.mp4`.
