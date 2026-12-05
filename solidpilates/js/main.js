/* Solid Pilates: interactie bovenop motion.js. Alles fail-open. */
(function () {
  'use strict';
  var html = document.documentElement;
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kalm) html.classList.add('kalm');

  /* ---------- melding voor knoppen naar pagina's die nog volgen ---------- */
  var melding = document.querySelector('[data-melding]');
  var meldTimer;
  function meld(tekst) {
    if (!melding) return;
    melding.textContent = tekst;
    melding.hidden = false;
    clearTimeout(meldTimer);
    meldTimer = setTimeout(function () { melding.hidden = true; }, 3200);
  }
  document.querySelectorAll('[data-later]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      meld('Deze pagina volgt in het volledige ontwerp.');
    });
  });

  /* ---------- tarieven: schakelaar 1x / 2x / 3x per week ---------- */
  var abo = document.querySelector('[data-abonnement]');
  if (abo) {
    var opties = [
      { prijs: '€ 69', detail: '4 credits, € 17,25 per les' },
      { prijs: '€ 129', detail: '8 credits, € 16,13 per les' },
      { prijs: '€ 179', detail: '12 credits, € 14,92 per les' }
    ];
    var prijsEl = abo.querySelector('[data-prijs]');
    var detailEl = abo.querySelector('[data-detail]');
    var schakel = abo.querySelector('.schakel');
    abo.querySelectorAll('[data-keuze]').forEach(function (knop) {
      knop.addEventListener('click', function () {
        var k = +knop.dataset.keuze;
        abo.querySelectorAll('[data-keuze]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === knop)); });
        schakel.style.setProperty('--keuze', k);
        prijsEl.classList.add('wissel');
        setTimeout(function () {
          prijsEl.textContent = opties[k].prijs;
          detailEl.textContent = opties[k].detail;
          prijsEl.classList.remove('wissel');
        }, 160);
      });
    });
  }

  /* ---------- video's: spelen alleen als ze in beeld zijn ---------- */
  var videos = [].slice.call(document.querySelectorAll('video[data-autoplay]'));
  if (videos.length && 'IntersectionObserver' in window && !kalm) {
    var vk = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        var v = it.target;
        if (it.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) { v.pause(); }
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { vk.observe(v); });
  }
  var geluid = document.querySelector('[data-geluid]');
  if (geluid) {
    var gv = geluid.parentElement.querySelector('video');
    geluid.addEventListener('click', function () {
      var aan = geluid.getAttribute('aria-pressed') !== 'true';
      geluid.setAttribute('aria-pressed', String(aan));
      geluid.querySelector('span').textContent = aan ? 'Zet geluid uit' : 'Zet geluid aan';
      gv.muted = !aan;
      if (aan) { gv.currentTime = 0; var p = gv.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }

  /* ---------- reviews: pijlknoppen ---------- */
  var rij = document.querySelector('[data-reviewrij]');
  document.querySelectorAll('[data-schuif]').forEach(function (k) {
    k.addEventListener('click', function () {
      if (!rij) return;
      var kaart = rij.children[1] || rij.children[0];
      rij.scrollBy({ left: (+k.dataset.schuif) * (kaart.getBoundingClientRect().width + 16), behavior: kalm ? 'auto' : 'smooth' });
      if (rij.scrollWidth <= rij.clientWidth + 2) {
        rij.animate([{ translate: '0 0' }, { translate: (+k.dataset.schuif * -6) + 'px 0' }, { translate: '0 0' }], { duration: 260 });
      }
    });
  });

  /* ---------- chatwidget (visueel, antwoorden uit de veelgestelde vragen) ---------- */
  var chat = document.querySelector('[data-chat]');
  if (chat) {
    var paneel = chat.querySelector('.chat-paneel');
    var knopChat = chat.querySelector('[data-chatknop]');
    var lijst = chat.querySelector('[data-chatberichten]');
    var form = chat.querySelector('[data-chatform]');
    var antwoorden = {
      beginner: 'Zeker! Beginners en gevorderden volgen dezelfde les van 50 minuten. Met maximaal 9 mensen stemt je instructrice alles af op jouw niveau. Begin rustig met 3 lessen voor € 40.',
      boeken: 'Je boekt via de Solid Pilates-app of online. Eén credit is één les, en je kiest zelf je moment. Lukt het niet? Bel 073 644 2888 (vanaf 09.00).',
      kosten: 'Ontdek Pilates: 3 lessen voor € 40. Een losse les is € 19,50, een strippenkaart van 10 credits € 185. Een abonnement kost € 69, € 129 of € 179 per 4 weken voor 1, 2 of 3 lessen per week.',
      parkeren: 'Gratis, direct voor de deur. De studio zit binnen Solidgym aan de Korvetstraat 3 in Den Bosch.'
    };
    var open = function (o) {
      paneel.hidden = !o;
      knopChat.setAttribute('aria-expanded', String(o));
      if (o) setTimeout(function () { var i = form.querySelector('input'); if (window.matchMedia('(pointer: fine)').matches) i.focus(); }, 60);
    };
    var bel = function (tekst, wie) {
      var p = document.createElement('p');
      p.className = 'bel ' + (wie === 'ik' ? 'bel-ik' : 'bel-zij');
      p.textContent = tekst;
      lijst.appendChild(p);
      lijst.scrollTop = lijst.scrollHeight;
    };
    knopChat.addEventListener('click', function () { open(paneel.hidden); });
    chat.querySelector('[data-chatsluit]').addEventListener('click', function () { open(false); knopChat.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !paneel.hidden) open(false); });
    chat.querySelectorAll('[data-antwoord]').forEach(function (b) {
      b.addEventListener('click', function () {
        bel(b.textContent, 'ik');
        setTimeout(function () { bel(antwoorden[b.dataset.antwoord]); }, 450);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var i = form.querySelector('input');
      var t = i.value.trim();
      if (!t) return;
      bel(t, 'ik');
      i.value = '';
      setTimeout(function () { bel('Dank je voor je vraag! Deze chat is nog in opbouw. Bel ons op 073 644 2888 of mail info@solidgym.nl, dan helpen we je meteen verder.'); }, 500);
    });
  }
})();
