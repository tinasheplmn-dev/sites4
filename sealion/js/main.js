/* Sealion Yachts: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript is de WhatsApp-knop een gewone link, staat het hele aanbod
   zichtbaar, is de hero een foto en zijn de video's links naar YouTube niet nodig. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var WA = '31617005399', MAIL = 'info@sealionyachts.nl';
  var openWa = function (tekst) {
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(tekst);
    var w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;
  };

  /* menu sluiten met het kruisje */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* bereikbaarheid: ma-za 09.00-18.00 */
  (function () {
    var nu = new Date(), d = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60, tekst, open = false;
    if (d !== 0 && uur >= 9 && uur < 18) { tekst = 'Daniel is nu bereikbaar, tot 18.00 uur'; open = true; }
    else if (d !== 0 && uur < 9) tekst = 'Vandaag bereikbaar vanaf 09.00 uur';
    else tekst = 'Weer bereikbaar ' + (d === 6 || d === 0 ? 'maandag' : 'morgen') + ' vanaf 09.00 uur';
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* hero-film: alleen op een breed scherm en zonder 'minder beweging' */
  var film = $('[data-hero-video]');
  if (film && !kalm && window.matchMedia('(min-width: 641px)').matches && !(navigator.connection && navigator.connection.saveData)) {
    film.src = film.getAttribute('data-src');
    film.preload = 'auto';
    film.addEventListener('canplay', function () { var p = film.play(); if (p && p.catch) p.catch(function () {}); }, { once: true });
    film.load();
  }

  /* WhatsApp-widget: de knop is een gewone link, met JS opent eerst het kaartje */
  var waKnop = $('[data-wa-knop]'), waKaart = $('#wa-kaart');
  if (waKnop && waKaart) {
    var toon = function (aan) { waKaart.hidden = !aan; waKnop.setAttribute('aria-expanded', String(aan)); };
    waKnop.addEventListener('click', function (e) { e.preventDefault(); toon(waKaart.hidden); });
    $('[data-wa-sluit]', waKaart).addEventListener('click', function () { toon(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) toon(false); });
  }

  /* filter in het aanbod */
  var filter = $('[data-filter]'), doel = $('[data-filter-doel]');
  if (filter && doel) {
    $$('button', filter).forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        $$('button', filter).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-soort]', doel).forEach(function (k) { k.hidden = f !== 'alles' && k.getAttribute('data-soort') !== f; });
      });
    });
  }

  /* carrouselpijlen */
  $$('[data-vorige],[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('data-vorige') || b.getAttribute('data-volgende'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* lichtbak */
  var bak = $('[data-lichtbak]');
  if (bak && typeof bak.showModal === 'function') {
    var bakImg = $('[data-lichtbak-img]', bak), reeks = [], nr = 0;
    var laat = function (i) { nr = (i + reeks.length) % reeks.length; var a = reeks[nr]; bakImg.src = a.getAttribute('href'); bakImg.alt = ($('img', a) || {}).alt || ''; };
    $$('[data-galerij]').forEach(function (g) {
      var links = $$('[data-groot]', g);
      links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); reeks = links; laat(i); bak.showModal(); }); });
    });
    $('[data-lichtbak-sluit]', bak).addEventListener('click', function () { bak.close(); });
    $('[data-lichtbak-vorige]', bak).addEventListener('click', function () { laat(nr - 1); });
    $('[data-lichtbak-volgende]', bak).addEventListener('click', function () { laat(nr + 1); });
    bak.addEventListener('click', function (e) { if (e.target === bak) bak.close(); });
    document.addEventListener('keydown', function (e) { if (!bak.open) return; if (e.key === 'ArrowLeft') laat(nr - 1); if (e.key === 'ArrowRight') laat(nr + 1); });
  }

  /* YouTube pas laden na een klik, in de privacyvriendelijke modus */
  $$('[data-yt]').forEach(function (blok) {
    var knop = $('button', blok);
    knop.addEventListener('click', function () {
      var id = blok.getAttribute('data-yt');
      blok.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    });
  });

  /* beurzen die voorbij zijn grijs */
  var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
  $$('[data-eind]').forEach(function (b) { var d = new Date(b.getAttribute('data-eind') + 'T23:59'); if (d < vandaag) b.classList.add('voorbij'); });

  /* formulieren: klaarzetten in WhatsApp of het mailprogramma */
  var verzamel = function (form) {
    var regels = [];
    $$('input, select, textarea', form).forEach(function (el) {
      if (!el.name || (el.type === 'radio' && !el.checked)) return;
      var v = (el.value || '').trim(); if (v) regels.push(el.name + ': ' + v);
    });
    return regels;
  };
  var verstuur = function (form, via, titel) {
    var leeg = $$('[required]', form).filter(function (el) { return !el.value.trim(); });
    if (leeg.length) { leeg[0].focus(); leeg[0].setAttribute('aria-invalid', 'true'); return; }
    var regels = verzamel(form);
    if (via === 'mail') location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(titel) + '&body=' + encodeURIComponent(regels.join('\n'));
    else openWa(titel + '\n\n' + regels.join('\n'));
  };
  $$('[data-formulier], [data-snelform]').forEach(function (form) {
    var via = 'wa';
    $$('[data-via]', form).forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var titel = form.hasAttribute('data-snelform') ? 'Aanvraag gratis waardebepaling' : 'Vraag via de website';
      verstuur(form, via, titel);
    });
  });
  /* contactformulier vooraf invullen vanuit een bootpagina */
  var form = $('[data-formulier]'), q = new URLSearchParams(location.search).get('onderwerp');
  if (form && q) {
    var boot = $('[data-boot-veld]', form); if (boot) boot.value = q;
    var radio = /astus/i.test(q) ? 'Astus trimaran' : 'Boot kopen';
    var r = form.querySelector('input[value="' + radio + '"]'); if (r) r.checked = true;
  }
})();
