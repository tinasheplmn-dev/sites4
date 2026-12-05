/* Beauty by Rowie — boekingsflow
   Stap 1 dienst → stap 2 datum/tijd → stap 3 gegevens → stap 4 bevestigen.
   Verstuurt via e-mail (mailto) of WhatsApp; voorbereid op een echte
   agenda-koppeling (Salonized/Treatwell): vervang alleen verstuur(). */
(function () {
  'use strict';

  const EMAIL = 'Row.schapendonk@gmail.com';
  const WHATSAPP = '31621865204';

  const formulier = document.querySelector('.boeking');
  if (!formulier) return;

  const panelen = Array.from(formulier.querySelectorAll('.boeking__paneel'));
  const stippen = Array.from(formulier.querySelectorAll('.boeking__stip'));
  const keuze = { dienst: '', datum: '', dagdeel: '', naam: '', email: '', telefoon: '', bericht: '' };
  let stap = 0;

  const toon = (i) => {
    stap = i;
    panelen.forEach((p, n) => p.classList.toggle('actief', n === i));
    stippen.forEach((s, n) => {
      s.classList.toggle('actief', n === i);
      s.classList.toggle('af', n < i);
    });
    formulier.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const fout = (paneel, tekst) => {
    const el = paneel.querySelector('.boeking__fout');
    if (el) { el.textContent = tekst || ''; el.classList.toggle('zichtbaar', Boolean(tekst)); }
  };

  /* stap 1 — dienst */
  const dienstChips = formulier.querySelectorAll('[data-dienst]');
  dienstChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      dienstChips.forEach((c) => c.classList.remove('actief'));
      chip.classList.add('actief');
      keuze.dienst = chip.dataset.dienst;
      fout(panelen[0], '');
    });
  });
  // voorselectie via ?dienst= in de URL
  const vooraf = new URLSearchParams(location.search).get('dienst');
  if (vooraf) {
    const chip = Array.from(dienstChips).find((c) => c.dataset.dienst.toLowerCase().startsWith(vooraf.toLowerCase()));
    if (chip) chip.click();
  }

  /* stap 2 — datum & dagdeel */
  const datumVeld = formulier.querySelector('#datum');
  if (datumVeld) {
    const morgen = new Date(Date.now() + 86400000);
    datumVeld.min = morgen.toISOString().split('T')[0];
    datumVeld.addEventListener('change', () => { keuze.datum = datumVeld.value; fout(panelen[1], ''); });
  }
  const dagdeelChips = formulier.querySelectorAll('[data-dagdeel]');
  dagdeelChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      dagdeelChips.forEach((c) => c.classList.remove('actief'));
      chip.classList.add('actief');
      keuze.dagdeel = chip.dataset.dagdeel;
      fout(panelen[1], '');
    });
  });

  /* navigatie */
  formulier.querySelectorAll('[data-volgende]').forEach((knop) => {
    knop.addEventListener('click', () => {
      if (stap === 0 && !keuze.dienst) return fout(panelen[0], 'Kies eerst een behandeling.');
      if (stap === 1) {
        if (!keuze.datum) return fout(panelen[1], 'Kies een voorkeursdatum.');
        if (!keuze.dagdeel) return fout(panelen[1], 'Kies een dagdeel dat jou uitkomt.');
      }
      if (stap === 2) {
        keuze.naam = formulier.querySelector('#naam').value.trim();
        keuze.email = formulier.querySelector('#email').value.trim();
        keuze.telefoon = formulier.querySelector('#telefoon').value.trim();
        keuze.bericht = formulier.querySelector('#bericht').value.trim();
        if (!keuze.naam) return fout(panelen[2], 'Vul je naam in.');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(keuze.email)) return fout(panelen[2], 'Vul een geldig e-mailadres in.');
        vulOverzicht();
      }
      toon(stap + 1);
    });
  });
  formulier.querySelectorAll('.boeking__terug').forEach((knop) => {
    knop.addEventListener('click', () => toon(Math.max(0, stap - 1)));
  });

  const datumMooi = () => {
    if (!keuze.datum) return '';
    return new Date(keuze.datum + 'T12:00:00').toLocaleDateString('nl-NL', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  };

  function vulOverzicht() {
    const zet = (naam, waarde) => {
      const el = formulier.querySelector('[data-overzicht="' + naam + '"]');
      if (el) el.textContent = waarde || '—';
    };
    zet('dienst', keuze.dienst);
    zet('moment', datumMooi() + ' · ' + keuze.dagdeel);
    zet('naam', keuze.naam);
    zet('contact', keuze.email + (keuze.telefoon ? ' · ' + keuze.telefoon : ''));
    zet('bericht', keuze.bericht);
  }

  /* versturen */
  const berichtTekst = () =>
    'Beste Rowie,\n\n' +
    'Graag plan ik een afspraak in.\n\n' +
    'Behandeling: ' + keuze.dienst + '\n' +
    'Voorkeursdatum: ' + datumMooi() + '\n' +
    'Dagdeel: ' + keuze.dagdeel + '\n\n' +
    'Naam: ' + keuze.naam + '\n' +
    'E-mail: ' + keuze.email + '\n' +
    (keuze.telefoon ? 'Telefoon: ' + keuze.telefoon + '\n' : '') +
    (keuze.bericht ? '\nToelichting:\n' + keuze.bericht + '\n' : '') +
    '\nGroetjes,\n' + keuze.naam;

  const naBevestiging = () => {
    panelen.forEach((p) => p.classList.remove('actief'));
    formulier.querySelector('.boeking__paneel--klaar').classList.add('actief');
    stippen.forEach((s) => { s.classList.add('af'); s.classList.remove('actief'); });
  };

  const mailKnop = formulier.querySelector('[data-verstuur="mail"]');
  if (mailKnop) {
    mailKnop.addEventListener('click', () => {
      const onderwerp = 'Afspraakverzoek — ' + keuze.dienst + ' (' + keuze.naam + ')';
      window.location.href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(onderwerp) +
        '&body=' + encodeURIComponent(berichtTekst());
      naBevestiging();
    });
  }
  const appKnop = formulier.querySelector('[data-verstuur="whatsapp"]');
  if (appKnop) {
    appKnop.addEventListener('click', () => {
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(berichtTekst()), '_blank', 'noopener');
      naBevestiging();
    });
  }
})();
