// ========================================
// Kelifornia Hair — Scripts
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  // -- Mobile Nav --
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    nav.classList.toggle('open');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      nav.classList.remove('open');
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

  // -- Opportunities form --
  const oppForm = document.getElementById('oppForm');
  if (oppForm) {
    oppForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const subject = encodeURIComponent('Station Rental Inquiry — Kelifornia Hair');
      const body = encodeURIComponent(
        'Hi Kelifornia Hair,\n\nI am interested in renting a station.\n\n' +
        'Name: ' + f.oppFname.value + ' ' + f.oppLname.value + '\n' +
        'Phone: ' + f.oppPhone.value + '\n' +
        'Email: ' + f.oppEmail.value + '\n' +
        'License #: ' + (f.oppLicense.value || 'N/A') + '\n\n' +
        (f.oppMessage.value || '') + '\n\nThank you!'
      );
      window.location.href = 'mailto:?subject=' + subject + '&body=' + body;
      oppForm.style.display = 'none';
      const confirm = document.getElementById('oppConfirm');
      if (confirm) { confirm.hidden = false; }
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
