# Japans Restaurant Shiro, website

Nieuwe site voor japansshiro.nl: licht als washi-papier, met het diepe logogroen als enige zware kleur en een eigen online reserveringssysteem. Vier pagina's: home, menukaart, reserveren en contact, plus een reserveerwidget rechtsonder op elke pagina.

## Het concept

Shiro (白) betekent wit. De site neemt dat letterlijk: een lichte, rustige opzet (het Japanse "ma", ruimte als ontwerpkeuze) waarin de gerechtfoto's op de Imari-borden de enige kleurexplosie zijn. De signatuur:

- **De penseelstreek** uit het eigen logo tekent zich onder het kernwoord van elke paginakop.
- **Hanko-stempels** (lakrood, met de kanji van de menunamen) markeren de vijf menu's: 雪 Yuki (sneeuw), 月 Tsuki (maan), 花 Hana (bloem), 旬 Maandmenu (seizoen), 菜 Vegetarisch. Yuki, Tsuki en Hana vormen samen setsugekka, het klassieke Japanse drieluik sneeuw-maan-bloem.
- **Tategaki**: verticale kanji-labels in de marges (白, 料理, 会席料理).

Kleuren: washi-wit `#f5f6f2`, groenzwart `#1e2721` (inkt), Shiro-groen `#27352a` (recht uit het huidige logo en de oude navigatiebalk), bladgroen `#3e5c45`, hanko-rood `#9e3b2e` (alleen stempels). Typografie: Shippori Mincho (koppen, Japanse serif) en Zen Kaku Gothic New (body), zelf gehost, met een kanji-subset van 3 KB voor de stempeltekens.

## Reserveringssysteem (powered by Mettafel)

Eigen systeem, geen externe dienst. Reserveren was voorheen uitsluitend telefonisch.

