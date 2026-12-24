/**
 * Editorial Blog Post Interactions
 * - Top reading progress bar
 * - Sticky Table of Contents scroll-spy & responsive <details> collapse
 * - Social share links & Copy Link feedback
 */
(function () {
  function initProgressBar() {
    const bar = document.querySelector('.bp-progress__bar');
    const article = document.querySelector('.bp-article');
    if (!bar || !article) return;

    let ticking = false;
    function update() {
      const rect = article.getBoundingClientRect();
      const articleTop = window.scrollY + rect.top;
      const scrollable = Math.max(1, article.offsetHeight - window.innerHeight * 0.75);
      const progress = Math.min(1, Math.max(0, (window.scrollY - articleTop + 120) / scrollable));
      bar.style.setProperty('--read-progress', progress.toFixed(4));
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  function initToc() {
    const tocDetails = document.querySelector('.bp-toc-box');
    const links = Array.from(document.querySelectorAll('.bp-toc-link'));
    const sections = links
      .map((link) => {
        const id = (link.getAttribute('href') || '').replace(/^#/, '');
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    const mqDesktop = window.matchMedia('(min-width: 1220px)');

    function syncTocOpenState() {
      if (!tocDetails) return;
      if (mqDesktop.matches) {
        tocDetails.setAttribute('open', '');
      } else {
        tocDetails.removeAttribute('open');
      }
    }

    if (tocDetails) {
      syncTocOpenState();
      if (typeof mqDesktop.addEventListener === 'function') {
        mqDesktop.addEventListener('change', syncTocOpenState);
      } else if (typeof mqDesktop.addListener === 'function') {
        mqDesktop.addListener(syncTocOpenState);
      }

      links.forEach((link) => {
        link.addEventListener('click', () => {
          if (!mqDesktop.matches) {
            tocDetails.removeAttribute('open');
          }
        });
      });
    }

    if (!links.length || !sections.length) return;

    function setActive(id) {
      links.forEach((link) => {
        const active = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    setActive(sections[0].id);

    if ('IntersectionObserver' in window) {
      const visible = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visible.add(entry.target.id);
            } else {
              visible.delete(entry.target.id);
            }
          });

          const firstVisible = sections.find((sec) => visible.has(sec.id));
          if (firstVisible) {
            setActive(firstVisible.id);
          }
        },
        { rootMargin: '-110px 0px -65% 0px', threshold: 0 }
      );

      sections.forEach((sec) => observer.observe(sec));
    }

    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY < 260) {
          setActive(sections[0].id);
        } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
          setActive(sections[sections.length - 1].id);
        }
      },
      { passive: true }
    );
  }

  function initShare() {
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    const shareUrl = (canonicalEl && canonicalEl.href) || window.location.href;
    const shareTitle = document.title;
    const encUrl = encodeURIComponent(shareUrl);
    const encTitle = encodeURIComponent(shareTitle);

    const targets = {
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`,
      x: `https://twitter.com/intent/tweet?url=${encUrl}&text=${encTitle}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${shareTitle} — ${shareUrl}`)}`,
    };

    document.querySelectorAll('[data-share]').forEach((el) => {
      const platform = el.getAttribute('data-share');
      if (targets[platform]) {
        el.setAttribute('href', targets[platform]);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      }
    });

    function fallbackCopy(text) {
      const input = document.createElement('textarea');
      input.value = text;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(input);
      }
    }

    document.querySelectorAll('[data-copy-link]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const container = btn.closest('.bp-side-share, .bp-share-bar') || document;
        const status = container.querySelector('.bp-copy-status');
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
          } else {
            fallbackCopy(shareUrl);
          }
          if (status) {
            status.textContent = 'Link copied!';
            setTimeout(() => {
              if (status.textContent === 'Link copied!') status.textContent = '';
            }, 2500);
          }
          btn.classList.add('is-copied');
          setTimeout(() => {
            btn.classList.remove('is-copied');
          }, 2500);
          const labelSpan = btn.querySelector('[data-copy-label]');
          if (labelSpan) {
            const orig = labelSpan.textContent;
            labelSpan.textContent = 'Copied!';
            setTimeout(() => {
              labelSpan.textContent = orig;
            }, 2500);
          }
        } catch {
          if (status) status.textContent = 'Copy failed — copy URL from address bar.';
        }
      });
    });
  }

  function init() {
    initProgressBar();
    initToc();
    initShare();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
