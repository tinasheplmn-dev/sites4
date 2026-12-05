/* Trumpi: site-eigen gedrag. motion.js doet reveals, menu, header en actiebalk. */
(function () {
  'use strict';
  var AGENDA = 'https://trumpigolfacademy.proagenda.com/#academy';
  var WA = 'https://wa.me/31620450591?text=';

  /* ---------- planner: wat, met hoeveel, wanneer ---------- */
  var AANBOD = {
    cursus: { naam: 'Cursus HCP 54', min: 1, max: 20, pp: function () { return 395; }, uitleg: 'p.p., hele dag, alles inbegrepen', route: 'wa' },
    prive50: { naam: 'Privéles 50 minuten', min: 1, max: 5, pp: function (n) { return [0, 75, 40, 30, 25, 22][n]; }, uitleg: '', route: 'agenda' },
    prive30: { naam: 'Privéles half uur', min: 1, max: 1, pp: function () { return 40; }, uitleg: '1 persoon, 30 minuten', route: 'agenda' },
    groep: { naam: 'Groepslessen 5+1', min: 1, max: 6, pp: function () { return 100; }, uitleg: 'p.p., 6 lessen, de zesde cadeau', route: 'agenda' },
    rit5: { naam: '5-rittenkaart groepsles', min: 1, max: 6, pp: function () { return 100; }, uitleg: 'p.p., 5 losse groepslessen', route: 'agenda' },
    rit10: { naam: '10-rittenkaart groepsles', min: 1, max: 6, pp: function () { return 175; }, uitleg: 'p.p., 10 losse groepslessen', route: 'agenda' },
    exp1: { naam: 'Golf Experience 1 uur', min: 7, max: 60, pp: function () { return 20; }, uitleg: 'p.p., vanaf 7 personen', route: 'wa' },
    exp2: { naam: 'Golf Experience 2 uur', min: 7, max: 60, pp: function () { return 35; }, uitleg: 'p.p., vanaf 7 personen', route: 'wa' },
    exp3: { naam: 'Golf Experience 3 uur', min: 7, max: 60, pp: function () { return 50; }, uitleg: 'p.p., vanaf 7 personen, met Par 3-baan', route: 'wa' },
    vip: { naam: 'VIP Golf Arrangement', min: 4, max: 4, pp: function () { return 245; }, uitleg: 'p.p., met 4 personen', route: 'wa' }
  };
  function euro(x) { return '€ ' + (Math.round(x * 100) / 100).toFixed(2).replace('.', ',').replace(',00', ''); }
  document.querySelectorAll('[data-planner]').forEach(function (pl) {
    var keuze = pl.querySelector('select');
    var datum = pl.querySelector('input[type="date"]');
    var min = pl.querySelector('[data-min]'), plus = pl.querySelector('[data-plus]');
    var aantal = pl.querySelector('[data-aantal]'), prijs = pl.querySelector('[data-prijs]'), uitleg = pl.querySelector('[data-uitleg]');
    var knop = pl.querySelector('[data-actie]'), knopTekst = knop.querySelector('span');
    var n = 1;
    if (datum) {
      var d = new Date(); d.setDate(d.getDate() + 1);
      datum.min = d.toISOString().slice(0, 10);
    }
    function teken() {
      var a = AANBOD[keuze.value]; if (!a) return;
      n = Math.max(a.min, Math.min(a.max, n));
      aantal.value = aantal.textContent = n;
      min.disabled = n <= a.min; plus.disabled = n >= a.max;
      var pp = a.pp(n);
      prijs.value = prijs.textContent = euro(pp * n);
      uitleg.textContent = (keuze.value === 'prive50') ? (n === 1 ? '1 persoon, 50 minuten' : euro(pp) + ' p.p., 50 minuten') : euro(pp) + ' ' + a.uitleg;
      if (a.route === 'agenda') {
        knop.href = AGENDA; knopTekst.textContent = 'Kies je tijd';
      } else {
        var wanneer = datum && datum.value ? ' op of rond ' + new Date(datum.value).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
        knop.href = WA + encodeURIComponent('Hoi Claudia, ik wil graag ' + a.naam + ' plannen voor ' + n + (n === 1 ? ' persoon' : ' personen') + wanneer + '. Kan dat?');
        knopTekst.textContent = 'Plan via WhatsApp';
      }
    }
    keuze.addEventListener('change', teken);
    if (datum) datum.addEventListener('change', teken);
    min.addEventListener('click', function () { n--; teken(); });
    plus.addEventListener('click', function () { n++; teken(); });
    teken();
  });

  /* ---------- de cursusdag: bal langs de hole, lijn langs de tijdlijn ---------- */
  var dag = document.querySelector('[data-dag]');
  if (dag) {
    var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pad = dag.querySelector('.lijn-ref');
    var bal = dag.querySelector('.bal');
    var lengte = pad ? pad.getTotalLength() : 0;
    var stand = function () {
      var r = dag.getBoundingClientRect(), h = window.innerHeight;
      var p = kalm ? 1 : Math.max(0, Math.min(1, (h * .55 - r.top) / (r.height - h * .35)));
      dag.style.setProperty('--teken', p.toFixed(3));
      if (pad && bal) {
        var pt = pad.getPointAtLength(lengte * p);
        bal.setAttribute('cx', pt.x.toFixed(1)); bal.setAttribute('cy', pt.y.toFixed(1));
      }
    };
    var bezig = false;
    window.addEventListener('scroll', function () { if (bezig) return; bezig = true; requestAnimationFrame(function () { bezig = false; stand(); }); }, { passive: true });
    window.addEventListener('resize', stand);
    stand();
  }

  /* ---------- carrousel-pijlen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (blok) {
    var rij = blok.querySelector('.rij-carrousel');
    blok.querySelectorAll('[data-schuif]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = rij.firstElementChild;
        rij.scrollBy({ left: (k ? k.getBoundingClientRect().width + 16 : 300) * Number(b.getAttribute('data-schuif')), behavior: 'smooth' });
      });
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var wa = document.querySelector('[data-wa]');
  if (wa) {
    var wk = wa.querySelector('.wa-knop'), kaart = wa.querySelector('.wa-kaart');
    var zet = function (open) { kaart.hidden = !open; wk.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    wk.addEventListener('click', function () { zet(kaart.hidden); });
    wa.querySelector('.wa-sluit').addEventListener('click', function () { zet(false); wk.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !kaart.hidden) zet(false); });
  }
  var actie = document.querySelector('[data-mobielcta]');
  if (actie && 'MutationObserver' in window) {
    new MutationObserver(function () { document.body.classList.toggle('actie-aan', actie.classList.contains('zichtbaar')); })
      .observe(actie, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- YouTube pas laden na een klik ---------- */
  document.querySelectorAll('[data-yt]').forEach(function (v) {
    var b = v.querySelector('button');
    if (!b) return;
    b.addEventListener('click', function () {
      v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.getAttribute('data-yt') + '?autoplay=1" title="' + (v.getAttribute('data-titel') || 'Video') + '" allow="autoplay; encrypted-media" allowfullscreen></iframe>';
    });
  });

  /* ---------- lange lijsten op mobiel inklappen (fail-open) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('[data-mobiel-dicht]').forEach(function (d) { d.removeAttribute('open'); });
  }
})();
