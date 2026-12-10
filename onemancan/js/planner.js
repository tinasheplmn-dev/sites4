/* One Man Can: de proeflesplanner. Alleen de voorkant: het account en de proefles staan in
   localStorage van deze browser, er gaat nog niets naar een server en er gaan geen mails uit.
   De achterkant (opslag, mails, lijst voor de studio) sluit later aan op dezelfde gegevens: zie README.
   Het rooster per discipline staat in window.PLANNER (index.html, onderaan de sectie #plannen). */
(function () {
  'use strict';
  var planner = document.querySelector('[data-planner]');
  if (!planner) return;

  var DEMO = true; /* zet op false zodra de achterkant aangesloten is: dan verdwijnt de regel "Voorbeeld" */
  var SLEUTEL = 'omc-proefles';
  var LR = (window.PLANNER && window.PLANNER.rooster) || {};
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var KORT = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var club = planner.dataset;

  var $ = function (s, el) { return (el || planner).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || planner).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var twee = function (n) { return (n < 10 ? '0' : '') + n; };
  var ik = function (id) { return '<svg class="icoon" aria-hidden="true"><use href="assets/iconen.svg#' + id + '"/></svg>'; };
  var klein = function (les) { return les === 'MMA' ? les : les.toLowerCase(); };

  if (!DEMO) { var noot = $('.demo-noot'); if (noot) noot.remove(); }

  /* ---------- opslag ---------- */
  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)) || null; } catch (e) { return null; } }
  function bewaar(d) { try { localStorage.setItem(SLEUTEL, JSON.stringify(d)); } catch (e) {} }
  var staat = lees() || { account: null, boeking: null };
  var concept = { account: staat.account || {}, les: 'Boksen', moment: null };

  /* ---------- trainingsmomenten: de komende twee weken ---------- */
  function momenten(les) {
    var nu = new Date(), lijst = [], rooster = LR[les] || {};
    for (var i = 0; i < 15 && lijst.length < 12; i++) {
      var d = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate() + i);
      var tijd = rooster[d.getDay()];
      if (!tijd) continue;
      var van = tijd.split('-')[0].split('.');
      var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +van[0], +van[1]);
      if (start.getTime() - nu.getTime() < 2 * 3600 * 1000) continue; /* minstens twee uur vooruit */
      lijst.push({ iso: d.getFullYear() + '-' + twee(d.getMonth() + 1) + '-' + twee(d.getDate()), van: tijd.split('-')[0], tot: tijd.split('-')[1], dag: d.getDay(), nr: d.getDate(), maand: d.getMonth(), over: i });
    }
    return lijst;
  }
  function vanIso(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function datumTekst(m) { var d = vanIso(m.iso); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function opTijd(m, t) { var d = vanIso(m.iso), v = t.split('.'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]); }

  function tekenMomenten(doel, naam, gekozen, les) {
    var lijst = momenten(les);
    if (!lijst.length) { doel.innerHTML = '<p class="planner-melding">Voor ' + esc(klein(les)) + ' staat de komende twee weken geen training gepland. App of bel ons, dan zoeken we samen een moment.</p>'; return lijst; }
    doel.innerHTML = lijst.map(function (m, i) {
      var wanneer = m.over === 0 ? 'Vandaag' : m.over === 1 ? 'Morgen' : KORT[m.dag].charAt(0).toUpperCase() + KORT[m.dag].slice(1);
      var aan = gekozen && gekozen.iso === m.iso;
      return '<label class="moment"><input type="radio" name="' + naam + '" value="' + i + '"' + (aan ? ' checked' : '') + '>' +
        '<span><span class="moment-dag">' + wanneer + '</span><strong class="moment-nr">' + m.nr + ' ' + MAANDEN[m.maand].slice(0, 3) + '</strong><span class="moment-tijd">' + m.van + '–' + m.tot + ' uur</span></span></label>';
    }).join('');
    return lijst;
  }

  /* ---------- stappen ---------- */
  function toon(stap) {
    $$('[data-stap]').forEach(function (el) { el.hidden = el.dataset.stap !== String(stap); });
    var nr = stap === 'klaar' ? 4 : +stap;
    $$('[data-stapknop]').forEach(function (li) {
      var n = +li.dataset.stapknop;
      li.classList.toggle('actief', n === nr);
      li.classList.toggle('gedaan', n < nr);
    });
    planner.classList.toggle('is-klaar', stap === 'klaar');
    if (planner.getBoundingClientRect().top < 70) planner.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function meld(form, tekst) {
    var m = $('[data-melding]', form);
    if (!m) return;
    m.hidden = !tekst; m.textContent = tekst || '';
  }

  /* stap 1: gegevens, het account ontstaat hier */
  var f1 = $('[data-stap="1"]'), f2 = $('[data-stap="2"]'), f3 = $('[data-stap="3"]');
  var lijst2 = [];
  f1.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f1);
    var naam = String(d.get('naam') || '').trim(), mail = String(d.get('mail') || '').trim();
    if (!naam) { meld(f1, 'Vul je voornaam in, dan weet je trainer wie er komt.'); $('#p-naam').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { meld(f1, 'Vul een geldig e-mailadres in. Daar sturen we je bevestiging naartoe.'); $('#p-mail').focus(); return; }
    meld(f1, '');
    concept.account = { naam: naam, mail: mail, tel: String(d.get('tel') || '').trim(), ervaring: String(d.get('ervaring')), vorm: String(d.get('vorm')), sinds: new Date().toISOString() };
    staat.account = concept.account; bewaar(staat); /* het account bestaat nu, ook als iemand hier afhaakt */
    tekenLes();
    toon(2);
  });

  /* de gekozen discipline bepaalt welke trainingen je ziet */
  function gekozenLes() { var r = $('input[name="les"]:checked', f2); return r ? r.value : 'Boksen'; }
  function lesUitleg(les) {
    var rooster = LR[les] || {}, perTijd = {}, volgorde = [];
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      if (!rooster[d]) return;
      var v = rooster[d].split('-')[0];
      if (!perTijd[v]) { perTijd[v] = []; volgorde.push(v); }
      perTijd[v].push(DAGEN[d]);
    });
    var en = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1] : a[0]; };
    var delen = volgorde.map(function (v) { return en(perTijd[v]) + ' om ' + v + ' uur'; });
    return delen.length ? les + ' is op ' + en(delen) + '.' : '';
  }
  function tekenLes() {
    var les = gekozenLes();
    if (concept.les !== les) concept.moment = null; /* een andere discipline heeft andere trainingen */
    concept.les = les;
    $('[data-lesuitleg]').textContent = lesUitleg(les);
    lijst2 = tekenMomenten($('[data-momenten]'), 'moment', concept.moment, les);
    meld(f2, '');
  }
  $$('input[name="les"]', f2).forEach(function (r) { r.addEventListener('change', tekenLes); });

  f2.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f2);
    if (d.get('moment') === null || !lijst2[+d.get('moment')]) { meld(f2, 'Kies eerst een training.'); return; }
    meld(f2, '');
    concept.les = String(d.get('les'));
    concept.moment = lijst2[+d.get('moment')];
    var a = concept.account;
    $('[data-samenvatting]').innerHTML = [
      ['Wie', esc(a.naam) + ', ' + esc(a.ervaring.toLowerCase())],
      ['Training', esc(concept.les) + ' (proefles)'],
      ['Wanneer', datumTekst(concept.moment) + ', ' + concept.moment.van + ' tot ' + concept.moment.tot + ' uur'],
      ['Waar', esc(club.adres)],
      ['Kosten', '€80, gratis als je daarna een pakket neemt'],
      ['Bevestiging naar', esc(a.mail)]
    ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    toon(3);
  });

  f3.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f3.elements.akkoord.checked) { meld(f3, 'Vink het vakje aan, dan staat je proefles vast.'); return; }
    meld(f3, '');
    staat.boeking = { les: concept.les, moment: concept.moment, gemaakt: new Date().toISOString(), verplaatst: 0 };
    bewaar(staat);
    tekenKlaar('Gelukt. Je bevestiging is onderweg naar ' + staat.account.mail + '.');
  });

  $$('[data-terug]').forEach(function (k) { k.addEventListener('click', function () { toon(k.dataset.terug); }); });

  /* ---------- inloggen (voor wie al een proefles heeft) ---------- */
  var inlog = $('[data-inlog]');
  $('[data-inlogknop]').addEventListener('click', function () { inlog.hidden = !inlog.hidden; if (!inlog.hidden) $('#p-inlog').focus(); });
  $('[data-inlogstuur]').addEventListener('click', function () {
    var mail = $('#p-inlog').value.trim().toLowerCase(), m = $('[data-inlogmelding]');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { m.hidden = false; m.textContent = 'Vul het e-mailadres in waarmee je de proefles hebt gepland.'; return; }
    if (staat.account && staat.boeking && staat.account.mail.toLowerCase() === mail) { tekenKlaar('Welkom terug, ' + staat.account.naam + '.'); return; }
    m.hidden = false; m.textContent = 'Staat er een proefles op dit adres, dan krijg je binnen een minuut een inloglink in je mail.';
  });

  /* ---------- mijn proefles ---------- */
  function vervolg(vorm) {
    if (vorm === 'pt') return 'Eén op één train je vanaf <strong>€70 per sessie</strong> van 60 minuten, los of als bundel.';
    if (vorm === 'groep') return 'In een kleine groep train je één, twee of drie keer per week, als flex-abonnement of voor 24 of 52 weken.';
    return 'Je kunt verder in een kleine groep (één, twee of drie keer per week) of één op één (vanaf <strong>€70 per sessie</strong>).';
  }
  function mails(a, b) {
    var m = b.moment, wanneer = datumTekst(m), naam = esc(a.naam);
    return [
      { moment: 'Direct', onderwerp: 'Je proefles staat vast, ' + naam, tekst: '<p>Hoi ' + naam + ',</p><p>Je proefles ' + esc(klein(b.les)) + ' is op <strong>' + wanneer + ' om ' + m.van + ' uur</strong>, aan de ' + esc(club.adres) + '.</p><p>Neem sportkleding, schone binnenschoenen en een bidon mee. Handschoenen en bandages leen je van ons. Kom tien minuten eerder, dan laten we je de studio zien.</p><p class="mail-knoppen"><span>Zet in agenda</span><span>Verplaats</span><span>Annuleer</span></p><p>Tot dan,<br>Team One Man Can</p>' },
      { moment: '24 uur vooraf', onderwerp: 'Morgen sta je op de matten', tekst: '<p>Hoi ' + naam + ',</p><p>Morgen om ' + m.van + ' uur is je proefles ' + esc(klein(b.les)) + '. We rekenen op je.</p><p>Kun je toch niet? Verplaats of annuleer dan even, dan geven we je plek aan iemand anders.</p><p class="mail-knoppen"><span>Route</span><span>Verplaats</span></p>' },
      { moment: '2 uur vooraf', onderwerp: 'Tot straks, ' + naam, tekst: '<p>Over twee uur begint je proefles. Meld je bij binnenkomst bij je trainer, dan helpen we je op weg.</p><p class="mail-knoppen"><span>Route</span><span>App ons</span></p>' },
      { moment: 'De dag erna', onderwerp: 'Hoe was je eerste training?', tekst: '<p>Hoi ' + naam + ',</p><p>Goed dat je er was. Smaakt het naar meer? ' + vervolg(a.vorm) + '</p><p>Kies je een pakket, dan is je proefles gratis.</p><p class="mail-knoppen"><span>Kies je pakket</span><span>Stel een vraag</span></p>' }
    ];
  }

  function tekenKlaar(melding) {
    var a = staat.account, b = staat.boeking;
    if (!a || !b) { toon(1); return; }
    var m = b.moment, d = vanIso(m.iso), geweest = opTijd(m, m.tot).getTime() < Date.now();
    $('[data-k-weekdag]').textContent = DAGEN[d.getDay()];
    $('[data-k-dagnr]').textContent = d.getDate();
    $('[data-k-maand]').textContent = MAANDEN[d.getMonth()];
    $('[data-k-label]').textContent = geweest ? 'Je proefles is geweest' : 'Je proefles staat vast';
    var nu = new Date(), vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate()), dagen = Math.round((d - vandaag) / 864e5);
    var uur = +m.van.split('.')[0], deel = uur < 12 ? 'vanochtend' : uur < 18 ? 'vanmiddag' : 'vanavond';
    var tot = dagen === 0 ? 'Tot ' + deel : dagen === 1 ? 'Tot morgen' : 'Tot ' + DAGEN[d.getDay()];
    $('[data-k-titel]').textContent = geweest ? 'Smaakt het naar meer?' : tot + ', ' + a.naam;
    $('[data-k-tijd]').textContent = m.van + ' tot ' + m.tot + ' uur, ' + klein(b.les);
    $('[data-k-wie]').textContent = 'Voor jou, ' + a.ervaring.toLowerCase();
    $('[data-k-maillink]').href = 'mailto:' + club.mail + '?subject=' + encodeURIComponent('Vraag over mijn proefles op ' + datumTekst(m));
    $('[data-verplaats]').hidden = geweest; $('[data-annuleer]').hidden = geweest; $('[data-agenda]').hidden = geweest;
    $('[data-verplaatspaneel]').hidden = true;
    var km = $('[data-k-melding]');
    if (geweest) melding = 'Eén proefles per persoon. Verder trainen? App ons, dan kies je samen met je trainer een pakket.';
    km.hidden = !melding; km.textContent = melding || '';
    $('[data-mails]').innerHTML = mails(a, b).map(function (ml, i) {
      return '<li><details' + (i === 0 ? ' open' : '') + '><summary><span class="mail-moment">' + ml.moment + '</span><span class="mail-onderwerp">' + ml.onderwerp + '</span>' + ik('i-plus') + '</summary><div class="mail-tekst">' + ml.tekst + '</div></details></li>';
    }).join('');
    toon('klaar');
    knopBijwerken();
  }

  /* agenda: een echt .ics-bestand */
  $('[data-agenda]').addEventListener('click', function () {
    var b = staat.boeking; if (!b) return;
    var f = function (d) { return d.getFullYear() + twee(d.getMonth() + 1) + twee(d.getDate()) + 'T' + twee(d.getHours()) + twee(d.getMinutes()) + '00'; };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//One Man Can//Proefles//NL', 'BEGIN:VEVENT', 'UID:proefles-' + b.moment.iso + '@onemancan.nl', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(opTijd(b.moment, b.moment.van)), 'DTEND:' + f(opTijd(b.moment, b.moment.tot)), 'SUMMARY:Proefles ' + klein(b.les) + ' bij One Man Can', 'LOCATION:' + club.adres.replace(/,/g, '\\,'), 'DESCRIPTION:Neem sportkleding\\, schone binnenschoenen en een bidon mee. Kom tien minuten eerder. Vragen: ' + club.tel, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Proefles bij One Man Can', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'proefles-one-man-can.ics';
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* verplaatsen */
  var paneel = $('[data-verplaatspaneel]'), lijstV = [];
  $('[data-verplaats]').addEventListener('click', function () {
    paneel.hidden = !paneel.hidden;
    if (!paneel.hidden) lijstV = tekenMomenten($('[data-momenten-verplaats]'), 'nieuw', staat.boeking.moment, staat.boeking.les);
  });
  paneel.addEventListener('change', function (e) {
    if (e.target.name !== 'nieuw') return;
    var m = lijstV[+e.target.value];
    if (m.iso === staat.boeking.moment.iso) return;
    staat.boeking.moment = m; staat.boeking.verplaatst = (staat.boeking.verplaatst || 0) + 1; bewaar(staat);
    tekenKlaar('Verplaatst naar ' + datumTekst(m) + ' om ' + m.van + ' uur. Je krijgt een nieuwe bevestiging per mail.');
  });

  /* annuleren: daarna mag je opnieuw plannen */
  $('[data-annuleer]').addEventListener('click', function () {
    var k = this;
    if (k.dataset.zeker !== 'ja') { k.dataset.zeker = 'ja'; k.innerHTML = ik('i-kruis') + ' Zeker weten? Klik nog eens'; return; }
    k.dataset.zeker = ''; k.innerHTML = ik('i-kruis') + ' Annuleer';
    staat.boeking = null; bewaar(staat);
    concept.moment = null;
    $('#p-naam').value = staat.account.naam; $('#p-mail').value = staat.account.mail; $('#p-tel').value = staat.account.tel || '';
    toon(1);
    meld(f1, 'Je proefles is geannuleerd. Je kunt meteen een nieuw moment kiezen.');
    knopBijwerken();
  });

  /* alle proefles-knoppen op de pagina zeggen "Mijn proefles" zodra er een staat */
  function knopBijwerken() {
    var heeft = !!(staat.account && staat.boeking);
    document.querySelectorAll('[data-proefknop]').forEach(function (k) {
      k.textContent = heeft ? 'Mijn proefles' : (k.hasAttribute('data-kort') ? 'Proefles' : 'Plan je proefles');
    });
  }

  /* ---------- start ---------- */
  if (staat.account && staat.boeking) tekenKlaar('');
  else if (staat.account) {
    $('#p-naam').value = staat.account.naam || ''; $('#p-mail').value = staat.account.mail || ''; $('#p-tel').value = staat.account.tel || '';
  }
})();
