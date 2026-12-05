/* Mayfair Prestige: the doors, the collection filters, the gallery, forms and the WhatsApp card.
   Everything fails open: without this script every page is complete and readable. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL = '+442077232860', WA = 'https://wa.me/447791777777';

  /* ---------- The doors: the hero opens like the mews garage ---------- */
  document.querySelectorAll('.hero[data-deuren]').forEach(function (hero) {
    var open = function () { hero.classList.add('open'); };
    if (kalm) { open(); return; }
    var klaar = false;
    var start = function () { if (klaar) return; klaar = true; setTimeout(open, 180); };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
    setTimeout(start, 900); /* never wait longer than this for the photo */
  });

  /* ---------- Header: hide on scroll down, show on scroll up ---------- */
  var kop = document.querySelector('[data-balk]');
  var vorigeY = window.scrollY;
  var actiebalk = document.querySelector('[data-actiebalk]');
  var hero = document.querySelector('.hero, .pag-kop');
  var voet = document.querySelector('footer');
  function balkStand() {
    var y = window.scrollY;
    if (kop) {
      kop.classList.toggle('verstopt', y > 600 && y > vorigeY && !document.body.classList.contains('menu-open'));
    }
    if (actiebalk) {
      var onder = hero ? hero.getBoundingClientRect().bottom < 0 : y > 300;
      var bijVoet = voet ? voet.getBoundingClientRect().top < window.innerHeight - 80 : false;
      actiebalk.classList.toggle('zichtbaar', onder && !bijVoet);
    }
    vorigeY = y;
  }
  window.addEventListener('scroll', balkStand, { passive: true });
  balkStand();
  if (actiebalk) document.body.classList.add('met-actiebalk');

  /* ---------- Mobile menu ---------- */
  var menu = document.querySelector('[data-menu]');
  var knoppen = document.querySelectorAll('[data-menuknop]');
  function zetMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    knoppen.forEach(function (k) { k.setAttribute('aria-expanded', String(open)); });
  }
  knoppen.forEach(function (k) { k.addEventListener('click', function () { zetMenu(!menu.classList.contains('open')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { zetMenu(false); lbSluit(); waSluit(); } });
  if (menu) menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { zetMenu(false); }); });

  /* ---------- Opening status ---------- */
  var tijden = { 1: [8.5, 19], 2: [8.5, 19], 3: [8.5, 19], 4: [8.5, 19], 5: [8.5, 19], 6: [8.5, 18] };
  var dagen = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function uur(u) { var h = Math.floor(u), m = Math.round((u - h) * 60); return (h > 12 ? h - 12 : h) + (m ? ':' + (m < 10 ? '0' : '') + m : '') + (h >= 12 ? 'pm' : 'am'); }
  document.querySelectorAll('[data-open]').forEach(function (el) {
    var nu = new Date(), d = nu.getDay(), u = nu.getHours() + nu.getMinutes() / 60, t = tijden[d];
    var stip = '<span class="stip %"></span>', tekst;
    if (t && u >= t[0] && u < t[1]) tekst = stip.replace('%', 'open') + 'Open today until ' + uur(t[1]) + ', viewings by appointment';
    else if (t && u < t[0]) tekst = stip.replace('%', 'dicht') + 'Opens today at ' + uur(t[0]);
    else if (d === 0) tekst = stip.replace('%', 'dicht') + 'Sunday: viewings by appointment only';
    else { var n = (d + 1) % 7; while (!tijden[n]) n = (n + 1) % 7; tekst = stip.replace('%', 'dicht') + 'Closed now, ' + (n === (d + 1) % 7 ? 'opens tomorrow' : 'opens ' + dagen[n]) + ' at ' + uur(tijden[n][0]); }
    el.innerHTML = tekst;
  });

  /* ---------- Collection: filter and sort ---------- */
  var collectie = document.querySelector('[data-collectie]');
  if (collectie) {
    var kaarten = [].slice.call(collectie.querySelectorAll('.auto-kaart'));
    var filterKnoppen = [].slice.call(document.querySelectorAll('[data-filter]'));
    var selects = [].slice.call(document.querySelectorAll('[data-select]'));
    var sorteer = document.querySelector('[data-sorteer]');
    var teller = document.querySelector('[data-teller]');
    var leeg = document.querySelector('[data-leeg]');
    var stand = { merk: 'alle', body: 'alle', fuel: 'alle' };
    var pasToe = function () {
      var n = 0;
      kaarten.forEach(function (k) {
        var ok = (stand.merk === 'alle' || k.dataset.merk === stand.merk) && (stand.body === 'alle' || k.dataset.body === stand.body) && (stand.fuel === 'alle' || k.dataset.fuel === stand.fuel);
        k.hidden = !ok; if (ok) n++;
      });
      if (teller) teller.textContent = n;
      if (leeg) leeg.hidden = n > 0;
    };
    filterKnoppen.forEach(function (b) {
      b.addEventListener('click', function () {
        stand[b.dataset.filter] = b.dataset.waarde;
        filterKnoppen.filter(function (x) { return x.dataset.filter === b.dataset.filter; }).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        pasToe();
      });
    });
    selects.forEach(function (s) { s.addEventListener('change', function () { stand[s.dataset.select] = s.value; pasToe(); }); });
    if (sorteer) sorteer.addEventListener('change', function () {
      var w = sorteer.value;
      var getal = function (k, a) { var v = parseFloat(k.dataset[a]); return isNaN(v) ? 0 : v; };
      kaarten.sort(function (a, b) {
        if (w === 'prijs-op') return getal(a, 'prijs') - getal(b, 'prijs');
        if (w === 'prijs-af') return getal(b, 'prijs') - getal(a, 'prijs');
        if (w === 'jaar') return getal(b, 'jaar') - getal(a, 'jaar');
        if (w === 'km') return getal(a, 'km') - getal(b, 'km');
        return getal(a, 'volgorde') - getal(b, 'volgorde');
      });
      kaarten.forEach(function (k) { collectie.appendChild(k); });
    });
    var start = new URLSearchParams(location.search).get('make');
    if (start) { var kn = filterKnoppen.filter(function (x) { return x.dataset.filter === 'merk' && x.dataset.waarde === start; })[0]; if (kn) kn.click(); }
  }

  /* ---------- Gallery and lightbox ---------- */
  var lichtbak = document.querySelector('[data-lichtbak]');
  var lbLijst = [], lbI = 0, lbTerug = null;
  function lbToon(i) {
    if (!lbLijst.length) return;
    lbI = (i + lbLijst.length) % lbLijst.length;
    var img = lichtbak.querySelector('img'); img.src = lbLijst[lbI].src; img.alt = lbLijst[lbI].alt;
    lichtbak.querySelector('[data-lb-teller]').textContent = (lbI + 1) + ' / ' + lbLijst.length;
  }
  function lbOpen(lijst, i, terug) { lbLijst = lijst; lbTerug = terug; lichtbak.hidden = false; document.body.style.overflow = 'hidden'; lbToon(i); lichtbak.querySelector('.lb-sluit').focus(); }
  function lbSluit() { if (!lichtbak || lichtbak.hidden) return; lichtbak.hidden = true; document.body.style.overflow = ''; if (lbTerug) lbTerug.focus(); }
  if (lichtbak) {
    lichtbak.querySelector('.lb-sluit').addEventListener('click', lbSluit);
    lichtbak.querySelector('.lb-vorige').addEventListener('click', function () { lbToon(lbI - 1); });
    lichtbak.querySelector('.lb-volgende').addEventListener('click', function () { lbToon(lbI + 1); });
    lichtbak.addEventListener('click', function (e) { if (e.target === lichtbak) lbSluit(); });
    document.addEventListener('keydown', function (e) { if (lichtbak.hidden) return; if (e.key === 'ArrowLeft') lbToon(lbI - 1); if (e.key === 'ArrowRight') lbToon(lbI + 1); });
    var sx = null;
    lichtbak.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lichtbak.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) lbToon(lbI + (dx < 0 ? 1 : -1)); });
  }
  var galerij = document.querySelector('[data-galerij]');
  if (galerij) {
    var hoofd = galerij.querySelector('[data-hoofd]');
    var duimen = [].slice.call(galerij.querySelectorAll('[data-duim]'));
    var lijst = duimen.map(function (d) { return { src: d.dataset.groot, alt: d.querySelector('img').alt }; });
    var gi = 0;
    var zet = function (i) {
      gi = (i + lijst.length) % lijst.length;
      hoofd.src = lijst[gi].src; hoofd.alt = lijst[gi].alt;
      duimen.forEach(function (d, k) { d.setAttribute('aria-current', String(k === gi)); });
      galerij.querySelector('[data-gteller]').textContent = (gi + 1) + ' / ' + lijst.length;
      var actief = duimen[gi]; if (actief && actief.scrollIntoView) actief.scrollIntoView({ block: 'nearest', inline: 'center', behavior: kalm ? 'auto' : 'smooth' });
    };
    duimen.forEach(function (d, i) { d.addEventListener('click', function () { zet(i); }); });
    galerij.querySelector('[data-vorige]').addEventListener('click', function () { zet(gi - 1); });
    galerij.querySelector('[data-volgende]').addEventListener('click', function () { zet(gi + 1); });
    galerij.querySelector('[data-zoom]').addEventListener('click', function (e) { lbOpen(lijst, gi, e.currentTarget); });
    var tx = null;
    hoofd.parentNode.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    hoofd.parentNode.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 40) zet(gi + (dx < 0 ? 1 : -1)); });
    document.addEventListener('keydown', function (e) { if (lichtbak && !lichtbak.hidden) return; if (e.key === 'ArrowLeft') zet(gi - 1); if (e.key === 'ArrowRight') zet(gi + 1); });
  }

  /* ---------- Tabs on the car page ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (wrap) {
    var tabs = [].slice.call(wrap.querySelectorAll('[role="tab"]'));
    var panelen = [].slice.call(wrap.querySelectorAll('[role="tabpanel"]'));
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x, k) { x.setAttribute('aria-selected', String(k === i)); });
        panelen.forEach(function (p, k) { p.hidden = k !== i; });
      });
    });
  });

  /* ---------- Carousel arrows (reviews on mobile) ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (wrap) {
    var rij = document.getElementById(wrap.getAttribute('data-carrousel'));
    if (!rij) return;
    wrap.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var kaart = rij.firstElementChild; var w = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: b.dataset.richting === 'terug' ? -w : w, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- Collapsed option groups on mobile ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('[data-mobiel-dicht] details').forEach(function (d, i) { if (i > 0) d.open = false; });
  }

  /* ---------- WhatsApp card ---------- */
  var waWidget = document.querySelector('[data-wa]');
  function waSluit() { if (waWidget) { var k = waWidget.querySelector('.wa-kaart'); if (k) k.hidden = true; } }
  if (waWidget) {
    var waKnop = waWidget.querySelector('.wa-knop'), waKaart = waWidget.querySelector('.wa-kaart');
    waKnop.addEventListener('click', function () { waKaart.hidden = !waKaart.hidden; });
    waWidget.querySelector('[data-wa-sluit]').addEventListener('click', waSluit);
  }

  /* ---------- Forms (powered by Mettafel) ---------- */
  document.querySelectorAll('form[data-soort]').forEach(function (f) {
    var soort = f.dataset.soort;
    var bevestiging = document.getElementById(f.dataset.bevestiging || '');
    var minDatum = f.querySelector('input[type="date"]');
    if (minDatum) { var m = new Date(); m.setDate(m.getDate() + 1); minDatum.min = m.toISOString().slice(0, 10); }
    f.setAttribute('novalidate', '');
    var bestand = f.querySelector('.bestand input[type="file"]');
    if (bestand) bestand.addEventListener('change', function () { var l = f.querySelector('.bestand span'); if (l) l.textContent = bestand.files.length ? bestand.files.length + ' photo' + (bestand.files.length > 1 ? 's' : '') + ' selected' : 'Add photos of your car (optional)'; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true, eerste = null;
      f.querySelectorAll('.veld').forEach(function (v) { v.classList.remove('mis'); var o = v.querySelector('.fout'); if (o) o.remove(); });
      f.querySelectorAll('[required]').forEach(function (inp) {
        var leegVeld = inp.type === 'radio' ? !f.querySelector('input[name="' + inp.name + '"]:checked') : (inp.type === 'checkbox' ? !inp.checked : !inp.value.trim());
        var fout = '';
        if (leegVeld) fout = inp.dataset.melding || 'Please fill in this field.';
        else if (inp.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value)) fout = 'That email address does not look right yet.';
        else if (inp.type === 'tel' && inp.value.replace(/\D/g, '').length < 9) fout = 'Please enter a phone number we can reach you on.';
        if (fout) {
          goed = false;
          var veld = inp.closest('.veld');
          if (veld && !veld.querySelector('.fout')) { veld.classList.add('mis'); var p = document.createElement('p'); p.className = 'fout'; p.textContent = fout; veld.appendChild(p); }
          if (!eerste) eerste = inp;
        }
      });
      if (!goed) { eerste.focus(); return; }
      var knop = f.querySelector('button[type="submit"]');
      var oud = knop.innerHTML; knop.disabled = true; knop.textContent = 'One moment...';
      var verzoek;
      if (bestand && bestand.files.length) verzoek = fetch('/api/' + soort, { method: 'POST', body: new FormData(f) });
      else {
        var data = {};
        new FormData(f).forEach(function (v, k) { if (typeof v === 'string') data[k] = data[k] ? data[k] + ', ' + v : v; });
        verzoek = fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      }
      verzoek.then(function (r) { return r.json(); }).then(function (j) {
        if (!j.ok) throw new Error(j.fout || 'failed');
        if (bevestiging) { var nr = bevestiging.querySelector('[data-nummer]'); if (nr && j.id) nr.textContent = j.id; f.hidden = true; bevestiging.hidden = false; bevestiging.focus(); }
      }).catch(function () {
        knop.disabled = false; knop.innerHTML = oud;
        var p = f.querySelector('.verzendfout') || document.createElement('p');
        p.className = 'verzendfout fout'; p.setAttribute('role', 'alert');
        p.innerHTML = 'Sending did not work. Call us on <a href="tel:' + TEL + '">020 7723 2860</a> or message us on <a href="' + WA + '">WhatsApp</a>.';
        f.appendChild(p);
      });
    });
  });

  /* ---------- Prefill the enquiry form from a car page ---------- */
  var autoVeld = document.querySelector('input[name="car"][data-prefill]');
  if (autoVeld) { var q = new URLSearchParams(location.search).get('car'); if (q) autoVeld.value = q; }
})();
