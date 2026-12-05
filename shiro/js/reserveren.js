/* Shiro: het reserveringsformulier. Powered by Mettafel.
   Open di t/m za; aan tafel tussen 18.00 en 19.45 uur (kwartierstappen),
   want de gangenmenu's worden tot 19.45 uur aangenomen. */
(function () {
  'use strict';

  var form = document.getElementById('reserveerformulier');
  if (!form) return;

  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var TIJDEN = ['18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45'];

  var keuze = { datum: null, datumTekst: '', tijd: null, gasten: null };

  function isOpen(d) { var w = d.getDay(); return w >= 2 && w <= 6; }
  function isoDatum(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function korteTekst(d, vandaag) {
    var verschil = Math.round((d - vandaag) / 864e5);
    var naam = verschil === 0 ? 'Vandaag' : verschil === 1 ? 'Morgen' : DAGEN[d.getDay()][0].toUpperCase() + DAGEN[d.getDay()].slice(1);
    return { naam: naam, sub: d.getDate() + ' ' + MAANDEN[d.getMonth()].slice(0, 3) };
  }
  function langeTekst(d) {
    return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()];
  }

  /* ---------- dagchips: de eerstvolgende vijf open dagen plus 'andere datum' ---------- */
  var dagChips = document.getElementById('dagchips');
  var datumVeld = document.getElementById('datumveld');
  var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);

  var open = [];
  for (var d = new Date(vandaag); open.length < 5; d.setDate(d.getDate() + 1)) {
    if (isOpen(d)) open.push(new Date(d));
  }
  open.forEach(function (d) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false');
    var t = korteTekst(d, vandaag);
    b.innerHTML = t.naam + '<small>' + t.sub + '</small>';
    b.dataset.datum = isoDatum(d);
    b.dataset.tekst = langeTekst(d);
    b.addEventListener('click', function () { kiesDag(b); });
    dagChips.appendChild(b);
  });
  var anders = document.createElement('button');
  anders.type = 'button'; anders.className = 'chip'; anders.setAttribute('aria-pressed', 'false');
  anders.textContent = 'Andere datum';
  anders.addEventListener('click', function () {
    datumVeld.hidden = false; datumVeld.focus();
    dagChips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    anders.setAttribute('aria-pressed', 'true');
  });
  dagChips.appendChild(anders);

  datumVeld.min = isoDatum(vandaag);
  var max = new Date(vandaag); max.setDate(max.getDate() + 120);
  datumVeld.max = isoDatum(max);
  datumVeld.addEventListener('change', function () {
    if (!datumVeld.value) return;
    var delen = datumVeld.value.split('-');
    var d = new Date(Number(delen[0]), Number(delen[1]) - 1, Number(delen[2]));
    if (!isOpen(d)) {
      keuze.datum = null; keuze.datumTekst = '';
      toonFout('datum', true);
      zetSv('datum', 'Nog niet gekozen');
      return;
    }
    toonFout('datum', false);
    keuze.datum = datumVeld.value;
    keuze.datumTekst = langeTekst(d);
    zetSv('datum', keuze.datumTekst);
    werkTijdenBij();
  });

  /* tijden die vandaag al (bijna) voorbij zijn, zijn niet meer kiesbaar */
  function werkTijdenBij() {
    var vandaagIso = isoDatum(vandaag);
    var nu = new Date();
    tijdChips.querySelectorAll('.chip').forEach(function (c, i) {
      var t = TIJDEN[i].split(':');
      var voorbij = keuze.datum === vandaagIso &&
        (Number(t[0]) + Number(t[1]) / 60) < (nu.getHours() + nu.getMinutes() / 60 + 0.5);
      c.disabled = voorbij;
      if (voorbij && c.getAttribute('aria-pressed') === 'true') {
        c.setAttribute('aria-pressed', 'false');
        keuze.tijd = null;
        zetSv('tijd', 'Nog niet gekozen');
      }
    });
  }

  function kiesDag(b) {
    dagChips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', 'true');
    datumVeld.hidden = true; datumVeld.value = '';
    keuze.datum = b.dataset.datum;
    keuze.datumTekst = b.dataset.tekst;
    toonFout('datum', false);
    zetSv('datum', keuze.datumTekst);
    werkTijdenBij();
  }

  /* ---------- tijdchips ---------- */
  var tijdChips = document.getElementById('tijdchips');
  TIJDEN.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false');
    b.textContent = t.replace(':', '.') + ' uur';
    b.addEventListener('click', function () {
      tijdChips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      keuze.tijd = t;
      toonFout('tijd', false);
      zetSv('tijd', b.textContent);
    });
    tijdChips.appendChild(b);
  });

  /* ---------- gasten ---------- */
  var gastChips = document.getElementById('gastchips');
  var groepsmelding = document.querySelector('[data-groepsmelding]');
  for (var g = 1; g <= 8; g++) {
    (function (g) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false');
      b.textContent = g === 8 ? '8+' : String(g);
      b.addEventListener('click', function () {
        gastChips.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        keuze.gasten = g === 8 ? '8 of meer' : String(g);
        if (groepsmelding) groepsmelding.hidden = g < 8;
        toonFout('gasten', false);
        zetSv('gasten', keuze.gasten + (g === 1 ? ' gast' : ' gasten'));
      });
      gastChips.appendChild(b);
    })(g);
  }

  /* ---------- menuvoorkeur ---------- */
  var menuVeld = document.getElementById('menuvoorkeur');
  var vegaMelding = document.querySelector('[data-vegamelding]');
  menuVeld.addEventListener('change', function () {
    zetSv('menu', menuVeld.value ? menuVeld.options[menuVeld.selectedIndex].text : 'Aan tafel');
    if (vegaMelding) vegaMelding.hidden = menuVeld.value.indexOf('Vegetarisch') === -1;
  });

  /* ---------- samenvatting en fouten ---------- */
  function zetSv(veld, tekst) {
    var el = document.querySelector('[data-sv="' + veld + '"]');
    if (el) el.textContent = tekst;
  }
  function toonFout(veld, aan, tekst) {
    var el = document.querySelector('[data-fout="' + veld + '"]');
    if (!el) return;
    if (tekst) el.textContent = tekst;
    el.hidden = !aan;
  }

  /* ---------- versturen ---------- */
  var bezig = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (bezig) return;

    var naam = document.getElementById('naam').value.trim();
    var telefoon = document.getElementById('telefoon').value.trim();
    var ok = true;
    if (!keuze.datum) { toonFout('datum', true); ok = false; }
    if (!keuze.tijd) { toonFout('tijd', true); ok = false; }
    if (!keuze.gasten) { toonFout('gasten', true); ok = false; }
    if (!naam) { toonFout('naam', true); ok = false; } else toonFout('naam', false);
    if (!telefoon || telefoon.replace(/\D/g, '').length < 9) { toonFout('telefoon', true); ok = false; } else toonFout('telefoon', false);
    if (!ok) {
      toonFout('algemeen', true, 'Er mist nog iets; kijk de rood gemarkeerde velden even na.');
      return;
    }
    toonFout('algemeen', false);

    var gegevens = {
      naam: naam,
      telefoon: telefoon,
      email: document.getElementById('email').value.trim(),
      datum: keuze.datum,
      datumTekst: keuze.datumTekst,
      tijd: keuze.tijd,
      gasten: keuze.gasten,
      menu: menuVeld.value || 'Beslist aan tafel',
      wensen: document.getElementById('wensen').value.trim()
    };

    bezig = true;
    var knop = document.querySelector('[form="reserveerformulier"]');
    if (knop) { knop.disabled = true; knop.textContent = 'Versturen...'; }

    fetch('/api/reservering', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gegevens)
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.fout || 'mislukt');
      var sectie = document.getElementById('bevestigd');
      var formSectie = form.closest('.sectie');
      if (formSectie) formSectie.hidden = true;
      sectie.hidden = false;
      var tekst = document.querySelector('[data-bevestigtekst]');
      if (tekst) tekst.textContent = 'Aanvraag ' + j.id + ': tafel voor ' + gegevens.gasten +
        ' op ' + gegevens.datumTekst + ' om ' + gegevens.tijd.replace(':', '.') + ' uur, op naam van ' + gegevens.naam + '.';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function () {
      bezig = false;
      if (knop) { knop.disabled = false; knop.innerHTML = 'Vraag je reservering aan <span class="pijl" aria-hidden="true">→</span>'; }
      toonFout('algemeen', true, 'Versturen lukte even niet. Probeer het zo nog eens.');
    });
  });
})();
