# RF Fitness Coaching, nieuwe website

Nieuwe website voor RF Fitness Coaching (Team RF): online fitness-, lifestyle- en bodybuildingcoaching door Frederique van de Nieuwenhof (IFBB Pro) en Randy van Lieshout, vanuit Milheeze, met PT bij Olympia (Den Bosch) en Ames (Deurne). Gebouwd op 14 november 2026 met de website-bouwen-skill.

## Concept: Voor. Na. En alles ertussen.

De site draait om de verandering die je zelf kunt schuiven. Elke transformatie is een echte voor-en-na-slider met een teal handvat (sleep, of gebruik de pijltjestoetsen; het is een echte range-input). De sliders schuiven één keer zacht heen en weer als ze in beeld komen, als uitnodiging. In de hero stond eerst dezelfde teal streep met VOOR en NA over het beeld; die is op verzoek weggehaald (7 december 2026), de hero is nu rustig beeld met tekst.

- **Kleur:** donker als de gym waar de foto's zijn gemaakt (#0c1213, #141c1d), het logo-teal #2a5d61 als vlak, opgehelderd tot #5dc5c9 voor tekst en knoppen op donker, #1d4448 op licht. Lichte secties in #eef2f1.
- **Letters:** Big Shoulders Display 900 (koppen, als gymposter) en Hanken Grotesk (tekst). Beide nog niet eerder gebruikt in het archief.
- **Hero:** desktop de teamfoto bij Club Bulk (Randy en Frederique voor hun groep) full-bleed; mobiel de eigen video van de oude site, geknipt tot 14 seconden, staand, zonder geluid (2,2 MB).
- **USP-kaartjes** als check-in-kaarten met teal gradient-omlijning en eigen foto's. Eigen iconenset (`assets/iconen.svg`): check-in-kalender, schema, podium, halter, telefoon, brein, camera.
- **Instagram-collage** van 12 beelden uit het grid van @rf_fitnesscoaching (lokaal, met link naar het profiel).
- **WhatsApp-widget** (06 23010421) op elke pagina met een kaartje en voorgevulde tekst, plus de vaste actiebalk op mobiel.

## Keuzes (zonder vragenronde)

1. **17 transformaties** van de oude site, elk gesplitst in een voor- en nafoto (de balk onderaan is weggesneden) en met de testimonial in eigen woorden (licht gepolijst op spelling, strekking ongewijzigd). Zes op de home als sliders, alle 17 op `resultaten.html`.
2. **Geen prijzen**, want de oude site noemt er geen. Wel wat de voorwaarden zeggen: minimaal 3 maanden, daarna maandelijks opzegbaar, incasso per maand of per 3 maanden, couples voordeliger.
3. **Intake-aanvraag powered by Mettafel** (`server.js`): naam, telefoon, e-mail, traject, doel. Beheer op `/beheer?token=...`. Plus WhatsApp en mail als directe wegen.
4. **Studio shoot 2026** staat als gesloten met de tekst van de oude site (2027 opent 1 december 2026) en een wachtlijstknop.
5. **Partners:** de vier logo's (Klaar, Advantum, Massagepraktijk Rodrigues, Iron Beasts) staan in een band. De losse codes "Frederique10" en "randy10" op de oude partnerpagina zijn niet overgenomen (zie open punten).
6. **Voorwaarden** volledig overgenomen van de oude site (versie 20 maart 2026). **Privacyverklaring** nieuw geschreven, want de oude was een lege sjabloonpagina.

## Pagina's (8)

index, coaching (drie trajecten met alle punten, studio shoot, werkwijze, FAQ), resultaten (17 sliders), over-ons (beide bio's verbatim, podium, Instagram, locaties, partners), contact (intakeformulier, WhatsApp, FAQ), voorwaarden, privacy, 404.

## Beeld en video

- Alle foto's van rf-coaching.nl (studioportretten, gymfoto's, podiumfoto's, dubbelportret, app-afbeelding) lokaal als webp in `assets/img/site/`.
- Het app-blok bij "Zo werkt het" toont de app-afbeelding van de oude site zonder nagebouwde telefoonrand (die rand gaf een telefoon-in-een-telefoon, want de afbeelding bevat zelf al een mockup). De teal badge eronder had per ongeluk de algemene klasse `diepte-laag` uit `motion.css`, die er een vulvlak van maakte over de hele afbeelding; die klasse is eraf (7 december 2026).
- 17 composieten gesplitst in voor/na (537x902) in `assets/img/transformaties/`.
- 12 Instagram-beelden (640 px) in `assets/img/insta/`.
- Video: de homepagevideo van de oude site (HLS, 1080x1920, 55 s) gedownload, 14 s geknipt als mp4 en webm in `assets/video/`.
- Logo: PNG van de oude site, bijgesneden; lichte variant voor donkere achtergrond (`assets/img/logos/rf-logo-licht.png`).
- Geen stockbeeld, geen AI-beeld.

## Draaien

```bash
cd websites/rfcoaching-website
PORT=8991 node server.js
# site:   http://localhost:8991
# beheer: http://localhost:8991/beheer?token=mettafel
```

Pagina's opnieuw bouwen: `node _bouw/bouw.mjs`. Testimonials in `_bouw/transformaties.json`, voorwaarden in `_bouw/voorwaarden-bron.txt`.

## Uitrollen

Node-host voor de formulieren (Railway, Render, Fly, VPS) met `BEHEER_TOKEN`, optioneel `MELDING_URL`. Statisch op Vercel werkt ook; het formulier verwijst dan naar WhatsApp. `vercel.json` staat klaar.

## Controle

- `keuring.mjs`: 0 fouten. Waarschuwingen die blijven: "de beste keuze" is een letterlijke quote van Linde; `og.jpg` zonder webp (voor sociale media); de hero-knop-check leest tot het eerste `</div>` en mist de knoppen die er wel staan.
- contrast.js op 1440 en 375 (home, coaching, contact, resultaten, over-ons): 0 problemen na reparatie van de locatiekaarten (tekst nu op een donkere basis).
- meten.js: geen horizontale scroll op 375, hero-bullets op één regel, tikdoelen op orde na vergroten van de icoonlinks in de topbalk. Video speelt op mobiel, foto op desktop.

## Open punten

1. **Prijzen:** de site noemt geen tarieven (de oude ook niet). Wil Team RF ze tonen, dan komen ze op coaching.html bij de trajecten.
2. **Toestemming beeld:** artikel 9 van de voorwaarden eist expliciete toestemming per cliënt voor transformatiefoto's. De 17 staan al op de oude site; bevestigen dat die toestemming er is.
3. **Powerlifter zonder naam:** één testimonial heeft op de oude site geen naam. Nu "Powerlifter". Naam aanleveren of zo laten.
4. **Kortingscodes partners** ("Frederique10", "randy10"): bedoeld als kortingscode bij Invexiz/partners? Dan toevoegen met uitleg.
5. **App:** de RF Coaching-app bestaat (App Store). Een link naar de app (iOS/Android) toevoegen zodra de URL bekend is.
6. **Google-bedrijfsprofiel:** niet gevonden. Aanmaken levert reviews en een score op die we op de site kunnen tonen.
7. **Adres:** alleen "Milheeze" is bekend (uit de voorwaarden). Straat en postcode nodig voor de footer en de structured data als ze dat willen.
8. **Instagram-captions:** de collage toont beeld zonder tekst; de posts linken naar het profiel. Wil RF specifieke reels uitgelicht, dan de post-URL's doorgeven.
