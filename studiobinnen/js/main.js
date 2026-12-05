/* Studio Binnen: site-eigen gedrag. Alles fail-open: zonder dit script staat er een complete pagina. */
(function () {
  'use strict';
  window.__siteOk = 1;
  var kalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var perFrame = function (fn) { var b = false; return function () { if (b) return; b = true; requestAnimationFrame(function () { b = false; fn(); }); }; };

  /* De tegelval: bij het eerste bezoek vallen de tegels van de foto */
  var hero = document.querySelector('.hero.met-val');
  if (hero) {
    var gezien = false;
    try { gezien = sessionStorage.getItem('bin-val') === '1'; sessionStorage.setItem('bin-val', '1'); } catch (e) {}
    if (gezien || kalm) hero.classList.remove('met-val');
    else {
      var w = hero.clientWidth, klein = w < 700;
      var k = klein ? 5 : 10, r = klein ? 8 : 6;
      var kleuren = ['#0f4754', '#e3a537', '#0a333d', '#efbfae', '#c9704f', '#c3d9ca', '#2d5c86', '#f2f2ec', '#0a333d'];
      var val = document.createElement('div');
      val.className = 'tegelval';
      val.setAttribute('aria-hidden', 'true');
      val.style.setProperty('--k', k);
      val.style.setProperty('--r', r);
      var html = '', z = 7;
      for (var y = 0; y < r; y++) for (var x = 0; x < k; x++) { z = (z * 31 + 11) % 97; html += '<b style="--c:' + kleuren[z % kleuren.length] + ';--d:' + (x + y) + '"></b>'; }
      val.innerHTML = html;
      hero.appendChild(val);
      var weg = function () { if (val.parentNode) val.parentNode.removeChild(val); hero.classList.remove('met-val'); };
      setTimeout(weg, 2200);
    }
  }

  /* Vaste kop */
  var vast = document.querySelector('.vaste-kop');
  if (vast) {
    var kop = perFrame(function () { vast.classList.toggle('aan', scrollY > innerHeight * .72); });
    addEventListener('scroll', kop, { passive: true });
    kop();
  }

  /* De tegelwand wordt gelegd als hij in beeld komt */
  var wand = document.querySelector('.wand-rooster');
  if (wand) {
    [].slice.call(wand.children).forEach(function (t, i) { t.style.setProperty('--i', i); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (it, o) { it.forEach(function (x) { if (x.isIntersecting) { wand.classList.add('in'); o.disconnect(); } }); }, { threshold: .12 }).observe(wand);
      setTimeout(function () { if (wand.getBoundingClientRect().top < innerHeight) wand.classList.add('in'); }, 1400);
    } else wand.classList.add('in');
  }

  /* De deur: bij het scrollen stap je naar binnen */
  var baan = document.querySelector('[data-deur]');
  if (baan && !kalm) {
    var binnen = baan.querySelector('.deur-binnen');
    var mob = innerWidth < 860;
    var teken = perFrame(function () {
      var r = baan.getBoundingClientRect();
      var ruimte = baan.offsetHeight - innerHeight;
      var p = ruimte > 0 ? Math.min(1, Math.max(0, -r.top / ruimte)) : 0;
      var e = p * p * (3 - 2 * p);
      var zijStart = 50, topStart = mob ? 34 : 30, rd = mob ? 120 : 240;
      binnen.style.setProperty('--z', (zijStart * (1 - e)).toFixed(2) + '%');
      binnen.style.setProperty('--t', (topStart * (1 - e)).toFixed(2) + '%');
      binnen.style.setProperty('--rd', (rd * (1 - e)).toFixed(0) + 'px');
    });
    addEventListener('scroll', teken, { passive: true });
    addEventListener('resize', teken, { passive: true });
    teken();
  }

  /* Reviews filteren */
  document.querySelectorAll('[data-filters]').forEach(function (f) {
    var knoppen = f.querySelectorAll('button');
    var kaarten = document.querySelectorAll('[data-thema]');
    knoppen.forEach(function (k) {
      k.addEventListener('click', function () {
        knoppen.forEach(function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
        var t = k.getAttribute('data-f');
        kaarten.forEach(function (c) { c.hidden = t !== 'alles' && c.getAttribute('data-thema').split(' ').indexOf(t) < 0; });
      });
    });
  });

  /* WhatsApp-kaartje */
  var wk = document.querySelector('[data-wa-knop]'), kaart = document.getElementById('wa-kaart'), ws = document.querySelector('[data-wa-sluit]');
  if (wk && kaart) {
    var zet = function (open) { kaart.hidden = !open; wk.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    wk.addEventListener('click', function () { zet(kaart.hidden); });
    if (ws) ws.addEventListener('click', function () { zet(false); wk.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zet(false); });
  }

  var sluit = document.querySelector('[data-menu-sluit]');
  if (sluit) sluit.addEventListener('click', function () { var k = document.querySelector('[data-menuknop]'); if (k) k.click(); });

  /* Formulier: bouwt een net bericht op en opent de mail */
  document.querySelectorAll('form[data-mail]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var regels = [];
      f.querySelectorAll('input, textarea').forEach(function (i) { if (i.value) regels.push(i.getAttribute('data-label') + ': ' + i.value); });
      location.href = 'mailto:' + f.getAttribute('data-mail') + '?subject=' + encodeURIComponent(f.getAttribute('data-onderwerp')) + '&body=' + encodeURIComponent(regels.join('\n'));
      var b = f.querySelector('.bevestiging');
      if (b) b.hidden = false;
    });
  });
})();
