/* Shiro: compacte reserveerwidget rechtsonder. Powered by Mettafel.
   Fail-open: elke [data-widget-open] is een gewone link naar reserveren.html.
   Met JavaScript opent die link dit paneel, zonder de pagina te verlaten. */
(function () {
  'use strict';

  var openers = document.querySelectorAll('[data-widget-open]');
  if (!openers.length || document.getElementById('reserveerformulier')) return;

  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var DAG_KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var TIJDEN = ['18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45'];
  var MAX_GASTEN = 8;

  function isOpen(d) { var w = d.getDay(); return w >= 2 && w <= 6; }
  function iso(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function lang(d) { return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }

  var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
  var dagen = [];
  for (var d = new Date(vandaag); dagen.length < 4; d.setDate(d.getDate() + 1)) {
    if (isOpen(d)) dagen.push(new Date(d));
  }

  var keuze = { datum: null, datumTekst: '', tijd: null, gasten: 2 };

  var paneel = document.createElement('div');
  paneel.className = 'rw-paneel';
  paneel.id = 'reserveerwidget';
  paneel.setAttribute('role', 'dialog');
  paneel.setAttribute('aria-labelledby', 'rw-titel');
  paneel.hidden = true;
  paneel.innerHTML =
    '<div class="rw-kop">' +
      '<span class="hanko" aria-hidden="true">予</span>' +
      '<div><p class="rw-titel" id="rw-titel">Reserveer een tafel</p><p class="rw-sub">Di t/m za, aan tafel tussen 18.00 en 19.45 uur</p></div>' +
      '<button type="button" class="rw-sluit" aria-label="Reserveren sluiten"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
    '</div>' +
    '<form class="rw-form" novalidate>' +
      '<div class="rw-groep"><p class="rw-label" id="rw-dag-l">Dag</p><div class="rw-chips rw-dagen" role="group" aria-labelledby="rw-dag-l"></div>' +
        '<input type="date" class="rw-datum" aria-label="Kies een andere datum" hidden>' +
        '<p class="rw-fout" data-rwfout="dag" hidden>Kies een dag; op zondag en maandag zijn we gesloten.</p></div>' +
      '<div class="rw-groep"><p class="rw-label" id="rw-tijd-l">Tijd</p><div class="rw-chips rw-tijden" role="group" aria-labelledby="rw-tijd-l"></div>' +
        '<p class="rw-fout" data-rwfout="tijd" hidden>Kies een tijd.</p></div>' +
      '<div class="rw-rij"><p class="rw-label" id="rw-gast-l">Gasten</p>' +
        '<div class="rw-stepper" role="group" aria-labelledby="rw-gast-l">' +
          '<button type="button" data-stap="-1" aria-label="Eén gast minder">&minus;</button>' +
          '<output class="rw-aantal" aria-live="polite">2</output>' +
          '<button type="button" data-stap="1" aria-label="Eén gast meer">+</button>' +
        '</div></div>' +
      '<p class="rw-groepsnoot" hidden>Met meer dan 8 personen? <a href="contact.html">Stuur ons een bericht</a>, dan regelen we het samen.</p>' +
      '<div class="rw-velden">' +
        '<label>Naam<input name="naam" autocomplete="name" required></label>' +
        '<label>Telefoon<input name="telefoon" type="tel" autocomplete="tel" required></label>' +
      '</div>' +
      '<p class="rw-fout" data-rwfout="gegevens" hidden>Vul je naam en telefoonnummer in.</p>' +
      '<button class="knop knop-vol rw-verstuur" type="submit">Vraag je tafel aan</button>' +
      '<p class="rw-fout" data-rwfout="server" hidden>Versturen lukte even niet. Probeer het opnieuw.</p>' +
      '<p class="rw-voet">Dieetwensen of menukeuze doorgeven? <a href="reserveren.html">Gebruik het uitgebreide formulier</a><span>Reserveringssysteem powered by ServeMore.nl</span></p>' +
    '</form>' +
    '<div class="rw-klaar" hidden>' +
      '<span class="hanko groot" aria-hidden="true">予</span>' +
      '<p class="rw-titel">Je aanvraag is binnen</p>' +
      '<p class="rw-klaartekst"></p>' +
      '<p class="rw-voet">Shiro bevestigt je reservering persoonlijk, binnen een dag en meestal sneller.</p>' +
    '</div>';
  document.body.appendChild(paneel);

  var form = paneel.querySelector('.rw-form');
  var dagBox = paneel.querySelector('.rw-dagen');
  var tijdBox = paneel.querySelector('.rw-tijden');
  var datumVeld = paneel.querySelector('.rw-datum');
  var aantalEl = paneel.querySelector('.rw-aantal');
  var groepsnoot = paneel.querySelector('.rw-groepsnoot');

  function fout(naam, aan) {
    var el = paneel.querySelector('[data-rwfout="' + naam + '"]');
    if (el) el.hidden = !aan;
  }
  function kies(box, knop) {
    box.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    knop.setAttribute('aria-pressed', 'true');
  }
  function maakChip(html) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = html;
    return b;
  }

  dagen.forEach(function (dag, i) {
    var label = i === 0 && dag.getTime() === vandaag.getTime() ? 'Vandaag' : DAG_KORT[dag.getDay()];
    var b = maakChip(label + '<small>' + dag.getDate() + ' ' + MAANDEN[dag.getMonth()].slice(0, 3) + '</small>');
    b.addEventListener('click', function () {
      kies(dagBox, b);
      datumVeld.hidden = true; datumVeld.value = '';
      keuze.datum = iso(dag); keuze.datumTekst = lang(dag);
      fout('dag', false);
      tijdenBijwerken();
    });
    dagBox.appendChild(b);
  });
  var anders = maakChip('Anders<small>datum</small>');
  anders.addEventListener('click', function () {
    kies(dagBox, anders);
    keuze.datum = null;
    datumVeld.hidden = false;
    datumVeld.focus();
  });
  dagBox.appendChild(anders);

  datumVeld.min = iso(vandaag);
  var max = new Date(vandaag); max.setDate(max.getDate() + 120);
  datumVeld.max = iso(max);
  datumVeld.addEventListener('change', function () {
    if (!datumVeld.value) return;
    var p = datumVeld.value.split('-');
    var gekozen = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (!isOpen(gekozen)) { keuze.datum = null; fout('dag', true); return; }
    keuze.datum = datumVeld.value; keuze.datumTekst = lang(gekozen);
    fout('dag', false);
    tijdenBijwerken();
  });

  TIJDEN.forEach(function (t) {
    var b = maakChip(t.replace(':', '.'));
    b.dataset.tijd = t;
    b.addEventListener('click', function () {
      kies(tijdBox, b);
      keuze.tijd = t;
      fout('tijd', false);
    });
    tijdBox.appendChild(b);
  });

  function tijdenBijwerken() {
    var nu = new Date();
    var nuUur = nu.getHours() + nu.getMinutes() / 60 + 0.5;
    tijdBox.querySelectorAll('.chip').forEach(function (c) {
      var t = c.dataset.tijd.split(':');
      var voorbij = keuze.datum === iso(vandaag) && Number(t[0]) + Number(t[1]) / 60 < nuUur;
      c.disabled = voorbij;
      if (voorbij && c.getAttribute('aria-pressed') === 'true') {
        c.setAttribute('aria-pressed', 'false');
        keuze.tijd = null;
      }
    });
  }

  function gastenTonen() {
    aantalEl.textContent = keuze.gasten;
    paneel.querySelector('[data-stap="-1"]').disabled = keuze.gasten <= 1;
  }
  paneel.querySelectorAll('[data-stap]').forEach(function (b) {
    b.addEventListener('click', function () {
      var stap = Number(b.dataset.stap);
      if (stap > 0 && keuze.gasten >= MAX_GASTEN) { groepsnoot.hidden = false; return; }
      keuze.gasten = Math.min(MAX_GASTEN, Math.max(1, keuze.gasten + stap));
      groepsnoot.hidden = keuze.gasten < MAX_GASTEN;
      gastenTonen();
    });
  });
  gastenTonen();

  /* ---------- openen en sluiten ---------- */
  var laatsteOpener = null;
  function open(opener) {
    laatsteOpener = opener || null;
    paneel.hidden = false;
    void paneel.offsetWidth;
    paneel.classList.add('open');
    openers.forEach(function (o) { if (o.hasAttribute('aria-controls')) o.setAttribute('aria-expanded', 'true'); });
    var eerste = dagBox.querySelector('.chip');
    if (eerste) setTimeout(function () { eerste.focus({ preventScroll: true }); }, 60);
  }
  function sluit() {
    paneel.classList.remove('open');
    openers.forEach(function (o) { if (o.hasAttribute('aria-controls')) o.setAttribute('aria-expanded', 'false'); });
    setTimeout(function () { paneel.hidden = true; }, 260);
    if (laatsteOpener) laatsteOpener.focus({ preventScroll: true });
  }
  openers.forEach(function (o) {
    o.addEventListener('click', function (e) {
      e.preventDefault();
      if (paneel.classList.contains('open')) sluit(); else open(o);
    });
  });
  paneel.querySelector('.rw-sluit').addEventListener('click', sluit);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && paneel.classList.contains('open')) sluit();
  });

  /* ---------- versturen ---------- */
  var bezig = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (bezig) return;
    var naam = form.elements.naam.value.trim();
    var telefoon = form.elements.telefoon.value.trim();
    var ok = true;
    if (!keuze.datum) { fout('dag', true); ok = false; }
    if (!keuze.tijd) { fout('tijd', true); ok = false; }
    var gegevensOk = naam && telefoon.replace(/\D/g, '').length >= 9;
    fout('gegevens', !gegevensOk);
    if (!ok || !gegevensOk) return;

    var knop = form.querySelector('.rw-verstuur');
    bezig = true; knop.disabled = true; knop.textContent = 'Versturen...';
    fout('server', false);

    fetch('/api/reservering', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        naam: naam, telefoon: telefoon, datum: keuze.datum, datumTekst: keuze.datumTekst,
        tijd: keuze.tijd, gasten: String(keuze.gasten), menu: 'Beslist aan tafel', bron: 'widget'
      })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.fout || 'mislukt');
      form.hidden = true;
      var klaar = paneel.querySelector('.rw-klaar');
      klaar.hidden = false;
      klaar.querySelector('.rw-klaartekst').textContent =
        'Tafel voor ' + keuze.gasten + (keuze.gasten === 1 ? ' persoon' : ' personen') + ' op ' + keuze.datumTekst +
        ' om ' + keuze.tijd.replace(':', '.') + ' uur, op naam van ' + naam + '. Nummer ' + j.id + '.';
    }).catch(function () {
      bezig = false; knop.disabled = false; knop.textContent = 'Vraag je tafel aan';
      fout('server', true);
    });
  });
})();
