/* Rob Mouwen Putt Academy: site-eigen gedrag. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function perFrame(fn) { var b = false; return function () { if (b) return; b = true; requestAnimationFrame(function () { b = false; fn(); }); }; }

  /* ---------- De putt in de hero ---------- */
  var putt = document.querySelector('[data-putt]');
  if (putt) {
    var pad = putt.querySelector('.baan-pad');
    var bal = putt.querySelector('.bal');
    var masker = putt.querySelector('.masker-lijn');
    var metingen = [].slice.call(putt.querySelectorAll('.meetgroep'));
    var lengte = pad.getTotalLength();
    var eind = pad.getPointAtLength(lengte);
    metingen.forEach(function (m) { var q = pad.getPointAtLength(lengte * parseFloat(m.dataset.bij)); m.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')'); });
    function zet(t) {
      var p = pad.getPointAtLength(lengte * t);
      bal.setAttribute('cx', p.x); bal.setAttribute('cy', p.y);
      masker.style.strokeDashoffset = String(lengte * (1 - t));
      metingen.forEach(function (m) { m.style.opacity = t >= parseFloat(m.dataset.bij) ? 1 : 0; });
    }
    if (kalm) {
      zet(1); bal.setAttribute('r', 0);
    } else {
      masker.style.strokeDasharray = lengte;
      putt.classList.add('wacht');
      var speel = function () {
        var start = null, duur = 3400;
        bal.setAttribute('r', 9); bal.style.opacity = 1;
        function stap(ts) {
          if (!start) start = ts;
          var x = Math.min((ts - start) / duur, 1);
          var t = 1 - Math.pow(1 - x, 2.4); /* een putt remt af */
          zet(t);
          if (x < 1) { requestAnimationFrame(stap); return; }
          /* de bal valt: kleiner worden en weg */
          var val = null;
          function zak(ts2) {
            if (!val) val = ts2;
            var y = Math.min((ts2 - val) / 380, 1);
            bal.setAttribute('r', 9 * (1 - y)); bal.setAttribute('cy', eind.y + 3 * y);
            if (y < 1) requestAnimationFrame(zak);
          }
          requestAnimationFrame(zak);
        }
        requestAnimationFrame(stap);
      };
      setTimeout(speel, 700);
      setInterval(function () { if (!document.hidden && putt.getBoundingClientRect().bottom > 0) speel(); }, 15000);
    }
  }

  /* ---------- Sessiekiezer ---------- */
  document.querySelectorAll('[data-kiezer]').forEach(function (k) {
    var tabs = [].slice.call(k.querySelectorAll('[role="tab"]'));
    function kies(i, focus) {
      tabs.forEach(function (t, j) {
        var aan = i === j;
        t.setAttribute('aria-selected', String(aan)); t.tabIndex = aan ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !aan;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { kies(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); kies((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); kies((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    kies(0);
  });

  /* ---------- Rollende bal langs de methode ---------- */
  var modules = document.querySelector('[data-rol]');
  if (modules && !kalm) {
    var rol = function () {
      var r = modules.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * .55 - r.top) / Math.max(r.height, 1);
      p = Math.min(Math.max(p, 0), 1);
      modules.style.setProperty('--rol-h', r.height - 16 + 'px');
      modules.style.setProperty('--sectie-p', p.toFixed(3));
    };
    window.addEventListener('scroll', perFrame(rol), { passive: true });
    window.addEventListener('resize', perFrame(rol), { passive: true });
    rol();
  }

  /* ---------- Masterclass-data: verlopen data verbergen ---------- */
  var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
  document.querySelectorAll('[data-datum]').forEach(function (rij) {
    if (new Date(rij.getAttribute('data-datum')) < vandaag) rij.hidden = true;
  });

  /* ---------- Carrousel-pijlen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var id = rij.getAttribute('data-carrousel');
    document.querySelectorAll('[data-carrousel-voor="' + id + '"] button').forEach(function (b, i) {
      b.addEventListener('click', function () {
        var kaart = rij.firstElementChild;
        var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: i === 0 ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var wa = document.querySelector('[data-wa]');
  if (wa) {
    var knop = wa.querySelector('.wa-knop');
    var kaart = wa.querySelector('.wa-kaart');
    var dicht = wa.querySelector('[data-wa-dicht]');
    knop.addEventListener('click', function (e) {
      e.preventDefault();
      var open = kaart.hidden;
      kaart.hidden = !open; knop.setAttribute('aria-expanded', String(open));
    });
    dicht.addEventListener('click', function () { kaart.hidden = true; knop.setAttribute('aria-expanded', 'false'); knop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !kaart.hidden) { kaart.hidden = true; knop.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- Contactformulier: via WhatsApp of e-mail ---------- */
  document.querySelectorAll('[data-berichtformulier]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var regels = [];
      [].slice.call(form.elements).forEach(function (el) {
        if (!el.name || el.type === 'submit' || el.name === 'kanaal') return;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
        if (el.value) regels.push((el.getAttribute('data-label') || el.name) + ': ' + el.value);
      });
      var tekst = 'Hoi Rob,\n\n' + regels.join('\n');
      var kanaal = form.querySelector('[name="kanaal"]:checked');
      if (kanaal && kanaal.value === 'mail') {
        location.href = 'mailto:rob@robmouwen.nl?subject=' + encodeURIComponent('Vraag via de website') + '&body=' + encodeURIComponent(tekst);
      } else {
        window.open('https://wa.me/31652665076?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
      }
      var bev = form.parentElement.querySelector('.bevestiging');
      if (bev) { bev.hidden = false; form.hidden = true; bev.setAttribute('tabindex', '-1'); bev.focus(); }
    });
  });

  document.querySelectorAll('[data-jaar]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
