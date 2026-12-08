(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Stagger groups: mark children as reveal targets with an index.
  document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => {
      child.setAttribute('data-reveal', '');
      child.style.setProperty('--i', String(i));
    });
  });

  const targets = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));
  }
  // The hero opens on load (~200 ms), never waits for scroll: its buttons sit low on some screens.
  const heroItems = document.querySelectorAll('[data-hero] [data-reveal]');
  setTimeout(() => heroItems.forEach((el) => el.classList.add('is-visible')), reduce ? 0 : 200);

  // ---------- Hero: micro-cell matrix (canvas) + cursor light + scroll depth ----------
  const hero = document.querySelector('[data-hero]');
  const canvas = document.querySelector('[data-matrix-canvas]');
  const bg = document.querySelector('[data-matrix]');
  const content = document.querySelector('[data-hero-content]');
  if (hero && canvas && bg && canvas.getContext) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const small = window.matchMedia('(max-width: 640px)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
    const frameMs = finePointer ? 0 : 1000 / 30;     // touch devices: 30 fps is plenty, saves battery
    let cell = 28, cols = 0, rows = 0, w = 0, h = 0;
    let spark = new Float32Array(0);                 // random flicker energy per cell
    let heroRect = hero.getBoundingClientRect();
    let px = -9999, py = -9999, gx = -9999, gy = -9999; // pointer target / smoothed glow
    let pointerIn = false;
    let covered = false, pageHidden = false;
    let raf = 0, last = 0, t0 = performance.now();

    const resize = () => {
      cell = parseFloat(getComputedStyle(hero).getPropertyValue('--cell')) || 28;
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / cell); rows = Math.ceil(h / cell);
      spark = new Float32Array(cols * rows);
      heroRect = hero.getBoundingClientRect();
    };

    const draw = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      // decay + spawn a few random sparks
      const n = cols * rows;
      for (let i = 0; i < n; i++) spark[i] *= 0.955;
      const spawn = reduce ? 0 : Math.max(1, Math.round(n * 0.0016));
      for (let k = 0; k < spawn; k++) spark[(Math.random() * n) | 0] = 0.35 + Math.random() * 0.45;

      const R = cell * 6;                            // cursor influence radius
      const pcx = gx, pcy = gy;
      // autonomous wave centre for touch screens (slow Lissajous drift)
      const wx = w * (0.62 + 0.25 * Math.sin(t * 0.21));
      const wy = h * (0.5 + 0.3 * Math.cos(t * 0.17));
      const useWave = !finePointer && !reduce;
      const inset = 2.5, size = cell - inset * 2;

      ctx.fillStyle = '#8C8A86';
      for (let r = 0; r < rows; r++) {
        const cy = r * cell + cell / 2;
        for (let c = 0; c < cols; c++) {
          const cx = c * cell + cell / 2;
          let a = spark[r * cols + c] * 0.55;
          if (pointerIn) {
            const d = Math.hypot(cx - pcx, cy - pcy);
            if (d < R) { const f = 1 - d / R; a += f * f * 0.42; }
          }
          if (useWave) {
            const d = Math.hypot(cx - wx, cy - wy);
            const v = Math.sin(d / (cell * 2.2) - t * 1.6);
            if (v > 0.45) a += (v - 0.45) * 0.75 * Math.max(0, 1 - d / (Math.max(w, h) * 1.1));
          }
          if (a > 0.015) {
            ctx.globalAlpha = Math.min(a, 0.7);
            ctx.fillRect(c * cell + inset, r * cell + inset, size, size);
          }
        }
      }
      // the "live" square under the cursor: a crisp outline
      if (pointerIn) {
        const c = Math.floor(pcx / cell), r = Math.floor(pcy / cell);
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#5E5B57';
        ctx.lineWidth = 1;
        ctx.strokeRect(c * cell + 0.5, r * cell + 0.5, cell - 1, cell - 1);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      raf = 0;
      if (covered || pageHidden) return;
      raf = requestAnimationFrame(loop);
      if (frameMs && now - last < frameMs) return;
      last = now;
      gx += (px - gx) * 0.18; gy += (py - gy) * 0.18;
      bg.style.setProperty('--x', gx.toFixed(1) + 'px');
      bg.style.setProperty('--y', gy.toFixed(1) + 'px');
      draw(now);
    };
    const start = () => { if (!raf && !reduce && !covered && !pageHidden) raf = requestAnimationFrame(loop); };

    resize();
    if (reduce) {
      // Static: a sparse, fixed constellation of lit cells — no motion.
      for (let i = 0; i < spark.length; i++) if (Math.random() < 0.012) spark[i] = 0.5;
      draw(performance.now());
    } else {
      start();
    }
    requestAnimationFrame(() => hero.classList.add('is-ready'));

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); if (reduce) draw(performance.now()); }, 150);
    }, { passive: true });

    if (finePointer && !reduce) {
      hero.addEventListener('pointermove', (e) => {
        px = e.clientX - heroRect.left; py = e.clientY - heroRect.top;
        if (!pointerIn) { gx = px; gy = py; pointerIn = true; hero.classList.add('is-pointer'); }
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { pointerIn = false; hero.classList.remove('is-pointer'); });
    }

    document.addEventListener('visibilitychange', () => {
      pageHidden = document.visibilityState === 'hidden';
      if (!pageHidden) start();
    });

    // Scroll depth: hero content gently shrinks and dissolves while the next section slides over it.
    let depthTicking = false;
    const applyDepth = () => {
      depthTicking = false;
      const hH = hero.offsetHeight || 1;
      const p = Math.min(Math.max(window.scrollY / hH, 0), 1);
      heroRect = hero.getBoundingClientRect();
      const nowCovered = p >= 0.999;
      if (nowCovered !== covered) {
        covered = nowCovered;
        hero.style.visibility = covered ? 'hidden' : '';
        if (!covered) start();
      }
      if (reduce || !content) return;
      content.style.transform = p > 0 ? `translate3d(0, ${(-p * 48).toFixed(1)}px, 0) scale(${(1 - p * 0.08).toFixed(4)})` : '';
      content.style.opacity = p > 0 ? String(Math.max(0, 1 - p * 1.25).toFixed(3)) : '';
      bg.style.opacity = p > 0 ? String((1 - p * 0.7).toFixed(3)) : '';
    };
    window.addEventListener('scroll', () => {
      if (!depthTicking) { depthTicking = true; requestAnimationFrame(applyDepth); }
    }, { passive: true });
    applyDepth();
  }

  // Header hairline after a little scroll (rAF-throttled, passive).
  const header = document.querySelector('.site-header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header && header.classList.toggle('is-scrolled', window.scrollY > 40);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  // Email button: Gmail web compose on desktop; on phones, a sheet to choose Gmail or the Mail app.
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
  const isAndroid = /Android/i.test(ua);
  const isMobile =
    isIOS || isAndroid || /Mobile|Opera Mini|IEMobile/i.test(ua) ||
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  const sheet = document.querySelector('[data-mail-sheet]');

  if (isMobile) {
    document.querySelectorAll('[data-mail-link]').forEach((a) => {
      const mailto = a.getAttribute('data-mailto');
      if (!mailto) return;
      const webGmail = a.getAttribute('href');
      const gmailApp = isIOS
        ? a.getAttribute('data-gmail-ios')
        : isAndroid
          ? a.getAttribute('data-gmail-android')
          : webGmail;
      // Without the sheet (old browsers), fall back to the native mailto: link.
      a.setAttribute('href', mailto);
      a.removeAttribute('target');
      a.removeAttribute('rel');
      if (!sheet || typeof sheet.showModal !== 'function') return;

      const gmailBtn = sheet.querySelector('[data-mail-gmail]');
      const nativeBtn = sheet.querySelector('[data-mail-native]');
      if (gmailBtn) gmailBtn.setAttribute('href', gmailApp || webGmail);
      if (nativeBtn) nativeBtn.setAttribute('href', mailto);

      a.addEventListener('click', (e) => {
        e.preventDefault();
        sheet.showModal();
      });

      // iOS: if the Gmail app isn't installed, the scheme does nothing — open web Gmail instead.
      if (isIOS && gmailBtn) {
        gmailBtn.addEventListener('click', () => {
          const t = setTimeout(() => {
            if (document.visibilityState === 'visible') window.location.href = webGmail;
          }, 1200);
          document.addEventListener('visibilitychange', () => clearTimeout(t), { once: true });
        });
      }
    });

    if (sheet) {
      sheet.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => sheet.close()));
      // Tap on the backdrop closes the sheet.
      sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
    }
  }

  // Copy email to clipboard.
  const toast = document.querySelector('[data-toast]');
  const status = document.querySelector('[data-copy-status]');
  let toastTimer;
  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'sr-only';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  };
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (_) {
        ok = fallbackCopy(text);
      }
      const label = btn.querySelector('[data-copy-label]');
      const msg = ok ? 'Copied!' : 'Press Ctrl+C to copy';
      if (label) {
        label.textContent = ok ? 'Copied!' : 'Copy Email';
      }
      if (status) status.textContent = ok ? 'Email address copied to clipboard' : msg;
      if (toast) {
        toast.textContent = msg;
        toast.classList.add('is-visible');
      }
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast && toast.classList.remove('is-visible');
        if (label) label.textContent = 'Copy Email';
      }, 2000);
    });
  });
})();

// Style cards on touch screens: no hover, so the card in the middle of the screen plays its effect.
(() => {
  const cards = document.querySelectorAll('.style-card');
  if (!cards.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.target.closest('.style-card').classList.toggle('is-active', e.isIntersecting);
    },
    { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
  );
  cards.forEach((c) => io.observe(c.querySelector('.style-card__media') || c));
})();
