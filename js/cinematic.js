/**
 * cinematic.js — CSS/IO Fallback
 * Runs when gsap-animations.js is NOT loaded (CDN failure).
 * Reveals all animated elements immediately so content is visible.
 */
(function () {
  'use strict';

  // If gsap-animations.js already loaded, nothing to do
  if (window.__gsapAnimationsLoaded) return;

  function reveal() {
    document.documentElement.classList.add('js-enabled');
    document.body.classList.add('page-loaded');

    document.querySelectorAll(
      '.cinematic-reveal, .hero-title-cinematic, .badge-scale-reveal, ' +
      '.nav-item-reveal, .reveal-up'
    ).forEach(function (el) { el.classList.add('revealed'); });

    document.querySelectorAll('.gsap-reveal').forEach(function (el) {
      el.style.opacity = '1';
      el.style.visibility = 'visible';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', reveal);
  } else {
    reveal();
  }
})();
