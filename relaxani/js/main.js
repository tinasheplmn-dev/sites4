/* Relaxani: site-eigen interactie. Fail-open: zonder JS staat alles er en werken alle links. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- menu sluiten met de eigen sluitknop ---------- */
  var sluitMenu = document.querySelector('[data-menusluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitMenu && menuKnop) sluitMenu.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });
  document.querySelectorAll('[data-menu] nav a').forEach(function (a) { a.addEventListener('click', function () { if (menuKnop && menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); }); });

  /* ---------- na de hero: WhatsApp-knop op mobiel tonen ---------- */
  var heroEl = document.querySelector('[data-hero]');
  var naHero = function () { document.documentElement.classList.toggle('na-hero', !heroEl || heroEl.getBoundingClientRect().bottom < 80); };
  window.addEventListener('scroll', naHero, { passive: true }); naHero();

  /* ---------- metamorfose: voor en na ---------- */
  document.querySelectorAll('[data-vergelijk]').forEach(function (v) {
    var range = v.querySelector('input[type="range"]');
    var zet = function (w) { v.style.setProperty('--pos', w + '%'); };
    range.addEventListener('input', function () { zet(range.value); });
    zet(range.value);
    /* zachte hint: de schuif ademt één keer heen en weer zodra hij in beeld komt */
    if (!kalm && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return; io.disconnect();
        var t0 = null;
        var stap = function (t) {
          if (!t0) t0 = t; var p = (t - t0) / 1600; if (p > 1) p = 1;
          var w = 50 + Math.sin(p * Math.PI * 2) * 18 * (1 - p);
          if (document.activeElement !== range) { range.value = w; zet(w); }
          if (p < 1) requestAnimationFrame(stap);
        };
        setTimeout(function () { requestAnimationFrame(stap); }, 500);
      }, { threshold: .5 });
      io.observe(v);
    }
    var tabs = document.querySelector('[data-meta-tabs]');
    if (!tabs) return;
    var knoppen = [].slice.call(tabs.querySelectorAll('[role="tab"]'));
    var voor = v.querySelector('[data-voor-beeld]'), na = v.querySelector('[data-na-beeld]');
    var kies = function (k, focus) {
      knoppen.forEach(function (b) { var aan = b === k; b.setAttribute('aria-selected', String(aan)); b.tabIndex = aan ? 0 : -1; });
      voor.src = k.dataset.voor; na.src = k.dataset.na;
      voor.alt = 'Het zwembad in ' + k.dataset.plaats + ' voor de renovatie';
      na.alt = 'Na de renovatie door Relaxani in ' + k.dataset.plaats;
      range.value = 50; zet(50);
      if (focus) k.focus();
    };
    knoppen.forEach(function (k, i) {
      k.tabIndex = i === 0 ? 0 : -1;
      k.addEventListener('click', function () { kies(k); });
      k.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : null;
        if (j === null) return; e.preventDefault(); kies(knoppen[(j + knoppen.length) % knoppen.length], true);
      });
    });
  });

  /* ---------- carrousel-pijlen ---------- */
  document.querySelectorAll('[data-car]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = b.closest('.wrap').querySelector('[data-carrousel]');
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 14 : 300;
      rij.scrollBy({ left: stap * +b.dataset.car, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zetWa = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { zetWa(waKaart.hidden); });
    waKaart.querySelector('[data-wa-sluit]').addEventListener('click', function () { zetWa(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) zetWa(false); });
  }

  /* ---------- galerij: filter en lichtbak ---------- */
  var galerij = document.querySelector('[data-galerij]');
  if (galerij) {
    var figs = [].slice.call(galerij.querySelectorAll('figure'));
    var filters = [].slice.call(document.querySelectorAll('[data-filter]'));
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === f)); });
        figs.forEach(function (fig) { fig.hidden = f.dataset.filter !== 'alle' && fig.dataset.cat !== f.dataset.filter; });
      });
    });
    var bak, beeld, bijschrift, huidig = 0;
    var zichtbaar = function () { return figs.filter(function (f) { return !f.hidden; }); };
    var toon = function (i) {
      var lijst = zichtbaar(); huidig = (i + lijst.length) % lijst.length;
      beeld.src = lijst[huidig].dataset.groot; beeld.alt = lijst[huidig].querySelector('img').alt;
      bijschrift.textContent = lijst[huidig].querySelector('figcaption').textContent + ' · ' + (huidig + 1) + ' van ' + lijst.length;
    };
    var sluit = function () { if (bak) { bak.remove(); bak = null; document.body.style.overflow = ''; } };
    figs.forEach(function (f) {
      f.tabIndex = 0; f.setAttribute('role', 'button');
      var open = function () {
        bak = document.createElement('div'); bak.className = 'lichtbak'; bak.setAttribute('role', 'dialog'); bak.setAttribute('aria-label', 'Foto vergroot');
        bak.innerHTML = '<img alt=""><p></p><button class="lb-sluit" aria-label="Sluiten"><svg class="icoon"><use href="assets/iconen.svg#i-sluit"/></svg></button><button class="lb-vorige" aria-label="Vorige foto"><svg class="icoon"><use href="assets/iconen.svg#i-pijl-l"/></svg></button><button class="lb-volgende" aria-label="Volgende foto"><svg class="icoon"><use href="assets/iconen.svg#i-pijl"/></svg></button>';
        document.body.appendChild(bak); document.body.style.overflow = 'hidden';
        beeld = bak.querySelector('img'); bijschrift = bak.querySelector('p');
        toon(zichtbaar().indexOf(f));
        bak.querySelector('.lb-sluit').addEventListener('click', sluit);
        bak.querySelector('.lb-vorige').addEventListener('click', function () { toon(huidig - 1); });
        bak.querySelector('.lb-volgende').addEventListener('click', function () { toon(huidig + 1); });
        bak.addEventListener('click', function (e) { if (e.target === bak) sluit(); });
        bak.querySelector('.lb-sluit').focus();
      };
      f.addEventListener('click', open);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    document.addEventListener('keydown', function (e) {
      if (!bak) return;
      if (e.key === 'Escape') sluit();
      if (e.key === 'ArrowRight') toon(huidig + 1);
      if (e.key === 'ArrowLeft') toon(huidig - 1);
    });
  }

  /* ---------- FAQ op mobiel dichtklappen (behalve de eerste) ---------- */
  if (window.innerWidth < 640) document.querySelectorAll('.faq details').forEach(function (d, i) { if (i) d.open = false; });

  /* ---------- aanvraagformulier ---------- */
  var form = document.querySelector('[data-aanvraag]');
  if (form) {
    var q = new URLSearchParams(location.search);
    if (q.get('type')) { var r = form.querySelector('[data-type-keuze="' + q.get('type') + '"]'); if (r) r.checked = true; }
    var fout = function (input, tekst) {
      var v = input.closest('.veld'); v.classList.toggle('fout', !!tekst);
      var m = v.querySelector('.foutmelding');
      if (tekst) { if (!m) { m = document.createElement('p'); m.className = 'foutmelding'; v.appendChild(m); } m.textContent = tekst; input.setAttribute('aria-invalid', 'true'); }
      else { if (m) m.remove(); input.removeAttribute('aria-invalid'); }
    };
    var toets = function (i) {
      var w = i.value.trim();
      if (i.required && !w) return i.name === 'naam' ? 'Vul je naam in.' : 'Vul je telefoon- of gsm-nummer in.';
      if (w && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w)) return 'Dit e-mailadres klopt nog niet.';
      if (w && i.type === 'tel' && w.replace(/\D/g, '').length < 9) return 'Dit nummer lijkt te kort.';
      return '';
    };
    form.addEventListener('focusout', function (e) { if (e.target.matches('input') && e.target.value) fout(e.target, toets(e.target)); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var eerste = null;
      [form.naam, form.telefoon, form.email].forEach(function (i) { var t = toets(i); fout(i, t); if (t && !eerste) eerste = i; });
      if (eerste) { eerste.focus(); return; }
      var knop = form.querySelector('[type="submit"]'), meld = form.querySelector('[data-formfout]');
      knop.disabled = true; meld.hidden = true;
      var keuze = form.querySelector('input[name="type"]:checked');
      var g = { naam: form.naam.value.trim(), telefoon: form.telefoon.value.trim(), email: form.email.value.trim(), gemeente: form.gemeente.value.trim(), type: keuze ? keuze.value : '', bericht: form.bericht.value.trim() };
      fetch('/api/aanvraag', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(g) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(); return j; }); })
        .then(function (j) {
          [].slice.call(form.children).forEach(function (c) { if (!c.matches('[data-klaar]')) c.hidden = true; });
          var k = form.querySelector('[data-klaar]'); k.hidden = false;
          k.querySelector('[data-klaar-tekst]').textContent = 'Je aanvraag (' + j.id + ') is binnen. Stefan neemt zo snel mogelijk contact met je op.';
          k.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'center' });
        })
        .catch(function () {
          knop.disabled = false; meld.hidden = false;
          var tekst = 'Hallo Stefan, ik ben ' + g.naam + ' (' + g.telefoon + '). ' + (g.type ? 'Onderwerp: ' + g.type + '. ' : '') + (g.gemeente ? 'Gemeente: ' + g.gemeente + '. ' : '') + g.bericht;
          meld.innerHTML = 'Versturen lukte niet. <a class="tekstlink" href="https://wa.me/32485944510?text=' + encodeURIComponent(tekst) + '">Stuur je aanvraag via WhatsApp</a> of bel <a class="tekstlink" href="tel:+32485944510">0485 94 45 10</a>.';
        });
    });
  }
})();
