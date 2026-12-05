/* Archief: laadt assets/archief.json en toont de verkochte auto's per 24, met merkfilter en zoeken.
   Zonder JavaScript staan de eerste 24 in de HTML en de volledige lijst als tekst eronder. */
(function () {
  'use strict';
  var bak = document.querySelector('[data-archief]');
  if (!bak || !window.fetch) return;
  var raster = bak.querySelector('[data-archief-raster]');
  var meer = bak.querySelector('[data-archief-meer]');
  var zoek = bak.querySelector('[data-archief-zoek]');
  var aantal = bak.querySelector('[data-archief-aantal]');
  var knoppen = [].slice.call(bak.querySelectorAll('[data-archief-merk]'));
  var data = [], lijst = [], getoond = 24, merk = 'alle';
  var STAP = 24;
  var en = bak.getAttribute('data-taal') === 'en';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function kaart(a) {
    var titel = a[0], m = a[1], jaar = a[2], km = a[3], foto = a[4];
    return '<article class="archiefkaart"><div class="archiefkaart-beeld">' +
      (foto ? '<img src="assets/img/archief/' + foto + '.webp" alt="' + esc(titel) + (en ? ', sold' : ', verkocht') + '" loading="lazy" width="480" height="320">' : '') +
      '</div><div class="archiefkaart-tekst"><span class="autokaart-merk">' + esc(m) + '</span><h2>' + esc(titel) + '</h2><span>' +
      esc([jaar, km].filter(Boolean).join(' · ')) + '</span></div></article>';
  }
  function teken() {
    raster.innerHTML = lijst.slice(0, getoond).map(kaart).join('');
    meer.hidden = getoond >= lijst.length;
    aantal.textContent = lijst.length.toLocaleString(en ? 'en-GB' : 'nl-NL');
  }
  function filter() {
    var q = zoek.value.trim().toLowerCase();
    lijst = data.filter(function (a) {
      return (merk === 'alle' || a[1] === merk) && (!q || (a[0] + ' ' + a[1] + ' ' + a[2]).toLowerCase().indexOf(q) !== -1);
    });
    getoond = STAP;
    teken();
  }
  fetch('assets/archief.json').then(function (r) { return r.json(); }).then(function (d) {
    data = d; lijst = d;
    knoppen.forEach(function (b) {
      b.addEventListener('click', function () {
        merk = b.getAttribute('data-archief-merk');
        knoppen.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        filter();
      });
    });
    var wacht;
    zoek.addEventListener('input', function () { clearTimeout(wacht); wacht = setTimeout(filter, 150); });
    meer.addEventListener('click', function () { getoond += STAP; teken(); });
    teken();
  }).catch(function () { meer.hidden = true; });
})();
