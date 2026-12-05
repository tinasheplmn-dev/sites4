/* 't Stokpaardje: site-eigen laag bovenop motion.js.
   1. Live openstatus voor de slagerij en de broodjescounter (fail-open)
   2. Footer-vouwen op mobiel
   De plakkenstrook (signatuur) draait volledig op CSS met --sectie-p uit motion.js. */

/* ---------- 1. openstatus ---------- */
/* Bron: eigen site en Google (28-09-2026). Slagerij: di t/m vr 8.00-18.00, za 8.00-17.00.
   Broodjescounter: di t/m vr 9.30-14.30 (za voorlopig geen belegde broodjes). Ma en zo gesloten. */
(function () {
  'use strict';
  var SETS = {
    winkel:  { naam: 'de slagerij', tijden: { 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 17] } },
    counter: { naam: 'de broodjescounter', tijden: { 2: [9.5, 14.5], 3: [9.5, 14.5], 4: [9.5, 14.5], 5: [9.5, 14.5] } },
  };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function uurTekst(u) { var h = Math.floor(u), m = Math.round((u - h) * 60); return h + '.' + (m < 10 ? '0' + m : m); }
  function status(set) {
    var nu = new Date();
    var dag = nu.getDay();
    var uur = nu.getHours() + nu.getMinutes() / 60;
    var vandaag = set.tijden[dag];
    if (vandaag && uur >= vandaag[0] && uur < vandaag[1]) return { tekst: 'Nu open, tot ' + uurTekst(vandaag[1]) + ' uur', kleur: '#4fbf6e' };
    if (vandaag && uur < vandaag[0]) return { tekst: 'Vandaag open vanaf ' + uurTekst(vandaag[0]) + ' uur', kleur: '#4fbf6e' };
    var d = new Date(nu); d.setDate(d.getDate() + 1);
    while (!set.tijden[d.getDay()]) d.setDate(d.getDate() + 1);
    var morgen = new Date(nu); morgen.setDate(morgen.getDate() + 1);
    var wanneer = d.toDateString() === morgen.toDateString() ? 'morgen' : DAGEN[d.getDay()];
    return { tekst: 'Nu gesloten, ' + wanneer + ' open vanaf ' + uurTekst(set.tijden[d.getDay()][0]), kleur: '#ff9c8f' };
  }
  document.querySelectorAll('[data-open-status]').forEach(function (el) {
    var set = SETS[el.getAttribute('data-open-status')] || SETS.winkel;
    var s = status(set);
    el.innerHTML = '<span class="stip" aria-hidden="true" style="background:' + s.kleur + '"></span> ' + s.tekst;
  });
})();

/* ---------- 2. footer-vouwen op mobiel ---------- */
(function () {
  'use strict';
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('footer .voet-vouw').forEach(function (d) { d.open = false; });
  }
})();
