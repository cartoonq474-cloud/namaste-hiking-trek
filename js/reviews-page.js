/**
 * Dedicated Reviews Page Interactive Script
 * Handles Region Filtering, Live Search, Empty State, Helpful Votes,
 * Video Stories Modal, Photo Lightbox, Review Submission Modal, and FAQ Accordion
 */

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('review-search-input');
  const filterPills = document.querySelectorAll('.filter-pill-btn');
  const reviewsGrid = document.getElementById('reviews-grid-container');
  const emptyState = document.getElementById('reviews-empty-state');
  const resetFilterBtn = document.getElementById('reset-reviews-filter-btn');

  let activeRegion = 'all';

  function filterCards() {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const reviewCards = document.querySelectorAll('.review-card-standalone');
    let visibleCount = 0;

    reviewCards.forEach(card => {
      const cardRegion = card.getAttribute('data-region') || 'all';
      const cardText = card.innerText.toLowerCase();

      const matchesRegion = (activeRegion === 'all' || cardRegion === activeRegion);
      const matchesQuery = (query === '' || cardText.includes(query));

      if (matchesRegion && matchesQuery) {
        card.style.display = 'flex';
        visibleCount += 1;
      } else {
        card.style.display = 'none';
      }
    });

    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  window.NhtRefreshReviewsFilter = filterCards;

  // 1. Region Filter Pills
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeRegion = pill.getAttribute('data-region') || 'all';
      filterCards();
    });
  });

  // 2. Live Search Input & Reset
  if (searchInput) {
    searchInput.addEventListener('input', filterCards);
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      activeRegion = 'all';
      filterPills.forEach(p => p.classList.toggle('active', p.getAttribute('data-region') === 'all'));
      filterCards();
    });
  }

  // 3. Helpful Vote Counter (delegated so CMS-synced review cards work seamlessly)
  if (reviewsGrid) {
    reviewsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.review-helpful-btn');
      if (!btn) return;
      const countEl = btn.querySelector('.vote-count');
      if (countEl) {
        const currentCount = parseInt(countEl.innerText, 10) || 0;
        if (btn.classList.contains('voted')) {
          btn.classList.remove('voted');
          countEl.innerText = currentCount - 1;
        } else {
          btn.classList.add('voted');
          countEl.innerText = currentCount + 1;
        }
      }
    });
  }

  // 4. Video Stories Modal (Ready for .mp4 files or YouTube/Vimeo embed URLs)
  const videoModal = document.getElementById('review-video-modal');
  const videoCloseBtn = document.getElementById('review-video-close-btn');
  const videoTitleEl = document.getElementById('review-video-title');
  const videoSubtitleEl = document.getElementById('review-video-subtitle');
  const videoContainerEl = document.getElementById('review-video-player-container');
  const videoStoryCards = document.querySelectorAll('.video-story-card');

  function closeVideoModal() {
    if (!videoModal) return;
    videoModal.classList.remove('active');
    videoModal.setAttribute('aria-hidden', 'true');
    if (videoContainerEl) {
      videoContainerEl.innerHTML = '';
    }
  }

  function openVideoStory(card) {
    if (!videoModal || !videoContainerEl) return;

    const videoSrc = (card.getAttribute('data-video-src') || '').trim();
    const posterSrc = card.getAttribute('data-video-poster') || '';
    const title = card.getAttribute('data-video-title') || 'Trekker Story';
    const subtitle = card.getAttribute('data-video-subtitle') || '';
    const trekUrl = card.getAttribute('data-trek-url') || 'nepal-trekking-packages';

    if (videoTitleEl) videoTitleEl.textContent = title;
    if (videoSubtitleEl) videoSubtitleEl.textContent = subtitle;

    videoContainerEl.innerHTML = '';

    if (videoSrc) {
      const isDirectFile = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(videoSrc);
      if (isDirectFile) {
        const videoEl = document.createElement('video');
        videoEl.src = videoSrc;
        if (posterSrc) videoEl.poster = posterSrc;
        videoEl.controls = true;
        videoEl.autoplay = true;
        videoEl.playsInline = true;
        videoEl.style.width = '100%';
        videoEl.style.height = '100%';
        videoEl.style.objectFit = 'cover';
        videoContainerEl.appendChild(videoEl);
      } else {
        const iframeEl = document.createElement('iframe');
        iframeEl.src = videoSrc;
        iframeEl.title = title;
        iframeEl.allow = 'autoplay; fullscreen; picture-in-picture';
        iframeEl.allowFullscreen = true;
        iframeEl.style.width = '100%';
        iframeEl.style.height = '100%';
        iframeEl.style.border = '0';
        videoContainerEl.appendChild(iframeEl);
      }
    } else {
      const placeholderWrap = document.createElement('div');
      placeholderWrap.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#0F172A;overflow:hidden;';

      if (posterSrc) {
        const bgImg = document.createElement('img');
        bgImg.src = posterSrc;
        bgImg.alt = title;
        bgImg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.38;';
        placeholderWrap.appendChild(bgImg);
      }

      const infoBox = document.createElement('div');
      infoBox.style.cssText = 'position:relative;z-index:2;text-align:center;padding:24px;max-width:440px;color:#FFFFFF;';
      infoBox.innerHTML = `
        <span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:rgba(16,185,129,0.22);border:1px solid rgba(52,211,153,0.45);color:#A7F3D0;font-size:0.78rem;font-weight:700;margin-bottom:10px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>
          <span>Video Clip Coming Soon</span>
        </span>
        <p style="margin:0 0 16px 0;font-size:0.96rem;line-height:1.55;color:#E2E8F0;">We are editing this trail video clip with our trekking team. In the meantime, explore the full itinerary and route details.</p>
        <a href="${trekUrl}" class="btn btn-primary" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;font-size:0.88rem;">
          <span>View Trek Details</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </a>
      `;
      placeholderWrap.appendChild(infoBox);
      videoContainerEl.appendChild(placeholderWrap);
    }

    videoModal.classList.add('active');
    videoModal.setAttribute('aria-hidden', 'false');
  }

  videoStoryCards.forEach(card => {
    const hasVideo = (card.getAttribute('data-video-src') || '').trim().length > 0;
    const actionLabel = card.querySelector('.video-story-action span');
    if (actionLabel) {
      actionLabel.textContent = hasVideo ? 'Watch' : 'Preview';
    }

    card.addEventListener('click', () => openVideoStory(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openVideoStory(card);
      }
    });
  });

  if (videoCloseBtn) {
    videoCloseBtn.addEventListener('click', closeVideoModal);
  }
  if (videoModal) {
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
  }

  // 5. Photo Lightbox for Review Thumbnails
  const photoLightbox = document.getElementById('review-photo-lightbox');
  const photoCloseBtn = document.getElementById('review-photo-close-btn');
  const lightboxImg = document.getElementById('review-lightbox-img');
  const lightboxCaption = document.getElementById('review-lightbox-caption');
  const reviewThumbs = document.querySelectorAll('.review-photo-thumb');

  function closePhotoLightbox() {
    if (!photoLightbox) return;
    photoLightbox.classList.remove('active');
    photoLightbox.setAttribute('aria-hidden', 'true');
  }

  reviewThumbs.forEach(img => {
    img.addEventListener('click', () => {
      if (!photoLightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || 'Trek photo';
      if (lightboxCaption) lightboxCaption.textContent = img.alt || '';
      photoLightbox.classList.add('active');
      photoLightbox.setAttribute('aria-hidden', 'false');
    });
  });

  if (photoCloseBtn) {
    photoCloseBtn.addEventListener('click', closePhotoLightbox);
  }
  if (photoLightbox) {
    photoLightbox.addEventListener('click', (e) => {
      if (e.target === photoLightbox) closePhotoLightbox();
    });
  }

  // 6. Leave a Review Modal
  const reviewModal = document.getElementById('leave-review-modal');
  const openModalBtns = document.querySelectorAll('.open-review-modal-btn');
  const closeModalBtn = document.getElementById('review-modal-close-btn');
  const reviewForm = document.getElementById('leave-review-form');

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (reviewModal) {
        reviewModal.classList.add('active');
      }
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      if (reviewModal) {
        reviewModal.classList.remove('active');
      }
    });
  }

  if (reviewModal) {
    reviewModal.addEventListener('click', (e) => {
      if (e.target === reviewModal) {
        reviewModal.classList.remove('active');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVideoModal();
      closePhotoLightbox();
      if (reviewModal) reviewModal.classList.remove('active');
    }
  });

  // 7. Form Submission Handler
  if (reviewForm && window.NamasteFormDelivery) {
    window.NamasteFormDelivery.bindForm(reviewForm, {
      sourceName: 'Trekker Review Submission Form',
      subjectPrefix: 'New Trekker Review',
      sendingText: 'Submitting Your Review...',
      onSuccess: () => {
        reviewForm.innerHTML = `
          <div style="text-align: center; padding: 30px 10px;">
            <div style="width: 64px; height: 64px; background: #ECFDF5; color: #10B981; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px;">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <h3 style="font-size: 1.6rem; color: #0F172A; margin-bottom: 8px;">Review Submitted Successfully!</h3>
            <p style="color: #64748B; font-size: 0.98rem; line-height: 1.6; max-width: 480px; margin: 0 auto 20px auto;">
              Thank you for sharing your experience with Namaste Hiking Trek! Your review has been delivered to <strong>${window.NamasteFormDelivery.TARGET_EMAIL}</strong> for verification.
            </p>
            <button onclick="document.getElementById('leave-review-modal').classList.remove('active')" class="btn btn-primary" style="padding: 10px 26px;">Close Window</button>
          </div>
        `;
      }
    });
  }
});
