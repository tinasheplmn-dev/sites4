# Golf Parc de Pettelaar: website

Nieuwe site voor Golf Parc de Pettelaar in Den Bosch. Platte HTML, CSS en JS zonder framework. Alle pagina's komen uit `_bouw/bouw.mjs`.

## Concept
**Eerst kijken, dan spelen.** De Pettelaar is compact en uitdagend: 9 holes, par 29, water en ruim 10 meter hoogteverschil, tien minuten van de Bossche binnenstad. De site draait om "eerst kijken, dan spelen".

- **Hero:** full-bleed foto van de verlichte range bij zonsondergang (bijlage), met de **starttijdzoeker** (datum, aantal spelers, vanaf welk uur) erop. De gele balvlucht-animatie die hier eerst overheen liep is op verzoek verwijderd (7 december 2026): hij leidde af.
- **Signatuur: Speel de baan vooraf.** De luchtfoto van de baan met negen gele vlaggen. Tik op een hole voor wat je moet weten (uit de plaatselijke regels en reviews) en de fly-over van de club (Vimeo, laadt pas na een klik).
- USP's als scorekaarten met perforatie, routes ("Waar wil je beginnen?"), clinic-blok, Pro-Team, reviews, clubhuis met live openingstijden.
- Palet uit de huidige site: blauw #004A93 en geel #FFD444 blijven, het donkerblauw is dieper (#071D36) en de achtergrond warm crèmewit in plaats van kaal wit.
- Typografie: Bricolage Grotesque (koppen) en Onest (tekst).
- Het logo staat op een wit plaatje: blauw met geel kan niet op het donkere beeld, en een witte versie maakt het geel onleesbaar.

Pagina's: home, de baan (holes, baanstatus, plaatselijke regels, hitteprotocol), leren golfen (introductiecursus, route naar handicap, pro's, baanpermissie), oefenen (range, Short Game Weeks), clinics en zakelijk (clinic, Business Club), tarieven (alles, Total Golf-inschrijving, voorwaarden), contact (clubhuis, vereniging, Nexxchange-hulp, vacatures, nieuwsbrief).

## Starttijd boeken
De club boekt sinds 5 maart 2026 via **Nexxchange**. De zoeker op de site verstuurt exact de parameters van de zoekpagina van Nexxchange zelf:
`https://www.nexxchange.com/search/teetimes/golf-parc-de-pettelaar?setlang=nl&sortIndex=1&courseId=1&date=D.M.JJJJ&players=1-4&hour=8-20`
en opent die in een nieuw tabblad. Getest met datum 20.11.2026, 2 spelers, 10 uur: tee sheet met tijden en prijzen. Zonder JavaScript opent het formulier de gewone zoekpagina. Let op: in de huidige header stond géén formulier, alleen een knop. De zoeker is dus nieuw, op dezelfde motor.

Geen WhatsApp-widget: er staat nergens een 06-nummer.

## Draaien en uitrollen
- Lokaal: `node server.js` (poort 8770), of `pettelaar` in `.claude/launch.json`.
- Opnieuw bouwen: `node _bouw/bouw.mjs` (overschrijft html, sitemap en robots). Stijl in `css/style.css`, gedrag in `js/main.js`, motion in `css/motion.css` en `js/motion.js`.
- Beeld opnieuw maken: `python3 -P _bouw/beeld.py`.
- Vercel: statisch, `vercel.json` staat klaar.

## Beeld
- Hero: de zonsondergangfoto uit de bijlage (1672 px).
- Overig: foto's van de huidige site (1600 px, 2026-reeks tot 1920 px), met één kleurbehandeling. Baankaart, fly-over-stills en pro-foto's ook van de huidige site.
- Geen stock en geen AI-beeld. Pdf's (menukaart, voorwaarden, handicaptabellen, Nexxchange-handleidingen) staan lokaal in `assets/docs/`.

## Controle
- `keuring.mjs`: 0 fouten. Waarschuwingen opgelost (titels, JSON-LD, heroknoppen, beeldgewicht).
- Contrast en ontwerpregels gemeten in de browser op 1440 en 390; zie de laatste paragraaf hieronder voor wat bewust bleef staan.

## Open punten
1. **Prijzen** zijn overgenomen van de huidige site op 13 november 2026 (greenfee, abonnementen, range, lessen, cursus, clinic, verhuur). Graag bevestigen.
2. **Hole-informatie:** per hole staat alleen wat in de plaatselijke regels en reviews staat. Lengte en par per hole stonden niet online; aanleveren maakt de baankaart nog sterker. "7 par 3 en 2 par 4" komt uit reviews en klopt met par 29.
3. **Baanstatus** staat nu vast op de stand van 13 november. Op de oude site werd die dagelijks in WordPress bijgewerkt; hier moet een kleine beheerfunctie of een koppeling komen (of dagelijks `bouw.mjs` aanpassen).
4. **Formulieren** (introductiecursus, clinic, Total Golf, contact) openen nu een kant-en-klare mail aan info@pettelaar-golf.nl. Koppel ze bij livegang aan een formulierdienst of eigen backend. De nieuwsbrief post naar hun bestaande Mailchimp-lijst.
5. **Menukaart** (pdf) is uit 2023. Graag de actuele kaart; dan zetten we hem als tekst op de site.
6. **Vacatures** (Assistent Manager, Allround horeca) noemden een start "vanaf augustus". Bevestigen of ze nog open staan.
7. **Pro-foto's** van Bronno Valk en Toine van Bergen zijn klein (130 px); grotere foto's aanleveren.
8. **Google-score** 4,2 uit 132 reviews, gezien op 13 november 2026. Bijwerken in `_bouw/bouw.mjs` (`SCORE`).
9. Op Google heet het profiel "Duke Golf Pettelaar B.V."; de naam op het profiel gelijktrekken helpt de vindbaarheid.
10. Er zijn twee mailadressen in omloop (info@pettelaar-golf.nl en info@golfparcdepettelaar.nl). De site gebruikt het eerste, behalve bij opzeggen en solliciteren (zoals op de huidige site).

## Browsermeting (13 november 2026)
- contrast.js en meten.js op alle pagina's, op 1440 en 390 breed. Hersteld: letterspatiëring koppen, koptekst op een geel prijskaartje, tikdoelen (tekstlinks, footer, keuzevakjes), 2 px horizontale overloop, topbalk op mobiel verborgen (de actiebalk onderaan doet hetzelfde), heropunten op één regel.
- Bewust laten staan: "contrast" van witte tekst en lijnknoppen over foto's (het script ziet de foto niet, alleen de lichte pagina-achtergrond), verborgen hole-kaarten en dichte uitklappers, en ruim 1.000 DOM-elementen op pagina's met volledige kaarten.
- Keuring: 0 fouten. De melding "geen duidelijke knop in de hero" klopt niet: de hero heeft knoppen en een zoek- of reserveerknop, alleen staan ze onder de opsomming.
