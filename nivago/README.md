# Nivago Tuinprojecten: website

Nieuwe site voor hoveniersbedrijf Nivago Tuinprojecten uit Cromvoirt. Platte HTML, CSS en JS zonder framework. Pagina's komen uit `_bouw/bouw.mjs`.

## Concept
**Meer dan groen.** Hun eigen slogan letterlijk genomen: een tuin is meer dan wat je ziet. Het open vierkant uit hun logo is het merkteken: het draagt elk icoon, de beeldkaders krijgen hoeklijnen en de labels een hoekje. Kalksteen (#f0f0eb), mosgroen (hun #384430), olijfgroen uit het blad in het logo (#73862a) en zand (hun #9f9a7a, lichter).

- **Hero:** full-bleed video uit hun eigen bedrijfsvideo, geknipt tot 22 seconden van ontwerp op de laptop via zagen, spanlijn en planten naar gazon, sierui en lavendel. Kop "Je droomtuin, tot in elk detail af." met drie bullets, offerte- en belknop, 5,0 op Google en live werkuren.
- **Signatuur: "Een tuin is meer dan wat je ziet".** Een doorsnede in vijf lagen (beplanting, verlichting, bestrating, beregening en afwatering, grondwerk) die meekleurt terwijl je langs de echte foto's per laag scrollt.
- Drie USP-kaarten met gradient-rand, diensten als grote beeldpanelen, projecten, het team (7), reviews, werkwijze in vier stappen, Instagram-wand met bijschriften, slot-CTA.
- Typografie: Epilogue (koppen) en Host Grotesk (tekst). Strakke hoeken (2 px), passend bij het vierkante logo.

Pagina's: home, tuinontwerp, tuinaanleg, tuinonderhoud, projecten (5 projecten met fotogalerij), over ons (verhaal en team), werken bij (vacature), contact.

## WhatsApp en formulier
- WhatsApp-widget rechtsonder op 06 52 11 42 75, met foto van Niels en een korte welkomsttekst. Op mobiel een vaste actiebalk: bellen, WhatsApp, offerte.
- Het contactformulier heeft geen server: het zet de aanvraag (dienst, naam, telefoon, e-mail, plaats, bericht) klaar in WhatsApp of in de mail. Een echte aanvraagserver (met foto's van de tuin) kan later, als de eigenaar dat wil.

## Draaien en uitrollen
- Lokaal: `node server.js` (poort 8691), ook als `nivago` in `.claude/launch.json`.
- Opnieuw bouwen: `node _bouw/bouw.mjs`. Stijl in `css/style.css`, gedrag in `js/main.js`, motion in `css/motion.css` en `js/motion.js`.
- Beeld opnieuw maken: `python3 -P _bouw/beeld.py` (schrijft ook `_bouw/beeld.json` met de maten). Video opnieuw knippen: `zsh _bouw/video.sh`.
- Vercel: statisch, `vercel.json` met cleanUrls staat klaar.
- `_bouw/bron/` (ruim 800 MB, alle WordPress-media) en andere ruwe bestanden staan in `.gitignore`.

## Beeld
- Projectfoto's, logo's en pagina-beelden: van de huidige site (WordPress-media, tot 2560 px), verkleind naar webp.
- Teamportretten: uit het aangeleverde document "team nivago", de onderrand met het N-logo eraf.
- Instagram (@nivago_tuinprojecten): 15 foto's als schermopname uit het profiel (720 px), met de titels uit hun eigen bijschriften (pergola van Douglas, keramische tegels, Loetje Tilburg, stadstuin Eindhoven, patiotuin Utrecht).
- Video: hun YouTube-bedrijfsvideo (1080p), 9 shots, 1600 px (2,8 MB) en 960 px voor mobiel.
- Geen stock en geen AI-beeld.

## Controle
- `keuring.mjs`: 0 fouten. Waarschuwingen bewust laten staan: "geen duidelijke knop in de hero" is een vals alarm (het script pakt de video-container als hero; de knoppen staan er wel); totale media 22 MB komt vooral uit de projectgalerijen, die lui laden.
- In de browser gemeten op 1440 en 375 breed, alle pagina's: geen horizontale scroll. Contrast van de lagen-knoppen gerepareerd. Tikdoelen op mobiel naar 44 px. Het enige overgebleven contrastsignaal ("Ontwerp" in het menu) is een meetfout: het menu staat op de donkere hero, het script ziet de lichte body eronder.

## Open punten
1. **Contactformulier op de huidige site** stuurt naar `info@nivagotuinproject.nl` (zonder "en"). Aanvragen via de oude site komen waarschijnlijk niet aan.
2. **Team:** Wouter van Kasteren staat in het aangeleverde document maar niet op de huidige site. Graag bevestigen of hij er nog werkt. De namen bij de foto's volgen de volgorde van het document.
3. **Projectteksten** zijn geschreven op basis van de foto's (de oude site had alleen plaats en werkzaamheden). Graag nalezen.
4. **Google:** 5,0 uit 9 reviews (13 november 2026). Het aantal staat niet zichtbaar op de site omdat het nog klein is.
5. **KvK- en btw-nummer** staan niet op de huidige site en dus ook niet op de nieuwe. Volgens externe bron is het nu Nivago Tuinprojecten B.V.; graag bevestigen.
6. **Werkgebied:** afgeleid uit de projecten en Instagram (Cromvoirt, Vught, Den Bosch, Oisterwijk, Berkel-Enschot, Zaltbommel, Tilburg). Graag aanvullen.
7. **Instagram-foto's** zijn schermopnames (720 px). Originelen geven scherpere beelden in de collage.
8. Geen prijzen of indicaties op de site, net als nu.
