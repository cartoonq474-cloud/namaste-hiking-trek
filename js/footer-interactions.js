/**
 * Namaste Hiking Trek - Luxury Footer Interactions
 * Handles mobile accordion collapsible navigation and Trail Notes newsletter delivery to info@namastehikingtrek.com.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Footer Navigation Accordion
  const accordionHeaders = document.querySelectorAll('.footer-accordion-btn');

  accordionHeaders.forEach(button => {
    button.addEventListener('click', () => {
      const isExpanded = button.getAttribute('aria-expanded') === 'true';
      const navCol = button.closest('.footer-nav-col');
      const targetList = navCol ? navCol.querySelector('.footer-links-list') : button.nextElementSibling;
      const toggleIcon = button.querySelector('.accordion-toggle-icon');

      button.setAttribute('aria-expanded', !isExpanded);
      if (targetList) {
        targetList.classList.toggle('active', !isExpanded);
      }
      if (toggleIcon) {
        toggleIcon.textContent = isExpanded ? '+' : '−';
      }
    });
  });

  // 2. Newsletter Form Submission Handling
  const newsletterForm = document.getElementById('trail-notes-form');
  const newsletterFeedback = document.getElementById('newsletter-feedback');

  if (newsletterForm && window.NamasteFormDelivery) {
    window.NamasteFormDelivery.bindForm(newsletterForm, {
      sourceName: 'Footer Trail Notes Newsletter',
      subjectPrefix: 'Trail Notes Newsletter Signup',
      analyticsEvent: 'newsletter_signup',
      feedbackEl: newsletterFeedback,
      sendingText: 'Subscribing...',
      validate: (form) => {
        const emailInput = form.querySelector('input[type="email"]');
        const email = emailInput ? emailInput.value.trim() : '';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
          return 'Please enter a valid email address.';
        }
        return null;
      },
      onSuccess: () => {
        const emailInput = newsletterForm.querySelector('input[type="email"]');
        const submitBtn = newsletterForm.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Subscribed! ✓';
          submitBtn.style.background = '#059669';
        }
        if (newsletterFeedback) {
          newsletterFeedback.className = 'footer-feedback-msg';
          newsletterFeedback.textContent = 'Welcome to Trail Notes! Please check your inbox for mountain inspiration.';
          newsletterFeedback.style.color = '#047857';
          newsletterFeedback.style.display = 'block';
        }
        if (emailInput) {
          emailInput.disabled = true;
        }
      }
    });
  }

  // 3. Floating WhatsApp Button (Mobile Hero-Only Pill & Sticky Bar Clearance)
  if (document.querySelector('.mobile-sticky-bottom-bar, .mobile-book-cta')) {
    document.documentElement.classList.add('nht-has-mobile-bar');
  }

  const waFloat = document.getElementById('nht-wa-float');
  if (waFloat) {
    const heroEl = document.querySelector(
      '.hero-container-light, .trek-hero, .tour-hero, .about-hero-fullscreen, .region-hero, .why-hero, .reviews-hero-section, .contact-hero, .bp-hero, main > section:first-of-type'
    );
    let waRafId = 0;

    const updateWaFloatState = () => {
      waRafId = 0;
      if (window.innerWidth > 768) {
        waFloat.classList.remove('is-compact');
        return;
      }

      let isPastHero = false;
      if (heroEl && heroEl.offsetHeight >= 180 && heroEl.offsetHeight <= 1400) {
        isPastHero = heroEl.getBoundingClientRect().bottom <= 100;
      } else {
        isPastHero = window.scrollY > 320;
      }

      waFloat.classList.toggle('is-compact', isPastHero);
    };

    const scheduleWaFloatUpdate = () => {
      if (!waRafId) {
        waRafId = window.requestAnimationFrame(updateWaFloatState);
      }
    };

    window.addEventListener('scroll', scheduleWaFloatUpdate, { passive: true });
    window.addEventListener('resize', scheduleWaFloatUpdate, { passive: true });
    updateWaFloatState();
  }
});
