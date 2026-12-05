/* Nivago: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = '31652114275', MAIL = 'info@nivagotuinprojecten.nl';

  /* menu sluiten met het kruisje */
  var sluitKnop = document.querySelector('[data-menusluit]'), menuKnop = document.querySelector('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* werkuren: ma t/m za 08.00-17.00 */
  (function () {
    var nu = new Date(), dag = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60, open = dag >= 1 && dag <= 6 && uur >= 8 && uur < 17, tekst;
    if (open) tekst = 'Nu aan het werk, tot 17.00';
    else if (dag >= 1 && dag <= 6 && uur < 8) tekst = 'Vandaag bereikbaar vanaf 08.00';
    else tekst = (dag === 6 || dag === 0) ? 'Maandag weer bereikbaar vanaf 08.00' : 'Morgen weer bereikbaar vanaf 08.00';
    if (dag === 6 && uur >= 17) tekst = 'Maandag weer bereikbaar vanaf 08.00';
    document.querySelectorAll('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    document.querySelectorAll('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* hero-video: pauzeerknop, en stil bij minder beweging */
  var video = document.querySelector('[data-hero-video]'), vKnop = document.querySelector('[data-video-knop]');
  if (video && vKnop) {
    var zet = function () {
      vKnop.innerHTML = '<svg aria-hidden="true"><use href="assets/iconen.svg#' + (video.paused ? 'i-speel' : 'i-pauze') + '"/></svg>';
      vKnop.setAttribute('aria-label', video.paused ? 'Video afspelen' : 'Video pauzeren');
    };
    if (kalm) { video.removeAttribute('autoplay'); video.pause(); }
    vKnop.addEventListener('click', function () { if (video.paused) video.play().catch(function () {}); else video.pause(); });
    video.addEventListener('play', zet); video.addEventListener('pause', zet);
    zet();
  }

  /* WhatsApp-kaartje */
  var waKnop = document.querySelector('[data-wa-knop]'), waKaart = document.getElementById('wa-kaart'), waSluit = document.querySelector('[data-wa-sluit]');
  if (waKnop && waKaart) {
    var toon = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { toon(waKaart.hidden); });
    if (waSluit) waSluit.addEventListener('click', function () { toon(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) toon(false); });
  }

  /* onder je tuin: laag in beeld kleurt de doorsnede mee, klikken scrollt naar de laag */
  var lagen = document.querySelector('[data-lagen]');
  if (lagen) {
    var knoppen = [].slice.call(lagen.querySelectorAll('[data-laag-knop]'));
    var kaarten = [].slice.call(lagen.querySelectorAll('[data-laag]'));
    var actief = function (i) {
      knoppen.forEach(function (k, n) { k.classList.toggle('aan', n === i); k.setAttribute('aria-selected', String(n === i)); });
    };
    knoppen.forEach(function (k, i) {
      k.addEventListener('click', function () { actief(i); kaarten[i].scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'center' }); });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (items) {
        items.forEach(function (it) { if (it.isIntersecting) actief(parseInt(it.target.getAttribute('data-laag'), 10)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      kaarten.forEach(function (k) { io.observe(k); });
    }
  }

  /* carrouselpijlen */
  document.querySelectorAll('[data-vorige],[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('data-vorige') || b.getAttribute('data-volgende'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* contactformulier: zet het bericht klaar in WhatsApp of de mail */
  var form = document.querySelector('[data-formulier]');
  if (form) {
    var fout = form.querySelector('[data-fout]'), via = 'whatsapp';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form), naam = (d.get('naam') || '').trim(), tel = (d.get('telefoon') || '').trim();
      if (!naam || !tel) { fout.hidden = false; form.querySelector(naam ? '[name=telefoon]' : '[name=naam]').focus(); return; }
      fout.hidden = true;
      var regels = ['Hallo Nivago,', '', 'Ik heb interesse in: ' + d.get('dienst') + '.'];
      if ((d.get('bericht') || '').trim()) regels.push('', d.get('bericht').trim());
      regels.push('', 'Naam: ' + naam, 'Telefoon: ' + tel);
      if ((d.get('email') || '').trim()) regels.push('E-mail: ' + d.get('email').trim());
      if ((d.get('plaats') || '').trim()) regels.push('Plaats: ' + d.get('plaats').trim());
      var tekst = regels.join('\n');
      if (via === 'mail') location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Aanvraag ' + d.get('dienst') + ' via de website') + '&body=' + encodeURIComponent(tekst);
      else window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
    });
  }
})();
