/**
 * Namaste Hiking Trek — Seasonal Winter, New Year & Christmas Layer
 *
 * MASTER SWITCHES:
 * - `SNOW_ENABLED`: Full-screen falling snow + floating "Snow on / Snow off" pill
 * - `SNOW_CAPS_ENABLED`: Snow caps on primary CTA buttons
 * - `NEW_YEAR_ENABLED`: Hanging "Happy New Year" & "2027" hero cards (homepage only)
 * - `CHRISTMAS_ENABLED`: Santa, "Merry Christmas!" bubble, header & card Santa hats,
 *   hanging baubles, Christmas trees, gift side props, and footer snow-drift border
 */
(function () {
  'use strict';

  const SNOW_ENABLED = true;
  const SNOW_CAPS_ENABLED = true;
  const NEW_YEAR_ENABLED = true;
  const CHRISTMAS_ENABLED = false;

  const NEW_YEAR_LEFT_LABEL = 'Happy New Year';
  const NEW_YEAR_RIGHT_LABEL = '2027';

  if (!SNOW_ENABLED && !SNOW_CAPS_ENABLED && !NEW_YEAR_ENABLED && !CHRISTMAS_ENABLED) return;

  const html = document.documentElement;
  if (SNOW_ENABLED) html.classList.add('nht-snow');
  if (SNOW_CAPS_ENABLED) html.classList.add('nht-snow-caps');
  if (NEW_YEAR_ENABLED && !CHRISTMAS_ENABLED) html.classList.add('nht-new-year');
  if (CHRISTMAS_ENABLED) html.classList.add('nht-festive');

  // Resolve asset base relative to this script so root and nested pages both work.
  const currentScript =
    document.currentScript || document.querySelector('script[src*="js/festive.js"]');
  let ASSET_BASE = 'images/xmas/';
  if (currentScript && currentScript.src) {
    try {
      ASSET_BASE = new URL('../images/xmas/', currentScript.src).href;
    } catch (_err) {
      ASSET_BASE = 'images/xmas/';
    }
  }

  const STORAGE_KEY = 'nht-snow';

  const CARD_SELECTORS = [
    '.dest-package-card',
    '.trip-card',
    '.act-trip-card',
    '.peak-package-card',
    '.trusted-partner-card',
    '.why-book-card',
    '.ebc-highlight-card',
    '.pillar-card',
    '.region-guide-card',
    '.contact-channel-card',
    '.bp-related-card',
    '.card'
  ].join(', ');

  const CARD_EXCLUDE_CLOSEST = [
    '.main-header',
    '.site-luxury-footer',
    '.modal-overlay',
    '.video-modal-overlay',
    '.careers-modal-overlay',
    '.hero-ticker-track',
    '.review-cards-track',
    '.reviews-carousel-viewport'
  ].join(', ');

  let hatIndex = 0;

  function applyCardHats() {
    const cards = document.querySelectorAll(CARD_SELECTORS);
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      if (card.dataset.xmasChecked === '1') continue;
      if (card.closest(CARD_EXCLUDE_CLOSEST)) continue;
      card.dataset.xmasChecked = '1';

      if (hatIndex % 3 === 0) {
        card.classList.add('xmas-hat-card');
        try {
          const isClipped = (el) => {
            if (!el) return false;
            const cs = window.getComputedStyle(el);
            const ov = `${cs.overflow} ${cs.overflowX} ${cs.overflowY}`;
            return ov.includes('hidden') || ov.includes('clip');
          };
          if (isClipped(card) || isClipped(card.parentElement)) {
            card.classList.add('xmas-hat-inside');
          }
        } catch (_err) {
          // Ignore style inspection errors on detached nodes.
        }
      }
      hatIndex++;
    }
  }

  function createBauble(slotClass) {
    const span = document.createElement('span');
    span.className = `xmas-hang ${slotClass}`;
    span.setAttribute('aria-hidden', 'true');

    const img = document.createElement('img');
    img.src = `${ASSET_BASE}bauble.svg`;
    img.alt = '';
    img.width = 52;
    img.height = 62;
    img.decoding = 'async';

    span.appendChild(img);
    return span;
  }

  function decorateHero() {
    const homeHero = document.querySelector('.hero-container-light');
    if (homeHero) {
      if (homeHero.dataset.xmasDecorated === '1') return;
      homeHero.dataset.xmasDecorated = '1';

      if (window.getComputedStyle(homeHero).position === 'static') {
        homeHero.style.position = 'relative';
      }

      ['xmas-b0', 'xmas-b1', 'xmas-b2', 'xmas-b3'].forEach((cls) => {
        homeHero.appendChild(createBauble(cls));
      });

      // Bobbing Santa with interactive "Merry Christmas!" speech-bubble pop-up
      const santa = document.createElement('div');
      santa.className = 'xmas-float xmas-hero-santa';
      santa.setAttribute('data-tip', 'Merry Christmas!');
      santa.setAttribute('role', 'button');
      santa.setAttribute('tabindex', '0');
      santa.setAttribute('aria-label', 'Merry Christmas from Namaste Hiking Trek');
      santa.setAttribute('aria-expanded', 'false');

      const santaImg = document.createElement('img');
      santaImg.src = `${ASSET_BASE}santa.svg`;
      santaImg.alt = '';
      santaImg.width = 185;
      santaImg.height = 204;
      santaImg.decoding = 'async';
      santa.appendChild(santaImg);

      const setSantaOpen = (open) => {
        santa.classList.toggle('is-open', open);
        santa.setAttribute('aria-expanded', open ? 'true' : 'false');
      };

      santa.addEventListener('click', (e) => {
        e.stopPropagation();
        setSantaOpen(!santa.classList.contains('is-open'));
      });

      santa.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setSantaOpen(!santa.classList.contains('is-open'));
        } else if (e.key === 'Escape') {
          setSantaOpen(false);
        }
      });

      document.addEventListener('click', (e) => {
        if (!santa.contains(e.target)) {
          setSantaOpen(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          setSantaOpen(false);
        }
      });

      homeHero.appendChild(santa);

      // Right-side alpine Christmas tree
      const tree = document.createElement('div');
      tree.className = 'xmas-float xmas-hero-tree';
      tree.setAttribute('aria-hidden', 'true');

      const treeImg = document.createElement('img');
      treeImg.src = `${ASSET_BASE}tree.svg`;
      treeImg.alt = '';
      treeImg.width = 138;
      treeImg.height = 190;
      treeImg.decoding = 'async';
      tree.appendChild(treeImg);

      homeHero.appendChild(tree);
      return;
    }

    const innerHeroes = document.querySelectorAll(
      '.about-hero-fullscreen, .region-hero, .why-hero, .reviews-hero-section, .contact-hero, .bp-hero'
    );
    if (!innerHeroes.length) return;

    const hero = innerHeroes[0];
    if (hero.dataset.xmasDecorated === '1') return;
    hero.dataset.xmasDecorated = '1';

    if (window.getComputedStyle(hero).position === 'static') {
      hero.style.position = 'relative';
    }

    hero.appendChild(createBauble('xmas-b0'));
    hero.appendChild(createBauble('xmas-b3'));

    const bannerTree = document.createElement('div');
    bannerTree.className = 'xmas-float xmas-banner-tree';
    bannerTree.setAttribute('aria-hidden', 'true');

    const img = document.createElement('img');
    img.src = `${ASSET_BASE}tree.svg`;
    img.alt = '';
    img.width = 108;
    img.height = 149;
    img.decoding = 'async';
    bannerTree.appendChild(img);

    hero.appendChild(bannerTree);
  }

  function decorateSections() {
    const sections = Array.from(document.querySelectorAll('section.section-padding')).filter(
      (sec) => !sec.closest('header') && !sec.closest('footer')
    );
    const props = ['gift.svg', 'bauble.svg', 'tree.svg'];
    let placed = 0;

    for (let i = 0; i < sections.length && placed < 6; i += 2) {
      const sec = sections[i];
      if (sec.dataset.xmasSide === '1') continue;
      sec.dataset.xmasSide = '1';
      sec.classList.add('xmas-host');

      const side = document.createElement('div');
      const alignClass = placed % 2 === 0 ? 'xmas-side-right' : 'xmas-side-left';
      side.className = `xmas-side ${alignClass}`;
      side.setAttribute('aria-hidden', 'true');

      const img = document.createElement('img');
      img.src = `${ASSET_BASE}${props[placed % props.length]}`;
      img.alt = '';
      img.width = 62;
      img.height = 62;
      img.loading = 'lazy';
      img.decoding = 'async';
      side.appendChild(img);

      sec.appendChild(side);
      placed++;
    }
  }

  function getStoredSnow() {
    try {
      const val = window.localStorage.getItem(STORAGE_KEY);
      return val === 'off' ? 'off' : 'on';
    } catch (_err) {
      return 'on';
    }
  }

  function setStoredSnow(val) {
    try {
      window.localStorage.setItem(STORAGE_KEY, val);
    } catch (_err) {
      // Ignore storage errors in private/restricted contexts.
    }
  }

  function initSnow() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }

    // Floating Snow On / Snow Off toggle pill
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'xmas-toggle';
    toggle.innerHTML =
      '<svg class="xmas-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="12" y1="2" x2="12" y2="22"/>' +
      '<line x1="2" y1="12" x2="22" y2="12"/>' +
      '<line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>' +
      '<line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/>' +
      '<polyline points="9 4 12 7 15 4"/>' +
      '<polyline points="9 20 12 17 15 20"/>' +
      '<polyline points="4 9 7 12 4 15"/>' +
      '<polyline points="20 9 17 12 20 15"/>' +
      '</svg>' +
      '<span>Snow on</span>';
    const labelSpan = toggle.querySelector('span');
    document.body.appendChild(toggle);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes = [];
    let rafId = 0;
    let lastTime = 0;
    let snowEnabled = getStoredSnow() === 'on';

    function makeFlake(randomY) {
      const isCrystal = Math.random() < 0.3;
      const r = isCrystal ? 5 + Math.random() * 5.5 : 0.9 + Math.random() * 2.1;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -r * 2 - Math.random() * 24,
        r,
        crystal: isCrystal,
        vy: isCrystal ? 22 + Math.random() * 18 : 18 + r * 14,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.7 + Math.random() * 0.9,
        swayAmp: isCrystal ? 14 + Math.random() * 10 : 9 + Math.random() * 10,
        alpha: isCrystal ? 0.42 + Math.random() * 0.35 : 0.55 + Math.random() * 0.4,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.7
      };
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(70, Math.max(18, Math.round((width * height) / 24000)));
      if (flakes.length === 0) {
        for (let i = 0; i < targetCount; i++) {
          flakes.push(makeFlake(true));
        }
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(makeFlake(true));
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    }

    function drawCrystal(f) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.strokeStyle = `rgba(16, 145, 115, ${f.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -f.r);
        ctx.lineTo(0, f.r);
        const branch = f.r * 0.42;
        const pos = f.r * 0.55;
        ctx.moveTo(-branch * 0.55, -pos - branch * 0.35);
        ctx.lineTo(0, -pos);
        ctx.lineTo(branch * 0.55, -pos - branch * 0.35);
        ctx.moveTo(-branch * 0.55, pos + branch * 0.35);
        ctx.lineTo(0, pos);
        ctx.lineTo(branch * 0.55, pos + branch * 0.35);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    function tick(now) {
      if (!snowEnabled || document.hidden) {
        rafId = 0;
        lastTime = 0;
        return;
      }

      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.sway += f.swaySpeed * dt;
        f.x += Math.sin(f.sway) * f.swayAmp * dt;
        f.y += f.vy * dt;
        if (f.crystal) {
          f.rot += f.vr * dt;
        }

        if (f.y - f.r > height + 12) {
          const fresh = makeFlake(false);
          flakes[i] = fresh;
          continue;
        }
        if (f.x < -20) f.x = width + 18;
        if (f.x > width + 20) f.x = -18;

        if (f.crystal) {
          drawCrystal(f);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(3)})`;
          ctx.shadowColor = 'rgba(7, 29, 54, 0.28)';
          ctx.shadowBlur = 2.5;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && snowEnabled && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    }

    function syncSnowState() {
      html.classList.toggle('nht-snow-off', !snowEnabled);
      toggle.setAttribute('aria-pressed', snowEnabled ? 'true' : 'false');
      toggle.setAttribute('aria-label', snowEnabled ? 'Turn snowfall off' : 'Turn snowfall on');
      if (labelSpan) {
        labelSpan.textContent = snowEnabled ? 'Snow on' : 'Snow off';
      }
      if (snowEnabled) {
        startLoop();
      } else {
        stopLoop();
      }
    }

    toggle.addEventListener('click', () => {
      snowEnabled = !snowEnabled;
      setStoredSnow(snowEnabled ? 'on' : 'off');
      syncSnowState();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    });

    window.addEventListener('resize', resize, { passive: true });

    resize();
    syncSnowState();
  }

  function decorateNewYearHero() {
    const homeHero = document.querySelector('.hero-container-light');
    if (!homeHero || homeHero.dataset.nyDecorated === '1') return;
    homeHero.dataset.nyDecorated = '1';

    if (window.getComputedStyle(homeHero).position === 'static') {
      homeHero.style.position = 'relative';
    }

    const createOrnament = (sideClass, fileName, width, height) => {
      const wrap = document.createElement('div');
      wrap.className = `ny-hang ${sideClass}`;
      wrap.setAttribute('aria-hidden', 'true');

      const img = document.createElement('img');
      img.className = 'ny-ornament-img';
      img.src = `${ASSET_BASE}${fileName}`;
      img.alt = '';
      img.width = width;
      img.height = height;
      img.decoding = 'async';

      wrap.appendChild(img);
      return wrap;
    };

    homeHero.appendChild(createOrnament('ny-left', 'ny-hny-medallion.svg', 192, 97));
    homeHero.appendChild(createOrnament('ny-right', 'ny-2027-ornament.svg', 186, 96));
  }

  function init() {
    if (SNOW_ENABLED) {
      if (document.querySelector('.mobile-sticky-bottom-bar, .mobile-book-cta')) {
        html.classList.add('nht-has-mobile-bar');
      }
      initSnow();
    }

    if (NEW_YEAR_ENABLED && !CHRISTMAS_ENABLED) {
      decorateNewYearHero();
    }

    if (CHRISTMAS_ENABLED) {
      decorateHero();
      decorateSections();
      applyCardHats();

      // Catch dynamically hydrated trip-card grids
      window.addEventListener('load', () => {
        applyCardHats();
        window.setTimeout(applyCardHats, 600);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
