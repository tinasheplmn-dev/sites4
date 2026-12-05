/* Sars: site-eigen interactie. Alles fail-open: zonder dit script werkt elke link
   en staat alle inhoud er gewoon. motion.js doet reveals, menu, header en actiebalk. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- sluitknop in het mobiele menu ---------- */
  var sluit = $('[data-menusluit]');
  var menuKnop = $('[data-menuknop]');
  if (sluit && menuKnop) sluit.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); menuKnop.focus(); });
  /* uitklapmenu Diensten: op klik open houden voor toetsenbord en touch */
  $$('.nav-diensten > button').forEach(function (b) {
    b.addEventListener('click', function () { b.parentElement.querySelector('a').focus(); });
  });

  /* ---------- WhatsApp-widget ----------
     De knop is een echte wa.me-link. Met JavaScript opent hij eerst het kaartje. */
  var wa = $('[data-wa]');
  if (wa) {
    var waKnop = $('[data-wa-knop]', wa);
    var kaart = $('#wa-kaart', wa);
    var zet = function (open) {
      kaart.hidden = !open;
      waKnop.setAttribute('aria-expanded', String(open));
      waKnop.setAttribute('aria-label', open ? 'WhatsApp-venster sluiten' : 'Stuur Sars een WhatsApp-bericht');
    };
    waKnop.addEventListener('click', function (e) { e.preventDefault(); zet(kaart.hidden); if (!kaart.hidden) $('.wa-open', kaart).focus(); });
    $('[data-wa-sluit]', wa).addEventListener('click', function () { zet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !kaart.hidden) { zet(false); waKnop.focus(); } });
    /* schuif de knop omhoog zodra de mobiele actiebalk zichtbaar is */
    var balk = $('[data-mobielcta]');
    if (balk && 'MutationObserver' in window) {
      new MutationObserver(function () { document.body.classList.toggle('actiebalk-aan', balk.classList.contains('zichtbaar')); })
        .observe(balk, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ---------- verzendlabel: wisselende echte bestemmingen ---------- */
  var labelLijst = $('[data-bestemmingen]');
  if (labelLijst && !kalm) {
    var lijst = [];
    try { lijst = JSON.parse(labelLijst.getAttribute('data-bestemmingen')); } catch (e) {}
    var land = $('[data-best-land]', labelLijst), inhoud = $('[data-best-inhoud]', labelLijst), n = 0;
    if (lijst.length > 1 && land && inhoud) {
      setInterval(function () {
        if (document.hidden) return;
        n = (n + 1) % lijst.length;
        land.classList.add('wissel'); inhoud.classList.add('wissel');
        setTimeout(function () {
          land.textContent = lijst[n][0]; inhoud.textContent = lijst[n][1];
          land.classList.remove('wissel'); inhoud.classList.remove('wissel');
        }, 320);
      }, 3200);
    }
  }

  /* ---------- toen en nu: vergelijkschuif ---------- */
  $$('[data-vergelijk]').forEach(function (v) {
    var schuif = $('input', v);
    var zet = function () { v.style.setProperty('--pos', schuif.value + '%'); };
    schuif.addEventListener('input', zet);
    zet();
  });

  /* ---------- reviews op home: tabs met afzenders, loopt vanzelf door ---------- */
  $$('[data-rv]').forEach(function (spot) {
    var tabs = $$('[data-rv-tab]', spot), panelen = $$('[data-rv-paneel]', spot);
    var huidig = 0, duur = 8000, klok = null;
    spot.style.setProperty('--rv-duur', duur + 'ms');
    function toon(n, focus) {
      huidig = (n + tabs.length) % tabs.length;
      tabs.forEach(function (t, i) {
        var aan = i === huidig;
        t.setAttribute('aria-selected', aan ? 'true' : 'false');
        t.tabIndex = aan ? 0 : -1;
        panelen[i].classList.toggle('actief', aan);
      });
      if (focus) tabs[huidig].focus();
      var rij = tabs[huidig].closest('ol');
      if (rij && rij.scrollWidth > rij.clientWidth) rij.scrollTo({ left: tabs[huidig].parentNode.offsetLeft - 16, behavior: kalm ? 'auto' : 'smooth' });
      herstart();
    }
    function herstart() {
      clearTimeout(klok);
      if (kalm) return;
      spot.classList.remove('loopt'); void spot.offsetWidth; spot.classList.add('loopt');
      klok = setTimeout(function () { if (!spot.classList.contains('pauze')) toon(huidig + 1); }, duur);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { toon(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); toon(huidig + 1, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); toon(huidig - 1, true); }
      });
    });
    var pauze = function () { spot.classList.add('pauze'); clearTimeout(klok); };
    var verder = function () { spot.classList.remove('pauze'); herstart(); };
    spot.addEventListener('pointerenter', pauze); spot.addEventListener('pointerleave', verder);
    spot.addEventListener('focusin', pauze); spot.addEventListener('focusout', verder);
    if ('IntersectionObserver' in window && !kalm) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) herstart(); else clearTimeout(klok); }, { threshold: .3 }).observe(spot);
    } else herstart();
  });

  /* ---------- carrousel-pijlen (mobiel) ---------- */
  $$('[data-carrousel-pijlen]').forEach(function (p) {
    var rij = p.closest('section').querySelector('[data-carrousel]');
    if (!rij) return;
    var stap = function (r) {
      var kaart = rij.firstElementChild;
      var w = kaart ? kaart.getBoundingClientRect().width + 16 : rij.clientWidth * .8;
      rij.scrollBy({ left: r * w, behavior: kalm ? 'auto' : 'smooth' });
    };
    $('[data-vorige]', p).addEventListener('click', function () { stap(-1); });
    $('[data-volgende]', p).addEventListener('click', function () { stap(1); });
  });

  /* ---------- formulieren ---------- */
  function veldFout(veld, tekst) {
    var groep = veld.type === 'radio' ? veld.closest('.keuzes') : null;
    var wrap = groep || veld.closest('.veld') || veld.closest('fieldset');
    if (!wrap) return;
    wrap.classList.toggle('fout', !!tekst);
    var f = groep ? (groep.nextElementSibling && groep.nextElementSibling.classList.contains('fout-tekst') ? groep.nextElementSibling : null) : wrap.querySelector('.fout-tekst');
    if (tekst) {
      if (!f) {
        f = document.createElement('p'); f.className = 'fout-tekst'; f.setAttribute('role', 'alert');
        if (groep) { f.style.margin = '-.6rem 0 1.2rem'; groep.after(f); } else wrap.appendChild(f);
      }
      f.textContent = tekst;
    } else if (f) f.remove();
  }
  function controleer(velden) {
    var ok = true, eerste = null;
    velden.forEach(function (v) {
      var tekst = '';
      if (v.type === 'radio') {
        var groep = $$('input[name="' + v.name + '"]', v.form);
        if (v !== groep[0]) return;
        if (v.required && !groep.some(function (r) { return r.checked; })) tekst = 'Kies wat er mee moet.';
      } else if (v.required && !v.value.trim()) {
        tekst = v.getAttribute('data-fout') || 'Vul dit veld in.';
      } else if (v.type === 'email' && v.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.value)) {
        tekst = 'Dit e-mailadres klopt nog niet helemaal.';
      } else if (v.type === 'tel' && v.value && v.value.replace(/\D/g, '').length < 9) {
        tekst = 'Vul een telefoonnummer van minstens tien cijfers in.';
      }
      veldFout(v, tekst);
      if (tekst) { ok = false; if (!eerste) eerste = v; }
    });
    if (eerste) eerste.focus();
    return ok;
  }

  async function verstuur(form, soort, data) {
    var knop = $('button[type="submit"]', form);
    var tekst = knop ? knop.innerHTML : '';
    if (knop) { knop.disabled = true; knop.textContent = 'Bezig met versturen...'; }
    var oud = $('.form-fout', form); if (oud) oud.remove();
    try {
      var r = await fetch('/api/' + soort, { method: 'POST', body: data });
      var j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.fout || 'Versturen lukte niet.');
      return j;
    } catch (e) {
      var p = document.createElement('p');
      p.className = 'form-fout'; p.setAttribute('role', 'alert');
      p.textContent = 'Versturen lukte niet (' + e.message + '). Probeer het nog eens, of bel ons op 073-6211648.';
      (knop ? knop.parentElement : form).after(p);
      return null;
    } finally {
      if (knop) { knop.disabled = false; knop.innerHTML = tekst; }
    }
  }

  /* offerteformulier in vier stappen */
  var offerte = $('[data-offerte]');
  if (offerte) {
    offerte.classList.add('stapsgewijs');
    var stappen = $$('.stap', offerte);
    var balkItems = $$('.stappen-balk li');
    var huidig = 0;
    var toonStap = function (i, focus) {
      huidig = i;
      stappen.forEach(function (s, k) { s.hidden = k !== i; });
      balkItems.forEach(function (li, k) { li.classList.toggle('actief', k === i); li.classList.toggle('klaar', k < i); if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      if (focus) { var lg = $('legend', stappen[i]); if (lg) { lg.setAttribute('tabindex', '-1'); lg.focus({ preventScroll: true }); } offerte.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'start' }); }
    };
    $$('[data-volgende-stap]', offerte).forEach(function (b) {
      b.addEventListener('click', function () {
        if (controleer($$('input, textarea, select', stappen[huidig]))) toonStap(huidig + 1, true);
      });
    });
    $$('[data-vorige-stap]', offerte).forEach(function (b) { b.addEventListener('click', function () { toonStap(huidig - 1, true); }); });
    toonStap(0, false);

    /* de vrachtbrief naast het formulier vult zich mee */
    var sam = $('[data-samenvatting]');
    var werkSam = function () {
      if (!sam) return;
      var fd = new FormData(offerte);
      var extras = fd.getAll('extras');
      var waarden = {
        dienst: fd.get('dienst') || '',
        lading: [fd.get('afmetingen'), fd.get('gewicht')].filter(Boolean).join(', '),
        van: fd.get('van') || '', naar: fd.get('naar') || '',
        datum: fd.get('datum') ? new Date(fd.get('datum')).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) + (fd.get('flexibel') ? ' (flexibel)' : '') : '',
        extras: extras.join(', '),
        contact: [fd.get('bedrijf'), fd.get('naam')].filter(Boolean).join(', '),
      };
      Object.keys(waarden).forEach(function (k) { var dd = $('[data-sam="' + k + '"]', sam); if (dd) dd.textContent = waarden[k]; });
    };
    offerte.addEventListener('input', werkSam);
    offerte.addEventListener('change', werkSam);
    werkSam();

    var bestand = $('#foto', offerte);
    if (bestand) bestand.addEventListener('change', function () {
      var l = $('[data-bestandsnaam]', offerte);
      if (l) l.textContent = bestand.files.length ? Array.prototype.map.call(bestand.files, function (f) { return f.name; }).join(', ') : 'Kies een foto of tekening (mag ook later via WhatsApp)';
    });

    offerte.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!controleer($$('input, textarea, select', stappen[huidig]))) return;
      var fd = new FormData(offerte);
      fd.set('extras', fd.getAll('extras').join(', '));
      var j = await verstuur(offerte, 'offerte', fd);
      if (!j) return;
      var bev = $('[data-bevestiging]');
      $('[data-aanvraagnr]', bev).textContent = j.id;
      offerte.hidden = true;
      $('.stappen-balk').hidden = true;
      bev.hidden = false;
      bev.setAttribute('tabindex', '-1');
      bev.focus();
    });
  }

  /* berichtformulier op de contactpagina */
  var bericht = $('[data-bericht]');
  if (bericht) {
    bericht.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!controleer($$('input, textarea', bericht))) return;
      var j = await verstuur(bericht, 'bericht', new FormData(bericht));
      if (!j) return;
      var bev = $('[data-bericht-bevestiging]');
      $('[data-berichtnr]', bev).textContent = j.id;
      bericht.hidden = true;
      bev.hidden = false;
      bev.setAttribute('tabindex', '-1');
      bev.focus();
    });
  }
})();
