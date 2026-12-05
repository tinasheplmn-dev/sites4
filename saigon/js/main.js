/* Sai Gon Nail Spa: openstatus, WhatsApp-kaartje, contactformulier.
   Alles fail-open: zonder dit script staan de vaste openingstijden en werkt elke link gewoon. */
(function () {
  'use strict';

  /* Openingstijden (Setmore, 28 sep 2026). 0 = zondag. [openUur, dichtUur] */
  var TIJDEN = { 0: [11, 17], 1: [11, 18], 2: [10, 18], 3: [10, 18], 4: [10, 21], 5: [10, 18], 6: [10, 17] };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var uur = function (h) { return String(h).padStart(2, '0') + '.00'; };

  function openStatus() {
    var nu = new Date();
    var d = nu.getDay();
    var h = nu.getHours() + nu.getMinutes() / 60;
    var t = TIJDEN[d];
    if (t && h >= t[0] && h < t[1]) return { open: true, tekst: 'Nu geopend, tot ' + uur(t[1]) + ' uur' };
    if (t && h < t[0]) return { open: false, tekst: 'Vandaag geopend vanaf ' + uur(t[0]) + ' uur' };
    for (var i = 1; i <= 7; i++) {
      var dd = (d + i) % 7;
      if (TIJDEN[dd]) return { open: false, tekst: (i === 1 ? 'Morgen' : DAGEN[dd].charAt(0).toUpperCase() + DAGEN[dd].slice(1)) + ' weer open vanaf ' + uur(TIJDEN[dd][0]) + ' uur' };
    }
    return null;
  }
  document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var s = openStatus();
    if (!s) return;
    var stip = el.querySelector('.stip');
    var tekst = el.querySelector('[data-openstatus-tekst]') || el;
    if (stip) stip.classList.toggle('dicht', !s.open);
    tekst.textContent = s.tekst;
  });
  /* vandaag markeren in de openingstijdenlijst */
  var vandaag = new Date().getDay();
  document.querySelectorAll('[data-dag]').forEach(function (li) {
    if (Number(li.getAttribute('data-dag')) === vandaag) li.classList.add('vandaag');
  });

  /* WhatsApp-kaartje */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.querySelector('[data-wa-kaart]');
  if (waKnop && waKaart) {
    waKnop.addEventListener('click', function (e) {
      e.preventDefault();
      var open = !waKaart.hidden;
      waKaart.hidden = open;
      waKnop.setAttribute('aria-expanded', String(!open));
    });
    document.addEventListener('click', function (e) {
      if (!waKaart.hidden && !e.target.closest('[data-wa]')) { waKaart.hidden = true; waKnop.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Contactformulier: bouwt een net bericht en opent WhatsApp of mail met alles ingevuld */
  var form = document.querySelector('[data-contactformulier]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return (form.querySelector('[name="' + n + '"]') || {}).value || ''; };
      var regels = ['Hallo Sai Gon Nail Spa,', '', 'Mijn naam is ' + v('naam') + '.'];
      if (v('behandeling')) regels.push('Ik heb interesse in: ' + v('behandeling') + '.');
      if (v('bericht')) regels.push('', v('bericht'));
      if (v('telefoon')) regels.push('', 'Je kunt me bereiken op ' + v('telefoon') + '.');
      var tekst = regels.join('\n');
      var kanaal = form.getAttribute('data-kanaal') || 'whatsapp';
      if (kanaal === 'mail') {
        window.location.href = 'mailto:sai_gon_nails@outlook.com?subject=' + encodeURIComponent('Vraag via de website') + '&body=' + encodeURIComponent(tekst);
      } else {
        window.open('https://wa.me/31610251277?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
      }
      var klaar = form.querySelector('[data-klaar]');
      if (klaar) { klaar.hidden = false; }
    });
  }
})();
