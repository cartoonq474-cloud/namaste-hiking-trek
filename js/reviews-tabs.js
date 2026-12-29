/**
 * Interactive Review Section Handler for Homepage (index.html)
 * Controls Main Tabs (Video, Customer, Platform) & Platform Subtabs (Google, TripAdvisor, Trustpilot, Facebook)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Review Card Carousel Controller (1 card per click, disabled states synced)
  const reviewCarousels = Array.from(document.querySelectorAll('.nht-review-carousel'));
  const carouselControllers = [];

  function syncReadMoreVisibility(scope) {
    if (!scope) return;
    const cards = scope.querySelectorAll('.nht-review-card');
    cards.forEach(card => {
      const textEl = card.querySelector('.nht-review-text');
      const btn = card.querySelector('.nht-read-more-btn');
      if (!textEl || !btn) return;
      if (card.classList.contains('is-expanded')) {
        btn.hidden = false;
        return;
      }
      if (textEl.clientHeight === 0) return;
      btn.hidden = textEl.scrollHeight <= textEl.clientHeight + 2;
    });
  }

  const sharedPrevBtn = document.getElementById('platform-carousel-prev');
  const sharedNextBtn = document.getElementById('platform-carousel-next');

  function getActivePlatformViewport() {
    return document.querySelector('.platform-reviews-content.active .review-cards-viewport');
  }

  function getViewportStep(viewport) {
    if (!viewport) return 320;
    const track = viewport.querySelector('.review-cards-track');
    const card = track ? track.querySelector('.nht-review-card') : null;
    if (!card || !track) return viewport.clientWidth || 320;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap) || 18;
    return card.getBoundingClientRect().width + gap;
  }

  function updateSharedPlatformArrows() {
    if (!sharedPrevBtn || !sharedNextBtn) return;
    const viewport = getActivePlatformViewport();
    if (!viewport) return;
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    sharedPrevBtn.disabled = viewport.scrollLeft <= 2;
    sharedNextBtn.disabled = maxScroll <= 2 || viewport.scrollLeft >= maxScroll - 2;
  }

  if (sharedPrevBtn) {
    sharedPrevBtn.addEventListener('click', () => {
      const viewport = getActivePlatformViewport();
      if (viewport) viewport.scrollBy({ left: -getViewportStep(viewport), behavior: 'smooth' });
    });
  }

  if (sharedNextBtn) {
    sharedNextBtn.addEventListener('click', () => {
      const viewport = getActivePlatformViewport();
      if (viewport) viewport.scrollBy({ left: getViewportStep(viewport), behavior: 'smooth' });
    });
  }

  function setupReviewCarousel(carouselEl) {
    const viewport = carouselEl.querySelector('.review-cards-viewport');
    const track = carouselEl.querySelector('.review-cards-track');
    const prevBtn = carouselEl.querySelector('[data-carousel-prev]');
    const nextBtn = carouselEl.querySelector('[data-carousel-next]');
    if (!viewport || !track) return null;

    function updateNav() {
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = maxScroll <= 2 || viewport.scrollLeft >= maxScroll - 2;
      updateSharedPlatformArrows();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        viewport.scrollBy({ left: -getViewportStep(viewport), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        viewport.scrollBy({ left: getViewportStep(viewport), behavior: 'smooth' });
      });
    }

    viewport.addEventListener('scroll', updateNav, { passive: true });

    return {
      el: carouselEl,
      refresh() {
        updateNav();
        syncReadMoreVisibility(carouselEl);
      }
    };
  }

  reviewCarousels.forEach(carouselEl => {
    const ctrl = setupReviewCarousel(carouselEl);
    if (ctrl) carouselControllers.push(ctrl);
  });

  function refreshVisibleReviewCarousels(scope) {
    const targetScope = scope || document;
    requestAnimationFrame(() => {
      carouselControllers.forEach(ctrl => {
        if (targetScope === document || targetScope.contains(ctrl.el)) {
          ctrl.refresh();
        }
      });
      updateSharedPlatformArrows();
    });
  }

  // Inline Read more / Read less toggle (delegated inside #reviews-section)
  const reviewsSection = document.getElementById('reviews-section');
  if (reviewsSection) {
    reviewsSection.addEventListener('click', (e) => {
      const btn = e.target.closest('.nht-read-more-btn');
      if (!btn) return;
      const card = btn.closest('.nht-review-card');
      if (!card) return;
      const expanded = card.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.textContent = expanded ? 'Read less' : 'Read more';
    });
  }

  // Main 3-Tab Switcher (.review-tab-btn)
  const tabBtns = document.querySelectorAll('.review-tab-btn');
  const tabPanels = document.querySelectorAll('.review-tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');

      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.add('active');
        refreshVisibleReviewCarousels(targetPanel);
      }
    });
  });

  // Platform Sub-Tabs Switcher (.platform-subtab-btn)
  const subtabBtns = document.querySelectorAll('.platform-subtab-btn');
  const platformContents = document.querySelectorAll('.platform-reviews-content');
  const bannerLogo = document.getElementById('platform-banner-logo');
  const bannerTitle = document.getElementById('platform-banner-title');
  const bannerSubtitle = document.getElementById('platform-banner-subtitle');

  const platformMeta = {
    google: {
      icon: 'images/recommended/google_icon_official.svg',
      alt: 'Google',
      title: 'Google reviews',
      subtitle: 'Rated 5.0/5 across 150+ verified Google reviews for Namaste Hiking Trek.'
    },
    tripadvisor: {
      icon: 'images/recommended/tripadvisor_icon_official.svg',
      alt: 'Tripadvisor',
      title: 'Tripadvisor reviews',
      subtitle: 'Rated 5.0/5 across 123+ verified reviews • Travelers’ Choice Best of the Best 2024 & 2025.'
    },
    trustpilot: {
      icon: 'images/recommended/trustpilot_icon_official.svg',
      alt: 'Trustpilot',
      title: 'Trustpilot reviews',
      subtitle: 'Rated 5.0/5 Excellent • 100% verified trekker reviews.'
    }
  };

  subtabBtns.forEach(subBtn => {
    subBtn.addEventListener('click', () => {
      const platformKey = subBtn.getAttribute('data-platform');

      subtabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      platformContents.forEach(c => c.classList.remove('active'));

      subBtn.classList.add('active');
      subBtn.setAttribute('aria-selected', 'true');
      const targetContent = document.querySelector(`.platform-reviews-content[data-platform="${platformKey}"]`);
      if (targetContent) {
        targetContent.classList.add('active');
        refreshVisibleReviewCarousels(targetContent);
      }

      const meta = platformMeta[platformKey];
      if (meta) {
        if (bannerLogo) {
          bannerLogo.src = meta.icon;
          bannerLogo.alt = meta.alt;
        }
        if (bannerTitle) bannerTitle.textContent = meta.title;
        if (bannerSubtitle) bannerSubtitle.textContent = meta.subtitle;
      }
    });
  });

  // Debounced resize sync for visible review carousels & Read more buttons
  let reviewResizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(reviewResizeTimer);
    reviewResizeTimer = setTimeout(() => {
      refreshVisibleReviewCarousels(document);
    }, 120);
  });

  // Initial sync (including after web fonts and full page load for default-active Platform Reviews)
  refreshVisibleReviewCarousels(document);
  window.addEventListener('load', () => refreshVisibleReviewCarousels(document));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => refreshVisibleReviewCarousels(document));
  }

  // Resources Subtab Handler (Videos, Blogs, Checklists)
  const resTabBtns = document.querySelectorAll('.res-tab-btn');
  const videosShowcase = document.getElementById('res-videos-showcase');
  const blogsShowcase = document.getElementById('res-blogs-showcase');
  const resourcesGrid = document.querySelector('.resources-grid');

  const checklistItems = [
    {
      title: "Ultimate High-Altitude Gear & Packing Checklist for Everest Base Camp (Printable PDF)",
      img: "images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg",
      url: "equipment-checklist"
    },
    {
      title: "First-Aid Kit & Altitude Sickness Prevention Checklist for Himalayan Remote Expeditions",
      img: "images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg",
      url: "recommended-medical-kit"
    },
    {
      title: "Kathmandu Rental Guide: What Sleeping Bags & Down Jackets to Rent in Thamel",
      img: "images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-tilicho-lake-11.jpg",
      url: "nepal-travel-guide"
    }
  ];

  // Videos Carousel Controls
  const videosTrack = document.getElementById('res-videos-track');
  const videosPrevBtn = document.getElementById('res-videos-prev');
  const videosNextBtn = document.getElementById('res-videos-next');
  const videoCards = videosTrack ? Array.from(videosTrack.querySelectorAll('.res-video-card')) : [];

  function getVideoScrollStep() {
    if (!videosTrack) return 320;
    const card = videosTrack.querySelector('.res-video-card');
    if (!card) return videosTrack.clientWidth;
    const style = window.getComputedStyle(videosTrack);
    const gap = parseFloat(style.columnGap || style.gap) || 30;
    return card.offsetWidth + gap;
  }

  function updateVideosNavPosition() {
    if (!videosTrack || !videosPrevBtn || !videosNextBtn) return;
    const preview = videosTrack.querySelector('.res-video-preview');
    if (!preview || preview.offsetHeight <= 0) return;
    const centerY = preview.offsetTop + preview.offsetHeight / 2;
    videosPrevBtn.style.top = `${centerY}px`;
    videosNextBtn.style.top = `${centerY}px`;
  }

  function updateVideosNavState() {
    if (!videosTrack || !videosPrevBtn || !videosNextBtn) return;
    const maxScroll = videosTrack.scrollWidth - videosTrack.clientWidth;
    videosPrevBtn.disabled = videosTrack.scrollLeft <= 2;
    videosNextBtn.disabled = maxScroll <= 2 || videosTrack.scrollLeft >= maxScroll - 2;
  }

  if (videosTrack && videosPrevBtn && videosNextBtn) {
    videosPrevBtn.addEventListener('click', () => {
      videosTrack.scrollBy({ left: -getVideoScrollStep(), behavior: 'smooth' });
    });

    videosNextBtn.addEventListener('click', () => {
      videosTrack.scrollBy({ left: getVideoScrollStep(), behavior: 'smooth' });
    });

    videosTrack.addEventListener('scroll', updateVideosNavState, { passive: true });
    window.addEventListener('resize', () => {
      updateVideosNavPosition();
      updateVideosNavState();
    });
    updateVideosNavPosition();
    updateVideosNavState();
  }

  // Video Lightbox Modal Controller (Supports YouTube IDs & Local MP4 Previews + Prev/Next)
  let videoModalEl = null;
  let activeVideoIndex = -1;

  function closeVideoModal() {
    if (!videoModalEl) return;
    const stage = videoModalEl.querySelector('.res-video-modal-stage');
    if (stage) stage.innerHTML = '';
    videoModalEl.classList.remove('is-open');
    videoModalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeVideoIndex = -1;
  }

  function ensureVideoModal() {
    if (videoModalEl) return videoModalEl;

    const modal = document.createElement('div');
    modal.id = 'res-video-modal';
    modal.className = 'res-video-modal-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('aria-labelledby', 'res-video-modal-title');
    modal.innerHTML = `
      <div class="res-video-modal-shell">
        <button type="button" class="res-video-modal-nav res-video-modal-prev" aria-label="Previous video">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div class="res-video-modal-dialog">
          <div class="res-video-modal-header">
            <div class="res-video-modal-meta">
              <span id="res-video-modal-counter" class="res-video-modal-counter"></span>
              <h3 id="res-video-modal-title" class="res-video-modal-title"></h3>
            </div>
            <button type="button" class="res-video-modal-close" aria-label="Close video">&times;</button>
          </div>
          <div class="res-video-modal-stage"></div>
        </div>
        <button type="button" class="res-video-modal-nav res-video-modal-next" aria-label="Next video">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    const closeBtn = modal.querySelector('.res-video-modal-close');
    const prevModalBtn = modal.querySelector('.res-video-modal-prev');
    const nextModalBtn = modal.querySelector('.res-video-modal-next');

    if (closeBtn) {
      closeBtn.addEventListener('click', closeVideoModal);
    }

    if (prevModalBtn) {
      prevModalBtn.addEventListener('click', () => {
        if (activeVideoIndex > 0) {
          openVideoByIndex(activeVideoIndex - 1);
        }
      });
    }

    if (nextModalBtn) {
      nextModalBtn.addEventListener('click', () => {
        if (activeVideoIndex < videoCards.length - 1) {
          openVideoByIndex(activeVideoIndex + 1);
        }
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.classList.contains('res-video-modal-shell')) {
        closeVideoModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeVideoModal();
      } else if (e.key === 'ArrowLeft' && activeVideoIndex > 0) {
        openVideoByIndex(activeVideoIndex - 1);
      } else if (e.key === 'ArrowRight' && activeVideoIndex < videoCards.length - 1) {
        openVideoByIndex(activeVideoIndex + 1);
      }
    });

    videoModalEl = modal;
    return modal;
  }

  function openVideoByIndex(index) {
    if (!videoCards.length) return;
    const clampedIndex = Math.max(0, Math.min(index, videoCards.length - 1));
    const card = videoCards[clampedIndex];
    if (!card) return;

    activeVideoIndex = clampedIndex;

    const modal = ensureVideoModal();
    const titleEl = modal.querySelector('#res-video-modal-title');
    const counterEl = modal.querySelector('#res-video-modal-counter');
    const prevModalBtn = modal.querySelector('.res-video-modal-prev');
    const nextModalBtn = modal.querySelector('.res-video-modal-next');
    const stage = modal.querySelector('.res-video-modal-stage');
    if (!stage) return;

    const title = card.getAttribute('data-video-title') || 'Namaste Hiking Trek Video';
    const youtubeId = card.getAttribute('data-youtube-id');
    const desktopSrc = card.getAttribute('data-video-src');
    const mobileSrc = card.getAttribute('data-mobile-video-src');

    if (titleEl) {
      titleEl.textContent = title;
    }
    if (counterEl) {
      counterEl.textContent = `${clampedIndex + 1} / ${videoCards.length}`;
    }
    if (prevModalBtn) {
      prevModalBtn.disabled = clampedIndex <= 0;
    }
    if (nextModalBtn) {
      nextModalBtn.disabled = clampedIndex >= videoCards.length - 1;
    }

    stage.innerHTML = '';
    const cleanYtId = (youtubeId || '').trim();

    if (cleanYtId) {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanYtId)}?autoplay=1&rel=0&controls=1`;
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      stage.appendChild(iframe);
    } else {
      const useMobile = window.innerWidth < 768 && mobileSrc;
      const src = useMobile ? mobileSrc : desktopSrc;
      if (src) {
        const video = document.createElement('video');
        video.src = src;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        stage.appendChild(video);
        video.play().catch(() => {});
      }
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  if (videosTrack) {
    videosTrack.addEventListener('click', (e) => {
      const card = e.target.closest('.res-video-card');
      if (!card) return;
      const attrIndex = parseInt(card.getAttribute('data-video-index'), 10);
      const index = Number.isInteger(attrIndex) ? attrIndex : videoCards.indexOf(card);
      openVideoByIndex(index);
    });
  }

  resTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const catKey = btn.getAttribute('data-res-cat');
      resTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (catKey === 'videos') {
        if (videosShowcase) videosShowcase.style.display = 'block';
        if (blogsShowcase) blogsShowcase.style.display = 'none';
        if (resourcesGrid) resourcesGrid.style.display = 'none';
        requestAnimationFrame(() => {
          updateVideosNavPosition();
          updateVideosNavState();
        });
      } else if (catKey === 'blogs') {
        if (videosShowcase) videosShowcase.style.display = 'none';
        if (blogsShowcase) blogsShowcase.style.display = 'block';
        if (resourcesGrid) resourcesGrid.style.display = 'none';
      } else if (catKey === 'checklists') {
        if (videosShowcase) videosShowcase.style.display = 'none';
        if (blogsShowcase) blogsShowcase.style.display = 'none';
        if (resourcesGrid) {
          resourcesGrid.style.display = 'grid';
          if (resourcesGrid.children.length === 0) {
            resourcesGrid.innerHTML = checklistItems.map(item => `
              <a href="${item.url}" class="resource-card" style="text-decoration:none; color:inherit;">
                <div class="resource-thumb-wrapper" style="background-image: url('${item.img}');"></div>
                <div class="resource-card-content">
                  <h3 class="resource-card-title">${item.title}</h3>
                </div>
              </a>
            `).join('');
          }
        }
      }
    });
  });
});
