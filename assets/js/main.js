/* ============================================================
   QISTAS — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar: scroll behavior ─────────────────────────────── */
  const navbar   = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 30);
    backToTop.classList.toggle('visible', y > 400);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ── Back-to-top button ──────────────────────────────────── */
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ── Mobile hamburger menu ───────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  const closeMobileNav = () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  if (hamburger && navLinks) {
    hamburger.setAttribute('aria-expanded', 'false');

    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close nav on section links + language switch
    navLinks.querySelectorAll('.nav-link, .lang-switch-btn').forEach(link => {
      link.addEventListener('click', () => {
        closeMobileNav();
      });
    });

    // Close on outside click (mobile/tablet)
    document.addEventListener('click', (event) => {
      const clickedInsideNav = navLinks.contains(event.target) || hamburger.contains(event.target);
      if (!clickedInsideNav && navLinks.classList.contains('open')) {
        closeMobileNav();
      }
    });

    // Reset nav state when returning to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && navLinks.classList.contains('open')) {
        closeMobileNav();
      }
    });
  }

  /* ── Smooth scroll for anchor links ─────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // navbar height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── Scroll reveal (data-aos) ────────────────────────────── */
  const aosObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-animate');
        aosObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-aos]').forEach(el => {
    aosObserver.observe(el);
  });

  /* ── Active nav link on scroll ───────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link[href^="#"]');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        links.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${id}`
          );
        });
      }
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  sections.forEach(section => navObserver.observe(section));

  /* ── Waitlist form ───────────────────────────────────────── */
  const form    = document.getElementById('waitlistForm');
  const success = document.getElementById('waitlistSuccess');

  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();

      const nameInput  = document.getElementById('wl-name');
      const emailInput = document.getElementById('wl-email');
      const typeInput  = document.getElementById('wl-type');

      // Basic validation
      let valid = true;

      [nameInput, emailInput].forEach(input => {
        if (!input.value.trim()) {
          shakeInput(input);
          valid = false;
        }
      });

      if (emailInput.value && !isValidEmail(emailInput.value)) {
        shakeInput(emailInput);
        valid = false;
      }

      if (!valid) return;

      // Real submission via Formspree
      const btn = form.querySelector('.btn-submit');
      const btnText = btn.querySelector('.btn-text');
      const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
      const labels = {
        en: { submitting: 'Submitting…', retry: 'Try Again', default: 'Request Early Access' },
        ar: { submitting: 'جاري الإرسال…', retry: 'أعد المحاولة', default: 'طلب وصول مبكر' }
      };
      btn.disabled = true;
      btnText.textContent = labels[lang].submitting;

      try {
        const response = await fetch('https://formspree.io/f/mdapeqzr', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            organizationType: typeInput.value || ''
          })
        });

        if (!response.ok) {
          throw new Error('Form submission failed');
        }

        form.style.display = 'none';
        success.classList.add('visible');
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (error) {
        btn.disabled = false;
        btnText.textContent = labels[lang].retry;
        window.alert(
          lang === 'ar'
            ? 'تعذر إرسال الطلب الآن. يرجى المحاولة مرة أخرى.'
            : 'Could not submit right now. Please try again.'
        );
        setTimeout(() => {
          btnText.textContent = labels[lang].default;
        }, 1800);
      }
    });
  }

  /* ── Helpers ─────────────────────────────────────────────── */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function shakeInput(input) {
    input.style.borderColor = '#E53E3E';
    input.style.animation   = 'none';
    input.offsetHeight; // reflow
    input.style.animation = 'shake 0.4s ease';

    input.addEventListener('input', () => {
      input.style.borderColor = '';
    }, { once: true });
  }

  /* ── Inject shake keyframe dynamically ──────────────────── */
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(shakeStyle);

  /* ── Stat counter animation ──────────────────────────────── */
  const statBand = document.querySelector('.stats-band');
  let statsDone  = false;

  if (statBand) {
    const statsObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !statsDone) {
        statsDone = true;
        animateStats();
        statsObserver.disconnect();
      }
    }, { threshold: 0.5 });

    statsObserver.observe(statBand);
  }

  function animateStats() {
    // Values are displayed as text; just add a subtle fade-scale
    document.querySelectorAll('.stat-value').forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'scale(0.85)';
      setTimeout(() => {
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        el.style.opacity    = '1';
        el.style.transform  = 'scale(1)';
      }, i * 100);
    });
  }

  /* ── Parallax-lite for hero grid ─────────────────────────── */
  const heroGrid = document.querySelector('.hero-grid-overlay');
  if (heroGrid && window.matchMedia('(min-width: 768px)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      heroGrid.style.transform = `translateY(${y * 0.15}px)`;
    }, { passive: true });
  }

  /* ── Dashboard mockup: slight parallax ──────────────────── */
  const mockup = document.querySelector('.dashboard-mockup');
  if (mockup && window.matchMedia('(min-width: 900px)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      mockup.style.transform = `perspective(1000px) rotateY(-4deg) rotateX(2deg) translateY(${-y * 0.06}px)`;
    }, { passive: true });
  }

});
