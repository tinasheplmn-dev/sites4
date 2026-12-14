/* Shiro: site-eigen gedrag bovenop motion.js.
   Alles fail-open: zonder JavaScript staat de vaste openingstijdenregel er al. */
(function () {
  'use strict';

  /* ---------- Sluitknop van het mobiele menu ----------
     motion.js koppelt alleen de eerste [data-menuknop] (de hamburger);
     het kruisje in het menu zelf sluiten we hier. */
  var sluitKnop = document.querySelector('.menu-sluit');
  var hamburger = document.querySelector('.menu-knop[data-menuknop]');
  var mobielMenu = document.querySelector('[data-menu]');
  if (sluitKnop && hamburger && mobielMenu) {
    sluitKnop.addEventListener('click', function () {
      hamburger.setAttribute('aria-expanded', 'false');
      mobielMenu.classList.remove('open');
      document.body.classList.remove('menu-open');
      document.body.style.overflow = '';
    });
  }

  /* ---------- Live openstatus-chip ----------
     Open: dinsdag (2) t/m zaterdag (6), vanaf 18.00 uur.
     De sluitingstijd staat nergens gepubliceerd, dus die noemen we niet. */
  var chip = document.querySelector('[data-openstatus]');
  var tekstEl = document.querySelector('[data-opentekst]');
  if (chip && tekstEl) {
    var nu = new Date();
    var dag = nu.getDay(); /* 0 = zondag */
    var uur = nu.getHours() + nu.getMinutes() / 60;
    var open = dag >= 2 && dag <= 6;
    var stip = chip.querySelector('.stip');
    var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
    if (!open || uur >= 23) {
      var volgende = (dag === 0 || dag === 1 || dag === 6) ? 'dinsdag' : dagen[dag + 1];
      tekstEl.textContent = 'Vandaag gesloten, ' + volgende + ' weer open';
      if (stip) stip.classList.add('dicht');
    } else if (uur < 18) {
      tekstEl.textContent = 'Vanavond geopend vanaf 18.00 uur';
    } else {
      tekstEl.textContent = 'Nu geopend';
    }
  }
})();

/* byobu: het aangewezen paneel schuift open (muis, toetsenbord of tik) */
(function () {
  var scherm = document.querySelector('[data-byobu]');
  if (!scherm) return;
  var panelen = [].slice.call(scherm.querySelectorAll('.paneel'));
  var zet = function (p) { panelen.forEach(function (x) { x.classList.toggle('actief', x === p); }); };
  panelen.forEach(function (p) {
    p.addEventListener('mouseenter', function () { zet(p); });
    p.addEventListener('focus', function () { zet(p); });
    p.addEventListener('click', function () { zet(p); });
  });
})();
