/**
 * Trekking Regions Hub - Interactive Features
 * Handles smooth anchor scrolling with fixed-header offset for Range Explorer and Quick Finder links.
 */

document.addEventListener('DOMContentLoaded', () => {
  const HEADER_OFFSET = 96;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      e.preventDefault();
      const targetTop = targetElement.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth'
      });
    });
  });
});