- `reserveren.html` + `js/reserveren.js`: dagchips (eerstvolgende vijf open dagen, di t/m za), tijdslots 18.00 tot 19.45 uur per kwartier (gangenmenu's worden tot 19.45 aangenomen), aantal gasten, menuvoorkeur, dieetwensen, live samenvatting. Tijden die vandaag al voorbij zijn, zijn niet kiesbaar. Het vegetarische menu geeft meteen de "vooraf bestellen"-melding.
- `server.js`: statische server plus `POST /api/reservering`, opslag in `_data/reservering.json`.
- Beheer voor de eigenaar: `http://localhost:8118/beheer?token=mettafel` (nieuwste bovenaan, status per reservering: nieuw, bevestigd, afgerond, geannuleerd). Zet in productie `BEHEER_TOKEN`, en optioneel `MELDING_URL` voor een pushmelding per nieuwe reservering.

## Reserveerwidget en contact (ronde 2)

- `js/widget.js`: compact paneel rechtsonder (dag, tijd, gasten, naam, telefoon), opent vanaf de zwevende knop, de mobiele actiebalk, de zesde menutegel en de knoppen op de contactpagina. Fail-open: zonder JavaScript zijn het gewone links naar `reserveren.html`. Op mobiel schuift het paneel als onderblad omhoog; de zwevende knop is daar vervangen door de actiebalk. Groepen boven 8 personen gaan naar het contactformulier.
- `contact.html` + `js/contact.js`: reserveerknoppen bovenaan, contactformulier (`POST /api/contact`, zichtbaar in `/beheer` onder "contact"), kaart, openingstijden en acht veelgestelde vragen met FAQPage-JSON-LD. Alleen bevestigde informatie.
- Telefonisch reserveren wordt nergens meer als optie genoemd; het nummer staat alleen als gegeven in topbalk, footer en contactgegevens.

## Draaien en uitrollen

```bash
node websites/shiro-website/server.js
```

Site op http://localhost:8118 (ook geregistreerd als "shiro" in `.claude/launch.json`). Uitrollen kan niet op een puur statische host zolang het reserveringssysteem meegaat: gebruik Railway, Render, Fly of een VPS met `node server.js` en zet `BEHEER_TOKEN`. Alleen de statische site (zonder reserveren) kan wel op Vercel (`vercel.json` staat klaar).

## Beeld

**Stockfoto's (Unsplash, gratis licentie, lokaal opgeslagen als `assets/img/stock-*.webp`)** voor alles buiten de reviewsectie: hero, keukensectie, galerij, zesde menutegel en de vijf menu's op de menukaart. Gekozen op licht, natuurlijk licht en Japans servies. Bewust geen interieurfoto's: die zouden voor het echte pand van Shiro kunnen worden aangezien. Vervang ze door eigen fotografie zodra die er is (open punt). Bron-ID's: hero 1534256958597, keuken 1766582931800, sashimi 1712183718506, tempura 1651328236028, kaiseki 1740982931610, wagyu 1692899667309, dienblad 1547559101, sake 1664477407933, galerij 1711991022613 / 1570078362689 / 1724052526175 / 1759753876668 / 1579398937948.

**Klantfoto's** alleen in de reviewsectie: elke review heeft er één. De koppeling foto-review is voorlopig en mag worden aangepast.


- 11 gerechtfoto's aangeleverd door de klant (`_klantcontent/`), hernoemd naar `assets/img/gerecht-*.webp`.
- Logo in hoge resolutie gevonden op de oude site (`/jocms/uploads/blobid0.png`, 1000 px) en verkleind naar `assets/img/logo-shiro.webp` en `favicon.png`.
- Oud sitemateriaal bewaard in `_bouw/oud/`.

## Kwaliteitscontrole (stap 6 van de bouwstandaard)

- `keuring.mjs`: 0 fouten. Opgelost tijdens de keuring: dubbele h1 op reserveren, te lange titles, ontbrekende JSON-LD op menukaart en reserveren, opacity op decoratieve kanji, en een verzonnen sluitingstijd (22.00) uit de JSON-LD geschrapt.
- `contrast.js` en `meten.js` in de browser op 1440 en 390: opgelost daaruit: bodytekst van 15 naar 16 px, sterrengoud van 3:1 naar 7:1, zeven te kleine tikdoelen, hero-bullets die op mobiel over twee regels liepen, menucarrousel die op mobiel niet activeerde (regelvolgorde in de CSS), verhaalpunten die verborgen bleven (stagger zonder reveal), en een menusluitknop die niet werkte.
- Reserveringsflow van klik tot bevestiging getest (R-2026-0001) en de testdata daarna opgeruimd.
- Bewust laten staan: de melding "2 blokken onzichtbaar" (het dichtgeklapte mobiele menu, hoort zo), het contrast-oordeel op het hero-fotobijschrift (het script kan de donkere gradient op de foto niet meten; visueel gecontroleerd) en de decoratieve tategaki-kanji onder 7:1 (aria-hidden decor, geen leestekst).

## Open punten voor de eigenaar

0. **Stockfoto's vervangen door eigen fotografie** van gerechten (en eventueel interieur), zodra die er is.

1. **Prijzen bevestigen** vóór livegang (nu exact van de huidige site: €62 / €74 / €110 / €89 / €50).
2. **"35 jaar Michelin" bevestigen**: de oude site zegt op één plek 30 en op twee plekken 35 jaar; wij houden 35 aan.
3. **Naam van de chef**: externe bronnen noemen Hiroyuki Mitsuhashi (sinds 1989, opgeleid bij Yamazato). Niet op de site gezet omdat de eigen site geen naam noemt; na bevestiging is dit een mooie toevoeging aan de keukensectie.
4. **Interieurfoto's** aanleveren (het zoldertje, de gastvrouw in kimono): reviews noemen die sfeer steeds, maar er is geen beeld van.
5. **E-mailadres en KvK-nummer** aanleveren voor de footer.
6. **À la carte kaart**: bestaat volgens de Japanse pagina van de oude site, staat nergens online. Aanleveren of bewust weglaten.
7. **Google-reviewscore**: 4,6 bij ±262 reviews komt via een aggregator (gezien 15-09-2026); even naast het echte Google-profiel leggen.
8. **Sluitingstijd**: staat nergens gepubliceerd en dus ook niet op de site; aanvullen als de eigenaar hem wil noemen.
9. Bevestigingsmail naar de gast vereist een mail-API of webhook (`MELDING_URL`); zonder die instelling werkt alles, alleen zonder automatische mail.

## Keuzes zonder vraagronde (vastgelegd zoals afgesproken)

- Hero-variant A (licht en asymmetrisch) met statische foto's en een klantgerichte kop, alleen Nederlands. In ronde 2 op verzoek uitgebreid met een contactpagina en de reserveerwidget: keuzes van de opdrachtgever in de vraagronde.
- Geen belknoppen in hero of actiebalk (vaste horeca-regel: de site moet belletjes schelen); het nummer staat als tekst in topbalk en footer, en reserveren verwijst nergens naar de telefoon.

## Ronde 9 december 2026: header, iconen, seizoenssectie

- **Hero full bleed** (`.hero-vol`, alleen op de homepage): één kaiseki-gang in het donker, tekst links. Beeld `assets/img/hero-kaiseki.webp` (2400), `-1400` en `-mobiel`. Bron: Pexels 24186399, opnieuw gekadreerd en bewerkt (warmer licht, schaduw links, vignet).
- **Nieuwe titel:** "Japan, gang voor gang". Alternatieven die zijn overwogen: "Japanse haute cuisine, gang voor gang", "Sinds 1989 de Japanse tafel van Den Bosch", "Kaiseki: het seizoen in zes gangen".
- **Opsommingstekens:** geen vinkjes meer. `.zegel-ikoon` is een hanko-stempel met een eigen getekend icoon (`i-kom`, `i-mes`, `i-ginkgo`, `i-zegel` in `assets/iconen.svg`). Ook toegepast op reserveren.html.
- **"Elke gang vertelt het seizoen"** is een byobu (kamerscherm): vier staande panelen met kanji-stempel (旬 shun, 器 utsuwa, 語 kataru, 酒 sake). Het aangewezen paneel schuift open (script onderaan `js/main.js`); op mobiel een veegrij. Beelden `assets/img/seizoen-*.webp`. Bronnen: Pexels 20802553 (shun), 39691958 (utsuwa), 32027920 (kataru), sake uit de bestaande `stock-sake.webp`.
- Extra kanji-subset `assets/fonts/shippori-700-kanji-extra.woff2` (器語酒星評昔本食).
