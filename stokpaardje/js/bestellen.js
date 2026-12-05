/* 't Stokpaardje: het online bestelsysteem, powered by Mettafel.
   Broodjes (afhalen vanaf de eerstvolgende counterdag), gourmet/schotels/bbq
   (minimaal twee dagen vooruit, ophalen in de winkel). Eén mandje, zoeken,
   groepchips, een licht "account op dit toestel" met bestel-opnieuw.
   Fail-open: zonder JavaScript blijft het aanbod leesbaar met telefoon en mail. */
(function () {
  'use strict';

  var T = {
    leeg: 'Nog leeg. Kies iets uit het aanbod.',
    naamFout: 'Vul je naam in, dan weten we voor wie de bestelling is.',
    telFout: 'Vul een telefoonnummer in waarop we je kunnen bereiken.',
    mandLeegFout: 'Je mandje is leeg.',
    tijdFout: 'Kies een afhaaldag en -tijd.',
    verstuurFout: function (m) { return 'Versturen lukte niet (' + m + '). Probeer het nog eens, of mail bestelling@hetstokpaardje.nu.'; },
    versturen: 'Versturen...', plaats: 'Plaats bestelling',
    nootBroodjes: 'Broodjes haal je op bij de counter, di t/m vr tussen 09.30 en 14.30. Vandaag nog? Bel 073 613 0470.',
    nootSchotel: 'Schotels en barbecues maken we op bestelling: kies een dag vanaf overmorgen. Ophalen in de winkel tijdens de openingstijden.',
    nootMix: 'Je bestelling bevat schotels of bbq: die maken we op bestelling, dus kies een dag vanaf overmorgen. De broodjes maken we op dezelfde dag vers.',
    bevestig: function (naam, n, tot, wanneer) { return 'Dank je wel ' + naam + '! We gaan voor je aan de slag. Je bestelling (' + n + ' regels, ' + tot + ') ligt klaar op ' + wanneer + ' aan de Krullartstraat 16. Betalen doe je in de winkel, met pin of contant.'; },
    bekijk: function (n, tot) { return 'Bekijk je bestelling (' + n + ') · ' + tot; },
    accountMaak: 'Maak een account op dit toestel',
    accountNoot: 'Alleen opgeslagen op dit toestel, geen wachtwoord nodig.',
    accountNaam: 'Je naam', accountTel: 'Telefoonnummer', accountOpslaan: 'Opslaan',
    accountHoi: function (naam) { return 'Hallo ' + naam + '!'; },
    accountWissen: 'gegevens wissen',
    opnieuw: function (n, tot) { return 'Bestel opnieuw: ' + n + ' regels · ' + tot; },
    accountKlaarNoot: 'Bewaar je gegevens en deze bestelling op dit toestel, dan is het de volgende keer één tik.',
    accountKlaarKnop: 'Bewaar voor de volgende keer',
    accountKlaarGelukt: 'Opgeslagen! De volgende keer staan je gegevens en "bestel opnieuw" voor je klaar.',
  };

  var ITEMS = {};
  (window.KAART || []).forEach(function (i) { ITEMS[i.id] = i; });
  var euro = function (n) { return '€ ' + n.toFixed(2).replace('.', ','); };
  function bewaarBlok(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function leesBlok(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  var mand = {};
  var bewaard = leesBlok('stokpaardje-mand') || {};
  Object.keys(bewaard).forEach(function (id) { if (ITEMS[id] && bewaard[id] > 0) mand[id] = Math.min(60, bewaard[id] | 0); });

  var stapKiezen = document.getElementById('mandje-stap-kiezen');
  var stapAfronden = document.getElementById('mandje-stap-afronden');
  var stapKlaar = document.getElementById('mandje-stap-klaar');
  var regelsEl = document.querySelector('[data-mandje-regels]');
  var totaalWrap = document.querySelector('[data-mandje-totaal]');
  var naarAfronden = document.querySelector('[data-naar-afronden]');
  var zwever = document.querySelector('[data-mandje-zwever]');
  var zweverTekst = document.querySelector('[data-zwever-tekst]');
  var actiebalk = document.querySelector('[data-mobielcta]');
  if (actiebalk) actiebalk.remove();

  /* alleen de eerste categorie per groep open */
  var cats = document.querySelectorAll('.bestel-menu .menu-categorie');
  document.querySelectorAll('.bestel-groep').forEach(function (g) {
    g.querySelectorAll('.menu-categorie').forEach(function (d, i) { d.open = i === 0; });
  });

  function totaal() { return Object.keys(mand).reduce(function (s, id) { return s + ITEMS[id].prijs * mand[id]; }, 0); }
  function aantalStuks() { return Object.keys(mand).reduce(function (s, id) { return s + mand[id]; }, 0); }
  function bewaar() { bewaarBlok('stokpaardje-mand', mand); }
  function heeftSchotel() { return Object.keys(mand).some(function (id) { return ITEMS[id].soort === 'schotel'; }); }
  function heeftBroodje() { return Object.keys(mand).some(function (id) { return ITEMS[id].soort === 'broodje'; }); }

  function toonRegel(regel) {
    var id = regel.getAttribute('data-item');
    var n = mand[id] || 0;
    regel.querySelector('[data-min]').hidden = n === 0;
    var a = regel.querySelector('[data-aantal]'); a.hidden = n === 0; a.textContent = n;
    regel.querySelector('[data-plus]').classList.toggle('vol', n > 0);
  }
  function toonMand() {
    var ids = Object.keys(mand);
    if (!ids.length) regelsEl.innerHTML = '<p class="mandje-leeg">' + T.leeg + '</p>';
    else regelsEl.innerHTML = ids.map(function (id) { var i = ITEMS[id]; return '<div class="mandje-regel"><span class="n">' + mand[id] + (i.eenheid === 'persoon' ? ' pers. ' : '× ') + i.naam + '</span><span>' + euro(i.prijs * mand[id]) + '</span></div>'; }).join('');
    var t = euro(totaal());
    document.querySelectorAll('[data-totaal]').forEach(function (el) { el.textContent = t; });
    totaalWrap.hidden = !ids.length;
    naarAfronden.disabled = !ids.length;
    if (zwever) { zwever.hidden = !ids.length || !stapAfronden.hidden || !stapKlaar.hidden; zweverTekst.textContent = T.bekijk(aantalStuks(), t); }
  }

  document.querySelectorAll('.bestel-regel').forEach(function (regel) {
    var id = regel.getAttribute('data-item');
    if (!ITEMS[id]) return;
    regel.querySelector('[data-plus]').addEventListener('click', function () {
      mand[id] = Math.min(60, (mand[id] || 0) + 1);
      toonRegel(regel); toonMand(); bewaar();
      var k = this; k.classList.remove('pop'); void k.offsetWidth; k.classList.add('pop');
      if (zwever && !zwever.hidden) { zwever.classList.remove('puls'); void zwever.offsetWidth; zwever.classList.add('puls'); }
    });
    regel.querySelector('[data-min]').addEventListener('click', function () {
      if (!mand[id]) return;
      mand[id] -= 1; if (!mand[id]) delete mand[id];
      toonRegel(regel); toonMand(); bewaar();
    });
    toonRegel(regel);
  });

  /* zoeken en chips */
  var zoek = document.querySelector('[data-bestel-zoek]');
  var zoekLeeg = document.querySelector('[data-zoek-leeg]');
  if (zoek) {
    zoek.addEventListener('input', function () {
      var q = zoek.value.trim().toLowerCase();
      var treffers = 0;
      cats.forEach(function (cat) {
        var inCat = 0;
        cat.querySelectorAll('.bestel-regel').forEach(function (r) {
          var raak = !q || (r.getAttribute('data-zoektekst') || '').indexOf(q) !== -1;
          r.hidden = !raak; if (raak) inCat++;
        });
        cat.hidden = !!q && !inCat;
        if (q && inCat) cat.open = true;
        treffers += inCat;
      });
      if (!q) document.querySelectorAll('.bestel-groep').forEach(function (g) { g.querySelectorAll('.menu-categorie').forEach(function (d, i) { d.open = i === 0; }); });
      if (zoekLeeg) zoekLeeg.hidden = !q || treffers > 0;
    });
  }
  document.querySelectorAll('[data-chip]').forEach(function (chip) {
    chip.addEventListener('click', function (e) {
      e.preventDefault();
      if (zoek && zoek.value) { zoek.value = ''; zoek.dispatchEvent(new Event('input')); }
      var doel = document.getElementById('bestel-' + chip.dataset.chip);
      if (doel) doel.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  });

  /* ---------- afhaaldag en -tijd ---------- */
  /* Slagerij: di t/m vr 8.00-18.00, za 8.00-17.00. Counter: di t/m vr 9.30-14.30. Bron: eigen site, 28-09-2026. */
  var WINKEL = { 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 17] };
  var COUNTER = { 2: [9.5, 14.5], 3: [9.5, 14.5], 4: [9.5, 14.5], 5: [9.5, 14.5] };
  var dagSel = document.getElementById('b-dag');
  var tijdSel = document.getElementById('b-tijd');
  var wanneerNoot = document.querySelector('[data-wanneer-noot]');
  function isoDag(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dagLabel(d) { return d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function regels() {
    var schotel = heeftSchotel();
    return { tijden: schotel ? WINKEL : COUNTER, vanaf: schotel ? 2 : 1, stap: schotel ? 30 : 15, marge: schotel ? 30 : 15 };
  }
  function vulDagen() {
    var r = regels();
    var nu = new Date();
    var d = new Date(nu); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + r.vanaf);
    var opties = [];
    for (var i = 0; i < 40 && opties.length < 14; i++) {
      if (r.tijden[d.getDay()]) opties.push('<option value="' + isoDag(d) + '">' + dagLabel(d) + '</option>');
      d.setDate(d.getDate() + 1);
    }
    dagSel.innerHTML = opties.join('');
    if (wanneerNoot) wanneerNoot.textContent = heeftSchotel() ? (heeftBroodje() ? T.nootMix : T.nootSchotel) : T.nootBroodjes;
    vulTijden();
  }
  function vulTijden() {
    var r = regels();
    var d = new Date(dagSel.value + 'T00:00:00');
    var open = r.tijden[d.getDay()];
    if (!open) { tijdSel.innerHTML = ''; return; }
    var lijst = [];
    var vanMin = open[0] * 60 + r.marge, totMin = open[1] * 60 - r.marge;
    for (var m = vanMin; m <= totMin; m += r.stap) {
      var hh = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      lijst.push('<option value="' + hh + '">' + hh.replace(':', '.') + ' uur</option>');
    }
    tijdSel.innerHTML = lijst.join('');
  }
  dagSel.addEventListener('change', vulTijden);

  /* ---------- account op dit toestel ---------- */
  var accountPlek = document.querySelector('[data-account-plek]');
  function profiel() { return leesBlok('stokpaardje-profiel'); }
  function laatste() { return leesBlok('stokpaardje-laatste'); }
  function vulProfielIn() {
    var p = profiel(); if (!p) return;
    if (p.naam && !stapAfronden.naam.value) stapAfronden.naam.value = p.naam;
    if (p.telefoon && !stapAfronden.telefoon.value) stapAfronden.telefoon.value = p.telefoon;
  }
  function toonAccount() {
    if (!accountPlek) return;
    var p = profiel(), l = laatste();
    if (p) {
      var knop = '';
      if (l && l.regels && Object.keys(l.regels).some(function (id) { return ITEMS[id]; })) {
        var geldig = {}; Object.keys(l.regels).forEach(function (id) { if (ITEMS[id]) geldig[id] = l.regels[id]; });
        var n = Object.keys(geldig).reduce(function (s, id) { return s + geldig[id]; }, 0);
        var tot = Object.keys(geldig).reduce(function (s, id) { return s + geldig[id] * ITEMS[id].prijs; }, 0);
        knop = '<button type="button" class="knop knop-lijn account-opnieuw" data-opnieuw>' + T.opnieuw(n, euro(tot)) + '</button>';
      }
      accountPlek.innerHTML = '<div class="account-blok"><p><strong>' + T.accountHoi(p.naam || '') + '</strong> <button type="button" class="account-wis" data-account-wis>' + T.accountWissen + '</button></p>' + knop + '</div>';
    } else {
      accountPlek.innerHTML = '<div class="account-blok"><button type="button" class="account-maak" data-account-maak>' + T.accountMaak + '</button>' +
        '<form class="account-form" data-account-form hidden><label>' + T.accountNaam + '<input name="naam" autocomplete="name" required></label>' +
        '<label>' + T.accountTel + '<input name="telefoon" type="tel" autocomplete="tel" inputmode="tel" required></label>' +
        '<button class="knop knop-paars" type="submit">' + T.accountOpslaan + '</button><p class="nootje">' + T.accountNoot + '</p></form></div>';
    }
  }
  if (accountPlek) {
    accountPlek.addEventListener('click', function (e) {
      if (e.target.closest('[data-account-maak]')) { var f = accountPlek.querySelector('[data-account-form]'); f.hidden = !f.hidden; if (!f.hidden) f.naam.focus(); }
      if (e.target.closest('[data-account-wis]')) { try { localStorage.removeItem('stokpaardje-profiel'); localStorage.removeItem('stokpaardje-laatste'); } catch (err) {} toonAccount(); }
      var op = e.target.closest('[data-opnieuw]');
      if (op) {
        var l = laatste(); if (!l) return;
        mand = {}; Object.keys(l.regels).forEach(function (id) { if (ITEMS[id]) mand[id] = Math.min(60, l.regels[id] | 0); });
        document.querySelectorAll('.bestel-regel').forEach(toonRegel); toonMand(); bewaar(); op.classList.add('vol');
      }
    });
    accountPlek.addEventListener('submit', function (e) {
      var f = e.target.closest('[data-account-form]'); if (!f) return;
      e.preventDefault();
      if (!f.naam.value.trim() || !f.telefoon.value.trim()) return;
      bewaarBlok('stokpaardje-profiel', { naam: f.naam.value.trim(), telefoon: f.telefoon.value.trim() });
      toonAccount();
    });
  }
  toonAccount();

  /* ---------- stappen ---------- */
  naarAfronden.addEventListener('click', function () {
    vulDagen(); vulProfielIn();
    stapKiezen.hidden = true; stapAfronden.hidden = false;
    if (zwever) zwever.hidden = true;
    document.getElementById('mandje').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  stapAfronden.querySelector('[data-terug]').addEventListener('click', function () {
    stapAfronden.hidden = true; stapKiezen.hidden = false; toonMand();
  });
  function fout(veld, tekst) {
    var el = document.querySelector('[data-fout="' + veld + '"]');
    if (!el) return;
    el.textContent = tekst || ''; el.hidden = !tekst;
    var invoer = stapAfronden.querySelector('[name="' + veld + '"]');
    if (invoer) invoer.closest('.veld').classList.toggle('heeft-fout', !!tekst);
  }

  stapAfronden.addEventListener('submit', async function (e) {
    e.preventDefault();
    ['tijd', 'naam', 'telefoon', 'algemeen'].forEach(function (v) { fout(v, ''); });
    var naam = stapAfronden.naam.value.trim();
    var telefoon = stapAfronden.telefoon.value.trim();
    var ok = true;
    if (!dagSel.value || !tijdSel.value) { fout('tijd', T.tijdFout); ok = false; }
    if (!naam) { fout('naam', T.naamFout); ok = false; }
    if (!/^[\d+][\d\s\-()]{7,}$/.test(telefoon)) { fout('telefoon', T.telFout); ok = false; }
    if (!Object.keys(mand).length) { fout('algemeen', T.mandLeegFout); ok = false; }
    if (!ok) return;

    var knop = stapAfronden.querySelector('[data-verstuur]');
    knop.disabled = true; knop.textContent = T.versturen;
    var regelsLijst = Object.keys(mand).map(function (id) { return { id: id, naam: ITEMS[id].naam + (ITEMS[id].eenheid === 'persoon' ? ' (per persoon)' : ''), aantal: mand[id], prijs: ITEMS[id].prijs }; });
    var wanneer = dagSel.selectedOptions[0].textContent + ' om ' + tijdSel.selectedOptions[0].textContent;
    try {
      var r = await fetch('/api/bestelling', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ naam: naam, telefoon: telefoon, wijze: 'afhalen', datum: dagSel.value, tijd: dagSel.value + ' ' + tijdSel.value, afhaalmoment: wanneer, soort_bestelling: heeftSchotel() ? (heeftBroodje() ? 'schotel en broodjes' : 'schotel of bbq') : 'broodjes', opmerking: stapAfronden.opmerking.value.trim(), regels: regelsLijst, totaal: Math.round(totaal() * 100) / 100 }),
      });
      var j = await r.json();
      if (!j.ok) throw new Error(j.fout || '?');
      document.querySelector('[data-bevestig-nummer]').textContent = 'Bestelling ' + j.id;
      document.querySelector('[data-bevestig-tekst]').textContent = T.bevestig(naam, aantalStuks(), euro(totaal()), wanneer);
      bewaarBlok('stokpaardje-laatste', { regels: mand, wanneer: new Date().toISOString() });
      if (profiel()) bewaarBlok('stokpaardje-profiel', { naam: naam, telefoon: telefoon });
      else {
        var plek = document.querySelector('[data-account-plek-klaar]');
        if (plek) {
          plek.innerHTML = '<div class="account-blok"><p class="nootje">' + T.accountKlaarNoot + '</p><button type="button" class="knop knop-lijn" data-account-klaar>' + T.accountKlaarKnop + '</button></div>';
          plek.querySelector('[data-account-klaar]').addEventListener('click', function () {
            bewaarBlok('stokpaardje-profiel', { naam: naam, telefoon: telefoon });
            plek.innerHTML = '<p class="nootje">' + T.accountKlaarGelukt + '</p>';
          });
        }
      }
      stapAfronden.hidden = true; stapKlaar.hidden = false;
      mand = {}; bewaar();
      document.querySelectorAll('.bestel-regel').forEach(toonRegel);
      toonAccount();
    } catch (err) {
      fout('algemeen', T.verstuurFout(err.message));
      knop.disabled = false; knop.textContent = T.plaats;
    }
  });

  /* diepe link naar een groep: open die groep */
  if (location.hash && /^#bestel-/.test(location.hash)) {
    var doel = document.querySelector(location.hash);
    if (doel) setTimeout(function () { doel.scrollIntoView({ block: 'start' }); }, 50);
  }
  toonMand();
})();
