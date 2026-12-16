/* =========================================================
   Portfolio interactions
   - theme toggle (follows the device setting; a different choice is remembered in localStorage)
   - mobile menu
   - highlight the nav link for the section in view
   ========================================================= */

(function () {
  const root = document.documentElement;

  /* ---------- Theme toggle ---------- */
  const themeBtn = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const schemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (themeBtn) {
    const sync = () => {
      const light = root.dataset.theme === 'light';
      const label = (light ? 'Switch to dark theme' : 'Switch to light theme') + ' (remembered on this device)';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.title = label;
      if (themeMeta) themeMeta.content = light ? '#ffffff' : '#0e1116';
      if (schemeMeta) schemeMeta.content = light ? 'light dark' : 'dark light';
    };
    const system = window.matchMedia('(prefers-color-scheme: light)');
    const systemTheme = () => (system.matches ? 'light' : 'dark');
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      // Only a choice that differs from the device setting needs remembering.
      try { if (next === systemTheme()) localStorage.removeItem('theme'); else localStorage.setItem('theme', next); } catch (e) {}
      sync();
    });
    // Follow a change of device setting unless the visitor has chosen a theme.
    system.addEventListener('change', () => {
      let saved = null;
      try { saved = localStorage.getItem('theme'); } catch (e) {}
      if (saved !== 'light' && saved !== 'dark') { root.dataset.theme = systemTheme(); sync(); }
    });
    sync();
  }

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');
  if (burger && links) {
    // Everything outside the header is made inert while the panel is open, so
    // Tab cannot wander into the page behind it.
    const behind = [document.getElementById('main'), document.querySelector('.footer')].filter(Boolean);
    const setBehindInert = (on) => behind.forEach(el => { el.inert = on; });
    const isOpen = () => links.classList.contains('is-open');
    const close = () => {
      links.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
      setBehindInert(false);
    };
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      setBehindInert(open);
      // The links sit before the button in the page, so move focus into the panel.
      if (open) { const first = links.querySelector('a'); if (first) first.focus(); }
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen()) { close(); burger.focus(); }
    });
    document.addEventListener('pointerdown', e => {
      if (isOpen() && !links.contains(e.target) && !burger.contains(e.target)) close();
    });
  }

  /* ---------- Active nav link ---------- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const navAnchors = [...document.querySelectorAll('.nav__links a[href^="#"]')];
  if (sections.length && navAnchors.length && 'IntersectionObserver' in window) {
    const byId = Object.fromEntries(navAnchors.map(a => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(a => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        // A section with data-nav lights up that section's link instead of its own.
        const a = byId[entry.target.dataset.nav || entry.target.id];
        if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Case-study table of contents ---------- */
  const tocLinks = [...document.querySelectorAll('.case-toc a[href^="#"]')];
  const headings = [...document.querySelectorAll('.prose h2[id]')];
  if (tocLinks.length && headings.length) {
    const byId = Object.fromEntries(tocLinks.map(a => [a.getAttribute('href').slice(1), a]));
    let ticking = false;
    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.3; // the heading nearest above this line is "current"
      let current = headings[0];
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= line) current = h; else break;
      }
      tocLinks.forEach(a => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      const a = byId[current.id];
      if (a) { a.classList.add('is-active'); a.setAttribute('aria-current', 'true'); }
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

/* ---------- Photo fallback (shows initials if the image is missing) ---------- */
(function () {
  const img = document.getElementById('about-photo');
  if (!img) return;
  const fallback = () => img.parentElement.classList.add('is-fallback');
  if (img.complete && img.naturalWidth === 0) fallback(); // already failed before this ran
  img.addEventListener('error', fallback);
})();

/* ---------- Scroll-to-top pill (appears after scrolling down) ---------- */
(function () {
  const btn = document.getElementById('scroll-top');
  if (!btn) return;
  const threshold = 320; // px scrolled before the pill appears
  let ticking = false;
  const update = () => {
    ticking = false;
    btn.classList.toggle('is-visible', window.scrollY > threshold);
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
  update();
})();
