/* Sloep Varen Den Bosch: site-eigen gedrag. motion.js regelt reveals, header, menu en actiebalk. */
(function () {
  'use strict';
  var html = document.documentElement;
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia('(pointer: fine)').matches;
  var NUMMER = '31614031541';

  /* ---------- Melding voor pagina's die in het volledige ontwerp komen ---------- */
  var melding = document.querySelector('[data-melding]');
  var meldTekst = document.querySelector('[data-melding-tekst]');
  var meldTimer;
  document.querySelectorAll('[data-komt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      meldTekst.textContent = a.getAttribute('data-komt') + ' volgt in het volledige ontwerp.';
      melding.classList.add('toon');
      clearTimeout(meldTimer);
      meldTimer = setTimeout(function () { melding.classList.remove('toon'); }, 2800);
    });
  });

  var sluit = document.querySelector('[data-menusluit]');
  var menuknop = document.querySelector('[data-menuknop]');
  if (sluit && menuknop) sluit.addEventListener('click', function () { menuknop.click(); });

  /* ---------- Hero: het water beweegt (alleen desktop, niet bij verminderde beweging) ---------- */
  if (muis && !kalm && window.innerWidth > 860) html.classList.add('water');

  /* ---------- WhatsApp-widget ---------- */
  var widget = document.querySelector('[data-appwidget]');
  if (widget) {
    var knop = widget.querySelector('[data-appknop]');
    var dicht = widget.querySelector('[data-appsluit]');
    function zetOpen(open) { widget.classList.toggle('open', open); knop.setAttribute('aria-expanded', String(open)); }
    knop.addEventListener('click', function () { zetOpen(!widget.classList.contains('open')); });
    dicht.addEventListener('click', function () { zetOpen(false); knop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zetOpen(false); });
  }

  /* ---------- Planner: stuurwiel en prijs ---------- */
  var wiel = document.querySelector('[data-wiel]');
  var spaken = document.querySelector('[data-spaken]');
  if (spaken) {
    var s = '';
    for (var i = 0; i < 8; i++) {
      var hoek = i * 45;
      s += '<g transform="rotate(' + hoek + ' 200 200)">' +
        '<path d="M195 130 L196.5 60 L203.5 60 L205 130Z" fill="url(#hout)"/>' +
        '<rect x="193" y="18" width="14" height="44" rx="7" fill="url(#hout-2)"/>' +
        '<circle cx="200" cy="18" r="8" fill="url(#hout)"/>' +
        '<circle cx="200" cy="64" r="3.2" fill="url(#messing)"/></g>';
    }
    spaken.innerHTML = s;
  }
  var uren = 1.5, volw = document.getElementById('volw'), kind = document.getElementById('kind');
  var uurLabel = document.querySelector('[data-wiel-uren]');
  var totaal = document.querySelector('[data-totaal]');
  var ppLabel = document.querySelector('[data-pp]');
  var minimum = document.querySelector('[data-minimum]');
  var appLink = document.querySelector('[data-app-aanvraag]');
  var mailLink = document.querySelector('[data-mail-aanvraag]');
  var tijdKnoppen = [].slice.call(document.querySelectorAll('[data-tijdkeus] button'));
  var euro = function (n) { return '€ ' + n.toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  var uurTekst = function (u) { return String(u).replace('.', ',') + ' uur'; };
  function prijsPP(u) { return 20 + Math.floor(u - 1) * 15 + (u % 1 ? 8 : 0); }
  function getal(el, min) { var n = parseInt(el.value, 10); if (isNaN(n) || n < min) n = min; el.value = n; return n; }
  var wielStart = true;
  function reken() {
    if (!totaal) return;
    var a = getal(volw, 1), k = getal(kind, 0), pp = prijsPP(uren);
    var eenheden = a + k * 0.5, betaald = Math.max(eenheden, 8), tot = betaald * pp;
    totaal.textContent = euro(tot);
    ppLabel.textContent = euro(pp) + ' per volwassene' + (k ? ', ' + euro(pp / 2) + ' per kind' : '');
    minimum.hidden = eenheden >= 8;
    uurLabel.textContent = String(uren).replace('.', ',');
    wiel.setAttribute('aria-valuenow', uren);
    wiel.setAttribute('aria-valuetext', uurTekst(uren));
    if (!wielStart) wiel.style.setProperty('--draai', ((uren - 1) / 0.5 * 45) + 'deg');
    tijdKnoppen.forEach(function (b) { b.setAttribute('aria-pressed', String(parseFloat(b.getAttribute('data-u')) === uren)); });
    var tekst = 'Hoi! Ik wil graag een sloeptocht aanvragen: ' + uurTekst(uren) + ' varen met ' + a + (a === 1 ? ' volwassene' : ' volwassenen') +
      (k ? ' en ' + k + (k === 1 ? ' kind' : ' kinderen') : '') + '. Volgens de prijscalculator kost dat ' + euro(tot) + '. Op welke datum is er nog een sloep vrij?';
    appLink.href = 'https://wa.me/' + NUMMER + '?text=' + encodeURIComponent(tekst);
    mailLink.href = 'mailto:info@sloepvarendenbosch.nl?subject=' + encodeURIComponent('Aanvraag sloeptocht') + '&body=' + encodeURIComponent(tekst);
  }
  function zetUren(u) { uren = Math.min(4, Math.max(1, Math.round(u * 2) / 2)); reken(); }
  if (wiel) {
    wiel.style.setProperty('--draai', '-135deg');
    var ziet = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      wielStart = false; reken(); ziet.disconnect();
    }, { threshold: .4 });
    ziet.observe(wiel);
    setTimeout(function () { if (wielStart) { wielStart = false; reken(); } }, 4000);

    document.querySelector('[data-wiel-min]').addEventListener('click', function () { zetUren(uren - .5); });
    document.querySelector('[data-wiel-plus]').addEventListener('click', function () { zetUren(uren + .5); });
    tijdKnoppen.forEach(function (b) { b.addEventListener('click', function () { wielStart = false; zetUren(parseFloat(b.getAttribute('data-u'))); }); });
    wiel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); zetUren(uren + .5); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); zetUren(uren - .5); }
      if (e.key === 'Home') { e.preventDefault(); zetUren(1); }
      if (e.key === 'End') { e.preventDefault(); zetUren(4); }
    });
    /* slepen: draai het wiel, elke 45 graden is een half uur */
    var sleep = null;
    function hoekVan(e) { var r = wiel.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; }
    wiel.addEventListener('pointerdown', function (e) {
      wielStart = false;
      sleep = { hoek: hoekVan(e), start: (uren - 1) / 0.5 * 45, draai: 0 };
      wiel.setPointerCapture(e.pointerId); wiel.classList.add('sleept');
    });
    wiel.addEventListener('pointermove', function (e) {
      if (!sleep) return;
      var h = hoekVan(e), d = h - sleep.hoek;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      sleep.draai += d; sleep.hoek = h;
      var graden = Math.min(270, Math.max(0, sleep.start + sleep.draai));
      wiel.style.setProperty('--draai', graden + 'deg');
      var u = 1 + Math.round(graden / 45) * 0.5;
      if (u !== uren) { uren = u; var g = wiel.style.getPropertyValue('--draai'); reken(); wiel.style.setProperty('--draai', g); }
    });
    function los() { if (!sleep) return; sleep = null; wiel.classList.remove('sleept'); reken(); }
    wiel.addEventListener('pointerup', los);
    wiel.addEventListener('pointercancel', los);
    document.querySelectorAll('[data-teller]').forEach(function (b) {
      b.addEventListener('click', function () {
        var veld = document.getElementById(b.getAttribute('data-teller'));
        veld.value = (parseInt(veld.value, 10) || 0) + parseInt(b.getAttribute('data-stap'), 10);
        reken();
      });
    });
    [volw, kind].forEach(function (v) { v.addEventListener('input', reken); v.addEventListener('change', reken); });
    reken();
  }

  /* ---------- Carrousels ---------- */
  function schuifRij(rij, richting) {
    var kaart = rij.firstElementChild;
    rij.scrollBy({ left: richting * (kaart.getBoundingClientRect().width + 20), behavior: kalm ? 'auto' : 'smooth' });
  }
  var revRij = document.querySelector('[data-carrousel]');
  var vorige = document.querySelector('[data-vorige]'), volgende = document.querySelector('[data-volgende]');
  if (revRij && vorige) vorige.addEventListener('click', function () { schuifRij(revRij, -1); });
  if (revRij && volgende) volgende.addEventListener('click', function () { schuifRij(revRij, 1); });
  var arrRij = document.querySelector('[data-arr-rij]');
  document.querySelectorAll('[data-arr]').forEach(function (b) {
    b.addEventListener('click', function () { schuifRij(arrRij, parseInt(b.getAttribute('data-arr'), 10)); });
  });
})();
