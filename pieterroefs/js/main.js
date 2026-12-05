/* Pieter Roefs: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Hier: de "echt of kunst"-vergelijking in de hero, het plakkende stappenbeeld,
   de stalenstrook-pijlen en de live openstatus. Alles fail-open: zonder JavaScript
   staat de hero op het echte gazon, staan alle stappen en foto 1 zichtbaar. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- hero: sleep de lijn tussen echt gras en kunstgras ---------- */
  var zone = $('[data-vergelijk]');
  if (zone) {
    var greep = $('[data-greep]', zone);
    var x = 1, doel = 0.5, sleept = false, raf = null;
    var zet = function (v) { x = Math.min(0.96, Math.max(0.04, v)); zone.style.setProperty('--x', (x * 100).toFixed(2) + '%'); };
    var naarDoel = function () {
      x += (doel - x) * 0.07;
      zet(x);
      if (Math.abs(doel - x) > 0.002) raf = requestAnimationFrame(naarDoel); else { zet(doel); raf = null; }
    };
    /* opening: de lijn komt van rechts naar het midden, zodat de bezoeker ziet dat er twee beelden zijn */
    if (kalm) zet(0.5); else { zet(1); setTimeout(function () { doel = 0.5; raf = requestAnimationFrame(naarDoel); }, 500); }

    var vanEvent = function (e) {
      var r = zone.getBoundingClientRect();
      var cx = (e.touches ? e.touches[0].clientX : e.clientX);
      return (cx - r.left) / r.width;
    };
    var start = function (e) {
      if (e.target.closest && e.target.closest('a, .hero-tekst button')) return;
      sleept = true; zone.classList.add('sleept');
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      zet(vanEvent(e)); doel = x;
      if (e.pointerId !== undefined && zone.setPointerCapture) { try { zone.setPointerCapture(e.pointerId); } catch (err) {} }
      e.preventDefault();
    };
    var beweeg = function (e) { if (!sleept) return; zet(vanEvent(e)); doel = x; };
    var stop = function () { sleept = false; zone.classList.remove('sleept'); };
    zone.addEventListener('pointerdown', start);
    zone.addEventListener('pointermove', beweeg);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    /* toetsenbord op de greep */
    greep.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { doel = Math.max(0.04, x - 0.05); zet(doel); e.preventDefault(); }
      if (e.key === 'ArrowRight') { doel = Math.min(0.96, x + 0.05); zet(doel); e.preventDefault(); }
    });
  }

  /* ---------- stappen: het plakkende beeld volgt de stap in beeld ---------- */
  var stappen = $$('[data-stappen] .stap');
  var fotos = $$('[data-stap-foto]');
  var onderschrift = $('[data-stap-onderschrift]');
  if (stappen.length && fotos.length) {
    var actief = 1;
    var kies = function (n) {
      if (n === actief) return;
      actief = n;
      stappen.forEach(function (s) { s.classList.toggle('actief', s.getAttribute('data-stap') === String(n)); });
      fotos.forEach(function (f) { f.classList.toggle('actief', f.getAttribute('data-stap-foto') === String(n)); });
      var li = stappen[n - 1];
      if (onderschrift && li) onderschrift.textContent = li.getAttribute('data-onderschrift') || '';
    };
    var toets = function () {
      /* de stap die het dichtst bij 45% van de viewport staat wint */
      var mid = window.innerHeight * 0.45, beste = null, afstand = Infinity;
      stappen.forEach(function (s) {
        var r = s.getBoundingClientRect(); var c = r.top + r.height / 2;
        var d = Math.abs(c - mid);
        if (d < afstand) { afstand = d; beste = s; }
      });
      if (beste) kies(parseInt(beste.getAttribute('data-stap'), 10));
    };
    var bezig = false;
    window.addEventListener('scroll', function () { if (bezig) return; bezig = true; requestAnimationFrame(function () { bezig = false; toets(); }); }, { passive: true });
    stappen.forEach(function (s) {
      s.addEventListener('mouseenter', function () { kies(parseInt(s.getAttribute('data-stap'), 10)); });
      s.addEventListener('click', function () { kies(parseInt(s.getAttribute('data-stap'), 10)); });
    });
    toets();
  }

  /* ---------- stalenstrook: pijlen ---------- */
  var strook = $('[data-stalen]');
  if (strook) {
    var stapje = function (richting) {
      var kaart = strook.querySelector('.staal');
      var w = kaart ? kaart.getBoundingClientRect().width + 16 : 240;
      strook.scrollBy({ left: richting * w * 2, behavior: kalm ? 'auto' : 'smooth' });
    };
    var l = $('[data-strook-links]'), r = $('[data-strook-rechts]');
    if (l) l.addEventListener('click', function () { stapje(-1); });
    if (r) r.addEventListener('click', function () { stapje(1); });
  }

  /* ---------- openstatus: ma, di, do, vr 8-12.30 en 13.30-17; wo en za 8-12.30; zo dicht.
     November t/m februari: ma-za 8-12.30, de middag op afspraak. ---------- */
  (function () {
    var nu = new Date(), d = nu.getDay(), m = nu.getMonth(), uur = nu.getHours() + nu.getMinutes() / 60;
    var winter = m === 10 || m === 11 || m === 0 || m === 1;
    var middag = !winter && (d === 1 || d === 2 || d === 4 || d === 5);
    var tijd = function (u) { var h = Math.floor(u), mm = Math.round((u - h) * 60); return h + '.' + (mm < 10 ? '0' : '') + mm; };
    var tekst, open = false;
    var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
    if (d === 0) tekst = 'Vandaag gesloten, maandag weer open vanaf 8.00 uur';
    else if (uur >= 8 && uur < 12.5) { open = true; tekst = middag ? 'Nu open, tot 12.30 uur en vanmiddag van 13.30 tot 17.00 uur' : 'Nu open, tot 12.30 uur'; }
    else if (middag && uur >= 13.5 && uur < 17) { open = true; tekst = 'Nu open, tot 17.00 uur'; }
    else if (uur < 8) tekst = 'Vandaag open vanaf 8.00 uur';
    else if (middag && uur >= 12.5 && uur < 13.5) tekst = 'Middagpauze, om 13.30 uur weer open';
    else if (winter && uur >= 12.5 && uur < 17 && d !== 6) tekst = 'Vanmiddag op afspraak, bel 0495 591 558';
    else { var volgende = d === 6 ? 'maandag' : 'morgen'; tekst = 'Nu gesloten, ' + volgende + ' weer open vanaf 8.00 uur'; }
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
    var rij = $('.tijden tr[data-dag="' + d + '"]'); if (rij) rij.classList.add('vandaag');
    void tijd; void dagen;
  })();
})();
