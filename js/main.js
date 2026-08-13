document.addEventListener('DOMContentLoaded', function () {

  /* ──────────────────────────────────────────────────────────────
     COMING SOON MODAL
     Used on all sub-pages for unpublished book CTAs
  ────────────────────────────────────────────────────────────── */
  var modalHTML = [
    '<div class="modal-overlay" id="comingSoonModal">',
    '  <div class="modal-box">',
    '    <button class="modal-close" id="closeModalBtn">&times;</button>',
    '    <h3 style="margin-bottom: 12px; font-family: var(--font-serif); font-weight: 600;">',
    '      This Book Isn\'t Published Yet',
    '    </h3>',
    '    <p style="color: var(--text-secondary); line-height: 1.5; font-size: 0.95rem;">',
    '      Thank you for your interest.<br><br>',
    '      This story is currently being prepared for release.',
    '      Join our launch list and we\'ll notify you the moment it becomes available.',
    '    </p>',
    '    <form id="notifyForm">',
    '      <input type="email" class="notify-input" placeholder="Email Address" required>',
    '      <button type="submit" class="btn-premium primary" style="width: 100%;">Notify Me</button>',
    '    </form>',
    '    <div class="modal-success" id="modalSuccess">',
    '      You\'re on the list!<br>We\'ll notify you when this becomes available.',
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n');

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  var modal      = document.getElementById('comingSoonModal');
  var closeBtn   = document.getElementById('closeModalBtn');
  var form       = document.getElementById('notifyForm');
  var successMsg = document.getElementById('modalSuccess');

  function openModal(e) {
    e.preventDefault();
    modal.classList.add('active');
    form.style.display = 'block';
    successMsg.style.display = 'none';
    form.reset();
  }

  document.querySelectorAll('.coming-soon-trigger').forEach(function (btn) {
    btn.addEventListener('click', openModal);
  });

  function closeModal() { modal.classList.remove('active'); }
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.style.display = 'none';
    successMsg.style.display = 'block';
  });

  /* ──────────────────────────────────────────────────────────────
     HEADER SCROLL STATE (sub-pages that don't use index.html's
     inline ScrollTrigger setup)
  ────────────────────────────────────────────────────────────── */
  var siteHeader = document.getElementById('siteHeader');
  if (siteHeader && typeof ScrollTrigger === 'undefined') {
    window.addEventListener('scroll', function () {
      siteHeader.classList.toggle('scrolled', window.scrollY > 80);
    }, { passive: true });
  }

  /* ──────────────────────────────────────────────────────────────
     GSAP .gsap-reveal FALLBACK (for pages where GSAP is loaded
     but gsap-animations.js may not be)
  ────────────────────────────────────────────────────────────── */
  if (typeof gsap !== 'undefined' && !window.__gsapAnimationsLoaded) {
    gsap.utils.toArray('.gsap-reveal').forEach(function (el) {
      gsap.to(el, {
        autoAlpha: 1, y: 0,
        duration: 0.85, ease: 'power3.out', delay: 0.1
      });
    });
  }

  /* ──────────────────────────────────────────────────────────────
     INTERSECTION OBSERVER FALLBACK
     Only runs when gsap-animations.js is NOT loaded
  ────────────────────────────────────────────────────────────── */
  if (!window.__gsapAnimationsLoaded) {
    document.documentElement.classList.add('js-enabled');
    document.body.classList.add('page-loaded');

    setTimeout(function () {
      document.querySelectorAll('.nav-item-reveal').forEach(function (el) {
        el.classList.add('revealed');
      });
    }, 100);

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });

    document.querySelectorAll('.cinematic-reveal, .badge-scale-reveal, .hero-title-cinematic').forEach(function (el) {
      observer.observe(el);
    });

    /* Fallback page transitions */
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link || !link.href) return;
      if (link.getAttribute('target') === '_blank') return;
      var href = link.getAttribute('href') || '';
      if (href.startsWith('#') || link.hash) return;
      if (link.classList.contains('coming-soon-trigger')) return;
      if (link.classList.contains('add-to-cart')) return;

      try {
        var url = new URL(link.href);
        if (url.origin === window.location.origin) {
          e.preventDefault();
          document.body.classList.remove('page-loaded');
          document.body.classList.add('page-fade-out');
          setTimeout(function () { window.location.href = link.href; }, 250);
        }
      } catch (_) {}
    });
  }

  /* ──────────────────────────────────────────────────────────────
     E-COMMERCE UTILITIES (Cart & Search)
  ────────────────────────────────────────────────────────────── */
  
  // Initialize Cart State
  var cartCount = 0;
  try {
    var stored = localStorage.getItem('snb_cart_count');
    if (stored) cartCount = parseInt(stored, 10);
  } catch (e) {}

  function updateCartUI() {
    document.querySelectorAll('.cart-count-display').forEach(function(el) {
      el.textContent = 'Cart (' + cartCount + ')';
    });
  }
  updateCartUI();

  // Add to Cart Buttons
  document.addEventListener('click', function(e) {
    if (e.target.closest('.add-to-cart')) {
      e.preventDefault();
      cartCount++;
      try { localStorage.setItem('snb_cart_count', cartCount); } catch (e) {}
      updateCartUI();
      
      var btn = e.target.closest('.add-to-cart');
      var originalText = btn.textContent;
      btn.textContent = 'Added!';
      btn.style.background = 'var(--wood-accent-dark)';
      btn.style.color = '#fff';
      
      setTimeout(function() {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.style.color = '';
      }, 1500);
    }
  });

  // Search Form Behavior
  var searchForm = document.getElementById('mainSearchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var q = this.querySelector('input').value.toLowerCase();
      var emptyState = document.getElementById('searchEmptyState');
      var resultsArea = document.getElementById('searchResultsArea');
      var resultCount = document.getElementById('searchResultCount');
      
      // Simulate search
      if (q.trim() === '') return;
      
      if (q.includes('enemy')) {
        if (emptyState) emptyState.style.display = 'none';
        if (resultsArea) resultsArea.style.display = 'block';
        if (resultCount) resultCount.textContent = '1 result found';
        
        // Trigger reveal animation for results
        setTimeout(function() {
          document.querySelectorAll('#searchResultsArea .cinematic-reveal').forEach(function(el) {
            el.classList.add('revealed');
          });
        }, 50);
      } else {
        if (resultsArea) resultsArea.style.display = 'none';
        if (emptyState) {
          emptyState.style.display = 'flex';
          setTimeout(function() {
            emptyState.querySelectorAll('.cinematic-reveal').forEach(function(el) {
              el.classList.add('revealed');
            });
          }, 50);
        }
      }
    });
  }

  /* ──────────────────────────────────────────────────────────────
     MOBILE BURGER MENU (internal pages with .site-nav-simple)
  ────────────────────────────────────────────────────────────── */
  var burger = document.querySelector('.site-burger');
  var drawer = document.getElementById('mobileNavDrawer');
  if (burger && drawer) {
    burger.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', isOpen);
      var spans = burger.querySelectorAll('span');
      if (isOpen) {
        if (spans[0]) spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
        if (spans[1]) spans[1].style.opacity = '0';
        if (spans[2]) spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
      } else {
        spans.forEach(function(s){ s.style.transform = ''; s.style.opacity = ''; });
      }
    });
    drawer.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        drawer.classList.remove('open');
        var spans = burger.querySelectorAll('span');
        spans.forEach(function(s){ s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }

  /* ──────────────────────────────────────────────────────────────
     ACTIVE NAV LINK
  ────────────────────────────────────────────────────────────── */
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav-simple .nav-links a, #mobileNavDrawer a').forEach(function(a) {
    var href = (a.getAttribute('href') || '').split('/').pop();
    if (href && href === currentPage) a.classList.add('active');
  });

});
