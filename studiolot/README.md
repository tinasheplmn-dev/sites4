# Studio Lot Interieur

Nieuwe site voor Charlotte Silooy, interieurontwerper in Den Bosch. 23 pagina's, plat HTML/CSS/JS.

## Concept
De boog uit haar eigen ontwerpen. De homepage opent als een wijnrode wand met een boog die opengaat naar de kamer (alleen CSS, werkt ook als JavaScript uitvalt). Daarna: drie nissen als USP's, het geen/wel-manifest, "kies een huis" met een grote boog, de echte ontwerpboekpagina's als stapel, een schuif tussen oude keuken en 3D-ontwerp, verfstalen voor de manieren van samenwerken en een Instagram-wand.

## Keuzes
- Kleuren: zand #e8c296 van de huidige site, plus wijnrood en olijf uit haar Instagram. Zand is te licht als tekst op wit, dus alleen vlakken en op donker.
- Cormorant Garamond komt van de huidige site. De keuring met --streng vindt hem al vaker gebruikt; bewust gehouden, want hij is van haar.
- Wijnrood lijkt op rode accenten elders in het archief: opgelegd door haar eigen huisstijl.
- Alles in je-vorm (de oude site mengde u en je).
- Formulier opent de mail met alles ingevuld, want de oude site had WPForms en er is geen backend gekozen. WhatsApp-widget op elke pagina.

## Beeld
- Projectbeeld en portretten van de huidige site, lokaal opgeslagen.
- Reviewfoto's uit de bijlage (zip) bij reviews en de schuif.
- Instagram-beelden als schermopname uit Chrome, omdat de Chrome-tool de afbeeldingslinks blokkeert. Ze zijn 540 tot 610 pixels breed: scherp genoeg voor de tegels, maar hun originelen zijn beter.
- Projecthero's zijn 1,8 keer opgeschaald uit 1000 pixels. Originelen van Charlotte zijn scherper.
- Geen stockbeeld gebruikt.

## Draaien en uitrollen
node server.js (poort 8550), of "studiolot" in .claude/launch.json. Pagina's bouwen: node _bouw/bouw.mjs. Uitrollen: map uploaden naar Vercel, vercel.json staat klaar. _bouw hoeft niet mee.

## Open punten (Charlotte bevestigen of aanleveren)
1. Telefoon: 06 26 90 09 35 staat in footer en contact, op twee oude pagina's staat 06 28 98 47 74. Ik gebruik het eerste, ook voor WhatsApp.
2. Google-score en de link naar het profiel: niet te vinden, dus nu geen cijfer en geen knop naar Google. Bij score en link is dit in één keer toe te voegen.
3. Prijzen staan nergens op de oude site. De FAQ noemt alleen wat in de voorwaarden staat: offerte op maat, 30% aanbetaling, 70% binnen 14 dagen.
4. Lot on the Spot komt uit Instagram (3 uur bij je thuis), een prijs ontbreekt. Klopt de naam nog?
5. De kaartnamen op de verfstalen (Royal Rust, Warm Welkom, Zacht Zand) zijn door mij bedacht als decor.
6. De koppeling van reviewfoto's aan Donald komt uit de naam van de zip. Graag bevestigen, ook de schuif (keuken Lage Zwaluwe) en toestemming van de klant.
7. Adres: alleen "Den Bosch" bekend. Openingstijden uit de voorwaarden (ma-vr 09.00-17.00).
8. De reviewnaam "R. V." is afgeleid van "r vo", "E." staat zo in de bijlage. Afgekapte reviews (Michelle, R. V., Lisa) lopen tot het laatste zichtbare stuk.
9. Blog bevat tekst met "Jip-en-Janneke"-toon van de oude site: letterlijk overgenomen, alleen streepjes aangepast.
10. Studio TED-pagina is Engelstalig overgenomen; niet in het menu, wel in de footer.
11. Facebook en Pinterest hadden geen werkende link op de oude site en zijn weggelaten.

## Controle
Keuring: 0 fouten, 2 waarschuwingen: een klant schrijft "persoonlijke aanpak" (citaat, blijft staan) en de hero van een pagina zonder knop (de blogkop). Contrast en maten gemeten op 8 pagina's op 1440 en 390: geen horizontale scroll. Gerepareerd: olijf donkerder voor 7:1, tikdoelen in de footer, te lange manifestregel, timing van de hero-opening, carrouselmarge.

## Ronde 2 (7 december 2026, na feedback)
- Werkwijze: de titel is nu "Van analyse tot een kloppend interieur" en staat op desktop op één regel.
- Werkwijze, "Kleur als onderdeel van het totaal": de schermopname van de verfwaaier is vervangen door de scherpe render met roze bank en planten.
