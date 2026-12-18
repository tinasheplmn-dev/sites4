/* main.js: site-eigen gedrag bovenop motion.js. Alles fail-open:
   zonder JavaScript staat alle inhoud er gewoon (de film is dan een swipe-strook). */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- De film: verticaal scrollen schuift de strook horizontaal ----------
     Alleen op brede schermen zonder verminderde beweging. Anders .los (swipe). */
  var film = document.querySelector('[data-film]');
  if (film) {
    var strook = film.querySelector('.filmstrook');
    var venster = film.querySelector('.filmstrook-venster');
    var scenes = [].slice.call(film.querySelectorAll('.scene[data-nr]'));
    var teller = film.querySelector('[data-film-teller]');
    var breed = window.matchMedia('(min-width: 861px)');
    var afstand = 0;

    var meet = function () {
      if (kalm || !breed.matches) {
        film.classList.add('los');
        film.style.height = '';
        return;
      }
      film.classList.remove('los');
      afstand = Math.max(0, strook.scrollWidth - venster.clientWidth);
      film.style.setProperty('--film-afstand', afstand + 'px');
      /* hoogte = een scherm plus de horizontale afstand, zodat één pixel scroll één pixel film is */
      film.style.height = (window.innerHeight + afstand) + 'px';
      volg();
    };

    var volg = function () {
      if (film.classList.contains('los')) return;
      var r = film.getBoundingClientRect();
      var reis = film.offsetHeight - window.innerHeight;
      var p = reis > 0 ? Math.min(1, Math.max(0, -r.top / reis)) : 0;
      film.style.setProperty('--film-p', p.toFixed(4));
      /* welke scène staat in het midden van het venster? */
      var midden = window.innerWidth / 2;
      var actief = 0;
      scenes.forEach(function (s, i) {
        var b = s.getBoundingClientRect();
        if (b.left < midden) actief = i;
      });
      scenes.forEach(function (s, i) { s.classList.toggle('actief', i === actief); });
      if (teller && scenes[actief]) teller.textContent = (document.documentElement.lang === 'en' ? 'Scene ' : 'Scène ') + scenes[actief].dataset.nr + ' / ' + scenes[scenes.length - 1].dataset.nr;
    };

    var bezig = false;
    window.addEventListener('scroll', function () {
      if (bezig) return; bezig = true;
      requestAnimationFrame(function () { bezig = false; volg(); });
    }, { passive: true });
    window.addEventListener('resize', meet);
    window.addEventListener('load', meet);
    meet();
  }

  /* ---------- Carrouselknoppen (reviews en kaarten op mobiel) ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (knoppen) {
    var rij = document.getElementById(knoppen.getAttribute('data-carrousel'));
    if (!rij) return;
    knoppen.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: b.dataset.richting === 'terug' ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- Rooster: markeer de les van vandaag ---------- */
  var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var vandaag = dagen[new Date().getDay()];
  document.querySelectorAll('[data-dag]').forEach(function (el) {
    if (el.dataset.dag === vandaag) {
      var m = el.querySelector('[data-vandaag]');
      if (m) { m.hidden = false; }
    }
  });

  /* ---------- Tarieven: maand of jaar ---------- */
  document.querySelectorAll('[data-wissel]').forEach(function (groep) {
    var doel = document.getElementById(groep.getAttribute('data-wissel'));
    groep.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        groep.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (doel) doel.setAttribute('data-periode', b.dataset.periode);
      });
    });
  });

  /* ---------- Formulier: bouwt een net bericht en opent WhatsApp of mail ---------- */
  var form = document.querySelector('[data-aanvraag]');
  if (form) {
    /* links met ?groep= of ?les= vullen de keuze vooraf in */
    var q = new URLSearchParams(location.search);
    ['groep', 'locatie'].forEach(function (naam) {
      var waarde = q.get(naam);
      if (!waarde) return;
      var veld = form.querySelector('[name="' + naam + '"][value="' + waarde + '"]');
      if (veld) veld.checked = true;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[data-verplicht]').forEach(function (veld) {
        var fout = document.getElementById(veld.getAttribute('aria-describedby'));
        var leeg = !veld.value.trim();
        if (veld.type === 'tel') leeg = veld.value.replace(/\D/g, '').length < 10;
        veld.setAttribute('aria-invalid', String(leeg));
        if (fout) fout.hidden = !leeg;
        if (leeg && ok) { veld.focus(); ok = false; }
      });
      if (!ok) return;

      var d = new FormData(form);
      var regels = [
        'Hoi Tim en Ron, ik wil graag een gratis proefles volgen.',
        '',
        'Naam: ' + d.get('naam'),
        'Telefoon: ' + d.get('telefoon'),
        'Les: ' + (d.get('groep') || 'nog niet zeker'),
        'Locatie: ' + (d.get('locatie') || 'maakt niet uit')
      ];
      if (d.get('leeftijd')) regels.push('Leeftijd: ' + d.get('leeftijd'));
      if (d.get('bericht')) regels.push('', d.get('bericht'));
      var tekst = regels.join('\n');
      var via = form.querySelector('[name="via"]:checked');
      var url = via && via.value === 'mail'
        ? 'mailto:info@kravmaga-denbosch.nl?subject=' + encodeURIComponent('Proefles Krav Maga: ' + d.get('naam')) + '&body=' + encodeURIComponent(tekst)
        : 'https://wa.me/31641854451?text=' + encodeURIComponent(tekst);
      var bev = document.querySelector('[data-bevestiging]');
      if (bev) { bev.classList.add('zichtbaar'); bev.setAttribute('tabindex', '-1'); bev.focus(); }
      window.location.href = url;
    });
  }

  /* ---------- Lange vragenlijsten op mobiel ingeklapt (open in de HTML) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('details[data-mobiel-dicht]').forEach(function (d) { d.open = false; });
  }
})();
