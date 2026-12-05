/* Golf Parc de Pettelaar: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript werkt de zoeker (opent de zoekpagina), staan alle holes onder elkaar
   en openen de formulieren niets kapot. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- openstatus (wintertijden) ---------- */
  var TIJDEN = { 0: [8.5, 19], 1: [8.5, 21], 2: [8.5, 22], 3: [8.5, 22], 4: [8.5, 21], 5: [8.5, 21], 6: [8.5, 19] };
  var DAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var fmt = function (u) { var h = Math.floor(u), m = Math.round((u - h) * 60); return h + '.' + (m < 10 ? '0' : '') + m; };
  (function openStatus() {
    var nu = new Date(), d = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60, t = TIJDEN[d], tekst, open = false;
    if (uur < t[0]) tekst = 'Vandaag open van ' + fmt(t[0]) + ' tot ' + fmt(t[1]) + ' uur';
    else if (uur < t[1]) { tekst = 'Nu geopend, tot ' + fmt(t[1]) + ' uur'; open = true; }
    else tekst = 'Gesloten, ' + DAG[(d + 1) % 7] + ' open vanaf 8.30 uur';
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* ---------- starttijdzoeker: zelfde parameters als de zoekpagina van Nexxchange ---------- */
  var BASIS = 'https://www.nexxchange.com/search/teetimes/golf-parc-de-pettelaar';
  var iso = function (dt) { return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); };
  $$('[data-zoeker]').forEach(function (form) {
    var datum = $('[data-datum]', form), uur = $('[data-uur]', form), out = $('[data-aantal]', form);
    var min = $('[data-min]', form), plus = $('[data-plus]', form), aantal = 2;
    var vandaag = new Date(), max = new Date(); max.setDate(max.getDate() + 21);
    datum.min = iso(vandaag); datum.max = iso(max); datum.value = iso(vandaag);
    /* na 18 uur staat het uur op de eerstvolgende hele tijd */
    var nuUur = vandaag.getHours() + 1;
    if (nuUur > 10 && nuUur <= 20) uur.value = String(nuUur);
    var zet = function () { out.textContent = aantal; min.disabled = aantal <= 1; plus.disabled = aantal >= 4; };
    min.addEventListener('click', function () { if (aantal > 1) { aantal--; zet(); } });
    plus.addEventListener('click', function () { if (aantal < 4) { aantal++; zet(); } });
    zet();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var dt = datum.value ? new Date(datum.value + 'T12:00') : vandaag;
      var url = BASIS + '?setlang=nl&sortIndex=1&courseId=1&date=' + dt.getDate() + '.' + (dt.getMonth() + 1) + '.' + dt.getFullYear() + '&players=' + aantal + '&hour=' + uur.value;
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
    });
  });

  /* ---------- de balvlucht in de hero: van de tee naar de zoeker ---------- */
  var hero = $('.hero'), lijnSvg = $('.vlucht-hero'), bal = $('.vlucht-bal'), heroZoeker = $('.hero-zoeker');
  function tekenVlucht() {
    if (!hero || !lijnSvg || !heroZoeker || window.innerWidth <= 1020) return null;
    var hr = hero.getBoundingClientRect(), zr = heroZoeker.getBoundingClientRect();
    var W = hr.width, H = hr.height;
    var sx = Math.max(24, W * .04), sy = H - 30;
    var ex = zr.left - hr.left + zr.width * .18, ey = zr.top - hr.top - 4;
    var d = 'M' + sx + ' ' + sy + ' C ' + (sx + (ex - sx) * .22) + ' ' + (H * .04) + ', ' + (ex - (ex - sx) * .12) + ' ' + (H * .02) + ', ' + ex + ' ' + ey;
    lijnSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    lijnSvg.setAttribute('preserveAspectRatio', 'none');
    $('path', lijnSvg).setAttribute('d', d);
    if (bal) bal.style.offsetPath = "path('" + d + "')";
    return d;
  }
  if (hero && lijnSvg) {
    tekenVlucht();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(tekenVlucht, 150); });
    if (bal && !kalm && 'offsetPath' in document.documentElement.style) {
      var start = function () {
        bal.classList.add('vliegt');
        bal.addEventListener('animationend', function () {
          var z = $('.zoeker', heroZoeker); if (z) z.classList.add('geland');
          bal.style.opacity = '0';
        }, { once: true });
      };
      var wacht = setInterval(function () { if (hero.classList.contains('in')) { clearInterval(wacht); start(); } }, 60);
      setTimeout(function () { clearInterval(wacht); }, 3000);
    }
  }

  /* ---------- baankaart: hole kiezen ---------- */
  $$('[data-baan]').forEach(function (blok) {
    var pins = $$('[data-hole]', blok), kaarten = $$('[data-hole-kaart]', blok);
    var teller = $('[data-hole-teller]', blok), lijn = $('[data-baan-lijn]', blok), huidig = 1;
    var pos = function (n) { var p = pins[n - 1]; return [parseFloat(p.style.getPropertyValue('--x')), parseFloat(p.style.getPropertyValue('--y'))]; };
    var kies = function (n, focus) {
      if (n < 1) n = 9; if (n > 9) n = 1;
      var van = pos(huidig), naar = pos(n);
      if (lijn && n !== huidig) {
        var mx = (van[0] + naar[0]) / 2, my = Math.min(van[1], naar[1]) - 14;
        lijn.setAttribute('d', 'M' + van[0] + ' ' + van[1] + ' Q ' + mx + ' ' + my + ' ' + naar[0] + ' ' + naar[1]);
        lijn.style.opacity = '1';
      }
      huidig = n;
      pins.forEach(function (p) { p.setAttribute('aria-pressed', String(+p.getAttribute('data-hole') === n)); });
      kaarten.forEach(function (k) { k.classList.toggle('aan', +k.getAttribute('data-hole-kaart') === n); });
      if (teller) teller.textContent = n + ' / 9';
      if (focus) pins[n - 1].focus();
    };
    pins.forEach(function (p) { p.addEventListener('click', function () { kies(+p.getAttribute('data-hole')); }); });
    var v = $('[data-hole-vorige]', blok), w = $('[data-hole-volgende]', blok);
    if (v) v.addEventListener('click', function () { kies(huidig - 1); });
    if (w) w.addEventListener('click', function () { kies(huidig + 1); });
    var hash = /^#hole-(\d)$/.exec(location.hash);
    if (hash) kies(+hash[1]);
  });

  /* ---------- fly-overs: Vimeo pas laden na een klik ---------- */
  var venster = $('[data-film-venster]'), scherm = $('[data-film-scherm]'), laatste = null;
  var sluit = function () { if (!venster) return; venster.hidden = true; scherm.innerHTML = ''; document.body.style.overflow = ''; if (laatste) laatste.focus(); };
  $$('[data-film]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!venster) return;
      laatste = b;
      scherm.innerHTML = '<iframe src="https://player.vimeo.com/video/' + b.getAttribute('data-film') + '?autoplay=1&dnt=1&title=0&byline=0&portrait=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Fly-over van de hole"></iframe>';
      venster.hidden = false; document.body.style.overflow = 'hidden';
      $('[data-film-sluit]', venster).focus();
    });
  });
  if (venster) {
    $('[data-film-sluit]', venster).addEventListener('click', sluit);
    venster.addEventListener('click', function (e) { if (e.target === venster) sluit(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !venster.hidden) sluit(); });
  }

  /* ---------- carrouselpijlen ---------- */
  $$('[data-vorige],[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('data-vorige') || b.getAttribute('data-volgende'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- formulieren: maken een kant-en-klare mail ---------- */
  $$('[data-mailform]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var regels = [], gezien = {};
      $$('input, select, textarea', form).forEach(function (el) {
        if (!el.name || (el.type === 'checkbox' && !el.checked)) return;
        var v = (el.value || '').trim(); if (!v) return;
        if (el.type === 'checkbox' && gezien[el.name] !== undefined) { regels[gezien[el.name]] += ', ' + v; return; }
        gezien[el.name] = regels.length;
        regels.push(el.name + ': ' + v);
      });
      var onderwerp = form.getAttribute('data-onderwerp') || 'Bericht via de website';
      location.href = 'mailto:info@pettelaar-golf.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n') + '\n');
      var knop = $('button[type="submit"] span', form);
      if (knop) knop.textContent = 'Je mailprogramma wordt geopend';
    });
  });

  /* ---------- lange uitklaplijsten op mobiel dicht, behalve de eerste ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    $$('.vouwen').forEach(function (groep) {
      $$('details.vouw[open]', groep).forEach(function (d, i) { if (i > 0) d.removeAttribute('open'); });
    });
  }
})();
