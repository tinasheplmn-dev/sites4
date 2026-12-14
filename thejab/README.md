# The Jab Boxing, nieuwe website

Boksschool aan de rand van Best (boksen voor iedereen, wedstrijdboksen, Strength & Conditioning, personal training). Gebouwd op 4 november 2026 met de skill website-bouwen, zonder vragenronde (de opdrachtgever sliep en liet de keuzes aan mij).

## Bekijken

```bash
cd websites/thejab-website && node server.js
```

Daarna http://localhost:8441. In de app: preview `thejab-website` uit `.claude/launch.json`.

## Concept: boksen in het groen

The Jab is geen sportschool maar een thuisbasis: kleinschalig, buiten tussen de natuur, met een eigen houten zaal voor als het regent. De site is licht en warm, in de kleuren van het eigen embleem.

- **Hero:** stockfoto (Pexels) van boksen met pads op een grasveld, over de volle breedte met een haaggroen verloop. Het koraal lint uit het logo vouwt open, de kop "Boks je fit in het groen" komt omhoog en het embleem landt als stempel op de foto.
- **Signatuur: buiten of binnen.** Een schuifregelaar tussen een foto van buitenboksen en de houten zaal binnen. Bij binnenkomst beweegt hij één keer zacht heen en weer, daarna sleept de bezoeker zelf. Werkt met muis, touch en toetsenbord.
- **Posterkaarten** (Ronde 1, 2, 3) met verloop-omlijning en gestikte rand, zoals een oude boksaffiche.
- **Ringtouwen:** drie lijnen die zich bij elke sectiekop tekenen.
- **Polaroids** van Ann & Peter en Harm, met een stukje tape.
- Live chip met de eerstvolgende les, weekrooster dat vandaag markeert, het echte Eversports-rooster op de roosterpagina, mobiele actiebalk.

**Kleur:** papier #f7efe4, crème #efe0c9, antraciet #232325, haaggroen #2d4633, koraal #e4745e (lint en vormen), lichte koraal #f5a896 (tekst op groen), baksteen #7f2a1a (knoppen). Het koraal van de huidige site haalt maar 3:1 op wit; daarom is de knop baksteen uit dezelfde warme familie (wit erop 9:1) en blijft koraal voor vlakken en linten.
**Letters:** Bowlby One (koppen, als een oude bokspostertitel) en Work Sans (tekst), zelf gehost.
**Logo:** het bestaande embleem (512 px png, vrijstaand). Werkt tot ongeveer 200 px scherp; voor groot gebruik is een vector van de eigenaar nodig.

## Pagina's

index, boksen (recreatief en wedstrijd), strength-conditioning, personal-training, rooster (rooster, live Eversports-agenda en prijzen), over-ons (verhaal, trainers, The Jab Uganda), reviews, proefles (proeflesplanner), contact (vraagformulier, contact, FAQ).

## Aanpassen

Alle teksten, het rooster, de prijzen en de reviews staan bovenin `_bouw/bouw.mjs`. Pas daar aan en draai:

```bash
node _bouw/bouw.mjs
```

CSS staat in `_bouw/site.css` (samengevoegd met `_bouw/motion.css` tot `css/style.css`). Beeld: regels in `_bouw/beeld.txt`, omzetten met `zsh _bouw/beeld.sh`.

## Boeken en proefles

- **Eversports blijft het boekingssysteem.** De widget (id `bfcb8307-e13f-49aa-9d06-e1a10686986f`) staat op `rooster.html`, precies zoals op de huidige site (script als `type="module"`). Daarnaast een eigen weekoverzicht, zodat het rooster ook leesbaar is als de widget niet laadt.
- **Proeflesplanner (powered by Mettafel, sinds 8 dec 2026):** op `proefles.html` kiest de bezoeker een training, daarna een echt moment uit het rooster (komende drie weken, met trainer), en vult zijn gegevens in. Een kaartje rechts loopt live mee; na bevestigen volgt een samenvatting met agendabestand (.ics). Personal training en wedstrijdboksen gaan "in overleg" (geen moment kiezen). De momenten komen uit `ROOSTER` in `_bouw/bouw.mjs`; dagen zonder les staan in `PLANNER.dicht`. De aanvraag gaat naar `/api/proefles` in `server.js`, zichtbaar op `/beheer?token=...`. Zonder server opent een e-mail aan info@thejabboxing.nl met alles ingevuld. De planner reserveert geen plek in Eversports: Ann of Peter bevestigt zelf.
- **Vraagformulier** op de contactpagina (`/api/vraag`).

