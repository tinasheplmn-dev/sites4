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
  /* Engelse homepage (en/index.html): zelfde planner, teksten in het Engels */
  var EN = document.documentElement.lang === 'en';
  var T = function (nl, en) { return EN ? en : nl; };
  var PAD = EN ? '../' : '';
  var DAGEN = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var KORT = EN ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var MAANDEN = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var LES_EN = { 'Boksen': 'Boxing', 'Kickboksen': 'Kickboxing', 'Kracht & conditie': 'Strength & conditioning' };
  var ERVARING_EN = { 'Nog geen ervaring': 'No experience yet', 'Een beetje ervaring': 'A little experience', 'Veel ervaring': 'Lots of experience' };
  var lesNaam = function (les) { return EN ? (LES_EN[les] || les) : les; };
  var ervaringNaam = function (e) { return EN ? (ERVARING_EN[e] || e) : e; };
  var club = planner.dataset;

  var $ = function (s, el) { return (el || planner).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || planner).querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var twee = function (n) { return (n < 10 ? '0' : '') + n; };
  var ik = function (id) { return '<svg class="icoon" aria-hidden="true"><use href="' + PAD + 'assets/iconen.svg#' + id + '"/></svg>'; };
  var klein = function (les) { les = lesNaam(les); return les === 'MMA' ? les : les.toLowerCase(); };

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
  function datumTekst(m) { var d = vanIso(m.iso); return EN ? DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()] : DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function opTijd(m, t) { var d = vanIso(m.iso), v = t.split('.'); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v[0], +v[1]); }

  function tekenMomenten(doel, naam, gekozen, les) {
    var lijst = momenten(les);
    if (!lijst.length) { doel.innerHTML = '<p class="planner-melding">' + T('Voor ' + esc(klein(les)) + ' staat de komende twee weken geen training gepland. App of bel ons, dan zoeken we samen een moment.', 'There is no ' + esc(klein(les)) + ' session in the next two weeks. Message or call us and we will find a time together.') + '</p>'; return lijst; }
    doel.innerHTML = lijst.map(function (m, i) {
      var wanneer = m.over === 0 ? T('Vandaag', 'Today') : m.over === 1 ? T('Morgen', 'Tomorrow') : KORT[m.dag].charAt(0).toUpperCase() + KORT[m.dag].slice(1);
      var aan = gekozen && gekozen.iso === m.iso;
      return '<label class="moment"><input type="radio" name="' + naam + '" value="' + i + '"' + (aan ? ' checked' : '') + '>' +
        '<span><span class="moment-dag">' + wanneer + '</span><strong class="moment-nr">' + m.nr + ' ' + MAANDEN[m.maand].slice(0, 3) + '</strong><span class="moment-tijd">' + T(m.van + '–' + m.tot + ' uur', m.van.replace('.', ':') + '–' + m.tot.replace('.', ':')) + '</span></span></label>';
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
    if (!naam) { meld(f1, T('Vul je voornaam in, dan weet je trainer wie er komt.', 'Please fill in your first name, so your trainer knows who is coming.')); $('#p-naam').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { meld(f1, T('Vul een geldig e-mailadres in. Daar sturen we je bevestiging naartoe.', 'Please enter a valid email address. That is where we send your confirmation.')); $('#p-mail').focus(); return; }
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
    var en = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + T(' en ', ' and ') + a[a.length - 1] : a[0]; };
    var delen = volgorde.map(function (v) { return en(perTijd[v]) + T(' om ' + v + ' uur', ' at ' + v.replace('.', ':')); });
    return delen.length ? T(les + ' is op ', lesNaam(les) + ' is on ') + en(delen) + '.' : '';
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
    if (d.get('moment') === null || !lijst2[+d.get('moment')]) { meld(f2, T('Kies eerst een training.', 'Please choose a session first.')); return; }
    meld(f2, '');
    concept.les = String(d.get('les'));
    concept.moment = lijst2[+d.get('moment')];
    var a = concept.account;
    $('[data-samenvatting]').innerHTML = [
      [T('Wie', 'Who'), esc(a.naam) + ', ' + esc(ervaringNaam(a.ervaring).toLowerCase())],
      ['Training', esc(lesNaam(concept.les)) + T(' (proefles)', ' (trial class)')],
      [T('Wanneer', 'When'), datumTekst(concept.moment) + ', ' + T(concept.moment.van + ' tot ' + concept.moment.tot + ' uur', concept.moment.van.replace('.', ':') + ' to ' + concept.moment.tot.replace('.', ':'))],
      [T('Waar', 'Where'), esc(club.adres)],
      [T('Kosten', 'Cost'), T('€80, gratis als je daarna een pakket neemt', '€80, free if you then sign up for a package')],
      [T('Bevestiging naar', 'Confirmation to'), esc(a.mail)]
    ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    toon(3);
  });

  f3.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f3.elements.akkoord.checked) { meld(f3, T('Vink het vakje aan, dan staat je proefles vast.', 'Tick the box to confirm your trial class.')); return; }
    meld(f3, '');
    staat.boeking = { les: concept.les, moment: concept.moment, gemaakt: new Date().toISOString(), verplaatst: 0 };
    bewaar(staat);
    tekenKlaar(T('Gelukt. Je bevestiging is onderweg naar ', 'Done. Your confirmation is on its way to ') + staat.account.mail + '.');
  });

  $$('[data-terug]').forEach(function (k) { k.addEventListener('click', function () { toon(k.dataset.terug); }); });

  /* ---------- inloggen (voor wie al een proefles heeft) ---------- */
  var inlog = $('[data-inlog]');
  $('[data-inlogknop]').addEventListener('click', function () { inlog.hidden = !inlog.hidden; if (!inlog.hidden) $('#p-inlog').focus(); });
  $('[data-inlogstuur]').addEventListener('click', function () {
    var mail = $('#p-inlog').value.trim().toLowerCase(), m = $('[data-inlogmelding]');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { m.hidden = false; m.textContent = T('Vul het e-mailadres in waarmee je de proefles hebt gepland.', 'Enter the email address you used to book your trial class.'); return; }
    if (staat.account && staat.boeking && staat.account.mail.toLowerCase() === mail) { tekenKlaar(T('Welkom terug, ', 'Welcome back, ') + staat.account.naam + '.'); return; }
    m.hidden = false; m.textContent = T('Staat er een proefles op dit adres, dan krijg je binnen een minuut een inloglink in je mail.', 'If there is a trial class booked with this address, you will receive a login link by email within a minute.');
  });

  /* ---------- mijn proefles ---------- */
  function vervolg(vorm) {
    if (vorm === 'pt') return T('Eén op één train je vanaf <strong>€70 per sessie</strong> van 60 minuten, los of als bundel.', 'One-to-one training starts from <strong>€70 per session</strong> of 60 minutes, single or as a bundle.');
    if (vorm === 'groep') return T('In een kleine groep train je één, twee of drie keer per week, als flex-abonnement of voor 24 of 52 weken.', 'In a small group you train once, twice or three times a week, on a flex membership or for 24 or 52 weeks.');
    return T('Je kunt verder in een kleine groep (één, twee of drie keer per week) of één op één (vanaf <strong>€70 per sessie</strong>).', 'You can continue in a small group (once, twice or three times a week) or one-to-one (from <strong>€70 per session</strong>).');
  }
  function mails(a, b) {
    var m = b.moment, wanneer = datumTekst(m), naam = esc(a.naam);
    if (EN) return [
      { moment: 'Right away', onderwerp: 'Your trial class is booked, ' + naam, tekst: '<p>Hi ' + naam + ',</p><p>Your ' + esc(klein(b.les)) + ' trial class is on <strong>' + wanneer + ' at ' + m.van.replace('.', ':') + '</strong>, at ' + esc(club.adres) + '.</p><p>Bring sportswear, clean indoor shoes and a water bottle. You can borrow gloves and wraps from us. Come ten minutes early and we will show you around the studio.</p><p class="mail-knoppen"><span>Add to calendar</span><span>Reschedule</span><span>Cancel</span></p><p>See you then,<br>Team One Man Can</p>' },
      { moment: '24 hours before', onderwerp: 'Tomorrow you are on the mats', tekst: '<p>Hi ' + naam + ',</p><p>Tomorrow at ' + m.van.replace('.', ':') + ' is your ' + esc(klein(b.les)) + ' trial class. We are counting on you.</p><p>Can\'t make it after all? Please reschedule or cancel, so we can give your spot to someone else.</p><p class="mail-knoppen"><span>Directions</span><span>Reschedule</span></p>' },
      { moment: '2 hours before', onderwerp: 'See you soon, ' + naam, tekst: '<p>Your trial class starts in two hours. Report to your trainer when you arrive and we will get you started.</p><p class="mail-knoppen"><span>Directions</span><span>Message us</span></p>' },
      { moment: 'The day after', onderwerp: 'How was your first session?', tekst: '<p>Hi ' + naam + ',</p><p>Great to have you with us. Hungry for more? ' + vervolg(a.vorm) + '</p><p>If you choose a package, your trial class is free.</p><p class="mail-knoppen"><span>Choose your package</span><span>Ask a question</span></p>' }
    ];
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
    $('[data-k-label]').textContent = geweest ? T('Je proefles is geweest', 'Your trial class has taken place') : T('Je proefles staat vast', 'Your trial class is booked');
    var nu = new Date(), vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate()), dagen = Math.round((d - vandaag) / 864e5);
    var uur = +m.van.split('.')[0], deel = uur < 12 ? T('vanochtend', 'this morning') : uur < 18 ? T('vanmiddag', 'this afternoon') : T('vanavond', 'this evening');
    var tot = dagen === 0 ? T('Tot ', 'See you ') + deel : dagen === 1 ? T('Tot morgen', 'See you tomorrow') : T('Tot ', 'See you on ') + DAGEN[d.getDay()];
    $('[data-k-titel]').textContent = geweest ? T('Smaakt het naar meer?', 'Hungry for more?') : tot + ', ' + a.naam;
    $('[data-k-tijd]').textContent = T(m.van + ' tot ' + m.tot + ' uur, ', m.van.replace('.', ':') + ' to ' + m.tot.replace('.', ':') + ', ') + klein(b.les);
    $('[data-k-wie]').textContent = T('Voor jou, ', 'For you, ') + ervaringNaam(a.ervaring).toLowerCase();
    $('[data-k-maillink]').href = 'mailto:' + club.mail + '?subject=' + encodeURIComponent(T('Vraag over mijn proefles op ', 'Question about my trial class on ') + datumTekst(m));
    $('[data-verplaats]').hidden = geweest; $('[data-annuleer]').hidden = geweest; $('[data-agenda]').hidden = geweest;
    $('[data-verplaatspaneel]').hidden = true;
    var km = $('[data-k-melding]');
    if (geweest) melding = T('Eén proefles per persoon. Verder trainen? App ons, dan kies je samen met je trainer een pakket.', 'One trial class per person. Want to keep training? Message us and choose a package together with your trainer.');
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
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//One Man Can//Proefles//NL', 'BEGIN:VEVENT', 'UID:proefles-' + b.moment.iso + '@onemancan.nl', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(opTijd(b.moment, b.moment.van)), 'DTEND:' + f(opTijd(b.moment, b.moment.tot)), T('SUMMARY:Proefles ' + klein(b.les) + ' bij One Man Can', 'SUMMARY:' + lesNaam(b.les) + ' trial class at One Man Can'), 'LOCATION:' + club.adres.replace(/,/g, '\\,'), T('DESCRIPTION:Neem sportkleding\\, schone binnenschoenen en een bidon mee. Kom tien minuten eerder. Vragen: ', 'DESCRIPTION:Bring sportswear\\, clean indoor shoes and a water bottle. Come ten minutes early. Questions: ') + club.tel, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', T('DESCRIPTION:Proefles bij One Man Can', 'DESCRIPTION:Trial class at One Man Can'), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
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
    tekenKlaar(T('Verplaatst naar ' + datumTekst(m) + ' om ' + m.van + ' uur. Je krijgt een nieuwe bevestiging per mail.', 'Moved to ' + datumTekst(m) + ' at ' + m.van.replace('.', ':') + '. You will receive a new confirmation by email.'));
  });

  /* annuleren: daarna mag je opnieuw plannen */
  $('[data-annuleer]').addEventListener('click', function () {
    var k = this;
    if (k.dataset.zeker !== 'ja') { k.dataset.zeker = 'ja'; k.innerHTML = ik('i-kruis') + T(' Zeker weten? Klik nog eens', ' Are you sure? Click again'); return; }
    k.dataset.zeker = ''; k.innerHTML = ik('i-kruis') + T(' Annuleer', ' Cancel');
    staat.boeking = null; bewaar(staat);
    concept.moment = null;
    $('#p-naam').value = staat.account.naam; $('#p-mail').value = staat.account.mail; $('#p-tel').value = staat.account.tel || '';
    toon(1);
    meld(f1, T('Je proefles is geannuleerd. Je kunt meteen een nieuw moment kiezen.', 'Your trial class has been cancelled. You can choose a new time straight away.'));
    knopBijwerken();
  });

  /* alle proefles-knoppen op de pagina zeggen "Mijn proefles" zodra er een staat */
  function knopBijwerken() {
    var heeft = !!(staat.account && staat.boeking);
    document.querySelectorAll('[data-proefknop]').forEach(function (k) {
      k.textContent = heeft ? T('Mijn proefles', 'My trial class') : (k.hasAttribute('data-kort') ? T('Proefles', 'Trial class') : T('Plan je proefles', 'Book your trial class'));
    });
  }

  /* ---------- start ---------- */
  if (staat.account && staat.boeking) tekenKlaar('');
  else if (staat.account) {
    $('#p-naam').value = staat.account.naam || ''; $('#p-mail').value = staat.account.mail || ''; $('#p-tel').value = staat.account.tel || '';
  }
})();
