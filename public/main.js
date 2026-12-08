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

  // ---------- Hero: the three demo screens settle in once, then drift apart as the page scrolls ----------
  const hero = document.querySelector('[data-hero]');
  const content = document.querySelector('[data-hero-content]');
  const frames = [...document.querySelectorAll('[data-frame]')];
  if (hero) {
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-ready')));
    // Each screen moves its own way: Vespera up and left, Ember right, Kora down.
    const drift = [[-28, -36], [34, -18], [-30, 30], [28, 40]];
    let ticking = false, covered = false;
    const apply = () => {
      ticking = false;
      const hH = hero.offsetHeight || 1;
      const p = Math.min(Math.max(window.scrollY / hH, 0), 1);
      const nowCovered = p >= 0.999;
      if (nowCovered !== covered) {
        covered = nowCovered;
        hero.style.visibility = covered ? 'hidden' : '';
      }
      if (reduce) return;
      hero.classList.toggle('is-scrolling', p > 0);
      frames.forEach((f, i) => {
        const [dx, dy] = drift[i] || [0, 0];
        f.style.setProperty('--dx', (dx * p * 2).toFixed(1) + 'px');
        f.style.setProperty('--dy', (dy * p * 2).toFixed(1) + 'px');
      });
      if (content) {
        content.style.transform = p > 0 ? `translate3d(0, ${(-p * 48).toFixed(1)}px, 0)` : '';
        content.style.opacity = p > 0 ? String(Math.max(0, 1 - p * 1.25).toFixed(3)) : '';
      }
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    }, { passive: true });
    apply();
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

// Links like /concepts/#kora-coffee: jump again once images and fonts have settled the layout.
if (location.hash.length > 1) {
  window.addEventListener('load', () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
}

// Hero screens can be dragged. A drag never counts as a click; a plain click still opens the work.
(() => {
  const stage = document.querySelector('[data-hero-stage]');
  if (!stage) return;
  let top = 10;
  stage.querySelectorAll('[data-frame]').forEach((frame) => {
    let start = null;
    let moved = false;
    let mx = 0, my = 0;
    frame.addEventListener('dragstart', (e) => e.preventDefault());
    frame.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      // On touch only the address bar grabs, so the page still scrolls under a finger.
      if (e.pointerType === 'touch' && !e.target.closest('.frame__bar')) return;
      const s = stage.getBoundingClientRect();
      const f = frame.getBoundingClientRect();
      start = {
        x: e.clientX, y: e.clientY, mx, my,
        // Stay on the stage: never over the headline, only a little past the other edges.
        minX: mx + (s.left - f.left), maxX: mx + (s.right - f.right) + f.width * 0.12,
        minY: my + (s.top - f.top) - f.height * 0.12, maxY: my + (s.bottom - f.bottom) + f.height * 0.12,
      };
      moved = false;
      frame.style.zIndex = String(++top);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
    const move = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; frame.classList.add('is-dragging'); }
      mx = Math.min(Math.max(start.mx + dx, start.minX), start.maxX);
      my = Math.min(Math.max(start.my + dy, start.minY), start.maxY);
      frame.style.setProperty('--mx', mx.toFixed(1) + 'px');
      frame.style.setProperty('--my', my.toFixed(1) + 'px');
    };
    const end = () => {
      start = null;
      frame.classList.remove('is-dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    frame.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } });
  });
})();
