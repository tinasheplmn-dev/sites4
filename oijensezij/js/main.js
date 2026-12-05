/* Oijense Zij: site-eigen interactie. Fail-open: zonder JS staan alle inhoud en links er gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = '31653248807';

  /* ---------- menu: eigen sluitknop ---------- */
  var sluitMenu = document.querySelector('[data-menusluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitMenu && menuKnop) sluitMenu.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- na de hero ---------- */
  var heroEl = document.querySelector('[data-hero]');
  var naHero = function () { document.documentElement.classList.toggle('na-hero', !heroEl || heroEl.getBoundingClientRect().bottom < 80); };
  window.addEventListener('scroll', naHero, { passive: true }); naHero();

  /* ---------- tijd en openingstijden (bron: tarieven 2026) ---------- */
  function zonsondergang(d) {
    /* benadering NOAA voor Oss (51,77 N, 5,52 O), resultaat in lokale minuten na middernacht */
    var lat = 51.77 * Math.PI / 180, lon = 5.52;
    var start = new Date(d.getFullYear(), 0, 0), dag = Math.floor((d - start) / 864e5);
    var g = 2 * Math.PI / 365 * (dag - 1);
    var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl));
    var utc = 720 - 4 * (lon - ha * 180 / Math.PI) - eqt;
    return Math.round(utc - d.getTimezoneOffset());
  }
  function weeknummer(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n);
    return Math.ceil(((t - new Date(Date.UTC(t.getUTCFullYear(), 0, 1))) / 864e5 + 1) / 7);
  }
  function tijden(d) {
    var w = d.getDay(), zon = zonsondergang(d);
    if (w === 1) {
      var z = new Date(d.getFullYear(), 3, 6), e = new Date(d.getFullYear(), 9, 26, 23, 59);
      return d >= z && d <= e ? [13 * 60, 19 * 60] : null;
    }
    if (w >= 2 && w <= 4) return [9 * 60, zon];
    if (w === 5) return [9 * 60, weeknummer(d) % 2 === 0 ? 19 * 60 : zon];
    if (w === 6) return [9 * 60, 19 * 60];
    return [9 * 60, 18 * 60];
  }
  var uur = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  var dagnamen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var nu = new Date();

  document.querySelectorAll('[data-openstatus]').forEach(function (el) {
    var t = tijden(nu), m = nu.getHours() * 60 + nu.getMinutes(), tekst, open = false;
    if (t && m >= t[0] && m < t[1]) { open = true; tekst = 'Nu open, tot ' + uur(t[1]) + ' uur'; }
    else if (t && m < t[0]) tekst = 'Vandaag open vanaf ' + uur(t[0]) + ' uur';
    else {
      for (var i = 1; i < 8; i++) {
        var v = new Date(nu); v.setDate(nu.getDate() + i);
        var tv = tijden(v);
        if (tv) { tekst = (i === 1 ? 'Morgen' : dagnamen[v.getDay()].charAt(0).toUpperCase() + dagnamen[v.getDay()].slice(1)) + ' weer open vanaf ' + uur(tv[0]) + ' uur'; break; }
      }
      tekst = (t ? 'Nu gesloten. ' : 'Vandaag gesloten. ') + tekst;
    }
    el.querySelector('[data-status-tekst]').textContent = tekst;
    el.querySelector('.stip').classList.toggle('dicht', !open);
  });
  document.querySelectorAll('[data-dag="' + nu.getDay() + '"]').forEach(function (el) { el.classList.add('vandaag'); });
  document.querySelectorAll('[data-zon]').forEach(function (el) { el.textContent = 'vandaag ca. ' + uur(zonsondergang(nu)) + ' uur'; });

  /* ---------- starttijdenzoeker: Nexxchange-starttijden van Oijense Zij ---------- */
  document.querySelectorAll('[data-zoeker]').forEach(function (form) {
    var datum = form.querySelector('input[type="date"]');
    var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    if (datum) { datum.min = iso(nu); if (!datum.value) datum.value = iso(nu); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = datum && datum.value ? datum.value.split('-') : iso(nu).split('-');
      var url = form.action + '?date=' + d[2] + '.' + d[1] + '.' + d[0];
      var sp = form.querySelector('input[name="players"]:checked'); url += '&players=' + (sp ? sp.value : '2');
      var ho = form.querySelector('input[name="holes"]:checked'); if (ho) url += '&holes=' + ho.value;
      var dd = form.querySelector('input[name="dagdeel"]:checked');
      if (dd && dd.value === 'ochtend') url += '&hourTo=12';
      if (dd && dd.value === 'middag') url += '&hour=12&hourTo=17';
      if (dd && dd.value === 'avond') url += '&hour=17';
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
    });
  });

  /* ---------- scorekaart: de pagina als ronde van negen holes ---------- */
  var holes = [].slice.call(document.querySelectorAll('[data-hole]'));
  var kaart = document.querySelector('[data-scorekaart]');
  var mobiel = document.querySelector('[data-sk-mobiel]');
  if (holes.length && (kaart || mobiel)) {
    var rijen = kaart ? [].slice.call(kaart.querySelectorAll('.sk-rij')) : [];
    var streepjes = mobiel ? [].slice.call(mobiel.children) : [];
    var footer = document.querySelector('footer');
    var bijwerken = function () {
      var vh = window.innerHeight, huidige = -1;
      holes.forEach(function (h, i) {
        var r = h.getBoundingClientRect();
        var gespeeld = r.top < vh * 0.55;
        if (gespeeld) huidige = i;
        if (rijen[i]) rijen[i].classList.toggle('gespeeld', gespeeld && r.bottom < vh * 0.55);
        if (streepjes[i]) streepjes[i].classList.toggle('gespeeld', gespeeld);
      });
      rijen.forEach(function (r, i) { r.classList.toggle('nu', i === huidige); if (i === huidige) r.classList.add('gespeeld'); });
      var start = holes[0].getBoundingClientRect().top < vh * 0.8;
      var eind = footer && footer.getBoundingClientRect().top < vh * 0.9;
      var laatste = holes[holes.length - 1].getBoundingClientRect().bottom < vh * 0.3;
      var toon = start && !eind && !laatste;
      if (kaart) kaart.classList.toggle('zichtbaar', toon);
      if (mobiel) mobiel.classList.toggle('zichtbaar', start && !eind);
    };
    var bezig = false;
    window.addEventListener('scroll', function () { if (bezig) return; bezig = true; requestAnimationFrame(function () { bezig = false; bijwerken(); }); }, { passive: true });
    window.addEventListener('resize', bijwerken);
    bijwerken();
  }

  /* ---------- carrousel-pijlen ---------- */
  document.querySelectorAll('[data-car]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('aria-controls'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: stap * +b.dataset.car, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zetWa = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function (e) { e.preventDefault(); zetWa(waKaart.hidden); });
    waKaart.querySelector('[data-wa-sluit]').addEventListener('click', function () { zetWa(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) zetWa(false); });
  }

  /* ---------- lange lijsten op mobiel dichtklappen (eerste blijft open) ---------- */
  if (window.innerWidth < 640) document.querySelectorAll('[data-mobiel-dicht] details').forEach(function (d, i) { if (i) d.open = false; });

  /* ---------- onderwerp vooraf kiezen via ?onderwerp= ---------- */
  var ow = new URLSearchParams(location.search).get('onderwerp');
  if (ow) { var r = document.querySelector('[data-onderwerp-keuze="' + ow + '"]'); if (r) r.checked = true; }

  /* ---------- formulieren (Mettafel-backend, met WhatsApp als vangnet) ---------- */
  document.querySelectorAll('[data-formulier]').forEach(function (form) {
    var soort = form.dataset.formulier;
    var fout = function (input, tekst) {
      var v = input.closest('.veld'); if (!v) return;
      v.classList.toggle('fout', !!tekst);
      var m = v.querySelector('.foutmelding');
      if (tekst) { if (!m) { m = document.createElement('p'); m.className = 'foutmelding'; v.appendChild(m); } m.textContent = tekst; input.setAttribute('aria-invalid', 'true'); }
      else { if (m) m.remove(); input.removeAttribute('aria-invalid'); }
    };
    var toets = function (i) {
      var w = (i.value || '').trim();
      if (i.required && !w) return i.dataset.leeg || 'Dit veld hebben we nodig.';
      if (w && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w)) return 'Dit e-mailadres klopt nog niet.';
      if (w && i.type === 'tel' && w.replace(/\D/g, '').length < 10) return 'Dit nummer lijkt te kort.';
      return '';
    };
    form.addEventListener('focusout', function (e) { if (e.target.matches('input, textarea') && e.target.value) fout(e.target, toets(e.target)); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var eerste = null;
      [].slice.call(form.querySelectorAll('input:not([type="radio"]):not([type="checkbox"]), textarea')).forEach(function (i) { var t = toets(i); fout(i, t); if (t && !eerste) eerste = i; });
      if (eerste) { eerste.focus(); return; }
      var knop = form.querySelector('[type="submit"]'), meld = form.querySelector('[data-formfout]');
      knop.disabled = true; meld.hidden = true;
      var g = {};
      new FormData(form).forEach(function (v, k) { g[k] = typeof v === 'string' ? v.trim() : v; });
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(g) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(); return j; }); })
        .then(function (j) {
          [].slice.call(form.children).forEach(function (c) { if (!c.matches('[data-verzonden]')) c.hidden = true; });
          var k = form.querySelector('[data-verzonden]'); k.hidden = false;
          var nr = k.querySelector('[data-nummer]'); if (nr) nr.textContent = j.id;
          k.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'center' });
        })
        .catch(function () {
          knop.disabled = false; meld.hidden = false;
          var regels = Object.keys(g).filter(function (k) { return g[k]; }).map(function (k) { return k + ': ' + g[k]; }).join('\n');
          var tekst = 'Hallo Oijense Zij, ' + (form.dataset.onderwerp || 'een vraag') + '.\n' + regels;
          meld.innerHTML = 'Versturen lukte niet. <a class="tekstlink" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(tekst) + '">Stuur het via WhatsApp</a> of mail naar <a class="tekstlink" href="mailto:info@oijensezij.nl">info@oijensezij.nl</a>.';
        });
    });
  });
})();
