/* Thuis-Bijles motion-engine
   Signatuurconcept: "orde uit chaos", losse formules ordenen zich
   tot een kleurrijk schema (Philippes handelsmerk).               */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Capture-modus: webdriver/verborgen tab → alles direct zichtbaar (SEO/screenshot-proof)
  if (navigator.webdriver || document.visibilityState === 'hidden') doc.classList.add('capture');
  var capture = doc.classList.contains('capture');

  var KLEUREN = ['#E8A23B', '#D96C52', '#5B93C4', '#3E8E67'];

  /* ---------- Header ---------- */
  var hoofd = document.querySelector('.hoofd');
  function opScroll() {
    if (hoofd) hoofd.classList.toggle('vast', window.scrollY > 24);
  }
  window.addEventListener('scroll', opScroll, { passive: true });
  opScroll();

  /* ---------- Mobiel menu ---------- */
  var menuKnop = document.querySelector('.menu-knop');
  if (menuKnop) {
    menuKnop.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      menuKnop.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    document.querySelectorAll('.menu-doek a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- Reveals ---------- */
  var onthullers = document.querySelectorAll('.onthul');
  if ('IntersectionObserver' in window && !capture) {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (it.isIntersecting) { it.target.classList.add('zichtbaar'); io.unobserve(it.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    onthullers.forEach(function (el) { io.observe(el); });
  } else {
    onthullers.forEach(function (el) { el.classList.add('zichtbaar'); });
  }

  /* ---------- Statcounters ---------- */
  function telOp(el) {
    var doel = parseInt(el.getAttribute('data-tel'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null, duur = 1600;
    function stap(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / duur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.childNodes[0].nodeValue = Math.round(doel * e).toLocaleString('nl-NL');
      if (p < 1) requestAnimationFrame(stap);
      else el.childNodes[0].nodeValue = doel.toLocaleString('nl-NL');
    }
    if (capture || reduceMotion) { el.childNodes[0].nodeValue = doel.toLocaleString('nl-NL'); return; }
    requestAnimationFrame(stap);
  }
  var tellers = document.querySelectorAll('[data-tel]');
  if (tellers.length) {
    if ('IntersectionObserver' in window && !capture) {
      var tio = new IntersectionObserver(function (items) {
        items.forEach(function (it) {
          if (it.isIntersecting) { telOp(it.target); tio.unobserve(it.target); }
        });
      }, { threshold: 0.4 });
      tellers.forEach(function (el) { tio.observe(el); });
    } else {
      tellers.forEach(telOp);
    }
  }

  /* ---------- Hero: zwevende formulekaartjes + parallax ---------- */
  var hero = document.querySelector('.hero');
  var kaartjes = [].slice.call(document.querySelectorAll('.kaartje'));
  if (hero && kaartjes.length && !reduceMotion && !capture) {
    var muisX = 0, muisY = 0, huidX = 0, huidY = 0, t0 = performance.now();
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      muisX = (e.clientX - r.left) / r.width - 0.5;
      muisY = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener('mouseleave', function () { muisX = 0; muisY = 0; });
    (function zweef(t) {
      huidX += (muisX - huidX) * 0.06;
      huidY += (muisY - huidY) * 0.06;
      var tijd = (t - t0) / 1000;
      kaartjes.forEach(function (k, i) {
        var d = parseFloat(k.getAttribute('data-diepte') || '1');
        var dx = huidX * 26 * d, dy = huidY * 26 * d;
        var fy = Math.sin(tijd * 0.9 + i * 1.7) * 5;
        var rot = Math.sin(tijd * 0.5 + i * 2.3) * 1.6 + parseFloat(k.getAttribute('data-rot') || '0');
        k.style.transform = 'translate(' + dx + 'px,' + (dy + fy) + 'px) rotate(' + rot + 'deg)';
      });
      requestAnimationFrame(zweef);
    })(t0);
  } else {
    kaartjes.forEach(function (k) {
      k.style.transform = 'rotate(' + (k.getAttribute('data-rot') || 0) + 'deg)';
    });
  }

  /* ---------- Intro: orde uit chaos (1x per sessie, alleen home) ---------- */
  var introDoek = document.querySelector('.intro-doek');
  if (introDoek) {
    var alGezien = false;
    try { alGezien = sessionStorage.getItem('tb-intro') === '1'; } catch (e) {}
    if (alGezien || reduceMotion || capture) {
      introDoek.classList.add('weg');
    } else {
      try { sessionStorage.setItem('tb-intro', '1'); } catch (e) {}
      var veld = introDoek.querySelector('.intro-veld');
      var w = window.innerWidth, h = window.innerHeight;
      var teksten = ['MR = MC', 'x̄ = Σx / n', '%Δq / %Δp', 'break-even', 'P(A|B)', 'current ratio', 'ΔTO / Δq', 'solvabiliteit'];
      var chips = teksten.map(function (txt, i) {
        var s = document.createElement('div');
        s.className = 'snipper';
        s.innerHTML = '<span class="kleurstip" style="background:' + KLEUREN[i % 4] + '"></span>' + txt;
        // pseudo-random maar deterministisch verspreid
        var cx = ((i * 137.5) % 100) / 100 * (w - 180) + 20;
        var cy = ((i * 79.3 + 31) % 100) / 100 * (h - 120) + 30;
        var rot = ((i * 47) % 36) - 18;
        s.style.transform = 'translate(' + cx + 'px,' + cy + 'px) rotate(' + rot + 'deg)';
        s.style.opacity = '0';
        veld.appendChild(s);
        s._chaos = { x: cx, y: cy, r: rot };
        return s;
      });
      // doel: nette stapel van 2 kolommen rond het midden
      var midX = w / 2, midY = h / 2;
      chips.forEach(function (s, i) {
        var kol = i % 2, rij = Math.floor(i / 2);
        s._doel = { x: midX + (kol === 0 ? -170 : 30), y: midY - 90 + rij * 44, r: 0 };
      });
      var start = null, D = 1500;
      function animeer(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / D, 1);
        chips.forEach(function (s, i) {
          var lok = Math.min(Math.max((p - i * 0.04) / 0.72, 0), 1);
          var e = lok < 0.5 ? 4 * lok * lok * lok : 1 - Math.pow(-2 * lok + 2, 3) / 2;
          var x = s._chaos.x + (s._doel.x - s._chaos.x) * e;
          var y = s._chaos.y + (s._doel.y - s._chaos.y) * e;
          var r = s._chaos.r * (1 - e);
          s.style.opacity = Math.min(p * 4, 1);
          s.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)';
        });
        if (p < 1) requestAnimationFrame(animeer);
        else {
          introDoek.classList.add('klaar');
          setTimeout(function () { introDoek.classList.add('weg'); }, 620);
        }
      }
      requestAnimationFrame(animeer);
      // vangnet: nooit blijven hangen
      setTimeout(function () { introDoek.classList.add('weg'); }, 3500);
    }
  }

  /* ---------- Chaos → schema scroll-sectie ---------- */
  var methode = document.querySelector('.methode-scroll');
  if (methode) {
    var plak = methode.querySelector('.methode-plak');
    var mVeld = methode.querySelector('.methode-veld');
    var statusEl = methode.querySelector('.methode-status');
    var pijlSvg = methode.querySelector('.methode-pijlen');

    var GROEPEN = [
      { titel: 'Begrijpen', kleur: '#E8A23B', donker: '#12312A', items: ['wat vraagt de opgave?', 'MR = MC', '%Δq / %Δp', 'P(A|B)'] },
      { titel: 'Structureren', kleur: '#5B93C4', donker: '#fff', items: ['schema + kleur', 'stappenplan', 'x̄ = Σx / n', 'current ratio'] },
      { titel: 'Oefenen', kleur: '#3E8E67', donker: '#fff', items: ['oude examens', 'zelf doen, samen na', 'break-even afzet', 'normaalverdeling'] }
    ];
    var statussen = [
      [0.00, 'eerst lijkt het één grote wirwar…'],
      [0.28, 'dan zie je de patronen…'],
      [0.62, '…en klopt ineens alles.']
    ];

    var snippers = [];
    var doelblokken = [];
    GROEPEN.forEach(function (g, gi) {
      var kop = document.createElement('div');
      kop.className = 'snipper doelblok';
      kop.textContent = g.titel;
      kop.style.background = g.kleur;
      kop.style.borderColor = g.kleur;
      kop.style.color = g.donker;
      mVeld.appendChild(kop);
      doelblokken.push(kop);
      g.items.forEach(function (txt, ii) {
        var s = document.createElement('div');
        s.className = 'snipper';
        s.innerHTML = '<span class="kleurstip" style="background:' + g.kleur + '"></span>' + txt;
        mVeld.appendChild(s);
        snippers.push({ el: s, groep: gi, idx: ii, orde: gi * 4 + ii });
      });
    });

    var afm = { w: 0, h: 0 };
    function meet() {
      afm.w = plak.clientWidth;
      afm.h = plak.clientHeight;
      var smal = afm.w < 720;
      // doelposities: 3 kolommen (desktop) of 3 clusters onder elkaar (mobiel)
      GROEPEN.forEach(function (g, gi) {
        var kop = doelblokken[gi];
        var kw = kop.offsetWidth, kh = kop.offsetHeight;
        var cx, cy;
        if (smal) { cx = afm.w * 0.5; cy = afm.h * (0.42 + gi * 0.20); }
        else { cx = afm.w * (0.22 + gi * 0.28); cy = afm.h * 0.54; }
        kop._doel = { x: cx - kw / 2, y: cy - kh / 2 };
        kop._chaos = {
          x: cx - kw / 2 + Math.sin(gi * 5.2) * afm.w * 0.18,
          y: cy - kh / 2 - afm.h * 0.28 - gi * 40,
          r: (gi * 31 % 24) - 12
        };
      });
      snippers.forEach(function (sn, i) {
        var g = GROEPEN[sn.groep];
        var kop = doelblokken[sn.groep];
        var el = sn.el;
        var bw = el.offsetWidth, bh = el.offsetHeight;
        var smalOffset = smal ? 0 : 0;
        var basisX = kop._doel.x + kop.offsetWidth / 2;
        var basisY = kop._doel.y + kop.offsetHeight;
        var dx, dy;
        if (smal) {
          // 2x2 rasterje onder de kop
          var kol = sn.idx % 2, rij = Math.floor(sn.idx / 2);
          dx = basisX - bw - 6 + kol * (bw + 12);
          dy = basisY + 12 + rij * (bh + 8);
          dx = Math.max(8, Math.min(dx, afm.w - bw - 8));
        } else {
          dx = basisX - bw / 2;
          dy = basisY + 16 + sn.idx * (bh + 10);
        }
        sn.doel = { x: dx, y: dy };
        // chaos: deterministisch verspreid over het hele veld
        var f1 = ((i * 137.5 + 17) % 100) / 100;
        var f2 = ((i * 71.3 + 43) % 100) / 100;
        sn.chaos = {
          x: 12 + f1 * (afm.w - bw - 24),
          y: afm.h * 0.06 + f2 * (afm.h * 0.82 - bh),
          r: ((i * 53) % 44) - 22
        };
      });
      // pijlen tussen de koppen
      if (pijlSvg) {
        pijlSvg.setAttribute('viewBox', '0 0 ' + afm.w + ' ' + afm.h);
        pijlSvg.innerHTML = '';
        for (var gi = 0; gi < 2; gi++) {
          var a = doelblokken[gi], b = doelblokken[gi + 1];
          var x1, y1, x2, y2, path;
          if (smal) {
            x1 = a._doel.x + a.offsetWidth / 2 + 90; y1 = a._doel.y + a.offsetHeight + 40;
            x2 = b._doel.x + b.offsetWidth / 2 + 90; y2 = b._doel.y - 6;
            path = 'M' + x1 + ' ' + y1 + ' C ' + (x1 + 44) + ' ' + (y1 + 30) + ', ' + (x2 + 44) + ' ' + (y2 - 30) + ', ' + x2 + ' ' + y2;
          } else {
            x1 = a._doel.x + a.offsetWidth + 8; y1 = a._doel.y + a.offsetHeight / 2;
            x2 = b._doel.x - 8; y2 = b._doel.y + b.offsetHeight / 2;
            path = 'M' + x1 + ' ' + y1 + ' C ' + (x1 + 50) + ' ' + (y1 - 46) + ', ' + (x2 - 50) + ' ' + (y2 - 46) + ', ' + x2 + ' ' + y2;
          }
          var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          p.setAttribute('d', path);
          pijlSvg.appendChild(p);
          var len = p.getTotalLength();
          p.style.strokeDasharray = len;
          p.style.strokeDashoffset = len;
          p._len = len;
        }
      }
    }

    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    function teken(p) {
      // p: 0..1 over de hele sectie
      doelblokken.forEach(function (kop, gi) {
        var lok = Math.min(Math.max((p - 0.05 - gi * 0.05) / 0.5, 0), 1);
        var e = ease(lok);
        var x = kop._chaos.x + (kop._doel.x - kop._chaos.x) * e;
        var y = kop._chaos.y + (kop._doel.y - kop._chaos.y) * e;
        kop.style.opacity = Math.min(Math.max((p - 0.02) * 6, 0), 1);
        kop.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (kop._chaos.r * (1 - e)) + 'deg)';
      });
      snippers.forEach(function (sn) {
        var lok = Math.min(Math.max((p - 0.08 - sn.orde * 0.028) / 0.46, 0), 1);
        var e = ease(lok);
        var x = sn.chaos.x + (sn.doel.x - sn.chaos.x) * e;
        var y = sn.chaos.y + (sn.doel.y - sn.chaos.y) * e;
        sn.el.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (sn.chaos.r * (1 - e)) + 'deg)';
      });
      if (pijlSvg) {
        [].forEach.call(pijlSvg.children, function (pad, i) {
          var lok = Math.min(Math.max((p - 0.66 - i * 0.09) / 0.18, 0), 1);
          pad.style.strokeDashoffset = pad._len * (1 - lok);
        });
      }
      if (statusEl) {
        var txt = statussen[0][1];
        statussen.forEach(function (s) { if (p >= s[0]) txt = s[1]; });
        if (statusEl.textContent !== txt) statusEl.textContent = txt;
      }
    }

    meet();
    methode._meet = meet; methode._teken = teken; // debug/test-hook
    window.addEventListener('resize', function () { meet(); teken(laatsteP); });

    var laatsteP = 0;
    if (capture || reduceMotion) {
      laatsteP = 1;
      teken(1);
    } else {
      function opMethodeScroll() {
        var r = methode.getBoundingClientRect();
        var tot = r.height - window.innerHeight;
        var p = Math.min(Math.max(-r.top / tot, 0), 1);
        if (Math.abs(p - laatsteP) < 0.002 && p !== 0 && p !== 1) return;
        laatsteP = p;
        teken(p);
      }
      window.addEventListener('scroll', opMethodeScroll, { passive: true });
      opMethodeScroll();
    }
  }

  /* ---------- Contactformulier → mailto ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      function v(n) { return (d.get(n) || '').toString().trim(); }
      var regels = [
        'Beste Philippe,', '',
        'Ik zoek hulp bij: ' + (v('vak') || '-'),
        'Niveau: ' + (v('niveau') || '-'),
        'Locatie: ' + (v('locatie') || '-'), '',
        (v('bericht') || ''), '',
        'Groeten,',
        v('naam') || '',
        v('telefoon') ? 'Tel: ' + v('telefoon') : ''
      ];
      var onderwerp = 'Aanvraag bijles: ' + (v('vak') || 'algemeen') + (v('niveau') ? ' (' + v('niveau') + ')' : '');
      window.location.href = 'mailto:info@thuis-bijles.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n'));
      var melding = document.getElementById('form-melding');
      if (melding) melding.hidden = false;
    });
  }

  /* ---------- Sticky CTA-balk (mobiel) ---------- */
  if (!document.body.hasAttribute('data-geen-balk')) {
    var balk = document.createElement('div');
    balk.className = 'mob-balk';
    balk.innerHTML = '<a class="knop" href="boeken.html"><span>Plan een les</span></a>' +
      '<a class="knop omlijnd" href="https://wa.me/31647563523" target="_blank" rel="noopener"><span>WhatsApp</span></a>';
    document.body.appendChild(balk);
    document.body.classList.add('heeft-balk');
    var balkScroll = function () { balk.classList.toggle('zicht', window.scrollY > 480); };
    window.addEventListener('scroll', balkScroll, { passive: true });
    balkScroll();
  }

  /* ---------- Examen-countdown (examentraining) ---------- */
  var teller = document.getElementById('examen-teller');
  if (teller) {
    var nu = new Date();
    var jaarCE = nu.getFullYear();
    var startCE = new Date(jaarCE, 4, 11); // CE eerste tijdvak start rond 11 mei
    if (nu > startCE) { jaarCE += 1; startCE = new Date(jaarCE, 4, 11); }
    var dagen = Math.ceil((startCE - nu) / 864e5);
    teller.textContent = 'nog ± ' + dagen + ' dagen tot het centraal examen van ' + jaarCE;
  }

  /* ---------- Jaartal in footer ---------- */
  var jr = document.getElementById('jaar');
  if (jr) jr.textContent = new Date().getFullYear();
})();
