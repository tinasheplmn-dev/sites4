/* main.js: wat Purple Gym eigen heeft, bovenop motion.js.
   Alles fail-open: zonder dit script staat er een complete, werkende site. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Live openstatus ----------
     Elke dag open van 06.00 tot 23.00. Zonder script staat de vaste regel er. */
  var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function status() {
    var nu = new Date();
    var min = nu.getHours() * 60 + nu.getMinutes();
    if (min >= 360 && min < 1380) return { open: true, tekst: 'Nu open, tot 23.00 uur' };
    if (min < 360) return { open: false, tekst: 'Vandaag open vanaf 06.00 uur' };
    return { open: false, tekst: 'Morgen weer open vanaf 06.00 uur' };
  }
  document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var s = status();
    var stip = el.querySelector('.stip');
    var tekst = el.querySelector('[data-status-tekst]');
    if (stip) stip.classList.toggle('dicht', !s.open);
    if (tekst) tekst.textContent = s.tekst;
  });
  /* vandaag oplichten in de tijdentabel */
  var vandaag = dagen[new Date().getDay()];
  document.querySelectorAll('[data-dag="' + vandaag + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  /* ---------- Het spiegelmoment ----------
     --spiegel loopt van 0 naar 1 terwijl de sticky zaal in beeld staat:
     de cirkel zwelt open tot de hele zaal zichtbaar is. */
  var spiegel = document.querySelector('[data-spiegel]');
  if (spiegel && !kalm && document.documentElement.classList.contains('js')) {
    var bezig = false;
    var zet = function () {
      bezig = false;
      var r = spiegel.getBoundingClientRect();
      var reis = r.height - window.innerHeight;
      var p = reis > 0 ? -r.top / reis : 1;
      p = Math.max(0, Math.min(1, p));
      /* iets eerder helemaal open, zodat de tekst even blijft staan */
      spiegel.style.setProperty('--spiegel', Math.min(1, p * 1.2).toFixed(4));
    };
    var vraag = function () { if (!bezig) { bezig = true; requestAnimationFrame(zet); } };
    window.addEventListener('scroll', vraag, { passive: true });
    window.addEventListener('resize', vraag, { passive: true });
    zet();
  }

  /* ---------- Carrousel-pijlen ---------- */
  document.querySelectorAll('[data-pijlen]').forEach(function (groep) {
    var rij = document.getElementById(groep.getAttribute('data-pijlen'));
    if (!rij) return;
    groep.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var kaart = rij.firstElementChild;
        var stap = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: b.dataset.richting === 'terug' ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- WhatsApp-uitnodiging ---------- */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.querySelector('[data-wa-kaart]');
  if (waKnop && waKaart) {
    waKnop.addEventListener('click', function (e) {
      e.preventDefault();
      var open = waKaart.hidden;
      waKaart.hidden = !open;
      waKnop.setAttribute('aria-expanded', String(open));
    });
    waKaart.querySelector('.sluit').addEventListener('click', function () {
      waKaart.hidden = true;
      waKnop.setAttribute('aria-expanded', 'false');
    });
  }

  /* ---------- Formulieren (proefperiode en vragen) ----------
     Versturen naar de eigen backend. Lukt dat niet, dan valt het terug op
     een mail met alles al ingevuld, zodat er nooit een aanvraag verloren gaat. */
  document.querySelectorAll('form[data-aanvraag]').forEach(function (form) {
    var soort = form.getAttribute('data-aanvraag');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var fout = form.querySelector('[data-fout-voor="' + veld.name + '"]');
        var leeg = !veld.value.trim();
        var slecht = !leeg && veld.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(veld.value);
        if (fout) {
          fout.hidden = !(leeg || slecht);
          fout.textContent = leeg ? 'Vul dit even in.' : 'Dit e-mailadres klopt nog niet helemaal.';
        }
        if (leeg || slecht) { if (ok) veld.focus(); ok = false; }
      });
      if (!ok) return;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var knop = form.querySelector('button[type="submit"]');
      knop.disabled = true;
      knop.setAttribute('aria-busy', 'true');
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
        .then(function () { klaar(form); })
        .catch(function () {
          var regels = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
          var onderwerp = soort === 'proeftraining' ? 'Aanvraag proefperiode' : 'Vraag via de website';
          location.href = 'mailto:info@purplegym.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels);
          klaar(form);
        });
    });
  });
  function klaar(form) {
    var bev = document.getElementById(form.getAttribute('data-bevestiging'));
    form.hidden = true;
    if (bev) { bev.hidden = false; bev.setAttribute('tabindex', '-1'); bev.focus(); }
  }
})();
