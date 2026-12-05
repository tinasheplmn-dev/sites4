/* Nobel Grass: site-eigen interactie. Fail-open: zonder JS staat alles er en werken alle links. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var sluitMenu = document.querySelector('[data-menusluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitMenu && menuKnop) sluitMenu.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- hero: dia-knoppen en label ---------- */
  var hero = document.querySelector('[data-hero]');
  var dias = hero ? [].slice.call(hero.querySelectorAll('[data-hero-dia]')) : [];
  var knoppen = [].slice.call(document.querySelectorAll('[data-dia]'));
  var plaats = document.querySelector('[data-hero-plaats]');
  var plaatsen = ['Tuin in Uden', 'Privé hockeyveld, Bosch en Duin', 'Speelveld in Wassenaar', 'Tuin met prieel'];
  function syncLabel() {
    var i = dias.findIndex(function (d) { return d.classList.contains('aan'); });
    if (i < 0) return;
    knoppen.forEach(function (k, j) { k.setAttribute('aria-current', String(j === i)); });
    if (plaats) plaats.textContent = plaatsen[i] || '';
  }
  if (dias.length) {
    new MutationObserver(syncLabel).observe(hero.querySelector('.hero-dias'), { attributes: true, subtree: true, attributeFilter: ['class'] });
    knoppen.forEach(function (k) {
      k.addEventListener('click', function () {
        var i = parseInt(k.dataset.dia, 10);
        dias.forEach(function (d, j) { d.classList.toggle('aan', j === i); });
      });
    });
    syncLabel();
  }

  /* ---------- de poolhoogtemeter: kies je gras ----------
     Alle gegevens komen van de productpagina's op nobelgrass.nl (14 nov 2026). */
  var soorten = [
    { naam: 'Limited 35', mm: 35, prijs: '€ 14,95', was: '€ 22,95', beeld: 'gras-limited-35-700.webp', sterk: 'Goede prijs-kwaliteitverhouding, zachte vezel met goede sierwaarde.', min: 'Minder zacht en minder herstellend vermogen dan de hogere prijsklasse.', voor: 'Sier- en speeltuinen met een beperkt budget.', sub: 'instapper, rol 2 m' },
    { naam: 'Delux 30', mm: 30, prijs: '€ 19,95', was: '€ 26,95', beeld: 'gras-delux-30-700.webp', sterk: 'Hoge sierwaarde, zeer zachte vezels, duurzaam.', min: 'Minder sierwaarde dan een 40 tot 50 mm product.', voor: 'Tuinen waar veel gelopen en gespeeld wordt.', sub: 'kort en net, rol 2 of 4 m' },
    { naam: 'Exclusive 45', mm: 45, prijs: '€ 24,95', was: '€ 34,95', beeld: 'gras-exclusive-45-700.webp', sterk: 'Lange, zachte vezel met veel sierwaarde voor een scherpe prijs.', min: 'Herstelt minder goed na belasting dan een 30 of 40 mm product.', voor: 'Siertuinen waar het vooral mooi moet liggen.', sub: 'lang en vol, rol 4 m' },
    { naam: 'Limited Edition 42', mm: 42, prijs: '€ 26,95', was: '€ 34,95', beeld: 'gras-limited-42-700.webp', sterk: 'Zeer hoge sierwaarde, zeer zachte vezels, duurzaam. De beste prijs-kwaliteit in de markt.', min: 'Geen, volgens Nobel Grass. Vandaar: best buy.', voor: 'Tuinen, terrassen en rond speeltoestellen.', sub: 'best buy, rol 4 m' },
    { naam: 'Wild 30', mm: 30, prijs: '€ 28,95', was: '', beeld: 'gras-wild-30-700.webp', sterk: 'De meest zachte vezel in de markt.', min: 'Minder sierwaarde dan een 40 tot 50 mm product.', voor: 'Speelvelden, en hockey met sierwaarde.', sub: 'zachtste, rol 4 m' },
    { naam: 'Wild 40', mm: 40, prijs: '€ 32,95', was: '', beeld: 'gras-wild-40-700.webp', sterk: 'Zeer zacht, hoge sierwaarde. Het vaakst gekozen voor speelvelden.', min: 'Minder sierwaarde dan een 50 mm product.', voor: 'Speelvelden in de tuin waar ook gevoetbald wordt.', sub: 'speelveld-favoriet, rol 4 m' },
    { naam: 'Premium 45', mm: 45, prijs: '€ 34,95', was: '', beeld: 'gras-premium-45-700.webp', sterk: 'Hoge sierwaarde, natuurlijke uitstraling.', min: 'Herstelt minder goed na belasting dan een 30 of 40 mm product.', voor: 'Villatuinen en siergazons.', sub: 'natuurlijk, rol 4 m' },
    { naam: 'Wild 50', mm: 50, prijs: '€ 37,95', was: '', beeld: 'gras-wild-50-700.webp', sterk: 'De meest natuurlijke uitstraling van de Wild-serie.', min: 'Herstelt minder goed na belasting dan 30 of 40 mm. Een hockeybal rolt er niet goed op.', voor: 'Siertuinen en speelvelden waar voetbal belangrijker is dan hockey.', sub: 'langste vezel, rol 4 m' },
    { naam: 'Diamond 45', mm: 45, prijs: '€ 44,95', was: '', beeld: 'gras-wild-50-700.webp', sterk: 'Het meest natuurlijke en zachtste gras in de markt. Nieuw in 2026.', min: 'De hoogste prijsklasse.', voor: 'Wie het mooiste wil wat er is.', sub: 'nieuw 2026, rol 4 m' }
  ];
  var lijst = document.querySelector('[data-soorten]');
  var sprieten = document.querySelector('[data-sprieten]');
  var liniaal = document.querySelector('[data-liniaal]');
  if (lijst && sprieten) {
    var PX_PER_MM = 4; /* 50 mm = 200 px: ware grootte op een gemiddeld scherm komt daar dichtbij */
    /* liniaal met streepjes per 10 mm */
    for (var m = 0; m <= 50; m += 10) {
      var tik = document.createElement('i');
      tik.className = m % 20 === 0 ? 'groot' : '';
      tik.style.bottom = (m * PX_PER_MM) + 'px';
      var lab = document.createElement('span'); lab.textContent = m + ' mm';
      tik.appendChild(lab);
      liniaal.appendChild(tik);
    }
    /* de sprieten: vaste, deterministische variatie */
    var aantal = 34;
    for (var s = 0; s < aantal; s++) {
      var i = document.createElement('i');
      var lean = ((s * 37) % 17) - 8;           /* -8 tot 8 graden */
      var v = 0.82 + ((s * 13) % 7) * 0.03;     /* 82 tot 100 procent van de hoogte */
      i.style.setProperty('--lean', lean + 'deg');
      i.dataset.v = v.toFixed(2);
      sprieten.appendChild(i);
    }
    var zetHoogte = function (mm) {
      [].slice.call(sprieten.children).forEach(function (i) { i.style.setProperty('--h', (mm * PX_PER_MM * parseFloat(i.dataset.v)) + 'px'); });
      document.querySelector('[data-mm]').textContent = mm;
    };
    var info = document.querySelector('[data-info]');
    var kies = function (idx) {
      var p = soorten[idx];
      [].slice.call(lijst.children).forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === idx)); });
      zetHoogte(p.mm);
      info.querySelector('[data-info-naam]').textContent = p.naam;
      info.querySelector('[data-info-prijs]').textContent = p.prijs;
      var was = info.querySelector('[data-info-was]'); was.textContent = p.was; was.hidden = !p.was;
      info.querySelector('[data-info-sterk]').textContent = p.sterk;
      info.querySelector('[data-info-min]').textContent = p.min;
      info.querySelector('[data-info-voor]').textContent = p.voor;
      var img = info.querySelector('[data-info-beeld]');
      img.src = 'assets/img/' + p.beeld; img.alt = 'Close-up van Nobel Grass ' + p.naam;
    };
    soorten.forEach(function (p, idx) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'soort'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="mm">' + p.mm + '<small>mm</small></span><span><b>' + p.naam + '</b><small class="sub">' + p.sub + '</small></span><span class="prijs">' + p.prijs + '<small> /m²</small>' + (p.was ? '<s>' + p.was + '</s>' : '') + '</span>';
      b.addEventListener('click', function () { kies(idx); });
      lijst.appendChild(b);
    });
    kies(3); /* Limited Edition 42, de best buy */
    /* zonder muis op het paneel: lichte golf door de sprieten, één keer, als de sectie in beeld komt */
  }

  /* ---------- film: teaser-loop, op klik de hele film ---------- */
  var film = document.querySelector('[data-film]');
  if (film) {
    var teaser = film.querySelector('[data-teaser]');
    var volledig = film.querySelector('[data-volledig]');
    var afspelen = film.querySelector('[data-afspelen]');
    if (kalm && teaser) { teaser.removeAttribute('autoplay'); teaser.pause(); }
    afspelen.addEventListener('click', function () {
      teaser.pause(); teaser.hidden = true; afspelen.hidden = true;
      volledig.hidden = false; volledig.muted = false;
      var p = volledig.play(); if (p && p.catch) p.catch(function () {});
    });
  }

  /* ---------- WhatsApp-kaartje ---------- */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { zet(waKaart.hidden); });
    document.querySelector('[data-wa-sluit]').addEventListener('click', function () { zet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) zet(false); });
  }
  if (hero) {
    var naHero = function () { document.documentElement.classList.toggle('na-hero', hero.getBoundingClientRect().bottom < 0); };
    window.addEventListener('scroll', naHero, { passive: true }); naHero();
  }

  /* ---------- offerteformulier ---------- */
  var form = document.querySelector('[data-offerte]');
  if (form) {
    var via = 'wa';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return (form.elements[n].value || '').trim(); };
      var fouten = [];
      if (!v('naam')) fouten.push('naam');
      if (!v('telefoon')) fouten.push('telefoon');
      form.querySelectorAll('input').forEach(function (i) { i.style.borderColor = ''; });
      if (fouten.length) { fouten.forEach(function (n) { form.elements[n].style.borderColor = '#b3261e'; }); form.elements[fouten[0]].focus(); return; }
      var tekst = 'Hallo Nobel Grass, ik wil graag een prijsopgave of een inmeetafspraak.\n\nNaam: ' + v('naam') + '\nTelefoon: ' + v('telefoon') + (v('m2') ? '\nOppervlak: ongeveer ' + v('m2') + ' m2' : '') + (v('plaats') ? '\nWoonplaats: ' + v('plaats') : '') + (v('bericht') ? '\n\n' + v('bericht') : '');
      if (via === 'mail') {
        window.location.href = 'mailto:info@nobelgrass.nl?subject=' + encodeURIComponent('Prijsopgave kunstgras via de website') + '&body=' + encodeURIComponent(tekst);
      } else {
        window.open('https://wa.me/31651535314?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
      }
      form.querySelector('[data-bevestiging]').hidden = false;
    });
  }

  /* ---------- knoppen naar pagina's die in het volledige ontwerp komen ---------- */
  var tip = document.querySelector('[data-komt-tip]');
  var tipTimer;
  document.querySelectorAll('[data-komt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (!tip) return;
      tip.textContent = 'De pagina "' + a.dataset.komt + '" komt in het volledige ontwerp. Dit is de homepage-preview.';
      tip.classList.add('aan');
      clearTimeout(tipTimer);
      tipTimer = setTimeout(function () { tip.classList.remove('aan'); }, 3200);
    });
  });
})();
