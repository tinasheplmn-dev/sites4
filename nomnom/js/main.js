/* Nom Nom: header, mobiel menu, live openstatus, dagritme, bord van vandaag,
   actiebalk en contactformulier. Alles fail-open. */
(function () {
  'use strict';

  /* header krijgt een rand zodra er gescrold is */
  var balk = document.querySelector('header.balk');
  function scrollBalk() { if (balk) balk.classList.toggle('vast', window.scrollY > 12); }
  window.addEventListener('scroll', scrollBalk, { passive: true });
  scrollBalk();

  /* mobiel menu */
  var menuKnop = document.querySelector('[data-menu-open]');
  var menu = document.querySelector('.mobiel-menu');
  if (menuKnop && menu) {
    function toon(open) {
      menu.classList.toggle('open', open);
      menuKnop.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    menuKnop.addEventListener('click', function () { toon(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('[data-menu-sluit]') || e.target.closest('a')) toon(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) toon(false);
    });
  }

  /* openingstijden: ma dicht, di-do en zo 10.00-24.00, vr-za 10.00-01.00.
     Voor de status telt de nacht na vr/za mee (tot 01.00). */
  var TIJDEN = { 0: [10, 24], 2: [10, 24], 3: [10, 24], 4: [10, 24], 5: [10, 25], 6: [10, 25] };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function uurTekst(u) { var h = u % 24; return String(h).padStart(2, '0') + '.00'; }
  function status() {
    var nu = new Date();
    var dag = nu.getDay();
    var uur = nu.getHours() + nu.getMinutes() / 60;
    /* na middernacht telt de avond van gisteren nog even door */
    var gisteren = (dag + 6) % 7;
    if (uur < 2 && TIJDEN[gisteren] && TIJDEN[gisteren][1] > 24 && uur + 24 < TIJDEN[gisteren][1]) {
      return { open: true, tekst: 'Nu geopend tot ' + uurTekst(TIJDEN[gisteren][1]) + ' uur' };
    }
    var vandaag = TIJDEN[dag];
    if (vandaag && uur >= vandaag[0] && uur < vandaag[1]) {
      return { open: true, tekst: 'Nu geopend tot ' + uurTekst(vandaag[1]) + ' uur' };
    }
    if (vandaag && uur < vandaag[0]) {
      return { open: false, tekst: 'Vandaag geopend vanaf ' + uurTekst(vandaag[0]) + ' uur' };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (dag + i) % 7;
      if (TIJDEN[d]) {
        var wanneer = i === 1 ? 'morgen' : DAGEN[d];
        return { open: false, tekst: 'Vandaag gesloten, ' + wanneer + ' weer open vanaf ' + uurTekst(TIJDEN[d][0]) + ' uur' };
      }
    }
    return null;
  }
  document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var s = status();
    if (!s) return;
    var stip = el.querySelector('.stip');
    var tekst = el.querySelector('[data-openstatus-tekst]');
    if (stip) stip.classList.toggle('dicht', !s.open);
    if (tekst) tekst.textContent = s.tekst;
  });

  /* daglijn: het dagdeel van nu licht op (fail-open: zonder JS staan alle vier gelijk) */
  (function () {
    var delen = document.querySelectorAll('[data-dagdeel]');
    if (!delen.length) return;
    var nu = new Date();
    var uur = nu.getHours() + nu.getMinutes() / 60;
    var dag = nu.getDay();
    if (dag === 1) return; /* maandag dicht: niets uitlichten */
    var welk = uur >= 17 || uur < 2 ? 'diner' : uur >= 15 ? 'borrel' : uur >= 12 ? 'lunch' : uur >= 9 ? 'ontbijt' : null;
    if (!welk) return;
    delen.forEach(function (el) { el.classList.toggle('nu', el.dataset.dagdeel === welk); });
  })();

  /* jaartal */
  document.querySelectorAll('[data-jaar]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* vandaag markeren in openingstijdenlijstjes */
  var dagNu = new Date().getDay();
  document.querySelectorAll('[data-dagrij]').forEach(function (rij) {
    if (Number(rij.dataset.dagrij) === dagNu) rij.classList.add('nu');
  });

  /* mobiele actiebalk: verschijnt zodra de hero uit beeld is */
  (function () {
    var abalk = document.querySelector('.actiebalk');
    if (!abalk) return;
    var hero = document.querySelector('.hero, .pagina-kop');
    function toets() {
      var voorbij = !hero || hero.getBoundingClientRect().bottom < 0;
      var voet = document.querySelector('footer.voet');
      var bijVoet = voet && voet.getBoundingClientRect().top < window.innerHeight;
      var aan = voorbij && !bijVoet;
      abalk.classList.toggle('zichtbaar', aan);
      document.body.classList.toggle('balk-actief', aan);
    }
    window.addEventListener('scroll', toets, { passive: true });
    toets();
  })();

  /* contactformulier naar de Mettafel-backend */
  var form = document.querySelector('[data-contactform]');
  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var foutEl = form.querySelector('[data-cf-fout]');
      foutEl.hidden = true;
      var velden = {
        naam: form.naam.value.trim(),
        telefoon: form.telefoon.value.trim(),
        email: form.email.value.trim(),
        bericht: form.bericht.value.trim(),
      };
      if (!velden.naam || !velden.bericht) {
        foutEl.textContent = 'Vul in elk geval je naam en je bericht in.';
        foutEl.hidden = false;
        return;
      }
      if (!velden.telefoon && !velden.email) {
        foutEl.textContent = 'Vul een telefoonnummer of e-mailadres in, dan kunnen we je bereiken.';
        foutEl.hidden = false;
        return;
      }
      var knop = form.querySelector('[type="submit"]');
      knop.disabled = true;
      try {
        var r = await fetch('/api/aanvraag', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(velden),
        });
        var j = await r.json();
        if (!j.ok) throw new Error(j.fout || '?');
        form.hidden = true;
        var klaar = document.querySelector('[data-cf-klaar]');
        klaar.hidden = false;
        klaar.querySelector('[data-cf-nummer]').textContent = 'Bericht ' + j.id;
      } catch (err) {
        foutEl.textContent = 'Versturen lukte niet (' + err.message + '). Probeer het zo nog eens, of mail naar info@nomnom.nu.';
        foutEl.hidden = false;
        knop.disabled = false;
      }
    });
  }
})();
