// ==========================
// Shared Site Script
// ==========================
document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const pageKey = body.dataset.page;

  // Dynamic year in footer
  document.querySelectorAll('.current-year').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Active navigation highlight
  if (pageKey) {
    const activeLink = document.querySelector(`.nav-link[data-page="${pageKey}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }
  }

  // Mobile navigation toggle
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(siteNav.classList.contains('open')));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Sticky header shadow on scroll
  const header = document.querySelector('.site-header');
  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 8);
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState);

  // Scroll reveal animation
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // Animated counters
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const animateCounter = (counter) => {
      const target = Number(counter.dataset.counter) || 0;
      const prefix = counter.dataset.prefix || '';
      const suffix = counter.dataset.suffix || '';
      const duration = 1800;
      const startTime = performance.now();

      const update = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(ease * target);
        counter.textContent = `${prefix}${value}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          counter.textContent = `${prefix}${target}${suffix}`;
        }
      };

      requestAnimationFrame(update);
    };

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !entry.target.dataset.animated) {
            entry.target.dataset.animated = 'true';
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  // FAQ accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      faqItems.forEach((faq) => {
        faq.classList.remove('active');
        const faqAnswer = faq.querySelector('.faq-answer');
        if (faqAnswer) faqAnswer.style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // Back to top button
  const backToTop = document.getElementById('backToTop');
  const toggleBackButton = () => {
    if (!backToTop) return;
    backToTop.classList.toggle('show', window.scrollY > 300);
  };

  if (backToTop) {
    toggleBackButton();
    window.addEventListener('scroll', toggleBackButton);
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Contact form validation
  const form = document.getElementById('contactForm');
  if (form) {
    const fields = {
      name: {
        input: form.querySelector('#name'),
        error: form.querySelector('#nameError'),
        validate: (value) => value.trim().length >= 2,
        message: 'Please enter at least 2 characters.'
      },
      email: {
        input: form.querySelector('#email'),
        error: form.querySelector('#emailError'),
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email address.'
      },
      phone: {
        input: form.querySelector('#phone'),
        error: form.querySelector('#phoneError'),
        validate: (value) => /^[+]?\d[\d\s-]{7,}$/.test(value.trim()),
        message: 'Please enter a valid phone number.'
      },
      service: {
        input: form.querySelector('#service'),
        error: form.querySelector('#serviceError'),
        validate: (value) => value.trim() !== '',
        message: 'Please select a visa service.'
      },
      message: {
        input: form.querySelector('#message'),
        error: form.querySelector('#messageError'),
        validate: (value) => value.trim().length >= 10,
        message: 'Please enter at least 10 characters.'
      }
    };

    const setError = (field, msg) => {
      if (field.error) field.error.textContent = msg;
    };

    const validateField = (key) => {
      const field = fields[key];
      if (!field || !field.input) return true;
      const isValid = field.validate(field.input.value);
      setError(field, isValid ? '' : field.message);
      return isValid;
    };

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      if (field.input) {
        field.input.addEventListener('blur', () => validateField(key));
        field.input.addEventListener('input', () => {
          if (field.error?.textContent) validateField(key);
        });
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const isValid = Object.keys(fields).every((key) => validateField(key));
      const messageBox = form.querySelector('#formMessage');

      if (!messageBox) return;

      if (isValid) {
        messageBox.className = 'form-message success';
        messageBox.textContent = 'Thank you. Our visa advisor will contact you within 24 hours.';
        form.reset();
      } else {
        messageBox.className = 'form-message error';
        messageBox.textContent = 'Please fix the highlighted fields and try again.';
      }
    });
  }
});

