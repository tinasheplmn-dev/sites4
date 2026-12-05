/* PURE styling: palet kiezen, projectfilter, WhatsApp-kaart, formulier. Alles fail-open. */
(function () {
  'use strict';
  var html = document.documentElement;

  /* Het palet: kies een kleur, de site en de hero-kamer gaan mee */
  var knoppen = [].slice.call(document.querySelectorAll('[data-palet-kies]'));
  var kamers = [].slice.call(document.querySelectorAll('[data-kamer]'));
  function zetPalet(naam) {
    html.setAttribute('data-palet', naam);
    knoppen.forEach(function (k) { k.setAttribute('aria-pressed', k.dataset.paletKies === naam ? 'true' : 'false'); });
    kamers.forEach(function (k) {
      var aan = k.dataset.kamer === naam;
      if (aan && k.loading === 'lazy') k.loading = 'eager';
      k.classList.toggle('aan', aan);
    });
    try { localStorage.setItem('pure-palet', naam); } catch (e) {}
  }
  if (knoppen.length) {
    knoppen.forEach(function (k) { k.addEventListener('click', function () { zetPalet(k.dataset.paletKies); }); });
    var begin = html.getAttribute('data-palet');
    if (begin && begin !== 'mos') zetPalet(begin);
    /* de overige kamers laden pas als de pagina rustig is */
    window.addEventListener('load', function () { setTimeout(function () { kamers.forEach(function (k) { k.loading = 'eager'; }); }, 1200); });
  }

  /* Menu sluiten (openen zit in motion.js) */
  var dicht = document.querySelector('[data-menusluit]'), menuKnop = document.querySelector('[data-menuknop]');
  if (dicht && menuKnop) dicht.addEventListener('click', function () { menuKnop.click(); });

  /* Projectfilter */
  var filters = [].slice.call(document.querySelectorAll('[data-filter]'));
  var raster = document.querySelector('[data-filterraster]');
  if (raster) {
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
        var k = f.dataset.filter;
        [].forEach.call(raster.children, function (t) { t.hidden = !(k === 'alles' || t.dataset.cat === k); });
      });
    });
  }

  /* WhatsApp-kaart */
  var waKnop = document.querySelector('[data-wa-knop]'), waKaart = document.getElementById('wa-kaart');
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
      var n = form.naam.value.trim(), m = form.email.value.trim(), b = form.bericht.value.trim();
      var melding = !n ? 'Vul je naam in, dan weet Heidi wie ze aanspreekt.' : !/^\S+@\S+\.\S+$/.test(m) ? 'Dit e-mailadres klopt nog niet helemaal.' : !b ? 'Vertel kort waar we je mee kunnen helpen.' : '';
      fout.hidden = !melding; fout.textContent = melding;
      if (melding) return;
      var tekst = 'Hoi Heidi,\n\n' + b + '\n\nGroet,\n' + n + '\n' + m + '\n' + form.telefoon.value.trim();
      form.querySelector('[data-bevestiging]').hidden = false;
      location.href = 'mailto:info@purestyling.nl?subject=' + encodeURIComponent(form.onderwerp.value + ': ' + n) + '&body=' + encodeURIComponent(tekst);
    });
  }
})();
