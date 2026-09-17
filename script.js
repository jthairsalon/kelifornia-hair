// ========================================
// Kelifornia Hair — Scripts
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  // -- Mobile Nav --
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // -- Navbar scroll --
  const header = document.getElementById('siteHeader');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // -- Scroll reveal --
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    }),
    { threshold: 0.12 }
  );
  reveals.forEach(el => observer.observe(el));

  // -- Opportunities form (Netlify Forms) --
  const oppForm = document.getElementById('oppForm');
  if (oppForm) {
    const encode = (data) =>
      Object.keys(data)
        .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(data[k]))
        .join('&');

    oppForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const submitBtn = f.querySelector('.form-submit');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }

      const payload = {
        'form-name': 'opportunities',
        'bot-field': f['bot-field'] ? f['bot-field'].value : '',
        oppFname: f.oppFname.value,
        oppLname: f.oppLname.value,
        oppPhone: f.oppPhone.value,
        oppEmail: f.oppEmail.value,
        oppLicense: f.oppLicense.value,
        oppMessage: f.oppMessage.value
      };

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encode(payload)
      })
        .then((res) => {
          if (!res.ok) throw new Error('Network response was not ok');
          oppForm.style.display = 'none';
          const confirm = document.getElementById('oppConfirm');
          if (confirm) { confirm.hidden = false; }
        })
        .catch(() => {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Inquiry'; }
          alert('Sorry, there was an issue sending your inquiry. Please try again or email us directly at keliforniahair@gmail.com.');
        });
    });
  }

  // -- Testimonial Carousel --
  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const track = carousel.querySelector('[data-carousel-track]');
    const cards = [...track.children];
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const dotsWrap = carousel.querySelector('[data-carousel-dots]');

    let perView = 3;
    let current = 0;

    function getPerView() {
      if (window.innerWidth <= 560) return 1;
      if (window.innerWidth <= 900) return 2;
      return 3;
    }

    function totalPages() {
      return Math.max(1, cards.length - perView + 1);
    }

    function buildDots() {
      dotsWrap.innerHTML = '';
      const pages = totalPages();
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement('span');
        if (i === current) dot.classList.add('active');
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      }
    }

    function goTo(index) {
      current = Math.max(0, Math.min(index, totalPages() - 1));
      const cardWidth = cards[0].getBoundingClientRect().width + 24; // 24 = gap (12px margin * 2)
      track.style.transform = `translateX(-${current * cardWidth}px)`;
      dotsWrap.querySelectorAll('span').forEach((d, i) => d.classList.toggle('active', i === current));
    }

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    function init() {
      perView = getPerView();
      current = Math.min(current, totalPages() - 1);
      buildDots();
      goTo(current);
    }

    init();
    window.addEventListener('resize', init);

    // Touch/swipe
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? goTo(current + 1) : goTo(current - 1);
      }
    }, { passive: true });
  }
});
