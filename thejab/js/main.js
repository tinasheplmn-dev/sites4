/* The Jab Boxing: site-eigen gedrag. motion.js doet reveals, menu, tellers en actiebalk. */
(function () {
  'use strict';
  var nu = new Date();
  var dag = nu.getDay();
  var minuten = nu.getHours() * 60 + nu.getMinutes();
  var EN = document.documentElement.lang === 'en'; /* Engelse homepage: en/index.html */
  var DAGEN = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var LES_EN = { 'Boksen voor iedereen': 'Boxing for everyone', 'Wedstrijdboksen': 'Competition boxing' };
  var naarMin = function (t) { var p = t.split('.'); return +p[0] * 60 + +p[1]; };

  /* vandaag markeren in het rooster */
  document.querySelectorAll('.dag[data-dag="' + dag + '"]').forEach(function (el) {
    el.classList.add('vandaag');
    var h = el.querySelector('h3');
    if (h && !h.querySelector('small')) { var s = document.createElement('small'); s.textContent = EN ? 'today' : 'vandaag'; h.appendChild(s); }
  });
  var week = document.getElementById('week');
  if (week && window.matchMedia('(max-width: 860px)').matches) {
    var vandaag = week.querySelector('.vandaag');
    if (vandaag) week.scrollLeft = vandaag.offsetLeft - week.offsetLeft - 20;
  }

  /* live chip: de eerstvolgende les (fail-open: zonder JS staat er de vaste tekst) */
  var chip = document.querySelector('[data-volgende-les]');
  var R = window.JAB_ROOSTER;
  if (chip && R) {
    var gevonden = null;
    for (var i = 0; i < 7 && !gevonden; i++) {
      var d = (dag + i) % 7;
      var lessen = R[d] || [];
      for (var j = 0; j < lessen.length; j++) {
        var start = naarMin(lessen[j][1]);
        if (i > 0 || start + lessen[j][2] > minuten) { gevonden = { i: i, d: d, naam: lessen[j][0], start: lessen[j][1], bezig: i === 0 && start <= minuten }; break; }
      }
    }
    if (gevonden) {
      var wanneer = EN
        ? (gevonden.bezig ? 'happening now' : gevonden.i === 0 ? 'today ' + gevonden.start.replace('.', ':') : gevonden.i === 1 ? 'tomorrow ' + gevonden.start.replace('.', ':') : DAGEN[gevonden.d] + ' ' + gevonden.start.replace('.', ':'))
        : (gevonden.bezig ? 'nu bezig' : gevonden.i === 0 ? 'vandaag ' + gevonden.start : gevonden.i === 1 ? 'morgen ' + gevonden.start : DAGEN[gevonden.d] + ' ' + gevonden.start);
      var icoon = chip.querySelector('svg');
      chip.innerHTML = '';
      if (icoon) chip.appendChild(icoon);
      var tekst = document.createElement('span');
      var lesNaam = EN ? (LES_EN[gevonden.naam] || gevonden.naam) : gevonden.naam;
      tekst.innerHTML = (EN ? 'Next class: <strong>' : 'Volgende les: <strong>') + lesNaam.replace('Strength & Conditioning', 'S&amp;C') + '</strong>, ' + wanneer;
      chip.appendChild(tekst);
    }
  }

  /* schuifregelaar buiten of binnen */
  document.querySelectorAll('[data-vergelijk]').forEach(function (el) {
    var schuif = el.querySelector('input[type="range"]');
    var zet = function () { el.style.setProperty('--pos', schuif.value + '%'); };
    schuif.addEventListener('input', zet);
    zet();
    /* één keer zacht laten zien dat hij beweegt, zodra hij in beeld komt */
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (items) {
        if (!items[0].isIntersecting) return;
        io.disconnect();
        var t0 = null;
        var stap = function (t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1800, 1);
          var v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p);
          schuif.value = v; zet();
          if (p < 1) requestAnimationFrame(stap); else { schuif.value = 50; zet(); }
        };
        requestAnimationFrame(stap);
      }, { threshold: .6 });
      io.observe(el);
    }
  });

  /* carrousel-pijlen */
  document.querySelectorAll('[data-schuif]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = document.getElementById(knop.dataset.schuif);
      if (!rij) return;
      var kind = rij.firstElementChild;
      var stap = kind ? kind.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: stap * (+knop.dataset.richting), behavior: 'smooth' });
    });
  });

  /* formulier: naar de eigen backend, met e-mail als vangnet */
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var fout = veld.parentElement.querySelector('.fout');
        var leeg = !veld.value.trim();
        if (fout) fout.hidden = !leeg;
        veld.setAttribute('aria-invalid', String(leeg));
        if (leeg && ok) { veld.focus(); ok = false; }
      });
      if (!ok) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var soort = form.dataset.form;
      form.querySelector('button[type="submit"]').disabled = true;
      var klaar = function () { form.hidden = true; var b = document.getElementById(soort + '-klaar'); if (b) { b.hidden = false; b.setAttribute('tabindex', '-1'); b.focus(); } };
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(klaar)
        .catch(function () {
          var tekst = 'Hoi Ann en Peter,\n\n' + (data.bericht || '') + '\n\nNaam: ' + data.naam + '\nBereikbaar via: ' + (data.contact || '');
          location.href = 'mailto:info@thejabboxing.nl?subject=' + encodeURIComponent('Vraag via de website') + '&body=' + encodeURIComponent(tekst);
          klaar();
        });
    });
  });
})();
