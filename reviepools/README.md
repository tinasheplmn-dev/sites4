# Revie Pools: nieuwe website

Gebouwd in de nacht van 12 op 13 november 2026 met de website-bouwen-skill. De opdrachtgever sliep en liet alle keuzes aan mij.

## Concept

**Zonlicht op de bodem.** Wit en lucht boven, diep navy als waterdiepte, goud als het lichtnet (caustics) dat je op de bodem van een zwembad ziet. Dat lichtnet is een zelfgemaakte SVG-textuur (`assets/img/caustics.svg`, geen foto, geen AI-beeld) die in twee lagen langzaam over de donkere secties drijft. De hero sluit af met een gouden golvende waterlijn die zachtjes beweegt; dezelfde golf komt terug onder de beelden in de kaarten.

Kernbelofte: een polypropyleen zwembad op maat, binnen zes weken plug-and-play bij je thuis, met René die je helpt tot je zwemt.

- Kleuren: navy `#13204a`, diep navy `#0b1533`, goud `#c9a24a`, goud op donker `#dcc07a`, gebroken wit `#fbfaf7`. Wit, donkerblauw en goud volgens de opdracht; het accentblauw van de oude site (`#467FF7`) is vervangen door goud.
- Letters: Noto Serif Display (koppen, met één cursief gouden woord per kop) en Readex Pro (tekst). Beide zelf gehost, nog niet eerder in het archief gebruikt.
- Signatuur: het drijvende lichtnet, de waterlijn, en het stappenplan "Van werkplaats tot eerste duik" waarin een gouden lijn meeloopt met het scrollen.
- Logo: er is geen volledig logo, alleen een favicon met een zwemmer. Ik heb dat merkteken opnieuw getekend (navy tegel, gouden zwemmer en golven) met een woordmerk "Revie / Pools". Het zit als één component (`LOGO` in `_bouw/bouw.mjs`) en is in één keer te vervangen.

## Pagina's

`index.html`, `zwembaden.html`, `overkappingen.html`, `lamellen-en-techniek.html`, `ons-verhaal.html`, `reviews.html`, `contact.html`, `algemene-voorwaarden.html` (volledig overgenomen).

De oude site had Engelse URL's (`/our-story/`, `/contact-us/`, `/onze-diensten/`). Zet bij livegang 301's: `/our-story/` naar `/ons-verhaal`, `/contact-us/` naar `/contact`, `/onze-diensten/` naar `/zwembaden`, `/technische-ondersteuning/` naar `/lamellen-en-techniek#videos`, `/terugbetaalde-retourneringen/` naar `/algemene-voorwaarden`, `/winkel/` en `/product-categorie/*` naar `https://www.revie.nl`.

## Waar de inhoud vandaan komt

- Alle teksten, de FAQ (alle zeven vragen), de overkappingeninfo en de algemene voorwaarden komen van reviepools.nl (volledig uitgelezen, zie `_bouw/onderzoek-site.md`).
- NAW, telefoon (06 23 72 06 21) en de Google-score (4,8 uit 30) komen van het Google-bedrijfsprofiel; e-mail en Instagram uit de Instagram-bio en revie.nl. Op de oude site stond geen telefoon, adres of e-mail.
- Reviews: alle 22 uit de Word-bijlage, verbatim. De 14 reviewfoto's uit de zip staan bij de eerste 14 reviews; die koppeling is voorlopig, zoals afgesproken.
- Beeld: alles van de huidige site (originelen), verkleind naar webp. Geen stockfoto's gebruikt.
- Webwinkel: de 48 producten van de oude winkel staan niet meer als prijslijst op de site, omdat de winkel nu op revie.nl draait. De site linkt per categorie naar revie.nl. De oude prijslijst staat ter controle in `_bouw/onderzoek-site.md`.

## Contact en WhatsApp

- WhatsApp-widget rechtsonder (06-nummer), met een kaartje dat naar `wa.me/31623720621` linkt. Op mobiel schuift hij boven de vaste actiebalk (Bel, App, Offerte).
- Het formulier op `contact.html` stelt een bericht samen en opent WhatsApp of het mailprogramma (info@reviepools.nl). Er is geen server-backend nodig.

## Draaien en uitrollen

```bash
node websites/reviepools-website/server.js
```

Daarna http://localhost:8660. Bewerken doe je in `_bouw/stijl.css`, `_bouw/main.js` en `_bouw/bouw.mjs`; daarna `node _bouw/bouw.mjs`, dat alle html, `css/style.css`, `js/main.js`, de sitemap en robots.txt opnieuw schrijft. Uitrollen kan statisch (Vercel, `vercel.json` staat klaar).

## Keuring

- `keuring.mjs`: 0 fouten. Laten staan: README ontbrak (nu opgelost), de OG-afbeelding is een jpg (zo hoort het voor deelbeelden), en "geen knop in de hero" is een vals alarm (de knoppen staan er wel, binnen een extra div).
- In de browser gemeten op 1440 en 375: geen horizontale scroll, alle bullets op één regel, sterren en gouden tekst op licht donkerder gemaakt voor contrast, tikdoelen in footer en topbalk vergroot. Contrastmeldingen op de tegels en reviewkaarten zijn vals alarm: daar staat de tekst op een donker verloop over een foto, wat het script niet ziet.

## Open punten voor de eigenaar

1. **Plaatsing en onderhoud.** "Ons verhaal" zegt dat Revie geen installatie of onderhoud op locatie doet, overkappingen worden wel zelf geplaatst. De site volgt die lijn (grondwerk en aansluiten regelt de klant, René houdt het overzicht). Klopt dat nog?
2. **Openingstijden en bezoekadres.** Google zegt "24 uur geopend". Is Van Ruijsdaelstraat 21 een bezoekadres of showroom?
3. **Foto van René.** Er is geen portret gevonden; een foto maakt de sectie "René legt het uit" veel sterker.
4. **Prijsindicatie.** Een vanafprijs voor een bad (en levertijd per formaat) zou de site sterker maken dan concurrenten.
5. **Reviewfoto's** aan de juiste reviews koppelen (nu voorlopig).
6. **Logo.** Als er een echt logo is, vervang `LOGO`/`MERK` in `_bouw/bouw.mjs`.
7. Instagram heeft 418 berichten; wie wil kan daar meer projectfoto's uit halen.

## Wijzigingen na feedback (7 dec 2026)

- "Alles op één pallet" (`lamellen-en-techniek.html`): de uitvergrote pompfoto is vervangen door vier producttegels (pomp, filter, waterbehandeling, warmtepomp naar keuze) die op een getekende pallet staan. Productfoto's staan nu heel in beeld op wit, ook in USP-kaart 02 op de home.
