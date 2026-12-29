/**
 * Unified FAQ Category Pill Switcher & Accordion Handler
 * Powers homepage-style .faq-pill-nav category tabs and .faq-accordion-item cards.
 * Leaves .faq-sidebar-card (trek/tour detail pages) untouched for js/trek-details.js.
 */
(function () {
  function initFaqAccordion() {
    // 1. Category Pill Switcher (.faq-pill-nav .faq-category-btn)
    document.querySelectorAll('.faq-pill-nav').forEach((nav) => {
      if (nav.dataset.faqNavBound === '1') return;
      nav.dataset.faqNavBound = '1';

      const scope = nav.closest('.faq-section, section') || document;
      const buttons = nav.querySelectorAll('.faq-category-btn');
      const panels = scope.querySelectorAll('.faq-category-panel');

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const catKey = btn.getAttribute('data-faq-cat') || btn.getAttribute('data-category');
          if (!catKey) return;

          buttons.forEach((b) => {
            b.classList.remove('active');
            if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', 'false');
            if (b.hasAttribute('aria-selected')) b.setAttribute('aria-selected', 'false');
          });
          panels.forEach((p) => p.classList.remove('active'));

          btn.classList.add('active');
          if (btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed', 'true');
          if (btn.hasAttribute('aria-selected')) btn.setAttribute('aria-selected', 'true');

          const targetPanel =
            scope.querySelector(`#faq-cat-${catKey}`) ||
            document.getElementById(`faq-cat-${catKey}`);
          if (targetPanel) {
            targetPanel.classList.add('active');
          }
        });
      });
    });

    // 2. Accordion Card Toggle (.faq-accordion-item > .faq-accordion-header)
    document.querySelectorAll('.faq-accordion-item .faq-accordion-header').forEach((header) => {
      if (header.dataset.faqBound === '1') return;
      header.dataset.faqBound = '1';

      header.addEventListener('click', (e) => {
        e.preventDefault();
        const item = header.closest('.faq-accordion-item');
        if (!item) return;

        const isOpen = item.classList.contains('active') || item.classList.contains('open');
        const container =
          item.closest('.faq-category-panel') ||
          item.closest('.faq-frame-container') ||
          item.parentElement;

        if (container) {
          container.querySelectorAll('.faq-accordion-item').forEach((sibling) => {
            sibling.classList.remove('active', 'open');
            const sibHeader = sibling.querySelector('.faq-accordion-header');
            if (sibHeader) sibHeader.setAttribute('aria-expanded', 'false');
            const sibBody = sibling.querySelector('.faq-accordion-body');
            if (sibBody && sibBody.style.display) sibBody.style.display = '';
          });
        }

        const body = item.querySelector('.faq-accordion-body');
        if (body && body.style.display) body.style.display = '';

        if (!isOpen) {
          item.classList.add('active');
          header.setAttribute('aria-expanded', 'true');
        } else {
          item.classList.remove('active', 'open');
          header.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  window.NhtInitFaqAccordion = initFaqAccordion;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFaqAccordion);
  } else {
    initFaqAccordion();
  }
})();
