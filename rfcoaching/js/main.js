/* RF Fitness Coaching: de schuifstreep (voor/na-sliders), het menu, de video, formulieren en WhatsApp.
   Alles fail-open: zonder dit script staat alle inhoud er gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL = '+31623010421', WA = 'https://wa.me/31623010421';

  /* ---------- Voor/na-sliders ---------- */
  document.querySelectorAll('[data-slider]').forEach(function (s, idx) {
    var range = s.querySelector('input[type="range"]');
    var zet = function (p) { p = Math.max(2, Math.min(98, p)); s.style.setProperty('--p', p + '%'); if (range && Number(range.value) !== p) range.value = p; };
    zet(Number(s.dataset.start || 50));
    if (range) range.addEventListener('input', function () { zet(Number(range.value)); });
    var sleept = false;
    var vanEvent = function (e) { var r = s.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
    s.addEventListener('pointerdown', function (e) { sleept = true; s.classList.add('sleept'); s.setPointerCapture(e.pointerId); zet(vanEvent(e)); });
    s.addEventListener('pointermove', function (e) { if (sleept) zet(vanEvent(e)); });
    var los = function () { sleept = false; s.classList.remove('sleept'); };
    s.addEventListener('pointerup', los); s.addEventListener('pointercancel', los);
    /* uitnodiging: als de slider in beeld komt, schuift hij één keer zacht heen en weer */
    if (!kalm && 'IntersectionObserver' in window) {
      var gedaan = false;
      new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting || gedaan) return; gedaan = true;
        var t0 = null, van = Number(s.dataset.start || 50), duur = 1600, vertraging = (idx % 3) * 180;
        setTimeout(function () {
          var stap = function (t) {
            if (sleept) return;
            if (!t0) t0 = t; var k = Math.min(1, (t - t0) / duur);
            var golf = Math.sin(k * Math.PI) * 22; /* naar rechts en terug */
            zet(van + golf);
            if (k < 1) requestAnimationFrame(stap);
          };
          requestAnimationFrame(stap);
        }, vertraging);
      }, { threshold: .5 }).observe(s);
    }
  });

  /* ---------- Hero: video alleen spelen waar hij zichtbaar is ---------- */
  document.querySelectorAll('video[data-sfeer]').forEach(function (v) {
    if (kalm) { v.removeAttribute('autoplay'); v.pause(); return; }
    var zichtbaar = function () { return getComputedStyle(v).display !== 'none'; };
    if (!zichtbaar()) { v.removeAttribute('autoplay'); v.preload = 'none'; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        e.forEach(function (x) {
          if (!zichtbaar()) return;
          if (x.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        });
      }).observe(v);
    }
  });

  /* ---------- Header, actiebalk ---------- */
  var kop = document.querySelector('[data-balk]');
  var vorigeY = window.scrollY;
  var actiebalk = document.querySelector('[data-actiebalk]');
  var hero = document.querySelector('.hero, .pag-kop');
  var voet = document.querySelector('footer');
  function balkStand() {
    var y = window.scrollY;
    if (kop) kop.classList.toggle('verstopt', y > 600 && y > vorigeY && !document.body.classList.contains('menu-open'));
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

  /* ---------- Mobiel menu ---------- */
  var menu = document.querySelector('[data-menu]');
  var knoppen = document.querySelectorAll('[data-menuknop]');
  function zetMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    knoppen.forEach(function (k) { k.setAttribute('aria-expanded', String(open)); });
  }
  knoppen.forEach(function (k) { k.addEventListener('click', function () { zetMenu(!menu.classList.contains('open')); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { zetMenu(false); waSluit(); } });
  if (menu) menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { zetMenu(false); }); });

  /* ---------- WhatsApp-kaartje ---------- */
  var waWidget = document.querySelector('[data-wa]');
  function waSluit() { if (waWidget) { var k = waWidget.querySelector('.wa-kaart'); if (k) k.hidden = true; } }
  if (waWidget) {
    var waKnop = waWidget.querySelector('.wa-knop'), waKaart = waWidget.querySelector('.wa-kaart');
    waKnop.addEventListener('click', function () { waKaart.hidden = !waKaart.hidden; });
    waWidget.querySelector('[data-wa-sluit]').addEventListener('click', waSluit);
  }

  /* ---------- Formulieren (powered by Mettafel) ---------- */
  document.querySelectorAll('form[data-soort]').forEach(function (f) {
    var soort = f.dataset.soort;
    var bevestiging = document.getElementById(f.dataset.bevestiging || '');
    f.setAttribute('novalidate', '');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true, eerste = null;
      f.querySelectorAll('.veld').forEach(function (v) { v.classList.remove('mis'); var o = v.querySelector('.fout'); if (o) o.remove(); });
      f.querySelectorAll('[required]').forEach(function (inp) {
        var leegVeld = inp.type === 'radio' ? !f.querySelector('input[name="' + inp.name + '"]:checked') : !inp.value.trim();
        var fout = '';
        if (leegVeld) fout = inp.dataset.melding || 'Vul dit veld in.';
        else if (inp.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value)) fout = 'Dit e-mailadres klopt nog niet helemaal.';
        else if (inp.type === 'tel' && inp.value.replace(/\D/g, '').length < 9) fout = 'Vul een telefoonnummer in waarop we je kunnen bereiken.';
        if (fout) {
          goed = false;
          var veld = inp.closest('.veld');
          if (veld && !veld.querySelector('.fout')) { veld.classList.add('mis'); var p = document.createElement('p'); p.className = 'fout'; p.textContent = fout; veld.appendChild(p); }
          if (!eerste) eerste = inp;
        }
      });
      if (!goed) { eerste.focus(); return; }
      var knop = f.querySelector('button[type="submit"]');
      var oud = knop.innerHTML; knop.disabled = true; knop.textContent = 'Even geduld...';
      var data = {};
      new FormData(f).forEach(function (v, k) { if (typeof v === 'string') data[k] = data[k] ? data[k] + ', ' + v : v; });
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (!j.ok) throw new Error(j.fout || 'mislukt');
          if (bevestiging) { var nr = bevestiging.querySelector('[data-nummer]'); if (nr && j.id) nr.textContent = j.id; f.hidden = true; bevestiging.hidden = false; bevestiging.focus(); }
        }).catch(function () {
          knop.disabled = false; knop.innerHTML = oud;
          var p = f.querySelector('.verzendfout') || document.createElement('p');
          p.className = 'verzendfout fout'; p.setAttribute('role', 'alert');
          p.innerHTML = 'Versturen lukte niet. Stuur je bericht via <a href="' + WA + '">WhatsApp</a> of bel <a href="tel:' + TEL + '">06 23010421</a>.';
          f.appendChild(p);
        });
    });
  });

  /* ---------- Traject voorinvullen vanuit een knop ---------- */
  var q = new URLSearchParams(location.search).get('traject');
  if (q) { var r = document.querySelector('input[name="traject"][value="' + q.replace(/"/g, '') + '"]'); if (r) r.checked = true; }
})();
