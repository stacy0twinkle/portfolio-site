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


  // Hero art: pointer parallax + scroll-reactive animation speed.
  const art = document.querySelector('[data-art]');
  if (art && !reduce) {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    let rate = 1, targetRate = 1;
    let lastY = window.scrollY;
    let inView = true;
    let raf = 0;
    let anims = [];
    const collect = () => { anims = art.getAnimations({ subtree: true }); };

    const loop = () => {
      raf = 0;
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      art.style.setProperty('--px', cx.toFixed(4));
      art.style.setProperty('--py', cy.toFixed(4));

      targetRate += (1 - targetRate) * 0.05;          // scroll boost decays
      rate += (targetRate - rate) * 0.12;             // smooth the change
      for (const a of anims) a.playbackRate = rate;

      const settled = Math.abs(tx - cx) < 0.001 && Math.abs(ty - cy) < 0.001 && Math.abs(rate - 1) < 0.005;
      if (!settled && inView) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && inView) raf = requestAnimationFrame(loop); };

    if (finePointer) {
      art.addEventListener('pointermove', (e) => {
        const r = art.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        kick();
      }, { passive: true });
      art.addEventListener('pointerenter', () => art.classList.add('is-hovered'));
      art.addEventListener('pointerleave', () => {
        art.classList.remove('is-hovered');
        tx = 0; ty = 0; kick();
      });
    }

    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const v = Math.abs(y - lastY);
      lastY = y;
      targetRate = Math.min(3.5, Math.max(targetRate, 1 + v / 18));
      if (!finePointer) {
        // Touch: let scroll position gently tilt the light instead of the cursor.
        ty = Math.max(-1, Math.min(1, y / 400));
      }
      kick();
    }, { passive: true });

    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      art.classList.toggle('is-paused', !inView);
      if (inView) { collect(); kick(); }
    }).observe(art);

    collect();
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
