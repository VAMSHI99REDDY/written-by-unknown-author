document.addEventListener('DOMContentLoaded', () => {
  // Inject the Global Coming Soon Modal
  const modalHTML = `
    <div class="modal-overlay" id="comingSoonModal">
      <div class="modal-box">
        <button class="modal-close" id="closeModalBtn">&times;</button>
        <h3 style="margin-bottom: 12px; font-family: var(--font-serif); font-weight: 600;">This Book Isn't Published Yet</h3>
        <p style="color: var(--text-secondary); line-height: 1.5; font-size: 0.95rem;">
          Thank you for your interest.<br><br>
          This story is currently being prepared for release. Join our launch list and we'll notify you the moment it becomes available.
        </p>
        <form id="notifyForm">
          <input type="email" class="notify-input" placeholder="Email Address" required>
          <button type="submit" class="btn-premium primary" style="width: 100%;">Notify Me</button>
        </form>
        <div class="modal-success" id="modalSuccess">
          You're on the list!<br>We'll notify you when this becomes available.
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('comingSoonModal');
  const closeBtn = document.getElementById('closeModalBtn');
  const form = document.getElementById('notifyForm');
  const successMsg = document.getElementById('modalSuccess');

  // Open Modal Logic
  const openModal = (e) => {
    e.preventDefault();
    modal.classList.add('active');
    form.style.display = 'block';
    successMsg.style.display = 'none';
    form.reset();
  };

  // Bind to all trigger buttons
  document.querySelectorAll('.coming-soon-trigger').forEach(btn => {
    btn.addEventListener('click', openModal);
  });

  // Close Modal Logic
  const closeModal = () => {
    modal.classList.remove('active');
  };
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if(e.target === modal) closeModal();
  });

  // Form Submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.style.display = 'none';
    successMsg.style.display = 'block';
  });

  // GSAP Entrance Animations
  if(typeof gsap !== 'undefined') {
    gsap.utils.toArray('.gsap-reveal').forEach(element => {
      gsap.to(element, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        delay: 0.1
      });
    });
    
    // Header transition fix if lenis is not present on these pages
    if(document.getElementById('siteHeader')) {
       window.addEventListener('scroll', () => {
           document.getElementById('siteHeader').classList.toggle('scrolled', window.scrollY > 80);
       });
    }
  }
});
