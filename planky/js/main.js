/* Planky: motion en interactie.
   Uitgangspunt: zichtbaarheid hangt nooit van een mechanisme af.
   Gaat JavaScript stuk, dan staat er gewoon een complete, leesbare site. */
(function () {
  'use strict';

  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ?foto=1 zet alles statisch neer, handig voor screenshots. */
  var foto = /[?&]foto=1/.test(location.search);
  if (!foto) document.documentElement.classList.add('js');

  /* ---------- Header ---------- */
  var balk = document.querySelector('[data-balk]');
  function schaduw() {
    if (balk) balk.classList.toggle('zweeft', window.scrollY > 10);
  }
  window.addEventListener('scroll', schaduw, { passive: true });
  schaduw();

  /* ---------- Mobiel menu ---------- */
  var knop = document.querySelector('[data-menuknop]');
  var menu = document.querySelector('[data-menu]');
  if (knop && menu) {
    var sluit = function () {
      knop.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    };
    knop.addEventListener('click', function () {
      var open = knop.getAttribute('aria-expanded') === 'true';
      if (open) { sluit(); return; }
      knop.setAttribute('aria-expanded', 'true');
      menu.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
    menu.querySelectorAll('a, [data-sluit]').forEach(function (el) {
      el.addEventListener('click', sluit);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') sluit();
    });
  }

  /* ---------- Reveals, fail-open ----------
     Vier vangnetten: directe controle, scroll- en resize-controle,
     IntersectionObserver, en een tijdslimiet van 1,2 seconde. */
  var wachtend = [].slice.call(document.querySelectorAll('[data-rev]'));

  function onthul(el) { el.classList.add('in'); }

  function controleer() {
    if (!wachtend.length) return;
    var grens = window.innerHeight * 0.95;
    wachtend = wachtend.filter(function (el) {
      if (el.getBoundingClientRect().top < grens) { onthul(el); return false; }
      return true;
    });
  }

  var tik = false;
  function vraagControle() {
    if (tik) return;
    tik = true;
    requestAnimationFrame(function () { tik = false; controleer(); });
  }

  window.addEventListener('scroll', vraagControle, { passive: true });
  window.addEventListener('resize', vraagControle, { passive: true });
  window.addEventListener('load', vraagControle);
  window.addEventListener('pageshow', vraagControle);

  if ('IntersectionObserver' in window) {
    var kijker = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return;
        var i = wachtend.indexOf(it.target);
        if (i !== -1) wachtend.splice(i, 1);
        onthul(it.target);
        kijker.unobserve(it.target);
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0 });
    wachtend.forEach(function (el) { kijker.observe(el); });
  }

  controleer();

  setTimeout(function () {
    document.querySelectorAll('[data-rev]:not(.in)').forEach(onthul);
    document.documentElement.classList.add('klaar');
  }, 1200);

  /* ---------- Hero-instap plus de plank-scene ---------- */
  var hero = document.querySelector('[data-hero]');
  function heroIn() {
    if (!hero) return;
    hero.classList.add('in');
    var scene = hero.querySelector('.plank-scene');
    if (scene) scene.classList.add('in');
  }
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(heroIn);
    });
    setTimeout(heroIn, 400);
  }

  /* ---------- Vaste actiebalk op mobiel ---------- */
  var balkje = document.querySelector('[data-mobielcta]');
  if (balkje) {
    var anker = hero || document.querySelector('main > .sectie');
    var toon = function () {
      var voorbij = anker ? anker.getBoundingClientRect().bottom < 0 : window.scrollY > 500;
      var voet = document.querySelector('footer');
      var bijVoet = voet && voet.getBoundingClientRect().top < window.innerHeight;
      balkje.classList.toggle('zichtbaar', voorbij && !bijVoet);
    };
    window.addEventListener('scroll', toon, { passive: true });
    window.addEventListener('resize', toon, { passive: true });
    toon();
  }

  /* ---------- Accordeon ---------- */
  document.querySelectorAll('[data-vouw]').forEach(function (kop) {
    kop.addEventListener('click', function () {
      var open = kop.getAttribute('aria-expanded') === 'true';
      kop.setAttribute('aria-expanded', String(!open));
      var paneel = document.getElementById(kop.getAttribute('aria-controls'));
      if (paneel) paneel.hidden = open;
    });
  });

  /* ---------- Menukaart: actieve sectie in de kaartnav ---------- */
  var kaartnav = document.querySelector('[data-kaartnav]');
  if (kaartnav && 'IntersectionObserver' in window) {
    var links = [].slice.call(kaartnav.querySelectorAll('a[href^="#"]'));
    var doelen = links
      .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
      .filter(Boolean);
    var actief = function (id) {
      links.forEach(function (a) {
        a.classList.toggle('actief', a.getAttribute('href') === '#' + id);
      });
    };
    var spion = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (it.isIntersecting) actief(it.target.id);
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    doelen.forEach(function (d) { spion.observe(d); });
  }

  /* ---------- Reserveringsformulier ----------
     Geen schijn-boeking: het formulier bouwt een nette aanvraag en
     opent de mailclient. Planky bevestigt zelf per mail of telefoon. */
  var form = document.querySelector('[data-reserveerform]');
  if (form) {
    var datumVeld = form.querySelector('#res-datum');
    if (datumVeld) {
      var nu = new Date();
      var pad = function (n) { return String(n).padStart(2, '0'); };
      datumVeld.min = nu.getFullYear() + '-' + pad(nu.getMonth() + 1) + '-' + pad(nu.getDate());
    }

    function toonFout(naam, tekst) {
      var veld = form.querySelector('[data-veld="' + naam + '"]');
      if (!veld) return;
      veld.classList.toggle('mis', !!tekst);
      var f = veld.querySelector('.fout');
      if (f && tekst) f.textContent = tekst;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var naam = form.querySelector('#res-naam').value.trim();
      var tel = form.querySelector('#res-tel').value.trim();
      var datum = form.querySelector('#res-datum').value;
      var tijd = form.querySelector('#res-tijd').value;
      var aantal = form.querySelector('#res-aantal').value;
      var wens = form.querySelector('#res-wens').value.trim();

      var goed = true;
      toonFout('naam', naam ? '' : 'Vul je naam in, dan weten we voor wie de tafel is.');
      if (!naam) goed = false;
      toonFout('tel', tel.replace(/\D/g, '').length >= 9 ? '' : 'Vul een telefoonnummer in waarop we je kunnen bereiken.');
      if (tel.replace(/\D/g, '').length < 9) goed = false;

      var dagFout = '';
      if (!datum) {
        dagFout = 'Kies een datum.';
      } else {
        var d = new Date(datum + 'T12:00:00');
        var dag = d.getDay();
        if (dag === 1 || dag === 2) dagFout = 'Op maandag en dinsdag is Planky gesloten. Kies woensdag t/m zondag.';
      }
      toonFout('datum', dagFout);
      if (dagFout) goed = false;

      toonFout('tijd', tijd ? '' : 'Kies een tijd tussen 10.00 en 16.30.');
      if (!tijd) goed = false;

      if (!goed) {
        var eerste = form.querySelector('.veld.mis input, .veld.mis select');
        if (eerste) eerste.focus();
        return;
      }

      var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
      var dObj = new Date(datum + 'T12:00:00');
      var mooiDatum = dagen[dObj.getDay()] + ' ' + dObj.getDate() + '-' + (dObj.getMonth() + 1) + '-' + dObj.getFullYear();

      var regels = [
        'Hoi Planky,',
        '',
        'Ik wil graag een tafel reserveren.',
        '',
        'Naam: ' + naam,
        'Telefoon: ' + tel,
        'Datum: ' + mooiDatum,
        'Tijd: ' + tijd,
        'Aantal personen: ' + aantal
      ];
      if (wens) regels.push('Opmerking: ' + wens);
      regels.push('', 'Groetjes,', naam);

      var onderwerp = 'Reservering ' + mooiDatum + ', ' + tijd + ', ' + aantal + (aantal === '1' ? ' persoon' : ' personen');
      var mail = 'mailto:info@plankydenbosch.nl'
        + '?subject=' + encodeURIComponent(onderwerp)
        + '&body=' + encodeURIComponent(regels.join('\n'));

      var bevestiging = document.querySelector('[data-bevestiging]');
      if (bevestiging) {
        bevestiging.classList.add('zichtbaar');
        bevestiging.setAttribute('tabindex', '-1');
        bevestiging.focus();
      }
      window.location.href = mail;
    });
  }
})();
