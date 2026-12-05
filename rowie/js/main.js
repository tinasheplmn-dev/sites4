/* Beauty by Rowie — "Poederlicht"
   Progressive enhancement: alles hieronder verfraait, niets is vereist
   om de inhoud te lezen (no-JS en crawlers zien de volledige site). */
(function () {
  'use strict';

  const doc = document.documentElement;
  doc.classList.add('js');

  // Capture-modus: webdriver/verborgen tabs krijgen geen reveals of intro,
  // zodat screenshots, SEO-renderers en no-JS-achtige omgevingen alles zien.
  const capture = navigator.webdriver || document.visibilityState === 'hidden';
  if (capture) { doc.classList.add('capture'); document.body && document.body.classList.add('capture'); }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cinematische intro (1x per sessie) ---------- */
  const intro = document.querySelector('.intro');
  if (intro) {
    const gezien = sessionStorage.getItem('rowie-intro');
    if (gezien || capture || reducedMotion) {
      intro.classList.add('uit');
      document.body.classList.add('hero-klaar');
    } else {
      sessionStorage.setItem('rowie-intro', '1');
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        intro.classList.add('klaar');
        document.body.style.overflow = '';
        document.body.classList.add('hero-klaar');
      }, 2100);
      setTimeout(() => intro.classList.add('uit'), 3400);
    }
  } else {
    document.body.classList.add('hero-klaar');
  }

  /* ---------- Header ---------- */
  const header = document.querySelector('.site-header');
  const zetHeader = () => header && header.classList.toggle('vast', window.scrollY > 24);
  zetHeader();
  window.addEventListener('scroll', zetHeader, { passive: true });
  // ankerlandingen (#gezicht e.d.): scrollpositie staat pas na layout vast
  window.addEventListener('load', zetHeader);
  setTimeout(zetHeader, 150);

  /* ---------- Mobiel menu ---------- */
  const menuKnop = document.querySelector('.menu-knop');
  const mobielMenu = document.querySelector('.mobiel-menu');
  if (menuKnop && mobielMenu) {
    menuKnop.addEventListener('click', () => {
      const open = mobielMenu.classList.toggle('open');
      menuKnop.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      document.body.classList.toggle('menu-open', open);
    });
    mobielMenu.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        mobielMenu.classList.remove('open');
        menuKnop.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        document.body.classList.remove('menu-open');
      })
    );
  }

  /* ---------- Reveals ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !capture) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('zichtbaar');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    reveals.forEach((el) => io.observe(el));
    // Vangnet: alles boven de vouw of bij 0x0-viewports alsnog tonen.
    setTimeout(() => reveals.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('zichtbaar');
    }), 600);
  } else {
    reveals.forEach((el) => el.classList.add('zichtbaar'));
  }

  /* ---------- Parallax in maskers ---------- */
  const parallaxen = Array.from(document.querySelectorAll('.parallax-houder img, .hero__boog img, .collage__stuk img'));
  if (parallaxen.length && !reducedMotion && !capture) {
    let ticking = false;
    const beweeg = () => {
      const vh = window.innerHeight;
      parallaxen.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -0.5 .. 0.5
        img.style.transform = 'translateY(' + (p * -10).toFixed(2) + '%)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(beweeg); ticking = true; }
    }, { passive: true });
    beweeg();
  }

  /* ---------- Marquee: baan verdubbelen ---------- */
  document.querySelectorAll('.marquee__baan').forEach((baan) => {
    baan.innerHTML += baan.innerHTML;
  });

  /* ---------- Poeder-canvas (signatuur) ---------- */
  const canvas = document.getElementById('poeder-canvas');
  if (canvas && !reducedMotion && !capture) {
    const ctx = canvas.getContext('2d');
    const mobiel = window.matchMedia('(max-width: 900px)').matches;
    let w, h, dpr;
    const muis = { x: 0.5, y: 0.42, tx: 0.5, ty: 0.42 };

    // Grote, zachte pigmentwolken + fijne poederdeeltjes
    const wolken = [
      { kleur: '233,207,195', r: 0.52, x: 0.78, y: 0.3, sx: 0.9, sy: 0.7, a: 0.5 },
      { kleur: '243,231,222', r: 0.6, x: 0.15, y: 0.75, sx: 0.7, sy: 1.1, a: 0.55 },
      { kleur: '212,169,133', r: 0.36, x: 0.35, y: 0.2, sx: 1.2, sy: 0.8, a: 0.24 },
      { kleur: '192,141,124', r: 0.3, x: 0.62, y: 0.85, sx: 0.8, sy: 1.3, a: 0.2 },
    ];
    const N = mobiel ? 42 : 90;
    const deeltjes = Array.from({ length: N }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.6 + Math.random() * 1.9,
      snel: 0.02 + Math.random() * 0.08,
      fase: Math.random() * Math.PI * 2,
      duw: 0, dx: 0, dy: 0,
      a: 0.12 + Math.random() * 0.3,
    }));

    const maat = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    maat();
    window.addEventListener('resize', maat);

    window.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      muis.tx = (e.clientX - r.left) / Math.max(r.width, 1);
      muis.ty = (e.clientY - r.top) / Math.max(r.height, 1);
    }, { passive: true });

    let t = 0;
    let zichtbaar = true;
    const heroEl = canvas.parentElement;
    new IntersectionObserver((e) => { zichtbaar = e[0].isIntersecting; }).observe(heroEl);

    const teken = () => {
      requestAnimationFrame(teken);
      if (!zichtbaar) return;
      t += 0.004;
      muis.x += (muis.tx - muis.x) * 0.045;
      muis.y += (muis.ty - muis.y) * 0.045;
      ctx.clearRect(0, 0, w, h);

      // pigmentwolken die traag ademen en licht met de muis meebewegen
      wolken.forEach((k, i) => {
        const cx = (k.x + Math.sin(t * k.sx + i * 1.7) * 0.05 + (muis.x - 0.5) * 0.06) * w;
        const cy = (k.y + Math.cos(t * k.sy + i * 2.3) * 0.06 + (muis.y - 0.5) * 0.06) * h;
        const straal = k.r * Math.max(w, h) * (1 + Math.sin(t * 0.7 + i) * 0.04);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, straal);
        g.addColorStop(0, 'rgba(' + k.kleur + ',' + k.a + ')');
        g.addColorStop(1, 'rgba(' + k.kleur + ',0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // glans die de muis volgt — poeder dat licht vangt
      const gg = ctx.createRadialGradient(muis.x * w, muis.y * h, 0, muis.x * w, muis.y * h, Math.max(w, h) * 0.22);
      gg.addColorStop(0, 'rgba(255,251,244,0.5)');
      gg.addColorStop(1, 'rgba(255,251,244,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(0, 0, w, h);

      // fijne poederdeeltjes, dwarrelen en wijken zacht voor de muis
      deeltjes.forEach((p) => {
        p.fase += 0.008;
        p.y -= p.snel / h * 6;
        p.x += Math.sin(p.fase) * 0.0006;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const px = p.x * w + p.dx, py = p.y * h + p.dy;
        const ax = px - muis.x * w, ay = py - muis.y * h;
        const afstand = Math.hypot(ax, ay);
        if (afstand < 130 && afstand > 0.01) {
          const kracht = (1 - afstand / 130) * 14;
          p.dx += (ax / afstand) * kracht * 0.1;
          p.dy += (ay / afstand) * kracht * 0.1;
        }
        p.dx *= 0.92; p.dy *= 0.92;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(176,138,95,' + (p.a * (0.75 + Math.sin(p.fase * 2) * 0.25)).toFixed(3) + ')';
        ctx.fill();
      });
    };
    teken();
  }

  /* ---------- Aangepaste cursor ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion && !capture) {
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    document.body.append(dot, ring);
    let rx = -100, ry = -100, mx = -100, my = -100;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function volg() {
      requestAnimationFrame(volg);
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    })();
    document.querySelectorAll('a, button, .chip, .galerij__item').forEach((el) => {
      el.addEventListener('pointerenter', () => ring.classList.add('actief'));
      el.addEventListener('pointerleave', () => ring.classList.remove('actief'));
    });
  }

  /* ---------- Magnetische knoppen ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
    document.querySelectorAll('.knop').forEach((knop) => {
      knop.addEventListener('pointermove', (e) => {
        const r = knop.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        knop.style.transform = 'translate(' + x * 0.18 + 'px,' + y * 0.28 + 'px)';
      });
      knop.addEventListener('pointerleave', () => { knop.style.transform = ''; });
    });
  }

  /* ---------- Diensten-index: zwevend beeld ---------- */
  const dienstLijst = document.querySelector('.diensten-lijst');
  if (dienstLijst && window.matchMedia('(hover: hover)').matches) {
    const zweef = document.createElement('div');
    zweef.className = 'dienst-zweef';
    zweef.setAttribute('aria-hidden', 'true');
    const beelden = new Map();
    dienstLijst.querySelectorAll('.dienst-rij[data-beeld]').forEach((rij) => {
      const img = document.createElement('img');
      img.src = rij.dataset.beeld;
      img.alt = '';
      zweef.appendChild(img);
      beelden.set(rij, img);
    });
    document.body.appendChild(zweef);
    let zx = 0, zy = 0, dx = 0, dy = 0;
    window.addEventListener('pointermove', (e) => { dx = e.clientX; dy = e.clientY; }, { passive: true });
    (function volg() {
      requestAnimationFrame(volg);
      zx += (dx - zx) * 0.12; zy += (dy - zy) * 0.12;
      zweef.style.left = zx + 'px';
      zweef.style.top = zy + 'px';
    })();
    dienstLijst.querySelectorAll('.dienst-rij').forEach((rij) => {
      rij.addEventListener('pointerenter', () => {
        const img = beelden.get(rij);
        if (!img) return;
        zweef.classList.add('actief');
        zweef.querySelectorAll('img').forEach((i) => i.classList.toggle('actief', i === img));
      });
      rij.addEventListener('pointerleave', () => zweef.classList.remove('actief'));
    });
  }

  /* ---------- Portfolio: filter + lichtbak ---------- */
  const galerij = document.querySelector('.galerij');
  if (galerij) {
    const knoppen = document.querySelectorAll('.filterknop');
    knoppen.forEach((knop) => {
      knop.addEventListener('click', () => {
        knoppen.forEach((k) => k.classList.remove('actief'));
        knop.classList.add('actief');
        const cat = knop.dataset.filter;
        galerij.querySelectorAll('.galerij__item').forEach((item) => {
          item.classList.toggle('verborgen', cat !== 'alles' && item.dataset.cat !== cat);
        });
      });
    });

    const lichtbak = document.querySelector('.lichtbak');
    if (lichtbak) {
      const groteFoto = lichtbak.querySelector('img');
      let huidige = 0;
      const zichtbareItems = () => Array.from(galerij.querySelectorAll('.galerij__item:not(.verborgen)'));
      const toon = (i) => {
        const items = zichtbareItems();
        if (!items.length) return;
        huidige = ((i % items.length) + items.length) % items.length;
        const bron = items[huidige].querySelector('img');
        groteFoto.src = bron.src;
        groteFoto.alt = bron.alt;
      };
      galerij.addEventListener('click', (e) => {
        const item = e.target.closest('.galerij__item');
        if (!item) return;
        toon(zichtbareItems().indexOf(item));
        lichtbak.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
      const sluit = () => { lichtbak.classList.remove('open'); document.body.style.overflow = ''; };
      lichtbak.querySelector('.lichtbak__sluit').addEventListener('click', sluit);
      lichtbak.querySelector('.lichtbak__pijl--links').addEventListener('click', () => toon(huidige - 1));
      lichtbak.querySelector('.lichtbak__pijl--rechts').addEventListener('click', () => toon(huidige + 1));
      lichtbak.addEventListener('click', (e) => { if (e.target === lichtbak) sluit(); });
      window.addEventListener('keydown', (e) => {
        if (!lichtbak.classList.contains('open')) return;
        if (e.key === 'Escape') sluit();
        if (e.key === 'ArrowLeft') toon(huidige - 1);
        if (e.key === 'ArrowRight') toon(huidige + 1);
      });
    }
  }
})();
