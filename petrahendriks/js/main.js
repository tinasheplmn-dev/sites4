/* Petra Hendriks: site-eigen gedrag. Alles fail-open: zonder dit script staat er een complete pagina. */
(function () {
  'use strict';
  var kalm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Actieve stap en gouden lijn in het plan */
  var stappen = document.querySelector('[data-plan-stappen]');
  var vellen = [].slice.call(document.querySelectorAll('[data-vel]'));
  var volgVel = function () {
    if (!stappen || !vellen.length) return;
    var lijst = stappen.children, hoogte = innerHeight * 0.5, nu = 0;
    vellen.forEach(function (v, i) { if (v.getBoundingClientRect().top < hoogte) nu = i; });
    [].forEach.call(lijst, function (li, i) { li.classList.toggle('nu', i === nu); });
    stappen.style.setProperty('--plan-p', ((nu + 1) / vellen.length).toFixed(3));
  };
  /* Lijn die zich tekent bij het scrollen */
  var lijnen = [].slice.call(document.querySelectorAll('[data-teken]'));
  var teken = function () {
    var h = innerHeight;
    lijnen.forEach(function (svg) {
      var r = svg.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (h * 0.95 - r.top) / (r.height + h * 0.45)));
      svg.style.setProperty('--uit', kalm ? 0 : (1 - p).toFixed(3));
    });
    volgVel();
  };
  var wacht = false;
  addEventListener('scroll', function () { if (!wacht) { wacht = true; requestAnimationFrame(function () { wacht = false; teken(); }); } }, { passive: true });
  addEventListener('resize', teken, { passive: true });
  teken();

  /* Beursblok verdwijnt na de beurs */
  document.querySelectorAll('[data-tot]').forEach(function (el) {
    if (Date.now() > new Date(el.dataset.tot).getTime()) el.hidden = true;
  });

  /* WhatsApp-kaartje */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    waKnop.addEventListener('click', function () { zet(waKaart.hidden); });
    var x = document.querySelector('[data-wa-sluit]');
    if (x) x.addEventListener('click', function () { zet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zet(false); });
  }

  /* Formulier: bouwt een net bericht en opent WhatsApp of de mailclient */
  var form = document.querySelector('[data-form]');
  if (form) {
    var dienst = new URLSearchParams(location.search).get('dienst');
    if (dienst && form.onderwerp) {
      [].forEach.call(form.onderwerp.options, function (o) { if (o.value === dienst) form.onderwerp.value = dienst; });
    }
    var via = 'whatsapp';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true;
      form.querySelectorAll('[required]').forEach(function (v) {
        var fout = v.parentElement.querySelector('.fout');
        var leeg = !v.value.trim();
        if (fout) fout.hidden = !leeg;
        v.setAttribute('aria-invalid', leeg ? 'true' : 'false');
        if (leeg && goed) { v.focus(); goed = false; }
      });
      if (!goed) return;
      var regels = ['Hoi Petra, ik heb een vraag via je website.', '', 'Naam: ' + form.naam.value.trim(), 'Onderwerp: ' + form.onderwerp.value, 'Telefoon: ' + form.telefoon.value.trim()];
      if (form.email.value.trim()) regels.push('E-mail: ' + form.email.value.trim());
      if (form.bericht.value.trim()) regels.push('', form.bericht.value.trim());
      var t = regels.join('\n');
      if (via === 'mail') location.href = 'mailto:petra@petrahendriks.design?subject=' + encodeURIComponent(form.onderwerp.value) + '&body=' + encodeURIComponent(t);
      else window.open('https://wa.me/31610568121?text=' + encodeURIComponent(t), '_blank', 'noopener');
      var b = form.querySelector('.bevestiging');
      if (b) b.hidden = false;
    });
  }
})();
