/**
 * Non-destructive CMS listing sync for Namaste Hiking Trek.
 * Appends newly published CMS treks, tours, and blog posts that are not yet
 * present in the static HTML listing grids, without overwriting handcrafted cards.
 */
(function () {
  'use strict';

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPrice(currency, amount) {
    var code = String(currency || 'USD').toUpperCase();
    var num = Number(amount);
    if (!Number.isFinite(num)) return '';
    var prefix = code === 'USD' ? '$' : code + ' ';
    return prefix + (Number.isInteger(num) ? num.toLocaleString('en-US') : num.toFixed(2));
  }

  function normalizeSlugFromHref(href, prefix) {
    if (!href) return '';
    var clean = href.split('#')[0].split('?')[0].replace(/^\.\//, '').replace(/^\/+/, '').replace(/\.html$/i, '');
    if (clean.indexOf(prefix) === 0) {
      return clean.slice(prefix.length).replace(/\/+$/, '').toLowerCase();
    }
    return '';
  }

  function getImageSrc(item) {
    if (item && item.featuredImage && item.featuredImage.secureUrl) return item.featuredImage.secureUrl;
    if (item && item.coverImageUrl) return String(item.coverImageUrl).replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
    if (item && item.heroImage) return String(item.heroImage).replace(/^(\.\.\/)+/, '');
    var heroGallery = item && item.sectionsData && item.sectionsData.hero && item.sectionsData.hero.galleryUrls;
    if (Array.isArray(heroGallery) && heroGallery[0] && heroGallery[0].src) {
      return String(heroGallery[0].src).replace(/^(\.\.\/)+/, '');
    }
    return 'images/hero-himalayas.jpg';
  }

  function mapRegionKey(regionSlug) {
    var s = String(regionSlug || '').toLowerCase();
    if (s.indexOf('everest') !== -1) return 'everest';
    if (s.indexOf('annapurna') !== -1) return 'annapurna';
    if (s.indexOf('langtang') !== -1) return 'langtang';
    if (s.indexOf('manaslu') !== -1) return 'manaslu';
    if (s.indexOf('mustang') !== -1) return 'mustang';
    if (s.indexOf('dolpo') !== -1) return 'dolpo';
    if (s.indexOf('kanchenjunga') !== -1) return 'kanchenjunga';
    if (s.indexOf('makalu') !== -1) return 'makalu';
    return 'other';
  }

  function mapDurationKey(days) {
    var d = Number(days) || 0;
    if (d <= 7) return 'short';
    if (d <= 12) return 'medium';
    return 'long';
  }

  function mapDifficultyKey(diff) {
    var s = String(diff || 'moderate').toLowerCase();
    if (s.indexOf('easy') !== -1) return 'easy';
    if (s.indexOf('strenuous') !== -1) return 'strenuous';
    if (s.indexOf('challenging') !== -1) return 'challenging';
    return 'moderate';
  }

  function buildTripCardHtml(item, hrefPrefix, isTour) {
    var url = hrefPrefix + esc(item.slug);
    var img = esc(getImageSrc(item));
    var title = esc(item.title);
    var days = Number(item.durationDays) || 0;
    var daysLabel = days ? days + ' Days' : 'Custom';
    var priceLabel = formatPrice(item.currency, item.priceAmount);
    var regionName = (item.region && item.region.name) || (isTour ? 'Nepal Tour' : 'Nepal Himalaya');
    var diffRaw = String(item.difficulty || item.category || 'Moderate').replace(/_/g, ' ');
    var diffLabel = diffRaw.charAt(0).toUpperCase() + diffRaw.slice(1).toLowerCase();
    var shortDesc = esc(item.shortDescription || item.title || '');
    var dataAttrs = isTour
      ? 'class="trip-card" data-cms-synced="true"'
      : 'class="trip-card trek-item" data-cms-synced="true" data-region="' +
        esc(mapRegionKey(item.region && item.region.slug)) +
        '" data-duration="' +
        esc(mapDurationKey(days)) +
        '" data-difficulty="' +
        esc(mapDifficultyKey(item.difficulty)) +
        '"';

    return (
      '<article ' + dataAttrs + '>' +
      '<img class="trip-card-bg" src="' + img + '" alt="' + title + '" loading="lazy">' +
      '<div class="trip-card-scrim" aria-hidden="true"></div>' +
      '<div class="trip-card-top">' +
      '<span class="trip-card-pill-light">' + esc(daysLabel) + '</span>' +
      '</div>' +
      '<div class="trip-card-drawer" aria-hidden="true">' +
      '<div class="drawer-header"><span class="drawer-title">' + title + '</span></div>' +
      '<p class="drawer-summary" style="font-size:0.86rem;line-height:1.5;color:#e2e8f0;">' + shortDesc.slice(0, 180) + '</p>' +
      '<a href="' + url + '" class="drawer-itinerary-btn">View Full Details →</a>' +
      '</div>' +
      '<div class="trip-card-body">' +
      '<div class="trip-card-subregion">' + esc(regionName) + ' · ' + esc(diffLabel) + '</div>' +
      '<h3 class="trip-card-title"><a href="' + url + '" style="color:inherit;text-decoration:none;">' + title + '</a></h3>' +
      '<div class="trip-card-footer">' +
      '<div class="trip-card-price">' + (priceLabel ? 'From <strong>' + esc(priceLabel) + '</strong>' : '') + '</div>' +
      '<a href="' + url + '" class="trip-card-cta">Explore</a>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function buildBlogCardHtml(post) {
    var url = 'blog/' + esc(post.slug);
    var img = esc(getImageSrc(post));
    var category = esc((post.category && post.category.name) || 'Travel Guide');
    var title = esc(post.title);
    var excerpt = esc(post.excerpt || '');
    return (
      '<div class="card" data-cms-synced="true">' +
      '<div style="height: 180px; overflow: hidden;">' +
      '<img src="' + img + '" alt="' + title + '" style="width:100%; height:100%; object-fit:cover;">' +
      '</div>' +
      '<div style="padding: 24px;">' +
      '<span style="font-size: 0.8rem; color: var(--color-copper-orange); font-weight: 700; text-transform: uppercase;">' + category + '</span>' +
      '<h3 style="font-size: 1.2rem; margin: 6px 0 10px 0;">' + title + '</h3>' +
      (excerpt ? '<p style="font-size: 0.88rem; color: var(--color-neutral-600); margin-bottom: 16px;">' + excerpt + '</p>' : '') +
      '<a href="' + url + '" style="color: var(--color-copper-orange); font-weight: 700; font-size: 0.9rem;">Read Guide →</a>' +
      '</div>' +
      '</div>'
    );
  }

  async function syncTreks() {
    var container = document.getElementById('treks-container');
    if (!container || !window.NhtApi) return;

    var existing = new Set();
    container.querySelectorAll('a[href]').forEach(function (a) {
      var slug = normalizeSlugFromHref(a.getAttribute('href'), 'treks/');
      if (slug) existing.add(slug);
    });

    var res = await window.NhtApi.getTreks({ limit: 100, summary: 'true' });
    var items = (res && res.data) || [];
    var added = 0;

    items.forEach(function (item) {
      var slug = String(item.slug || '').toLowerCase();
      if (!slug || existing.has(slug)) return;
      container.insertAdjacentHTML('beforeend', buildTripCardHtml(item, 'treks/', false));
      existing.add(slug);
      added += 1;
    });

    if (added > 0) {
      var heading = document.getElementById('treks-count-heading');
      if (heading) {
        var total = container.querySelectorAll('.trek-item').length;
        heading.textContent = 'Showing All Available Treks (' + total + ')';
      }
    }
  }

  async function syncTours() {
    var container = document.getElementById('tours-container');
    if (!container || !window.NhtApi) return;

    var existing = new Set();
    container.querySelectorAll('a[href]').forEach(function (a) {
      var slug = normalizeSlugFromHref(a.getAttribute('href'), 'tour/');
      if (slug) existing.add(slug);
    });

    var res = await window.NhtApi.getTours({ limit: 100 });
    var items = (res && res.data) || [];
    items.forEach(function (item) {
      var slug = String(item.slug || '').toLowerCase();
      if (!slug || existing.has(slug)) return;
      container.insertAdjacentHTML('beforeend', buildTripCardHtml(item, 'tour/', true));
      existing.add(slug);
    });
  }

  async function syncBlogs() {
    var container = document.getElementById('blogs-container');
    if (!container || !window.NhtApi) return;

    var existing = new Set();
    document.querySelectorAll('a[href]').forEach(function (a) {
      var slug = normalizeSlugFromHref(a.getAttribute('href'), 'blog/');
      if (slug) existing.add(slug);
    });

    var res = await window.NhtApi.getBlogs({ limit: 100 });
    var items = (res && res.data) || [];
    items.forEach(function (item) {
      if (!item || item.postType === 'news') return;
      var slug = String(item.slug || '').toLowerCase();
      if (!slug || existing.has(slug)) return;
      container.insertAdjacentHTML('beforeend', buildBlogCardHtml(item));
      existing.add(slug);
    });
  }

  function normText(val) {
    return String(val || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function getInitials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'TR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function detectReviewRegion(item) {
    var regSlug = item && item.trekkingPackage && item.trekkingPackage.region && item.trekkingPackage.region.slug;
    if (regSlug) {
      var key = mapRegionKey(regSlug);
      if (key === 'everest' || key === 'annapurna' || key === 'manaslu' || key === 'langtang' || key === 'mustang') {
        return key;
      }
      return 'remote';
    }
    var hay = String((item && (item.tripTaken || item.title || item.content)) || '').toLowerCase();
    if (hay.indexOf('everest') !== -1 || hay.indexOf('ebc') !== -1 || hay.indexOf('gokyo') !== -1) return 'everest';
    if (hay.indexOf('annapurna') !== -1 || hay.indexOf('poon hill') !== -1 || hay.indexOf('mardi') !== -1) return 'annapurna';
    if (hay.indexOf('manaslu') !== -1 || hay.indexOf('tsum') !== -1) return 'manaslu';
    if (hay.indexOf('langtang') !== -1 || hay.indexOf('gosaikunda') !== -1) return 'langtang';
    if (hay.indexOf('mustang') !== -1) return 'mustang';
    return 'remote';
  }

  function normalizePlatform(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (s.indexOf('tripadvisor') !== -1) return 'tripadvisor';
    if (s.indexOf('trustpilot') !== -1) return 'trustpilot';
    if (s.indexOf('facebook') !== -1) return 'facebook';
    if (s.indexOf('google') !== -1) return 'google';
    return 'google';
  }

  function formatReviewDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  var HOMEPAGE_STAR_SVG =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.09l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.2z"/></svg>';

  function buildHomepageReviewCardHtml(item, platform) {
    var rating = Math.min(5, Math.max(1, Number(item.rating) || 5));
    var starsHtml = Array(rating + 1).join(HOMEPAGE_STAR_SVG);
    var logoHtml =
      platform === 'tripadvisor'
        ? '<img src="images/recommended/tripadvisor_official.svg" alt="Tripadvisor" class="nht-review-platform-logo nht-logo-tripadvisor" width="118" height="25" loading="lazy" decoding="async">'
        : platform === 'trustpilot'
          ? '<img src="images/recommended/trustpilot_official.svg" alt="Trustpilot" class="nht-review-platform-logo nht-logo-trustpilot" width="100" height="25" loading="lazy" decoding="async">'
          : '<img src="images/recommended/google_icon_official.svg" alt="Google" class="nht-review-platform-logo nht-logo-google" width="26" height="26" loading="lazy" decoding="async">';

    var platformLabel =
      platform === 'tripadvisor' ? 'Tripadvisor' : platform === 'trustpilot' ? 'Trustpilot' : 'Google';
    var metaDetail = item.authorCountry || formatReviewDate(item.reviewedAt) || 'Verified';
    var avatarHtml =
      item.authorAvatar && item.authorAvatar.secureUrl
        ? '<img src="' + esc(item.authorAvatar.secureUrl) + '" alt="' + esc(item.authorName) + '" class="nht-reviewer-avatar" style="object-fit:cover;" loading="lazy">'
        : '<span class="nht-reviewer-avatar" aria-hidden="true">' + esc(getInitials(item.authorName)) + '</span>';

    return (
      '<article class="nht-review-card" data-cms-synced="true">' +
      '<div class="nht-review-card-top">' +
      '<div class="nht-review-stars" aria-label="' + rating + ' out of 5 stars">' + starsHtml + '</div>' +
      logoHtml +
      '</div>' +
      '<h3 class="nht-review-title">' + esc(item.title || item.tripTaken || 'Verified Trekker Review') + '</h3>' +
      '<p class="nht-review-text">' + esc(item.content) + '</p>' +
      '<button type="button" class="nht-read-more-btn" aria-expanded="false">Read more</button>' +
      '<div class="nht-review-footer">' +
      '<div class="nht-reviewer-left">' +
      avatarHtml +
      '<div class="nht-reviewer-meta">' +
      '<strong class="nht-reviewer-name">' + esc(item.authorName) + '</strong>' +
      '<span class="nht-reviewer-date">' + esc(platformLabel + ' • ' + metaDetail) + '</span>' +
      '</div>' +
      '</div>' +
      '<span class="nht-verified-pill">Verified trekker</span>' +
      '</div>' +
      '</article>'
    );
  }

  function buildStandaloneReviewCardHtml(item) {
    var region = detectReviewRegion(item);
    var platform = normalizePlatform(item.sourcePlatform);
    var platformLabel =
      platform === 'tripadvisor'
        ? 'TripAdvisor'
        : platform === 'trustpilot'
          ? 'Trustpilot'
          : platform === 'facebook'
            ? 'Facebook'
            : 'Google Reviews';
    var rating = Math.min(5, Math.max(1, Number(item.rating) || 5));
    var starsText = Array(rating + 1).join('&#9733;');
    var dateText = formatReviewDate(item.reviewedAt);
    var subMeta = [item.tripTaken || (item.trekkingPackage && item.trekkingPackage.title), item.authorCountry, dateText]
      .filter(Boolean)
      .join(' • ');
    var avatarHtml =
      item.authorAvatar && item.authorAvatar.secureUrl
        ? '<img src="' + esc(item.authorAvatar.secureUrl) + '" alt="' + esc(item.authorName) + '" class="review-avatar-circle" style="object-fit:cover;">'
        : '<div class="review-avatar-circle">' + esc(getInitials(item.authorName)) + '</div>';
    var trekLinkHtml =
      item.trekkingPackage && item.trekkingPackage.slug
        ? '<div class="review-tags-row"><a href="treks/' + esc(item.trekkingPackage.slug) + '" class="review-trek-link-pill">' + esc(item.trekkingPackage.title) + ' ↗</a></div>'
        : item.tourPackage && item.tourPackage.slug
          ? '<div class="review-tags-row"><a href="tour/' + esc(item.tourPackage.slug) + '" class="review-trek-link-pill">' + esc(item.tourPackage.title) + ' ↗</a></div>'
          : item.tripTaken
            ? '<div class="review-tags-row"><span class="review-trek-link-pill">' + esc(item.tripTaken) + '</span></div>'
            : '';

    return (
      '<div class="review-card-standalone" data-region="' + esc(region) + '" data-cms-synced="true">' +
      '<div>' +
      '<div class="review-card-top-bar">' +
      '<span class="verified-shield-badge">' +
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' +
      ' Verified Trekker</span>' +
      '<span class="review-source-tag">' + esc(platformLabel) + ' <span class="stars-gold" aria-label="' + rating + ' stars">' + starsText + '</span></span>' +
      '</div>' +
      '<div class="review-user-header">' +
      avatarHtml +
      '<div>' +
      '<strong style="color: #0F172A; font-size: 1.05rem; display: block;">' + esc(item.authorName) + '</strong>' +
      (subMeta ? '<span style="font-size: 0.82rem; color: #64748B;">' + esc(subMeta) + '</span>' : '') +
      '</div>' +
      '</div>' +
      trekLinkHtml +
      (item.title ? '<h4 style="font-size: 1.12rem; color: #0F172A; margin: 12px 0 6px 0;">&ldquo;' + esc(item.title) + '&rdquo;</h4>' : '') +
      '<p style="color: #475569; font-size: 0.94rem; line-height: 1.6;">&ldquo;' + esc(item.content) + '&rdquo;</p>' +
      '</div>' +
      '<div style="margin-top: 16px; padding-top: 14px; border-top: 1px dashed #E2E8F0; display: flex; justify-content: space-between; align-items: center;">' +
      '<span style="font-size: 0.8rem; color: #94A3B8;">Verified CMS Review</span>' +
      '<button type="button" class="review-helpful-btn">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>' +
      ' <span>Helpful</span> <span class="vote-count">1</span>' +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  function buildFaqAccordionItemHtml(item) {
    return (
      '<div class="faq-accordion-item" data-cms-synced="true">' +
      '<h3 class="faq-accordion-heading">' +
      '<button type="button" class="faq-accordion-header" aria-expanded="false">' +
      '<span class="faq-header-left">' +
      '<span class="faq-icon-bubble" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>' +
      '<span class="faq-question-title">' + esc(item.question) + '</span>' +
      '</span>' +
      '<span class="faq-chevron" aria-hidden="true">▼</span>' +
      '</button>' +
      '</h3>' +
      '<div class="faq-accordion-body"><p>' + esc(item.answer) + '</p></div>' +
      '</div>'
    );
  }

  async function syncHomepageTestimonials() {
    var section = document.getElementById('reviews-section');
    if (!section || !window.NhtApi) return;

    var existing = new Set();
    section.querySelectorAll('.nht-review-card').forEach(function (card) {
      var name = normText((card.querySelector('.nht-reviewer-name') || {}).textContent);
      if (name) existing.add(name);
    });

    var res = await window.NhtApi.getTestimonials({ limit: 50, featured: 'true' });
    var items = (res && res.data) || [];
    var added = 0;

    items.forEach(function (item) {
      var nameKey = normText(item.authorName);
      if (!nameKey || existing.has(nameKey)) return;
      var platform = normalizePlatform(item.sourcePlatform);
      if (platform !== 'google' && platform !== 'tripadvisor' && platform !== 'trustpilot') {
        platform = 'google';
      }
      var track = section.querySelector(
        '.platform-reviews-content[data-platform="' + platform + '"] .review-cards-track'
      );
      if (!track) return;
      track.insertAdjacentHTML('beforeend', buildHomepageReviewCardHtml(item, platform));
      existing.add(nameKey);
      added += 1;
    });

    if (added > 0) {
      window.dispatchEvent(new Event('resize'));
    }
  }

  async function syncReviewsPageTestimonials() {
    var grid = document.getElementById('reviews-grid-container');
    if (!grid || !window.NhtApi) return;

    var existing = new Set();
    grid.querySelectorAll('.review-card-standalone').forEach(function (card) {
      var strong = card.querySelector('.review-user-header strong');
      var name = normText(strong ? strong.textContent : '');
      if (name) existing.add(name);
    });

    var res = await window.NhtApi.getTestimonials({ limit: 100 });
    var items = (res && res.data) || [];
    var added = 0;

    items.forEach(function (item) {
      var nameKey = normText(item.authorName);
      if (!nameKey || existing.has(nameKey)) return;
      grid.insertAdjacentHTML('beforeend', buildStandaloneReviewCardHtml(item));
      existing.add(nameKey);
      added += 1;
    });

    if (added > 0 && typeof window.NhtRefreshReviewsFilter === 'function') {
      window.NhtRefreshReviewsFilter();
    }
  }

  async function syncGlobalFaqs() {
    var homepageFaq = document.getElementById('faq');
    var reviewsFaqContainer = document.getElementById('reviews-grid-container')
      ? document.querySelector('main .faq-frame-container')
      : null;
    if ((!homepageFaq && !reviewsFaqContainer) || !window.NhtApi) return;

    var res = await window.NhtApi.getFaqs({ scope: 'global' });
    var items = (res && res.data) || [];
    var added = 0;

    if (homepageFaq) {
      var existingHome = new Set();
      homepageFaq.querySelectorAll('.faq-question-title').forEach(function (el) {
        var q = normText(el.textContent);
        if (q) existingHome.add(q);
      });

      items.forEach(function (item) {
        var qKey = normText(item.question);
        if (!qKey || existingHome.has(qKey)) return;
        var cat = String(item.category || 'safety').toLowerCase();
        var panel = homepageFaq.querySelector('#faq-cat-' + cat);
        if (!panel) return;
        panel.insertAdjacentHTML('beforeend', buildFaqAccordionItemHtml(item));
        existingHome.add(qKey);
        added += 1;
      });
    }

    if (reviewsFaqContainer) {
      var existingRev = new Set();
      reviewsFaqContainer.querySelectorAll('.faq-question-title').forEach(function (el) {
        var q = normText(el.textContent);
        if (q) existingRev.add(q);
      });

      items.forEach(function (item) {
        if (String(item.category || '').toLowerCase() !== 'reviews') return;
        var qKey = normText(item.question);
        if (!qKey || existingRev.has(qKey)) return;
        reviewsFaqContainer.insertAdjacentHTML('beforeend', buildFaqAccordionItemHtml(item));
        existingRev.add(qKey);
        added += 1;
      });
    }

    if (added > 0 && typeof window.NhtInitFaqAccordion === 'function') {
      window.NhtInitFaqAccordion();
    }
  }

  function run() {
    if (document.getElementById('treks-container')) {
      syncTreks().catch(function () {});
    }
    if (document.getElementById('tours-container')) {
      syncTours().catch(function () {});
    }
    if (document.getElementById('blogs-container')) {
      syncBlogs().catch(function () {});
    }
    if (document.getElementById('reviews-section')) {
      syncHomepageTestimonials().catch(function () {});
    }
    if (document.getElementById('reviews-grid-container')) {
      syncReviewsPageTestimonials().catch(function () {});
    }
    if (document.getElementById('faq') || document.getElementById('reviews-grid-container')) {
      syncGlobalFaqs().catch(function () {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
