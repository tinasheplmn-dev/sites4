/* Schepenkring: site-eigen interactie. Alles fail-open: zonder dit script
   werkt elke link, staat elk formulier er en is het hele aanbod zichtbaar. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var smal = window.matchMedia('(max-width: 640px)');
  var icoon = function (id) { return '<svg class="ico" aria-hidden="true"><use href="assets/iconen.svg#i-' + id + '"/></svg>'; };

  /* ---------- header ---------- */
  var kop = $('[data-kop]');
  if (kop) {
    var zet = function () { kop.classList.toggle('gescrold', window.scrollY > 8); };
    window.addEventListener('scroll', zet, { passive: true }); zet();
  }

  /* ---------- mobiel menu ---------- */
  var menuKnop = $('.menu-knop'), menu = $('#mobiel-menu');
  if (menuKnop && menu) {
    var sluitKnop = $('.sluit', menu);
    var open = function (aan) {
      menu.classList.toggle('open', aan);
      menuKnop.setAttribute('aria-expanded', String(aan));
      document.body.style.overflow = aan ? 'hidden' : '';
      if (aan) sluitKnop.focus(); else menuKnop.focus();
    };
    menuKnop.addEventListener('click', function () { open(true); });
    sluitKnop.addEventListener('click', function () { open(false); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { open(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) open(false); });
  }

  /* ---------- hero-film: kies de lichte variant op mobiel, niets bij minder beweging ---------- */
  var heroVideo = $('[data-hero-video]');
  if (heroVideo && !kalm) {
    var bron = smal.matches ? heroVideo.getAttribute('data-src-mobiel') : heroVideo.getAttribute('data-src');
    heroVideo.src = bron;
    heroVideo.preload = 'auto';
    var speel = function () { var p = heroVideo.play(); if (p && p.catch) p.catch(function () {}); };
    heroVideo.addEventListener('canplay', speel, { once: true });
    speel();
    document.addEventListener('visibilitychange', function () { if (document.hidden) heroVideo.pause(); else speel(); });
  }

  /* ---------- film met geluid in een modaal venster ---------- */
  $$('[data-film]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var m = document.createElement('div');
      m.className = 'filmmodaal';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-label', 'Film van Schepenkring');
      m.innerHTML = '<button class="sluit" type="button" aria-label="Film sluiten">' + icoon('sluit') + '</button><video src="assets/video/schepenkring-film.mp4" controls autoplay playsinline poster="assets/img/bouke-portret.webp"></video>';
      document.body.appendChild(m);
      document.body.style.overflow = 'hidden';
      var dicht = function () { m.remove(); document.body.style.overflow = ''; knop.focus(); document.removeEventListener('keydown', esc); };
      var esc = function (e) { if (e.key === 'Escape') dicht(); };
      $('.sluit', m).addEventListener('click', dicht);
      m.addEventListener('click', function (e) { if (e.target === m) dicht(); });
      document.addEventListener('keydown', esc);
      $('.sluit', m).focus();
    });
  });

  /* ---------- snelzoeker in de hero: live telling ---------- */
  var snel = $('[data-snelzoek]');
  if (snel && window.SK_DATA) {
    var data = window.SK_DATA;
    var telling = $('[data-telling]', snel);
    var tel = function () {
      var c = (snel.querySelector('input[name="cat"]:checked') || {}).value || '';
      var v = snel.querySelector('select[name="vest"]').value;
      var vi = v ? data.v.indexOf(v) : -1;
      var n = data.b.filter(function (b) { return (!c || b[0] === c[0]) && (vi < 0 || b[1] === vi); }).length;
      telling.textContent = n;
    };
    snel.addEventListener('change', tel);
    snel.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = (snel.querySelector('input[name="cat"]:checked') || {}).value || '';
      var v = snel.querySelector('select[name="vest"]').value;
      var q = [];
      if (c) q.push('cat=' + c);
      if (v) q.push('vest=' + v);
      location.href = 'aanbod.html' + (q.length ? '?' + q.join('&') : '');
    });
    tel();
  }

  /* ---------- zeekaart: licht en lijst lichten samen op ---------- */
  var kaart = $('[data-kaart]');
  if (kaart) {
    var licht = function (key, aan) {
      $$('[data-haven="' + key + '"]').forEach(function (h) { h.classList.toggle('actief', aan); });
      $$('[data-haven-link="' + key + '"]').forEach(function (h) { h.classList.toggle('actief', aan); });
    };
    $$('[data-haven], [data-haven-link]').forEach(function (el) {
      var key = el.getAttribute('data-haven') || el.getAttribute('data-haven-link');
      el.addEventListener('mouseenter', function () { licht(key, true); });
      el.addEventListener('mouseleave', function () { licht(key, false); });
      el.addEventListener('focus', function () { licht(key, true); });
      el.addEventListener('blur', function () { licht(key, false); });
    });
  }

  /* ---------- rail met pijlen ---------- */
  var baan = $('[data-rail-baan]');
  $$('[data-rail]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!baan) return;
      var kaartje = baan.firstElementChild;
      var stap = kaartje ? kaartje.getBoundingClientRect().width + 22 : 300;
      baan.scrollBy({ left: stap * Number(b.getAttribute('data-rail')), behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- reviews: filter en meer tonen ---------- */
  var rv = $('[data-reviews]');
  if (rv) {
    var allesZien = false;
    var toon = function (soort) {
      $$('.review', rv).forEach(function (r) {
        var past = !soort || r.getAttribute('data-soort') === soort;
        var extra = r.hasAttribute('data-extra');
        r.hidden = !past || (extra && !allesZien && !soort);
      });
    };
    $$('.review-tabs button', rv).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.review-tabs button', rv).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        toon(b.getAttribute('data-soort'));
      });
    });
    var meer = $('[data-meer-reviews]', rv);
    if (meer) meer.addEventListener('click', function () { allesZien = true; meer.hidden = true; var a = $('.review-tabs [aria-pressed="true"]', rv); toon(a ? a.getAttribute('data-soort') : ''); });
    toon('');
  }

  /* ---------- aanbod: filteren, sorteren, URL bijhouden ---------- */
  var aanbod = $('[data-aanbod]');
  if (aanbod) {
    var form = $('[data-filters]', aanbod);
    var raster = $('[data-raster]', aanbod);
    var kaarten = $$('.boot', raster);
    var leeg = $('[data-leeg]', aanbod);
    var sorteer = $('[data-sort]', aanbod);
    var actief = $('[data-actief]', aanbod);
    var VK = { lelystad: 'Lelystad', heeg: 'Heeg', randmeren: 'Randmeren', gelderland: 'Gelderland', roermond: 'Roermond', dordrecht: 'Dordrecht', kortgene: 'Kortgene' };
    var CN = { motor: 'Motorjachten', zeil: 'Zeiljachten', speed: 'Speedboten' };
    var waarden = function (naam) { return $$('input[name="' + naam + '"]:checked', form).map(function (i) { return i.value; }); };
    var getal = function (naam) { var v = form.elements[naam].value; return v === '' ? null : Number(v); };

    var lees = function () {
      var p = new URLSearchParams(location.search);
      ['cat', 'vest', 'mat', 'status'].forEach(function (n) {
        var w = p.getAll(n).join(',').split(',').filter(Boolean);
        $$('input[name="' + n + '"]', form).forEach(function (i) { i.checked = w.indexOf(i.value) > -1; });
      });
      ['q', 'prijs_van', 'prijs_tot', 'len_van', 'len_tot', 'jaar_van', 'jaar_tot'].forEach(function (n) { if (p.get(n)) form.elements[n].value = p.get(n); });
      if (p.get('sort')) sorteer.value = p.get('sort');
    };
    var schrijf = function () {
      var p = new URLSearchParams();
      ['cat', 'vest', 'mat', 'status'].forEach(function (n) { var w = waarden(n); if (w.length) p.set(n, w.join(',')); });
      ['q', 'prijs_van', 'prijs_tot', 'len_van', 'len_tot', 'jaar_van', 'jaar_tot'].forEach(function (n) { var v = form.elements[n].value.trim(); if (v) p.set(n, v); });
      if (sorteer.value !== 'nieuw') p.set('sort', sorteer.value);
      var s = p.toString();
      history.replaceState(null, '', s ? '?' + s : location.pathname);
    };
    var pas = function () {
      var cat = waarden('cat'), vest = waarden('vest').map(function (k) { return VK[k]; }), mat = waarden('mat'), st = waarden('status');
      var q = form.elements.q.value.trim().toLowerCase();
      var pv = getal('prijs_van'), pt = getal('prijs_tot'), lv = getal('len_van'), lt = getal('len_tot'), jv = getal('jaar_van'), jt = getal('jaar_tot');
      var n = 0;
      kaarten.forEach(function (k) {
        var d = k.dataset, prijs = d.prijs ? Number(d.prijs) : null, len = d.len ? Number(d.len) : null, jaar = d.jaar ? Number(d.jaar) : null;
        var ok = true;
        if (d.status === 'onder bod' && st.indexOf('zonder-bod') > -1) ok = false;
        if (d.status === 'verkocht' && st.indexOf('verkocht') < 0) ok = false;
        if (cat.length && cat.indexOf(d.cat) < 0) ok = false;
        if (vest.length && vest.indexOf(d.vest) < 0) ok = false;
        if (mat.length && mat.indexOf(d.mat) < 0) ok = false;
        if (q && d.naam.indexOf(q) < 0) ok = false;
        if ((pv != null || pt != null) && (prijs == null || (pv != null && prijs < pv) || (pt != null && prijs > pt))) ok = false;
        if (lv != null && (len == null || len < lv)) ok = false;
        if (lt != null && (len == null || len > lt)) ok = false;
        if (jv != null && (jaar == null || jaar < jv)) ok = false;
        if (jt != null && (jaar == null || jaar > jt)) ok = false;
        k.hidden = !ok; if (ok) n++;
      });
      $$('[data-telling]').forEach(function (t) { t.textContent = n; });
      leeg.hidden = n > 0;
      /* sorteren */
      var s = sorteer.value;
      var num = function (k, a) { var v = k.dataset[a]; return v === '' ? null : Number(v); };
      var lijst = kaarten.slice().sort(function (a, b) {
        if (s === 'nieuw') return num(a, 'volg') - num(b, 'volg');
        if (s === 'merk') return a.dataset.naam.localeCompare(b.dataset.naam, 'nl');
        var veld = s.split('-')[0], richting = s.split('-')[1] === 'op' ? 1 : -1;
        var x = num(a, veld), y = num(b, veld);
        if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
        return (x - y) * richting;
      });
      lijst.forEach(function (k) { raster.appendChild(k); });
      /* actieve filters als chips */
      var chips = [];
      cat.forEach(function (c) { chips.push(['cat', c, CN[c]]); });
      waarden('vest').forEach(function (v) { chips.push(['vest', v, VK[v]]); });
      mat.forEach(function (m) { chips.push(['mat', m, m]); });
      if (q) chips.push(['q', '', '"' + form.elements.q.value.trim() + '"']);
      actief.innerHTML = chips.map(function (c) { return '<button type="button" data-weg="' + c[0] + '" data-waarde="' + c[1] + '">' + c[2] + icoon('sluit') + '</button>'; }).join('');
      schrijf();
    };
    actief.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var naam = b.getAttribute('data-weg');
      if (naam === 'q') form.elements.q.value = '';
      else { var i = form.querySelector('input[name="' + naam + '"][value="' + b.getAttribute('data-waarde') + '"]'); if (i) i.checked = false; }
      pas();
    });
    form.addEventListener('input', pas);
    form.addEventListener('change', pas);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    sorteer.addEventListener('change', pas);
    $$('[data-wis]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); form.reset(); sorteer.value = 'nieuw'; pas(); }); });
    /* filters als paneel op mobiel */
    var openKnop = $('[data-filters-open]');
    var zetPaneel = function (aan) { form.classList.toggle('open', aan); if (openKnop) openKnop.setAttribute('aria-expanded', String(aan)); document.body.style.overflow = aan ? 'hidden' : ''; };
    if (openKnop) openKnop.addEventListener('click', function () { zetPaneel(true); });
    $$('[data-filters-sluit]', form).forEach(function (b) { b.addEventListener('click', function () { zetPaneel(false); }); });
    lees(); pas();
  }

  /* ---------- galerij met lichtbak ---------- */
  var galerij = $('[data-galerij]');
  var lijstEl = $('[data-fotolijst]');
  if (galerij && lijstEl) {
    var fotos = JSON.parse(lijstEl.textContent);
    var bak = null, nu = 0;
    var toonFoto = function () { $('img', bak).src = fotos[nu]; $('.teller', bak).textContent = (nu + 1) + ' van ' + fotos.length; };
    var sluit = function () { if (bak) { bak.remove(); bak = null; document.body.style.overflow = ''; } };
    var opent = function (i) {
      nu = i;
      bak = document.createElement('div');
      bak.className = 'lightbox'; bak.setAttribute('role', 'dialog'); bak.setAttribute('aria-modal', 'true'); bak.setAttribute('aria-label', 'Foto\'s');
      bak.innerHTML = '<button type="button" data-stap="-1" aria-label="Vorige foto">' + icoon('pijl-links') + '</button><img alt=""><button type="button" data-stap="1" aria-label="Volgende foto">' + icoon('pijl') + '</button><button class="sluit" type="button" aria-label="Sluiten">' + icoon('sluit') + '</button><span class="teller"></span>';
      document.body.appendChild(bak); document.body.style.overflow = 'hidden';
      bak.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) { if (e.target === bak) sluit(); return; }
        if (b.classList.contains('sluit')) return sluit();
        nu = (nu + Number(b.getAttribute('data-stap')) + fotos.length) % fotos.length; toonFoto();
      });
      toonFoto(); $('.sluit', bak).focus();
    };
    $$('[data-foto]', galerij).forEach(function (b) { b.addEventListener('click', function () { opent(Number(b.getAttribute('data-foto'))); }); });
    document.addEventListener('keydown', function (e) {
      if (!bak) return;
      if (e.key === 'Escape') sluit();
      if (e.key === 'ArrowRight') { nu = (nu + 1) % fotos.length; toonFoto(); }
      if (e.key === 'ArrowLeft') { nu = (nu - 1 + fotos.length) % fotos.length; toonFoto(); }
    });
  }

  /* ---------- formulieren: net bericht in het mailprogramma ---------- */
  $$('[data-mailform]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var naar = f.getAttribute('data-naar') || (f.elements.naar && f.elements.naar.value) || 'info@schepenkring.nl';
      var regels = [];
      $$('input, select, textarea', f).forEach(function (el) {
        if (!el.name || el.name === 'naar' || !el.value.trim()) return;
        var label = el.closest('label');
        var tekst = label ? label.childNodes[0].textContent.trim() : el.name;
        regels.push(tekst + ': ' + el.value.trim());
      });
      var onderwerp = f.getAttribute('data-onderwerp') || 'Bericht via de website';
      location.href = 'mailto:' + naar + '?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n') + '\n\nVerstuurd via schepenkring.nl');
      var bev = document.createElement('div');
      bev.className = 'bevestiging'; bev.setAttribute('role', 'status');
      bev.innerHTML = '<strong>Je bericht staat klaar in je mailprogramma</strong><span>Druk daar op verzenden. De makelaar reageert binnen één werkdag, meestal telefonisch.</span>';
      f.appendChild(bev);
    });
  });

  /* ---------- lange lijsten op mobiel inklappen (specs) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    $$('.specs details').forEach(function (d, i) { if (i > 0) d.open = false; });
  }
})();
