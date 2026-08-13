/**
 * ================================================================
 * GSAP CINEMATIC ANIMATION SYSTEM
 * Stories Not by an Author — gsap-animations.js
 *
 * Elegant · Editorial · Premium · Story-driven
 *
 * Dependencies: GSAP 3.x + ScrollTrigger (loaded via CDN before this file)
 * ================================================================
 */
(function () {
  'use strict';

  /* ── Signal to main.js that GSAP animations are active ──────── */
  window.__gsapAnimationsLoaded = true;

  /* ── Guard: GSAP required ────────────────────────────────────── */
  if (typeof gsap === 'undefined') {
    // Graceful fallback — show all content immediately
    document.documentElement.classList.add('js-enabled');
    document.body.classList.add('page-loaded');
    document.querySelectorAll('.cinematic-reveal, .hero-title-cinematic, .badge-scale-reveal, .nav-item-reveal, .reveal-up')
      .forEach(function (el) { el.classList.add('revealed'); });
    return;
  }

  /* ── Register ScrollTrigger ──────────────────────────────────── */
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ── Accessibility: prefers-reduced-motion ───────────────────── */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Viewport ────────────────────────────────────────────────── */
  var mobile = window.innerWidth < 768;

  /* ── Animation Config ────────────────────────────────────────── */
  var C = {
    ease:       'power3.out',
    easeSoft:   'power2.out',
    easeIn:     'power2.in',
    dur:        mobile ? 0.70 : 0.95,
    durLong:    mobile ? 0.88 : 1.20,
    dist:       mobile ? 14   : 26,
    distHero:   mobile ? 20   : 40,
    stagger:    mobile ? 0.07 : 0.11,
    blur:       mobile ? '2px': '5px',
    scrollStart:'top 82%',
  };

  /* ================================================================
     REUSABLE UTILITIES
     ================================================================ */

  /**
   * fadeUp — fade + translateY entrance, optionally scroll-triggered
   */
  function fadeUp(el, opts) {
    if (!el) return;
    opts = opts || {};
    var dur       = opts.dur      !== undefined ? opts.dur      : C.dur;
    var dist      = opts.dist     !== undefined ? opts.dist     : C.dist;
    var delay     = opts.delay    !== undefined ? opts.delay    : 0;
    var blur      = opts.blur     !== undefined ? opts.blur     : false;
    var st        = opts.scrollTrigger || null;

    if (reduced) { gsap.set(el, { opacity: 1, y: 0, clearProps: 'filter' }); return; }

    var fromVars = { opacity: 0, y: dist, duration: dur, delay: delay, ease: C.ease };
    if (blur) { fromVars.filter = 'blur(' + C.blur + ')'; fromVars.clearProps = 'filter'; }
    if (st) { fromVars.scrollTrigger = st; }

    return gsap.from(el, fromVars);
  }

  /**
   * staggerReveal — staggered group reveal, optionally scroll-triggered
   */
  function staggerReveal(els, trigger, opts) {
    if (!els || !els.length) return;
    opts = opts || {};
    var dur     = opts.dur     !== undefined ? opts.dur     : C.dur;
    var dist    = opts.dist    !== undefined ? opts.dist    : C.dist;
    var stagger = opts.stagger !== undefined ? opts.stagger : C.stagger;
    var start   = opts.start   !== undefined ? opts.start   : C.scrollStart;
    var blur    = opts.blur    !== undefined ? opts.blur    : false;

    if (reduced) { gsap.set(els, { opacity: 1, y: 0 }); return; }

    var fromVars = {
      opacity: 0, y: dist, duration: dur, stagger: stagger, ease: C.ease
    };
    if (blur) { fromVars.filter = 'blur(' + C.blur + ')'; fromVars.clearProps = 'filter'; }
    if (trigger && typeof ScrollTrigger !== 'undefined') {
      fromVars.scrollTrigger = { trigger: trigger, start: start, once: true };
    }

    return gsap.from(els, fromVars);
  }

  /**
   * textReveal — premium heading reveal (blur + rise + optional letter-spacing)
   */
  function textReveal(el, opts) {
    if (!el) return;
    opts = opts || {};
    var dur   = opts.dur   !== undefined ? opts.dur   : C.durLong;
    var dist  = opts.dist  !== undefined ? opts.dist  : C.distHero;
    var delay = opts.delay !== undefined ? opts.delay : 0;
    var st    = opts.scrollTrigger || null;

    if (reduced) { gsap.set(el, { opacity: 1, y: 0, clearProps: 'filter' }); return; }

    var fromVars = {
      opacity: 0, y: dist,
      filter: 'blur(' + C.blur + ')',
      duration: dur, delay: delay,
      ease: C.ease, clearProps: 'filter'
    };
    if (st) { fromVars.scrollTrigger = st; }

    return gsap.from(el, fromVars);
  }

  /**
   * sectionReveal — animate an array of targets when a trigger enters viewport
   */
  function sectionReveal(trigger, targets, opts) {
    if (!trigger || !targets) return;
    opts = opts || {};
    var arr = Array.isArray(targets) ? targets : [targets];
    var valid = arr.filter(Boolean);
    if (!valid.length) return;

    var dur     = opts.dur     !== undefined ? opts.dur     : C.dur;
    var dist    = opts.dist    !== undefined ? opts.dist    : C.dist;
    var stagger = opts.stagger !== undefined ? opts.stagger : C.stagger;
    var start   = opts.start   !== undefined ? opts.start   : C.scrollStart;
    var blur    = opts.blur    !== undefined ? opts.blur    : false;

    if (reduced) { gsap.set(valid, { opacity: 1, y: 0 }); return; }

    var fromVars = { opacity: 0, y: dist, duration: dur, stagger: stagger, ease: C.ease };
    if (blur) { fromVars.filter = 'blur(3px)'; fromVars.clearProps = 'filter'; }
    if (typeof ScrollTrigger !== 'undefined') {
      fromVars.scrollTrigger = { trigger: trigger, start: start, once: true };
    }

    return gsap.from(valid, fromVars);
  }

  /* ================================================================
     PAGE ENTRY — body is always visible (CSS no longer hides it).
     We just mark the page as loaded for state tracking.
     Individual element animations handle the cinematic reveal.
     ================================================================ */
  function initPageEntry() {
    document.documentElement.classList.add('js-enabled');
    document.body.classList.add('page-loaded');
  }


  /* ================================================================
     NAVBAR STAGGER
     ================================================================ */
  function initNavbar() {
    var items = document.querySelectorAll('.nav-item-reveal');
    if (!items.length) return;

    if (reduced) {
      gsap.set(items, { opacity: 1, y: 0 });
      items.forEach(function (el) { el.classList.add('revealed'); });
      return;
    }

    gsap.from(items, {
      opacity: 0,
      y: 10,
      duration: 0.65,
      stagger: 0.08,
      delay: 0.20,
      ease: C.ease,
      onComplete: function () {
        items.forEach(function (el) { el.classList.add('revealed'); });
      }
    });
  }

  /* ================================================================
     HERO CTAs (index.html)
     ================================================================ */
  function initHeroCTAs() {
    var btns = document.querySelectorAll('.hero-ctas .btn');
    if (!btns.length) return;

    if (reduced) { gsap.set(btns, { opacity: 1, y: 0 }); return; }

    gsap.from(btns, {
      opacity: 0,
      y: 20,
      duration: 0.85,
      stagger: 0.13,
      delay: 0.35,
      ease: C.ease
    });

    /* Scroll indicator */
    var si = document.querySelector('.scroll-indicator');
    if (si) {
      gsap.from(si, { opacity: 0, y: 10, duration: 0.7, delay: 0.9, ease: C.easeSoft });
    }
  }

  /* ================================================================
     FEATURED BOOK SECTION — "The Enemy" editorial sequence
     Timeline uses absolute positions (seconds) matching the
     original delay-XX utility classes for a faithful recreation.
     ================================================================ */
  function initFeaturedBook() {
    var section = document.querySelector('#extract');
    if (!section) return;

    var title    = section.querySelector('.enemy-title');
    var dividers = section.querySelectorAll('.enemy-divider');
    var diamonds = section.querySelectorAll('.enemy-diamond');
    var words    = section.querySelectorAll('.enemy-word');
    var desc     = section.querySelector('.enemy-desc');
    var italic   = section.querySelector('.enemy-italic');
    var btn      = section.querySelector('.enemy-btn');
    var footer   = section.querySelector('.enemy-footer');

    if (reduced) {
      // Reduced motion fallback
      gsap.set([title, desc, italic, btn, footer], { opacity: 1, y: 0, clearProps: 'filter' });
      gsap.set(dividers, { opacity: 1, scaleX: 1 });
      gsap.set(diamonds, { opacity: 1, scale: 1 });
      gsap.set(words, { opacity: 1, y: 0, clearProps: 'filter' });
      return;
    }

    // ScrollTrigger with scrub
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1, // Smooth scrubbing
      }
    });

    // 1. Title reveal
    if (title) {
      tl.from(title, {
        opacity: 0,
        y: 20,
        filter: 'blur(8px)',
        duration: 1
      }, 0);
    }

    // 2. First divider & diamond
    if (dividers.length > 0 && diamonds.length > 0) {
      tl.from(dividers[0], { opacity: 0, scaleX: 0, duration: 0.5 }, 0.5);
      tl.from(diamonds[0], { opacity: 0, scale: 0.5, rotation: -45, duration: 0.5 }, 0.5);
    }

    // 3. Main Quote (word by word)
    if (words.length > 0) {
      tl.from(words, {
        opacity: 0,
        y: 20,
        scale: 0.95,
        filter: 'blur(10px)',
        duration: 0.8,
        stagger: 0.1
      }, 1);
    }

    // 4. Second divider & diamond
    if (dividers.length > 1 && diamonds.length > 1) {
      tl.from(dividers[1], { opacity: 0, scaleX: 0, duration: 0.5 }, "+=0.2");
      tl.from(diamonds[1], { opacity: 0, scale: 0.5, rotation: -45, duration: 0.5 }, "<");
    }

    // 5. Description
    if (desc) {
      tl.from(desc, {
        opacity: 0,
        y: 15,
        filter: 'blur(5px)',
        duration: 1.5
      }, "+=0.2");
    }

    // 6. Italic closing
    if (italic) {
      tl.from(italic, {
        opacity: 0,
        filter: 'blur(12px)',
        duration: 1.5
      }, "+=0.2");
    }

    // 7. Button
    if (btn) {
      tl.from(btn, {
        opacity: 0,
        y: 15,
        scale: 0.95,
        duration: 1
      }, "+=0.5");
    }

    // 8. Third divider & diamond
    if (dividers.length > 2 && diamonds.length > 2) {
      tl.from(dividers[2], { opacity: 0, scaleX: 0, duration: 0.5 }, "+=0.2");
      tl.from(diamonds[2], { opacity: 0, scale: 0.5, rotation: -45, duration: 0.5 }, "<");
    }

    // 9. Footer
    if (footer) {
      tl.from(footer, {
        opacity: 0,
        x: -10,
        filter: 'blur(4px)',
        letterSpacing: '0.1em',
        duration: 1
      }, "+=0.2");
    }

    return tl;
  }

  /* ================================================================
     SECTION HEADS (scroll-triggered)
     ================================================================ */
  function initSectionHeads() {
    document.querySelectorAll('.section-head').forEach(function (head) {
      var eyebrow  = head.querySelector('.eyebrow');
      var heading  = head.querySelector('h1, h2');
      var subtitle = head.querySelector('p');
      var targets  = [eyebrow, heading, subtitle].filter(Boolean);
      if (!targets.length) return;

      sectionReveal(head, targets, { blur: true, dist: C.dist, stagger: 0.10 });
    });
  }

  /* ================================================================
     BESTSELLERS / SWIPER (index.html)
     ================================================================ */
  function initBestsellers() {
    var section = document.querySelector('#bestsellers');
    if (!section) return;

    var slides = section.querySelectorAll('.swiper-slide');
    if (!slides.length) return;

    if (reduced) { gsap.set(slides, { opacity: 1, y: 0 }); return; }

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.from(slides, {
        opacity: 0, y: C.dist,
        duration: C.dur,
        stagger: 0.08,
        ease: C.ease,
        scrollTrigger: { trigger: section, start: C.scrollStart, once: true }
      });
    }
  }

  /* ================================================================
     BOOK CARDS — staggered grid + inner element stagger
     ================================================================ */
  function initBookCards() {
    document.querySelectorAll('.premium-grid').forEach(function (grid) {
      var cards = grid.querySelectorAll('.book-card');
      if (!cards.length) return;

      if (reduced) { gsap.set(cards, { opacity: 1, y: 0 }); return; }

      /* Card-level entrance */
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.from(cards, {
          opacity: 0, y: C.dist,
          duration: C.dur,
          stagger: 0.10,
          ease: C.ease,
          scrollTrigger: { trigger: grid, start: C.scrollStart, once: true }
        });
      }

      /* Inner element stagger (title → author → price → badge → buttons) */
      cards.forEach(function (card) {
        var innerEls = [
          card.querySelector('h3'),
          card.querySelector('p:first-of-type'),
          card.querySelector('[style*="₹"]'),
          card.querySelector('.status-badge, [class*="badge"]'),
          card.querySelector('a.btn-premium'), card.querySelector('button.btn-premium')
        ].filter(Boolean);

        if (!innerEls.length || typeof ScrollTrigger === 'undefined') return;

        gsap.from(innerEls, {
          opacity: 0, y: 8,
          duration: 0.55,
          stagger: 0.07,
          ease: C.ease,
          scrollTrigger: { trigger: card, start: 'top 88%', once: true }
        });
      });
    });
  }

  /* ================================================================
     REVEAL-UP — generic class used in index.html sections
     ================================================================ */
  function initRevealUps() {
    document.querySelectorAll('.reveal-up').forEach(function (el) {
      if (reduced) { gsap.set(el, { opacity: 1, y: 0 }); return; }

      if (typeof ScrollTrigger !== 'undefined') {
        gsap.from(el, {
          opacity: 0, y: C.dist,
          filter: 'blur(3px)',
          duration: C.dur,
          ease: C.ease, clearProps: 'filter',
          scrollTrigger: { trigger: el, start: C.scrollStart, once: true }
        });
      }
    });
  }

  /* ================================================================
     GRIDS — categories, why-feat, how-it-works timeline
     ================================================================ */
  function initGrids() {
    var defs = [
      { wrapper: '.cat-grid',  items: '.cat-card, .cat-tile' },
      { wrapper: '.timeline',  items: '.tl-item' },
    ];

    defs.forEach(function (def) {
      document.querySelectorAll(def.wrapper).forEach(function (grid) {
        var els = grid.querySelectorAll(def.items);
        if (!els.length) return;

        if (reduced) { gsap.set(els, { opacity: 1, y: 0 }); return; }

        if (typeof ScrollTrigger !== 'undefined') {
          gsap.from(els, {
            opacity: 0, y: C.dist,
            duration: C.dur,
            stagger: 0.07,
            ease: C.ease,
            scrollTrigger: { trigger: grid, start: C.scrollStart, once: true }
          });
        }
      });
    });

    // Custom scrub animation for .why-grid features
    document.querySelectorAll('.why-grid').forEach(function (grid) {
      var els = Array.from(grid.querySelectorAll('.why-feat'));
      if (!els.length) return;

      if (reduced) { 
        gsap.set(els, { opacity: 1, y: 0, filter: 'blur(0)', scale: 1 }); 
        return; 
      }

      if (typeof ScrollTrigger !== 'undefined' && typeof gsap.matchMedia !== 'undefined') {
        var mm = gsap.matchMedia();

        mm.add({
          isDesktop: "(min-width: 901px)",
          isTablet: "(max-width: 900px) and (min-width: 601px)",
          isMobile: "(max-width: 600px)"
        }, function(context) {
          var conditions = context.conditions;
          var cols = conditions.isDesktop ? 3 : (conditions.isTablet ? 2 : 1);

          var tl = gsap.timeline({
            scrollTrigger: {
              trigger: grid,
              start: 'top 85%',
              end: 'top 30%',
              scrub: 1
            }
          });

          var animProps = {
            opacity: 0,
            y: 30,
            scale: 0.97,
            filter: 'blur(10px)',
            ease: 'none',
            duration: 1
          };

          // Group elements into rows based on the current column count
          var rows = [];
          for (var i = 0; i < els.length; i += cols) {
            rows.push(els.slice(i, i + cols));
          }

          rows.forEach(function(row, index) {
            tl.from(row, animProps, index * 0.4);
          });

          return function() {
            tl.kill();
          };
        });
      }
    });
  }

  /* ================================================================
     GSAP-REVEAL CLASS — used by cart & checkout (.gsap-reveal)
     CSS sets: opacity:0; visibility:hidden — GSAP brings it in
     ================================================================ */
  function initGsapReveal() {
    var els = document.querySelectorAll('.gsap-reveal');
    if (!els.length) return;

    if (reduced) {
      gsap.set(els, { autoAlpha: 1, y: 0 });
      return;
    }

    gsap.to(els, {
      autoAlpha: 1,
      y: 0,
      duration: C.dur,
      delay: 0.12,
      ease: C.ease
    });
  }

  /* ================================================================
     CATCH-ALL: remaining .cinematic-reveal elements
     (those not handled by specific initializers above)
     ================================================================ */
  function initRemainingReveals() {
    /* Build a skip set from elements already handled */
    var skipSels = [
      '.featured-book-section .cinematic-reveal',
      '.section-head .cinematic-reveal',
      '.premium-grid .cinematic-reveal',
      '.cat-grid .cinematic-reveal',
      '.why-grid .cinematic-reveal',
      '.timeline .cinematic-reveal',
    ].join(', ');

    var skipSet = new Set([].slice.call(document.querySelectorAll(skipSels)));

    document.querySelectorAll('.cinematic-reveal, .badge-scale-reveal').forEach(function (el) {
      if (skipSet.has(el)) return;
      if (el.classList.contains('revealed')) return; // already animated

      var isBadge = el.classList.contains('badge-scale-reveal');
      var delayMs = getDelayMs(el);

      if (reduced) {
        gsap.set(el, { opacity: 1, y: 0, scale: 1 });
        el.classList.add('revealed');
        return;
      }

      var fromVars = {
        opacity: 0,
        y: isBadge ? 0 : C.dist,
        duration: C.dur,
        delay: delayMs / 1000,
        ease: C.ease
      };
      if (isBadge) {
        fromVars.scale = 0.94;
      } else {
        fromVars.filter = 'blur(3px)';
        fromVars.clearProps = 'filter';
      }

      if (typeof ScrollTrigger !== 'undefined') {
        fromVars.scrollTrigger = { trigger: el, start: 'top 88%', once: true };
      }

      gsap.from(el, fromVars);
    });

    /* hero-title-cinematic elements NOT in the featured-book-section
       (e.g. about.html, books.html page titles) */
    document.querySelectorAll('.hero-title-cinematic').forEach(function (el) {
      if (el.closest('.featured-book-section')) return;
      if (el.closest('.details-box')) return; // handled by initBookDetails

      if (reduced) { gsap.set(el, { opacity: 1, y: 0, clearProps: 'filter' }); return; }

      textReveal(el, { delay: 0.10 });
    });
  }

  /* ================================================================
     BUTTON HOVER — GSAP micro-interactions
     ================================================================ */
  function initButtonHover() {
    if (reduced) return;

    document.querySelectorAll('.btn, .btn-premium').forEach(function (btn) {
      var arrow = btn.querySelector('.btn-arrow');

      btn.addEventListener('mouseenter', function () {
        gsap.to(btn,   { y: -2, duration: 0.22, ease: C.ease, overwrite: 'auto' });
        if (arrow) gsap.to(arrow, { x: 5, duration: 0.22, ease: C.ease, overwrite: 'auto' });
      });
      btn.addEventListener('mouseleave', function () {
        gsap.to(btn,   { y: 0, duration: 0.30, ease: 'power2.inOut', overwrite: 'auto' });
        if (arrow) gsap.to(arrow, { x: 0, duration: 0.30, ease: 'power2.inOut', overwrite: 'auto' });
      });
    });
  }

  /* ================================================================
     PAGE TRANSITIONS — GSAP-driven fade-out on navigation
     ================================================================ */
  function initPageTransitions() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link || !link.href) return;
      if (link.getAttribute('target') === '_blank') return;

      var href = link.getAttribute('href') || '';
      if (href.startsWith('#') || link.hash) return;
      if (link.classList.contains('coming-soon-trigger')) return;

      try {
        var url = new URL(link.href);
        if (url.origin !== window.location.origin) return;

        e.preventDefault();
        var dest = link.href;

        if (reduced) { window.location.href = dest; return; }

        gsap.to(document.body, {
          opacity: 0,
          duration: 0.28,
          ease: C.easeIn,
          onComplete: function () { window.location.href = dest; }
        });
      } catch (_) {}
    });
  }

  /* ================================================================
     PAGE-SPECIFIC: BOOK DETAILS
     Full-screen page — no ScrollTrigger needed, all in view at load
     ================================================================ */
  function initBookDetails() {
    var box = document.querySelector('.details-box');
    if (!box) return;

    var title    = box.querySelector('.hero-title-cinematic');
    var reveals  = [].slice.call(box.querySelectorAll('.cinematic-reveal'));
    var badge    = box.querySelector('.badge-scale-reveal');

    if (reduced) {
      [title, badge].concat(reveals).filter(Boolean).forEach(function (el) {
        gsap.set(el, { opacity: 1, y: 0, scale: 1, clearProps: 'filter,letterSpacing' });
        el.classList.add('revealed');
      });
      return;
    }

    var tl = gsap.timeline({ delay: 0.10 });

    /* ① Title */
    if (title) {
      tl.from(title, {
        opacity: 0, y: C.distHero,
        filter: 'blur(' + C.blur + ')',
        duration: C.durLong,
        ease: C.ease, clearProps: 'filter'
      }, 0);
    }

    /* ② Sequentially reveal .cinematic-reveal elements using their delay classes */
    reveals.forEach(function (el) {
      var ms = getDelayMs(el);
      tl.from(el, {
        opacity: 0, y: C.dist,
        filter: 'blur(3px)',
        duration: C.dur,
        ease: C.ease, clearProps: 'filter'
      }, ms / 1000);
    });

    /* ③ Badge (scale pop) */
    if (badge) {
      var badgeMs = getDelayMs(badge);
      tl.from(badge, {
        opacity: 0, scale: 0.94,
        duration: C.dur,
        ease: C.ease
      }, badgeMs / 1000);
    }

    return tl;
  }



  /* ================================================================
     SCROLLTRIGGER REFRESH after images/fonts load
     ================================================================ */
  function initRefresh() {
    if (typeof ScrollTrigger === 'undefined') return;

    window.addEventListener('load', function () {
      setTimeout(function () { ScrollTrigger.refresh(); }, 300);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }

  /* ================================================================
     HELPER: extract delay-XX class value in ms
     ================================================================ */
  function getDelayMs(el) {
    var cls = [].slice.call(el.classList);
    for (var i = 0; i < cls.length; i++) {
      if (cls[i].indexOf('delay-') === 0) {
        var ms = parseInt(cls[i].slice(6), 10);
        return isNaN(ms) ? 0 : ms;
      }
    }
    return 0;
  }

  /* ================================================================
     MAIN INIT — runs after DOM is ready
     ================================================================ */
  function init() {
    initPageEntry();
    initNavbar();
    initHeroCTAs();
    initFeaturedBook();
    initSectionHeads();
    initBestsellers();
    initBookCards();
    initRevealUps();
    initGrids();
    initGsapReveal();
    initRemainingReveals();
    initButtonHover();
    initPageTransitions();
    /* Page-specific */
    initBookDetails();
    /* Infrastructure */
    initRefresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
