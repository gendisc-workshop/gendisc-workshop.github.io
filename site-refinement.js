/* Progressive page polish: the complete site remains usable without this file. */
(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const toggle = header?.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-navigation');
  if (!header || !toggle || !nav) return;
  const compact = matchMedia('(max-width: 1120px)');
  function setMenu(open, returnFocus = false) {
    header.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    toggle.querySelector('path').setAttribute('d', open ? 'M4 4l12 12M4 16L16 4' : 'M3 7h14M3 13h14');
    if (returnFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !compact.matches) return;
    setMenu(false);
    const section = document.querySelector(link.getAttribute('href'));
    if (section) { section.setAttribute('tabindex', '-1'); section.focus({ preventScroll: true }); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
      event.preventDefault(); setMenu(false, true);
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!header.contains(event.target) && header.classList.contains('is-menu-open')) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  compact.addEventListener('change', () => setMenu(false));
  setMenu(false);
  toggle.hidden = false;
  header.classList.add('nav-ready');

  // Current-section navigation gives a sense of place without adding interface.
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href')));
  let scrollFrame = 0, current = -1;
  function updatePosition() {
    scrollFrame = 0;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
    const readingLine = header.getBoundingClientRect().height + 90;
    let active = -1;
    sections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= readingLine) active = index;
    });
    if (active === current) return;
    current = active;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function requestPosition() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updatePosition);
  }
  window.addEventListener('scroll', requestPosition, { passive: true });
  window.addEventListener('resize', requestPosition, { passive: true });
  window.addEventListener('hashchange', requestPosition);
  document.fonts?.ready.then(requestPosition);
  updatePosition();

  // A quiet edge cue indicates when the compact programme has more columns.
  document.querySelectorAll('.schedule-scroll').forEach(scroller => {
    function updateEdges() {
      const maximum = scroller.scrollWidth - scroller.clientWidth;
      scroller.classList.toggle('is-overflowing', maximum > 2);
      scroller.classList.toggle('has-more-left', scroller.scrollLeft > 2);
      scroller.classList.toggle('has-more-right', scroller.scrollLeft < maximum - 2);
    }
    scroller.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(updateEdges).observe(scroller);
    document.fonts?.ready.then(updateEdges);
    updateEdges();
  });

  // One-time group reveals use WAAPI, so interrupted or failed JS cannot hide content.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const revealed = new WeakSet();
  const running = new Set();
  const groups = [...document.querySelectorAll(
    '.about-grid > h2, .about-body, .section-top, .speaker-grid, .submission-callout, ' +
    '.participate-grid, .cfp-topics > h3, .theme-grid, .panel-modules, .panel-people, ' +
    '.programme-highlights, .schedule-scroll, .organiser-grid, .community-inner, .contact-inner'
  )];
  let observer;
  function setupReveals() {
    observer?.disconnect();
    running.forEach(animation => animation.cancel());
    running.clear();
    if (reduced.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || revealed.has(entry.target)) return;
        const element = entry.target;
        revealed.add(element);
        observer.unobserve(element);
        // Content already above the reading position does not animate backwards.
        if (entry.boundingClientRect.top < header.getBoundingClientRect().height) return;
        const animation = element.animate(
          [{ opacity: .48, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' }
        );
        running.add(animation);
        animation.onfinish = animation.oncancel = () => running.delete(animation);
      });
    }, { threshold: .06, rootMargin: '0px 0px -24px 0px' });
    groups.forEach(element => { if (!revealed.has(element)) observer.observe(element); });
  }
  reduced.addEventListener('change', setupReveals);
  setupReveals();
  window.addEventListener('beforeprint', () => running.forEach(animation => animation.cancel()));
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(scrollFrame);
    observer?.disconnect();
    running.forEach(animation => animation.cancel());
  });
})();
