/* Otter Taxaties: site-eigen gedrag bovenop motion.js.
   Alles fail-open: zonder dit script werkt elke link, staat alle inhoud er
   en verstuurt het formulier zich als mail. */
(function () {
  'use strict';

  /* ---------- Carrousel-knoppen (reviews op mobiel) ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var sectie = rij.closest('section');
    var knoppen = sectie && sectie.querySelector('.carrousel-knoppen');
    if (!knoppen) return;
    var stap = function (r) {
      var kaart = rij.firstElementChild;
      rij.scrollBy({ left: r * (kaart ? kaart.getBoundingClientRect().width + 16 : 300), behavior: 'smooth' });
    };
    var v = knoppen.querySelector('[data-vorige]');
    var n = knoppen.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n) n.addEventListener('click', function () { stap(1); });
  });

  /* ---------- Vragen op mobiel inklappen (alles staat open in de HTML) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('[data-mobiel-dicht]').forEach(function (groep) {
      groep.querySelectorAll('details').forEach(function (d, k) { if (k > 0) d.open = false; });
    });
  }

  /* ---------- Formulieren: offerte en bericht ---------- */
  document.querySelectorAll('[data-aanvraag]').forEach(function (form) {
    var MAIL = 'contact@ottertaxaties.nl';
    var soort = form.getAttribute('data-aanvraag');

    /* type woonhuis of type appartement tonen, afhankelijk van de keuze */
    var wissel = function () {
      var keuze = form.querySelector('input[name="soort"]:checked');
      form.querySelectorAll('[data-alleen]').forEach(function (blok) {
        blok.classList.toggle('toon', !!keuze && blok.getAttribute('data-alleen') === keuze.value);
      });
    };
    form.querySelectorAll('input[name="soort"]').forEach(function (r) { r.addEventListener('change', wissel); });
    wissel();

    var meld = function (veld, tekst) {
      var wrap = veld && (veld.closest('.veld') || veld.closest('.keuze'));
      if (!wrap) return;
      var fout = wrap.querySelector('.fout');
      if (!fout) { fout = document.createElement('span'); fout.className = 'fout'; fout.setAttribute('role', 'alert'); wrap.appendChild(fout); }
      fout.textContent = tekst || '';
      fout.hidden = !tekst;
      wrap.classList.toggle('mis', !!tekst);
    };

    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var goed = true;
      form.querySelectorAll('[data-verplicht]').forEach(function (veld) {
        var naam = veld.getAttribute('name');
        var waarde = String(d.get(naam) || '').trim();
        var tekst = '';
        if (!waarde) tekst = veld.getAttribute('data-verplicht');
        else if (veld.type === 'email' && !/^\S+@\S+\.\S+$/.test(waarde)) tekst = 'Dit e-mailadres lijkt niet te kloppen.';
        else if (veld.type === 'tel' && waarde.replace(/\D/g, '').length < 10) tekst = 'Vul een telefoonnummer in van tien cijfers.';
        else if (naam === 'postcode' && !/^\d{4}/.test(waarde)) tekst = 'Vul de vier cijfers van de postcode in.';
        if (veld.type === 'radio') { if (veld === form.querySelector('[name="' + naam + '"]')) meld(veld, tekst); }
        else meld(veld, tekst);
        if (tekst) goed = false;
      });
      if (!goed) {
        var eerste = form.querySelector('.mis input, .mis textarea');
        if (eerste) eerste.focus();
        return;
      }

      var gegevens = {};
      d.forEach(function (w, k) { if (String(w).trim()) gegevens[k] = gegevens[k] ? gegevens[k] + ', ' + w : w; });
      var knop = form.querySelector('button[type="submit"]');
      if (knop) { knop.disabled = true; knop.dataset.tekst = knop.innerHTML; knop.textContent = 'Even geduld...'; }

      var klaar = function () {
        form.hidden = true;
        var bev = form.parentElement.querySelector('[data-bevestiging]');
        if (bev) {
          bev.hidden = false;
          var n = bev.querySelector('[data-naam]');
          if (n) n.textContent = String(gegevens.voornaam || gegevens.naam || '').split(' ')[0];
          bev.focus();
          bev.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };
      var viaMail = function () {
        var regels = Object.keys(gegevens).map(function (k) { return k + ': ' + gegevens[k]; }).join('\n');
        var onderwerp = soort === 'offerte' ? 'Offerteaanvraag taxatie ' + (gegevens.postcode || '') : 'Bericht via de website';
        window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels);
        klaar();
      };
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gegevens) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
        .then(function (j) { if (j && j.ok) klaar(); else viaMail(); })
        .catch(viaMail)
        .finally(function () { if (knop) { knop.disabled = false; knop.innerHTML = knop.dataset.tekst; } });
    });
  });
})();
