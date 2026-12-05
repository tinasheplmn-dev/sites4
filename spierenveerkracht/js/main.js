/* main.js: site-eigen gedrag bovenop motion.js.
   - carrouselpijlen voor de reviews op mobiel
   - de intake-aanvraag (powered by Mettafel), met WhatsApp als vangnet
   Alles fail-open: zonder JavaScript werkt het formulier als gewone POST
   en blijft de WhatsApp-link bruikbaar. */
(function () {
  'use strict';

  var WHATSAPP = '31624438140';

  /* ---------- carrouselpijlen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (blok) {
    var rij = document.getElementById(blok.getAttribute('data-carrousel'));
    if (!rij) return;
    blok.querySelectorAll('button[data-richting]').forEach(function (knop) {
      knop.addEventListener('click', function () {
        var kaart = rij.querySelector('.review, .usp');
        var stap = kaart ? kaart.getBoundingClientRect().width + 16 : rij.clientWidth * 0.85;
        rij.scrollBy({ left: stap * Number(knop.getAttribute('data-richting')), behavior: 'smooth' });
      });
    });
  });

  /* ---------- veelgestelde vragen: op mobiel alles behalve de eerste dicht ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('[data-vragen] details').forEach(function (d, i) {
      if (i > 0) d.removeAttribute('open');
    });
  }

  /* ---------- keuze vooraf invullen vanuit de link (?voor=online-coaching) ---------- */
  var form = document.querySelector('[data-intake]');
  if (!form) return;
  var voor = new URLSearchParams(location.search).get('voor');
  if (voor) {
    var keuze = form.querySelector('input[name="hulp"][value="' + voor + '"]');
    if (keuze) keuze.checked = true;
  }

  var LABELS = {
    'personal-training': 'Personal training',
    'duo-training': 'Duo training',
    'online-coaching': 'Online coaching',
    'begeleiding-op-maat': 'Begeleiding op maat',
    'weet-ik-nog-niet': 'Weet ik nog niet'
  };

  function zetFout(veld, tekst) {
    var wrap = veld.closest('.veld');
    if (!wrap) return;
    var melding = wrap.querySelector('.fout');
    wrap.classList.toggle('heeft-fout', !!tekst);
    if (melding) { melding.textContent = tekst || ''; melding.hidden = !tekst; }
    veld.setAttribute('aria-invalid', tekst ? 'true' : 'false');
  }

  function waContactTekst(d) {
    return 'Hoi Bart, ik wil graag een gratis intake.\n' +
      'Naam: ' + d.naam + '\n' +
      'Bereikbaar via: ' + d.contact + '\n' +
      'Hulp bij: ' + (LABELS[d.hulp] || d.hulp) +
      (d.bericht ? '\nToelichting: ' + d.bericht : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var naam = form.elements.naam;
    var contact = form.elements.contact;
    var ok = true;

    if (!naam.value.trim()) { zetFout(naam, 'Vul je naam in, dan weet Bart wie hij spreekt.'); ok = false; } else zetFout(naam);
    var c = contact.value.trim();
    var lijktGeldig = /@/.test(c) ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) : c.replace(/[^\d]/g, '').length >= 9;
    if (!c) { zetFout(contact, 'Vul je telefoonnummer of e-mailadres in.'); ok = false; }
    else if (!lijktGeldig) { zetFout(contact, 'Dit lijkt geen telefoonnummer of e-mailadres. Kijk je het even na?'); ok = false; }
    else zetFout(contact);
    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }

    var hulpVeld = form.querySelector('input[name="hulp"]:checked');
    var data = {
      naam: naam.value.trim(),
      contact: c,
      telefoon: /@/.test(c) ? '' : c,
      email: /@/.test(c) ? c : '',
      hulp: hulpVeld ? hulpVeld.value : 'weet-ik-nog-niet',
      bericht: form.elements.bericht.value.trim(),
      bron: location.pathname
    };

    var knop = form.querySelector('button[type="submit"]');
    knop.disabled = true;
    knop.querySelector('span').textContent = 'Even geduld...';

    fetch('/api/intake', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); }).then(function (antwoord) {
      if (!antwoord || !antwoord.ok) throw new Error('niet opgeslagen');
      toonBevestiging(data, false);
    }).catch(function () {
      /* Geen server (statische hosting) of storing: open WhatsApp met alles ingevuld. */
      toonBevestiging(data, true);
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(waContactTekst(data)), '_blank', 'noopener');
    });
  });

  function toonBevestiging(data, viaWhatsapp) {
    var bev = document.querySelector('[data-bevestiging]');
    form.closest('.formulier-kaart').hidden = true;
    if (!bev) return;
    bev.querySelector('[data-naam]').textContent = data.naam.split(' ')[0];
    bev.querySelector('[data-via]').textContent = viaWhatsapp
      ? 'WhatsApp is geopend met je aanvraag erin. Druk daar nog op verzenden, dan heeft Bart hem.'
      : 'Je aanvraag is binnen. Bart neemt zelf contact met je op via ' + (data.email ? 'je e-mail' : 'je telefoon') + ' om de intake te plannen.';
    var wa = bev.querySelector('[data-wa]');
    if (wa) wa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(waContactTekst(data));
    bev.hidden = false;
    bev.scrollIntoView({ behavior: 'smooth', block: 'center' });
    bev.querySelector('h2').focus();
  }
})();
