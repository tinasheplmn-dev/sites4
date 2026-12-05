/* Shiro: contactformulier. Powered by Mettafel. */
(function () {
  'use strict';

  var form = document.getElementById('contactformulier');
  if (!form) return;

  function fout(naam, aan, tekst) {
    var el = form.querySelector('[data-fout="' + naam + '"]');
    if (!el) return;
    if (tekst) el.textContent = tekst;
    el.hidden = !aan;
  }

  var bezig = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (bezig) return;

    var naam = form.elements.naam.value.trim();
    var email = form.elements.email.value.trim();
    var telefoon = form.elements.telefoon.value.trim();
    var bericht = form.elements.bericht.value.trim();
    var ok = true;

    fout('naam', !naam); if (!naam) ok = false;
    var bereikbaar = /\S+@\S+\.\S+/.test(email) || telefoon.replace(/\D/g, '').length >= 9;
    fout('bereikbaar', !bereikbaar); if (!bereikbaar) ok = false;
    fout('bericht', !bericht); if (!bericht) ok = false;
    if (!ok) return;

    var knop = form.querySelector('[type="submit"]');
    bezig = true; knop.disabled = true; knop.textContent = 'Versturen...';
    fout('algemeen', false);

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        naam: naam, email: email, telefoon: telefoon,
        onderwerp: form.elements.onderwerp.value, bericht: bericht
      })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.fout || 'mislukt');
      form.hidden = true;
      var klaar = document.getElementById('contact-bevestigd');
      klaar.hidden = false;
      klaar.querySelector('[data-naam]').textContent = naam.split(' ')[0];
      klaar.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function () {
      bezig = false; knop.disabled = false;
      knop.innerHTML = 'Verstuur je bericht <span class="pijl" aria-hidden="true">→</span>';
      fout('algemeen', true, 'Versturen lukte even niet. Probeer het zo nog eens.');
    });
  });
})();
