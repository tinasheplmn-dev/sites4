/* Studio Lot: boog-opening, projectenlijst, schuif, WhatsApp-kaart, formulier. Alles fail-open. */
(function () {
  'use strict';
  var kalm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* De boog opent via CSS (fail-open). Hier ruimen we hem alleen op. */
  var boog = document.querySelector('[data-boog]');
  if (boog) { if (kalm) boog.remove(); else setTimeout(function () { boog.remove(); }, 2400); }

  /* Sluitknop van het mobiele menu (openen en sluiten zelf zit in motion.js) */
  var dicht = document.querySelector('[data-menusluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (dicht && menuKnop) dicht.addEventListener('click', function () { menuKnop.click(); });

  /* Kies een huis: de grote boog toont het project waar je op staat */
  var rijen = [].slice.call(document.querySelectorAll('[data-huis]'));
  var toneel = document.querySelector('[data-huizen-toneel]');
  if (toneel && rijen.length) {
    var beelden = toneel.querySelectorAll('img');
    var kies = function (i) {
      rijen.forEach(function (r, k) { r.classList.toggle('aan', k === i); });
      [].forEach.call(beelden, function (b, k) {
        if (k === i && b.loading === 'lazy') b.loading = 'eager';
        b.classList.toggle('aan', k === i);
      });
    };
    rijen.forEach(function (r, i) {
      r.addEventListener('pointerenter', function () { kies(i); });
      r.addEventListener('focus', function () { kies(i); });
    });
  }

  /* Schuif tussen voor en ontwerp */
  document.querySelectorAll('[data-schuif]').forEach(function (s) {
    var inp = s.querySelector('input');
    var zet = function () { s.style.setProperty('--pos', inp.value + '%'); };
    inp.addEventListener('input', zet); zet();
  });

  /* WhatsApp-kaart */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zetWa = function (aan) { waKaart.hidden = !aan; waKnop.setAttribute('aria-expanded', aan ? 'true' : 'false'); };
    waKnop.addEventListener('click', function () { zetWa(waKaart.hidden); });
    var waSluit = document.querySelector('[data-wa-sluit]');
    if (waSluit) waSluit.addEventListener('click', function () { zetWa(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) { zetWa(false); waKnop.focus(); } });
  }

  /* Carrouselpijlen op mobiel */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var ouder = rij.parentElement;
    var stap = function (r) { var k = rij.firstElementChild; rij.scrollBy({ left: r * (k ? k.offsetWidth + 16 : 300), behavior: 'smooth' }); };
    var t = ouder.querySelector('[data-carrousel-terug]'), v = ouder.querySelector('[data-carrousel-verder]');
    if (t) t.addEventListener('click', function () { stap(-1); });
    if (v) v.addEventListener('click', function () { stap(1); });
  });

  /* Formulier: bouwt een nette mail op */
  var form = document.querySelector('[data-formulier]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fout = form.querySelector('[data-fout]');
      var v = form.voornaam.value.trim(), m = form.email.value.trim(), b = form.bericht.value.trim();
      var melding = !v ? 'Vul je voornaam in, dan weet Charlotte wie ze aanspreekt.' : !/^\S+@\S+\.\S+$/.test(m) ? 'Dit e-mailadres klopt nog niet helemaal.' : !b ? 'Vertel kort waar je over droomt of twijfelt.' : '';
      fout.hidden = !melding; fout.textContent = melding;
      if (melding) return;
      var tekst = 'Hoi Charlotte,\n\n' + b + '\n\nGroet,\n' + v + ' ' + form.achternaam.value.trim() + '\n' + m + '\n' + form.telefoon.value.trim();
      form.querySelector('[data-bevestiging]').hidden = false;
      location.href = 'mailto:info@studiolotinterieur.nl?subject=' + encodeURIComponent('Kennismaking via de website: ' + v) + '&body=' + encodeURIComponent(tekst);
    });
  }
})();
