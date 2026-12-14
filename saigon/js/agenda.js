/* Agenda van Sai Gon Nail Spa: de enige bron voor openingstijden, diensten en beschikbaarheid.
   LET OP: dit bestand wordt gegenereerd. Pas _bouw/agenda-sjabloon.js of _bouw/catalogus.json aan
   en draai python3 _bouw/genereer.py.
   Dit bestand wordt door de browser (js/boeken.js) én door server.js gebruikt, zodat beide
   exact dezelfde tijden uitrekenen. Pas hier aan, nergens anders. */
(function (root, maak) {
  var a = maak();
  if (typeof module === 'object' && module.exports) module.exports = a; else root.BOEKING = a;
})(this, function () {
  'use strict';
  var cfg = {
    sleutel: 'saigon',
    zaak: 'Sai Gon Nail Spa',
    kort: 'de salon',
    aanhef: 'Hallo Sai Gon Nail Spa',
    adres: "Orthenstraat 4, 5211 SX 's-Hertogenbosch",
    whatsapp: '31610251277',
    telefoon: '06 10 25 12 77',
    stap: 30,                 /* minuten per tijdslot */
    vooruit: 42,              /* dagen vooruit te boeken */
    minimaalVooraf: 60,       /* minuten: geen boeking binnen een uur vanaf nu */
    stoelen: 3,               /* afspraken die tegelijk kunnen lopen (aanname: drie stylisten, zie README) */
    /* 0 = zondag. Bron: het oude boekingssysteem (Setmore), september 2026. */
    open: { 0: ['11:00', '17:00'], 1: ['11:00', '18:00'], 2: ['10:00', '18:00'], 3: ['10:00', '18:00'], 4: ['10:00', '21:00'], 5: ['10:00', '18:00'], 6: ['10:00', '17:00'] },
    gesloten: [],             /* losse datums 'JJJJ-MM-DD' waarop de salon dicht is */
    /* Deze lijst wordt gegenereerd uit _bouw/catalogus.json door _bouw/genereer.py. */
    diensten: {
      'gellak': { naam: "Gellak", duur: 60, prijs: 20, cat: 'gellak' },
      'verwijderen-en-nieuwe-gellak': { naam: "Verwijderen en nieuwe gellak", duur: 60, prijs: 25, cat: 'gellak' },
      'gellak-french': { naam: "Gellak french", duur: 60, prijs: 30, cat: 'gellak' },
      'gellak-met-versteviging': { naam: "Gellak met versteviging", duur: 60, prijs: 30, cat: 'gellak' },
      'verwijderen-gellak': { naam: "Verwijderen gellak", duur: 30, prijs: 10, cat: 'gellak' },
      'nieuwe-set-biab': { naam: "Nieuwe set BIAB", duur: 60, prijs: 35, cat: 'biab' },
      'nieuwe-set-biab-met-kleur': { naam: "Nieuwe set BIAB met kleur", duur: 60, prijs: 45, cat: 'biab' },
      'nieuwe-set-biab-met-witte-rand': { naam: "Nieuwe set BIAB met witte rand", duur: 60, prijs: 50, cat: 'biab' },
      'alleen-biab-verwijderen': { naam: "Alleen BIAB verwijderen", duur: 30, prijs: 10, cat: 'biab' },
      'nieuwe-set-naturel': { naam: "Nieuwe set naturel", duur: 60, prijs: 40, cat: 'acryl-nieuw' },
      'nieuwe-set-met-kleur': { naam: "Nieuwe set met kleur", duur: 60, prijs: 50, cat: 'acryl-nieuw' },
      'nieuwe-set-met-witte-rand': { naam: "Nieuwe set met witte rand", duur: 60, prijs: 55, cat: 'acryl-nieuw' },
      'nieuwe-set-babyboom': { naam: "Nieuwe set babyboom", duur: 60, prijs: 55, cat: 'acryl-nieuw' },
      'nieuwe-set-wit-of-rose-poeder': { naam: "Nieuwe set wit of rosé poeder", duur: 60, prijs: 45, cat: 'acryl-nieuw' },
      'opvullen-rose-of-wit-poeder': { naam: "Opvullen rosé of wit poeder", duur: 60, prijs: 45, cat: 'acryl-opvullen' },
      'opvullen-naturel-met-gellak': { naam: "Opvullen naturel met gellak", duur: 60, prijs: 45, cat: 'acryl-opvullen' },
      'opvullen-pink-and-white': { naam: "Opvullen pink and white", duur: 60, prijs: 50, cat: 'acryl-opvullen' },
      'opvullen-babyboom': { naam: "Opvullen babyboom", duur: 60, prijs: 55, cat: 'acryl-opvullen' },
      'verwijderen-acryl': { naam: "Verwijderen acryl", duur: 30, prijs: 15, cat: 'acryl-opvullen' },
      'manicure': { naam: "Manicure", duur: 60, prijs: 20, cat: 'manicure' },
      'manicure-met-gellak': { naam: "Manicure met gellak", duur: 60, prijs: 35, cat: 'manicure' },
      'manicure-met-witte-rand': { naam: "Manicure met witte rand", duur: 60, prijs: 40, cat: 'manicure' },
      'pedicure': { naam: "Pedicure", duur: 60, prijs: 30, cat: 'pedicure' },
      'pedicure-met-gellak': { naam: "Pedicure met gellak", duur: 60, prijs: 45, cat: 'pedicure' },
      'pedicure-met-witte-rand': { naam: "Pedicure met witte rand", duur: 60, prijs: 50, cat: 'pedicure' }
    }
  };

  cfg.naarMin = function (t) { var p = String(t).split(':'); return Number(p[0]) * 60 + Number(p[1]); };
  cfg.vanMin = function (n) { return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  cfg.iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* Alle vrije starttijden op een dag voor een behandeling van `duur` minuten.
     bezet: lijst van [startMinuut, eindMinuut] van bestaande afspraken op die dag. */
  cfg.vrijeSlots = function (datum, duur, bezet, nu) {
    nu = nu || new Date(); bezet = bezet || [];
    var d = new Date(datum + 'T12:00:00');
    if (isNaN(d)) return [];
    var vandaag = new Date(nu); vandaag.setHours(0, 0, 0, 0);
    var grens = new Date(vandaag); grens.setDate(grens.getDate() + cfg.vooruit); grens.setHours(23, 59, 59);
    if (d < vandaag || d > grens) return [];
    if (cfg.gesloten.indexOf(datum) > -1) return [];
    var uren = cfg.open[d.getDay()];
    if (!uren) return [];
    var open = cfg.naarMin(uren[0]), dicht = cfg.naarMin(uren[1]);
    var isVandaag = cfg.iso(nu) === datum;
    var vroegst = nu.getHours() * 60 + nu.getMinutes() + cfg.minimaalVooraf;
    var uit = [];
    for (var t = open; t + duur <= dicht; t += cfg.stap) {
      if (isVandaag && t < vroegst) continue;
      var druk = 0;
      for (var i = 0; i < bezet.length; i++) if (t < bezet[i][1] && t + duur > bezet[i][0]) druk++;
      if (druk < cfg.stoelen) uit.push(cfg.vanMin(t));
    }
    return uit;
  };
  return cfg;
});