## Uitrollen

- Met formulier: een Node-host (Railway, Render, Fly). Zet `BEHEER_TOKEN` (verplicht) en optioneel `MELDING_URL`.
- Alleen statisch (Vercel): `vercel.json` staat klaar; het formulier valt terug op e-mail.

## Beeld

Eigen beeld: de fotoserie op de huidige site (2018, buiten en in de zaal), de schuurfoto van juni 2026, Harm, Ann en Peter. Stock: drie Pexels-foto's, zie `_bouw/stock/bronnen.md`.

## Keuring

- `keuring.mjs`: techniek, tekst en SEO zonder fouten. Gerepareerd: twee foto's boven 300 kB opnieuw gecomprimeerd, doorzichtige aanhalingstekens vervangen door een echte kleur, twee meta-omschrijvingen ingekort. De melding "geen duidelijke knop in de hero" is een vals alarm (het script knipt de hero af bij de eerste `</div>`).
- Variatie: koraal lijkt op 8 eerdere sites, maar is de eigen merkkleur en die sites zitten in andere branches. Geen andere gymsite in het archief is licht crème met groen.
- Browser, op 1440 en 390 op alle acht pagina's: geen horizontale scroll, contrast schoon. Gerepareerd: baksteen twee keer donkerder gezet tot alle kleine tekst 7:1 haalt, koraal als tekst op groen vervangen door een lichtere tint, sterren en labels lichter, de Uganda-eyebrow die onzichtbaar was, hero-bullets en lijstregels ingekort tot één regel op mobiel, stempel op mobiel in beeld, Eversports-script naar `type="module"` (laadde anders niet).

## Open punten

0. **Planner:** de bouwvakantie (vier weken dicht) en andere sluitingsdagen staan nog niet in `PLANNER.dicht` (alleen Kerst en nieuwjaarsdag). Geef de data door. En: moet een proefles ook een plek in Eversports innemen? Nu niet.

1. **Proeflessen gratis?** Instagram (2022) noemde twee gratis proeflessen, de huidige site zegt alleen "kom een aantal proeflessen volgen". Ik heb "Plan een proefles" geschreven zonder "gratis". Bevestig wat het is, dan zet ik het erbij.
2. **Telefoonnummers:** Peter 06 14 55 26 49 (algemeen), Anneriek 06 14449220 (wedstrijd, ook op Google). Op de oude wedstrijdpagina linkte de knop naar een derde nummer (06 46792661). Graag checken.
3. **WhatsApp:** staat nergens op de huidige site, dus niet ingebouwd. Mag een van de nummers via WhatsApp? Dan voeg ik het toe.
4. **Openingstijden:** de site heeft ze niet; Google noemt tijden die niet met het rooster kloppen. Ik toon alleen lestijden uit Eversports. Pas Google aan, of geef de juiste tijden door.
5. **Rooster:** overgenomen uit Eversports (weken van 2 en 9 november). Bij drie lessen staat geen trainer. HIIT heeft nog een oude pagina maar staat niet in het rooster: daarom weggelaten.
6. **Prijzen bevestigen:** €10 per groepsles, €58 per maand onbeperkt, personal training op afspraak.
7. **Teamfoto's:** de enige foto van Ann en Peter is een vakantiefoto (staat nu als polaroid). Een foto van hen in de zaal of op het erf is veel sterker. Ook een recente groepsfoto zou welkom zijn; de fotoserie is van 2018.
8. **Kinderen en minderjarigen:** de privacyverklaring zegt "geen diensten aan minderjarigen", terwijl reviews een kinderfeestje en kinderen bij personal training noemen en wedstrijdboksen vanaf 16 is. Ik heb geen kinderaanbod op de site gezet; het kinderfeestje staat alleen als review. De privacyverklaring noemt ook een mailadres van een ander bedrijf (bressersautoschade.nl): die moet herschreven worden.
9. **Voeding:** een review noemt voedingsbegeleiding en Instagram een leefstijl-kickoff. Hoort dat bij het aanbod? Dan krijgt het een plek.
10. **Logo als vector** voor scherp gebruik op groot formaat.
11. **Google-reviews:** 5,0 uit 33 (Google Maps, 4 nov 2026). De getoonde reviews komen uit het bestand van de opdrachtgever.
