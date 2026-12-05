/* Studio Papillon: site-eigen gedrag. Alles fail-open: zonder dit script staat er een complete pagina. */
(function () {
  'use strict';
  window.__siteOk = 1;
  var kalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var perFrame = function (fn) { var b = false; return function () { if (b) return; b = true; requestAnimationFrame(function () { b = false; fn(); }); }; };

  /* De vlucht: alleen het eerste bezoek per sessie, daarna direct de foto */
  var vlucht = document.querySelector('.vlucht');
  if (vlucht) {
    var gezien = false;
    try { gezien = sessionStorage.getItem('pap-vlucht') === '1'; sessionStorage.setItem('pap-vlucht', '1'); } catch (e) {}
    var weg = function () { if (vlucht.parentNode) vlucht.parentNode.removeChild(vlucht); document.querySelector('.hero').classList.remove('met-vlucht'); };
    if (gezien || kalm) weg();
    else { vlucht.addEventListener('animationend', weg); setTimeout(weg, 2600); }
  }

  /* Vaste kop verschijnt zodra je voorbij het eerste scherm bent */
  var vast = document.querySelector('.vaste-kop');
  if (vast) {
    var kop = perFrame(function () { vast.classList.toggle('aan', scrollY > innerHeight * .72); });
    addEventListener('scroll', kop, { passive: true });
    kop();
  }

  /* Waaier opent als hij in beeld komt */
  var waaier = document.querySelector('.waaier');
  if (waaier) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (it, o) { it.forEach(function (x) { if (x.isIntersecting) { waaier.classList.add('in'); o.disconnect(); } }); }, { threshold: .18 }).observe(waaier);
      setTimeout(function () { if (waaier.getBoundingClientRect().top < innerHeight) waaier.classList.add('in'); }, 1200);
    } else waaier.classList.add('in');
  }

  /* Blijft of nieuw */
  document.querySelectorAll('[data-ruil]').forEach(function (s) {
    var knoppen = s.querySelectorAll('[data-kies]');
    knoppen.forEach(function (k) {
      k.addEventListener('click', function () {
        knoppen.forEach(function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
        s.setAttribute('data-toon', k.getAttribute('data-kies'));
      });
    });
  });

  /* Aanbod: het podium volgt de rij waar je op staat */
  var podium = document.querySelector('.aanbod-podium');
  if (podium) {
    var beelden = podium.querySelectorAll('img');
    document.querySelectorAll('[data-podium]').forEach(function (r) {
      var toon = function () { var n = +r.getAttribute('data-podium'); beelden.forEach(function (b, i) { b.classList.toggle('aan', i === n); }); };
      r.addEventListener('mouseenter', toon);
      r.addEventListener('focus', toon);
    });
  }

  /* De vlinder vliegt mee met de stappen */
  var route = document.querySelector('.route');
  if (route && !kalm) {
    var v = route.querySelector('.route-vlinder');
    var tek = perFrame(function () {
      var r = route.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (innerHeight * .55 - r.top) / r.height));
      route.style.setProperty('--route', p.toFixed(4));
      route.style.setProperty('--route-h', (r.height - (v ? v.offsetHeight : 0)) + 'px');
    });
    addEventListener('scroll', tek, { passive: true });
    addEventListener('resize', tek, { passive: true });
    tek();
  }

  /* WhatsApp-kaartje */
  var wk = document.querySelector('[data-wa-knop]'), kaart = document.getElementById('wa-kaart'), ws = document.querySelector('[data-wa-sluit]');
  if (wk && kaart) {
    var zet = function (open) { kaart.hidden = !open; wk.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    wk.addEventListener('click', function () { zet(kaart.hidden); });
    if (ws) ws.addEventListener('click', function () { zet(false); wk.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zet(false); });
  }

  /* Menu: eigen sluitknop */
  var sluit = document.querySelector('[data-menu-sluit]');
  if (sluit) sluit.addEventListener('click', function () { var k = document.querySelector('[data-menuknop]'); if (k) k.click(); });

  /* Formulieren: bouwen een net bericht op en openen de mail. De bevestiging staat daarna op de pagina. */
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
