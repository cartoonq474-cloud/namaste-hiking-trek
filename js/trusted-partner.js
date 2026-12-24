/**
 * Trusted Partner Showcase Section Controller
 * - Smooth Read more / Read less toggle for the brand story
 * - "What our travelers say" jump to #reviews-section (Video Reviews tab)
 */

document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('trusted-partner-toggle');
  const copyWrap = document.getElementById('trusted-partner-copy');
  const toggleLabel = toggleBtn ? toggleBtn.querySelector('.trusted-partner-toggle-label') : null;

  if (toggleBtn && copyWrap) {
    toggleBtn.addEventListener('click', () => {
      const isExpanded = copyWrap.classList.toggle('is-expanded');
      if (isExpanded) {
        copyWrap.style.maxHeight = `${copyWrap.scrollHeight}px`;
        toggleBtn.setAttribute('aria-expanded', 'true');
        if (toggleLabel) toggleLabel.textContent = 'Read less';
      } else {
        copyWrap.style.maxHeight = '';
        toggleBtn.setAttribute('aria-expanded', 'false');
        if (toggleLabel) toggleLabel.textContent = 'Read more';
      }
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (!copyWrap.classList.contains('is-expanded')) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        copyWrap.style.maxHeight = `${copyWrap.scrollHeight}px`;
      }, 100);
    });
  }

  const videoCta = document.getElementById('trusted-partner-video-cta');
  const reviewsSection = document.getElementById('reviews-section');
  const videoTabBtn = document.querySelector('.review-tab-btn[data-tab="video-reviews"]');

  if (videoCta && reviewsSection) {
    videoCta.addEventListener('click', () => {
      if (videoTabBtn) {
        videoTabBtn.click();
      }
      const headerOffset = 84;
      const top = reviewsSection.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  }
});
