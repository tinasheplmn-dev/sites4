/* Thuis-Bijles lesplanner
   Client-side boekingsflow met fictieve beschikbaarheid (geen backend):
   de bezetting per dag/uur is deterministisch, zodat elke bezoeker
   dezelfde agenda ziet. Afronden gaat via mailto + WhatsApp.        */
(function () {
  'use strict';

  var wizard = document.getElementById('boek-wizard');
  if (!wizard) return;

  var DAGEN = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DAGEN_VOL = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var MAANDEN_VOL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var UREN = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

  var keuze = { vak: '', niveau: '', vorm: '', datum: null, uur: null };
  var stap = 1;

  /* deterministische "bezetting": zelfde agenda voor iedereen,
     avonden en dagen vlak vooruit zitten voller (realistisch) */
  function bezet(d, uur) {
    var s = d.getFullYear() * 373 + (d.getMonth() + 1) * 41 + d.getDate() * 13 + uur * 7;
    var r = (s * 2654435761 % 97);
    var kans = 26;                                  // basis ~27%
    if (uur >= 16 && uur <= 20) kans += 22;         // na schooltijd populair
    var overDagen = Math.round((d - vandaag()) / 864e5);
    if (overDagen <= 3) kans += 14;                 // korte termijn voller
    return r < kans;
  }
  function vandaag() {
    var n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }

  /* ---------- stappen tonen ---------- */
  function toon(nieuw) {
    stap = nieuw;
    wizard.querySelectorAll('.boek-paneel').forEach(function (p) {
      p.classList.toggle('aan', parseInt(p.getAttribute('data-stap'), 10) === stap);
    });
    wizard.querySelectorAll('[data-stap-chip]').forEach(function (c) {
      var n = parseInt(c.getAttribute('data-stap-chip'), 10);
      c.classList.toggle('aan', n === stap);
      c.classList.toggle('gedaan', n < stap);
    });
    wizard.querySelectorAll('.boek-fout').forEach(function (f) { f.classList.remove('aan'); });
    if (stap === 3) bouwSlots();
    var top = wizard.getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  }
  function fout(n) {
    var f = wizard.querySelector('[data-fout="' + n + '"]');
    if (f) f.classList.add('aan');
  }

  /* ---------- samenvatting ---------- */
  function sam(veld, tekst) {
    var dd = document.querySelector('[data-sam="' + veld + '"]');
    if (!dd) return;
    dd.textContent = tekst || 'nog niet gekozen';
    dd.classList.toggle('leeg', !tekst);
  }

  /* ---------- stap 1: radio's ---------- */
  wizard.querySelectorAll('input[name="bvak"]').forEach(function (r) {
    r.addEventListener('change', function () { keuze.vak = r.value; sam('vak', r.value); });
  });
  wizard.querySelectorAll('input[name="bniveau"]').forEach(function (r) {
    r.addEventListener('change', function () { keuze.niveau = r.value; sam('niveau', r.value); });
  });
  wizard.querySelectorAll('input[name="bvorm"]').forEach(function (r) {
    r.addEventListener('change', function () { keuze.vorm = r.value; sam('vorm', r.value); });
  });

  /* ---------- stap 2: datums (morgen t/m +14 dagen) ---------- */
  var datumNet = document.getElementById('datum-net');
  function datumTekst(d) {
    return DAGEN_VOL[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN_VOL[d.getMonth()];
  }
  for (var i = 1; i <= 14; i++) {
    (function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'datum-kaart';
      b.innerHTML = '<span class="dag">' + DAGEN[d.getDay()] + '</span><span class="nr">' + d.getDate() + '</span><span class="mnd">' + MAANDEN[d.getMonth()] + '</span>';
      b.addEventListener('click', function () {
        datumNet.querySelectorAll('.datum-kaart').forEach(function (k) { k.classList.remove('aan'); });
        b.classList.add('aan');
        keuze.datum = d;
        keuze.uur = null;
        sam('datum', datumTekst(d));
        sam('tijd', '');
      });
      datumNet.appendChild(b);
    })(new Date(vandaag().getTime() + i * 864e5));
  }

  /* ---------- stap 3: tijdslots ---------- */
  var slotNet = document.getElementById('slot-net');
  function bouwSlots() {
    if (!keuze.datum) return;
    document.getElementById('slot-kop').textContent = 'Kies een tijd op ' + datumTekst(keuze.datum);
    slotNet.innerHTML = '';
    UREN.forEach(function (uur) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot';
      b.textContent = (uur < 10 ? '0' : '') + uur + ':00';
      if (bezet(keuze.datum, uur)) {
        b.disabled = true;
        b.setAttribute('aria-label', b.textContent + ' is al bezet');
      } else {
        b.addEventListener('click', function () {
          slotNet.querySelectorAll('.slot').forEach(function (s) { s.classList.remove('aan'); });
          b.classList.add('aan');
          keuze.uur = uur;
          sam('tijd', b.textContent + ' tot ' + (uur + 1) + ':00 uur');
        });
      }
      slotNet.appendChild(b);
    });
  }

  /* ---------- navigatie ---------- */
  wizard.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-terug')) { toon(stap - 1); return; }
    if (t.hasAttribute('data-verder')) {
      if (stap === 1 && (!keuze.vak || !keuze.niveau || !keuze.vorm)) { fout(1); return; }
      if (stap === 2 && !keuze.datum) { fout(2); return; }
      if (stap === 3 && keuze.uur === null) { fout(3); return; }
      toon(stap + 1);
      return;
    }
    if (t.hasAttribute('data-bevestig')) { bevestig(); return; }
    if (t.hasAttribute('data-opnieuw')) { window.location.reload(); return; }
  });

  /* ---------- afronden: mailto + bevestigingsscherm ---------- */
  function bevestig() {
    var naam = document.getElementById('bnaam').value.trim();
    if (!naam) { fout(4); return; }
    var tel = document.getElementById('btel').value.trim();
    var opm = document.getElementById('bopm').value.trim();
    var slotTekst = datumTekst(keuze.datum) + ' om ' + (keuze.uur < 10 ? '0' : '') + keuze.uur + ':00 uur';

    var regels = [
      'Beste Philippe,', '',
      'Ik wil graag een les plannen:', '',
      'Vak: ' + keuze.vak,
      'Niveau: ' + keuze.niveau,
      'Lesvorm: ' + keuze.vorm,
      'Datum en tijd: ' + slotTekst, '',
      opm, opm ? '' : null,
      'Groeten,',
      naam,
      tel ? 'Tel: ' + tel : null
    ].filter(function (r) { return r !== null; });
    var onderwerp = 'Lesaanvraag: ' + keuze.vak + ' (' + keuze.niveau + ') op ' + slotTekst;
    window.location.href = 'mailto:info@thuis-bijles.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n'));

    document.getElementById('klaar-slot').textContent = keuze.vak + ' · ' + slotTekst + ' ✓';
    var wa = document.getElementById('klaar-wa');
    wa.href = 'https://wa.me/31647563523?text=' + encodeURIComponent('Hoi Philippe, ik wil graag een les ' + keuze.vak + ' (' + keuze.niveau + ') plannen op ' + slotTekst + '. Groeten, ' + naam);
    toon(5);
    wizard.querySelectorAll('[data-stap-chip]').forEach(function (c) { c.classList.add('gedaan'); c.classList.remove('aan'); });
  }
})();
