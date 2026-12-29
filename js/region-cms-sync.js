/**
 * Live CMS hydrator for regional hub pages (e.g. /everest-region-treks).
 * Non-destructive: if the API is unreachable or the region has no saved sectionsData,
 * the handcrafted static HTML remains 100% untouched.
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

  function resolveSlug() {
    var attr = document.body && document.body.getAttribute('data-region-slug');
    if (attr && attr.trim()) return attr.trim();
    var p = (window.location.pathname || '').replace(/^\/+|\/+$/g, '').replace(/\.html$/i, '');
    return p || '';
  }

  function resolveAsset(src, fallback) {
    var val = String(src || '').trim();
    if (!val) return fallback || '';
    if (/^(https?:)?\/\//i.test(val) || val.startsWith('/') || val.startsWith('data:')) return val;
    return val.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  }

  var STAR_SVG =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

  function comparisonIconSvg(icon) {
    switch (icon) {
      case 'waves':
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>';
      case 'peaks':
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20 7 9l4 7 4-9 7 13H2z"/></svg>';
      case 'snowflake':
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>';
      case 'clock':
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
      case 'gem':
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>';
      case 'map':
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></svg>';
      case 'flag':
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>';
      default:
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>';
    }
  }

  function challengeBarsSvg(levelRaw) {
    var level = Math.min(4, Math.max(1, Number(levelRaw) || 2));
    var colors = { 1: '#059669', 2: '#D97706', 3: '#EA580C', 4: '#DC2626' };
    var active = colors[level] || '#D97706';
    var rects = [
      [1, 12, 6],
      [6, 9, 9],
      [11, 6, 12],
      [16, 2, 16],
    ];
    return (
      '<svg class="compare-level-icon" viewBox="0 0 20 20" aria-hidden="true">' +
      rects
        .map(function (r, i) {
          return '<rect x="' + r[0] + '" y="' + r[1] + '" width="3" height="' + r[2] + '" rx="1" fill="' + (i < level ? active : '#CBD5E1') + '"/>';
        })
        .join('') +
      '</svg>'
    );
  }

  function logisticsIconSvg(icon) {
    switch (icon) {
      case 'lodge':
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
      case 'flight':
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>';
      case 'peak':
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>';
      case 'compass':
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
      case 'shield':
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';
      default:
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/></svg>';
    }
  }

  function trustIconSvg(icon) {
    switch (icon) {
      case 'safe':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';
      case 'emergency':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" x2="9.17" y1="4.93" y2="9.17"/><line x1="14.83" x2="19.07" y1="14.83" y2="19.07"/><line x1="14.83" x2="19.07" y1="9.17" y2="4.93"/><line x1="4.93" x2="9.17" y1="19.07" y2="14.83"/></svg>';
      case 'authentic':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
      default:
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>';
    }
  }

  function bindFaqContainer(container) {
    if (!container) return;
    container.querySelectorAll('.faq-accordion-header').forEach(function (header) {
      if (header.dataset.faqBound === '1') return;
      header.dataset.faqBound = '1';
      header.addEventListener('click', function (e) {
        e.preventDefault();
        var item = header.closest('.faq-accordion-item');
        if (!item) return;
        var isOpen = item.classList.contains('active') || item.classList.contains('open');
        container.querySelectorAll('.faq-accordion-item').forEach(function (sib) {
          sib.classList.remove('active', 'open');
          var h = sib.querySelector('.faq-accordion-header');
          if (h) h.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('active');
          header.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  function toggleSection(el, visible) {
    if (!el) return;
    el.style.display = visible === false ? 'none' : '';
  }

  function hydrateRegion(region) {
    var s = region && region.sectionsData;
    if (!s || typeof s !== 'object') return;

    if (region.seo && region.seo.metaTitle) {
      document.title = region.seo.metaTitle;
    }
    if (region.seo && region.seo.metaDescription) {
      var descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute('content', region.seo.metaDescription);
    }

    // 1. Hero
    var heroEl = document.querySelector('.region-hero');
    if (heroEl && s.hero) {
      var bg = resolveAsset((region.featuredImage && region.featuredImage.secureUrl) || s.hero.backgroundImageUrl, '');
      if (bg) heroEl.style.setProperty('--region-hero-image', "url('" + bg.replace(/'/g, "\\'") + "')");
      var h1 = heroEl.querySelector('.region-hero-title');
      if (h1 && s.hero.title) h1.textContent = s.hero.title;
      var desc = heroEl.querySelector('.region-hero-desc');
      if (desc && s.hero.description) desc.textContent = s.hero.description;
      var actions = heroEl.querySelector('.region-hero-actions');
      if (actions) {
        var primaryHtml = s.hero.primaryCtaLabel
          ? '<a href="' + esc(s.hero.primaryCtaHref || '#best-treks') + '" class="btn btn-primary">' + esc(s.hero.primaryCtaLabel) + '</a>'
          : '';
        var secondaryHtml = '';
        if (s.hero.secondaryCtaLabel) {
          secondaryHtml = s.hero.secondaryCtaHref
            ? '<a href="' + esc(s.hero.secondaryCtaHref) + '" class="btn btn-hero-ghost">' + esc(s.hero.secondaryCtaLabel) + '</a>'
            : '<button type="button" class="btn btn-hero-ghost open-inquiry-btn"' +
              (s.hero.secondaryCtaInquiryTitle ? ' data-trek-title="' + esc(s.hero.secondaryCtaInquiryTitle) + '"' : '') +
              '>' + esc(s.hero.secondaryCtaLabel) + '</button>';
        }
        if (primaryHtml || secondaryHtml) actions.innerHTML = primaryHtml + secondaryHtml;
      }
    }

    // 2. Best Treks
    var bestEl = document.getElementById('best-treks');
    if (bestEl && s.bestTreks) {
      toggleSection(bestEl, s.bestTreks.visible !== false);
      var bTitle = bestEl.querySelector('.region-section-title');
      if (bTitle && s.bestTreks.heading) bTitle.textContent = s.bestTreks.heading;
      var bSub = bestEl.querySelector('.region-section-subtitle');
      if (bSub && s.bestTreks.subtitle !== undefined) bSub.textContent = s.bestTreks.subtitle;
      var grid = bestEl.querySelector('.region-trip-grid');
      if (grid && Array.isArray(s.bestTreks.cards) && s.bestTreks.cards.length > 0) {
        grid.innerHTML = s.bestTreks.cards
          .map(function (c) {
            var stars = Math.min(5, Math.max(1, Number(c.starCount) || 5));
            var stats = [];
            if (c.maxAltitude) stats.push('<span>Max: <strong>' + esc(c.maxAltitude) + '</strong></span>');
            else stats.push('<span>Location: <strong>' + esc(c.subregionLabel || region.name) + '</strong></span>');
            if (c.difficultyLabel) stats.push('<span>Level: <strong>' + esc(c.difficultyLabel) + '</strong></span>');
            if (c.durationLabel) stats.push('<span>Duration: <strong>' + esc(c.durationLabel) + '</strong></span>');
            var tags = Array.isArray(c.tags) ? c.tags : [];
            return (
              '<article class="trip-card">' +
              '<img class="trip-card-bg" src="' + esc(resolveAsset(c.imageSrc, 'images/hero-himalayas.jpg')) + '" alt="' + esc(c.imageAlt || c.title) + '" loading="lazy">' +
              '<div class="trip-card-scrim" aria-hidden="true"></div>' +
              '<div class="trip-card-top">' +
              (c.durationLabel
                ? '<span class="trip-card-pill-light"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>' + esc(c.durationLabel) + '</span></span>'
                : '') +
              '</div>' +
              '<div class="trip-card-drawer" aria-hidden="true">' +
              '<div class="drawer-content-stack">' +
              '<div class="drawer-header"><div><div class="drawer-title">' + esc(c.title) + '</div><div class="drawer-sub">' + esc(c.subregionLabel || region.name) + '</div></div>' +
              '<button type="button" class="drawer-close-btn" aria-label="Close trip details"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>' +
              (tags.length ? '<div class="drawer-tags">' + tags.map(function (t) { return '<span class="drawer-tag-pill">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
              '<div class="drawer-stats">' + stats.join('<span>•</span>') + '</div>' +
              (c.summary ? '<p class="drawer-summary">' + esc(c.summary) + '</p>' : '') +
              '</div>' +
              '<div class="drawer-footer-row"><span class="drawer-trust-note">' + esc(c.trustNote || '✓ Licensed Local Operator') + '</span><a href="' + esc(c.url || '#') + '" class="drawer-itinerary-link">' + esc(c.itineraryLinkLabel || 'View Itinerary →') + '</a></div>' +
              '</div>' +
              '<div class="trip-card-body">' +
              '<div class="trip-card-subregion"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span>' + esc(c.subregionLabel || region.name) + '</span></div>' +
              '<h3 class="trip-card-title"><a href="' + esc(c.url || '#') + '" class="card-link-title">' + esc(c.title) + '</a></h3>' +
              '<div class="trip-card-rating"><span class="trip-stars">' + Array(stars + 1).join(STAR_SVG) + '</span><span>' + esc(c.ratingText || '5.0 · Verified') + '</span></div>' +
              '<button type="button" class="trip-details-trigger" aria-expanded="false"><span class="trigger-label">' + esc(c.detailsTriggerLabel || 'Trip highlights & details') + '</span><span class="trip-plus-circle"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span></button>' +
              '<div class="trip-card-footer"><div class="trip-price-wrap"><span class="trip-price-label">' + esc(c.priceLabel || 'Starting from') + '</span><span class="trip-price-value">' + esc(c.priceText || '') + '</span></div>' +
              '<button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="' + esc(c.inquiryTitle || c.title) + '">' + esc(c.ctaLabel || 'Inquire Now') + '</button></div>' +
              '</div></article>'
            );
          })
          .join('');
      }
    }

    // 3. Compare Table
    var compareEl = document.querySelector('section[id^="compare-"]');
    if (compareEl && s.comparison) {
      toggleSection(compareEl, s.comparison.visible !== false);
      var cTitle = compareEl.querySelector('.region-section-title');
      if (cTitle && s.comparison.heading) cTitle.textContent = s.comparison.heading;
      var cSub = compareEl.querySelector('.region-section-subtitle');
      if (cSub && s.comparison.subtitle !== undefined) cSub.textContent = s.comparison.subtitle;
      if (s.comparison.columns) {
        var thSpans = compareEl.querySelectorAll('thead th .compare-th-inner > span');
        var colVals = [
          s.comparison.columns.trek,
          s.comparison.columns.experience,
          s.comparison.columns.challenge,
          s.comparison.columns.highlights,
        ];
        thSpans.forEach(function (sp, idx) {
          if (colVals[idx]) sp.textContent = colVals[idx];
        });
      }
      var tbody = compareEl.querySelector('tbody');
      if (tbody && Array.isArray(s.comparison.rows) && s.comparison.rows.length > 0) {
        tbody.innerHTML = s.comparison.rows
          .map(function (r) {
            var nameHtml = r.trekUrl
              ? '<a href="' + esc(r.trekUrl) + '" style="color:inherit;text-decoration:none;"><strong>' + esc(r.trekName) + '</strong></a>'
              : '<strong>' + esc(r.trekName) + '</strong>';
            return (
              '<tr>' +
              '<td><div class="compare-trek-cell"><span class="compare-trek-icon" aria-hidden="true">' + comparisonIconSvg(r.icon) + '</span>' + nameHtml + '</div></td>' +
              '<td>' + esc(r.experience || '') + '</td>' +
              '<td><span class="compare-challenge-cell">' + challengeBarsSvg(r.challengeLevel) + '<span>' + esc(r.challengeLabel || '') + '</span></span></td>' +
              '<td>' + esc(r.highlights || '') + '</td>' +
              '</tr>'
            );
          })
          .join('');
      }
    }

    // 4. Choose by Experience
    var expGrid = document.querySelector('.experience-grid');
    var expSection = expGrid ? expGrid.closest('section') : null;
    if (expSection && s.experiences) {
      toggleSection(expSection, s.experiences.visible !== false);
      var eTitle = expSection.querySelector('.region-section-title');
      if (eTitle && s.experiences.heading) eTitle.textContent = s.experiences.heading;
      var eSub = expSection.querySelector('.region-section-subtitle');
      if (eSub && s.experiences.subtitle !== undefined) eSub.textContent = s.experiences.subtitle;
      if (expGrid && Array.isArray(s.experiences.cards) && s.experiences.cards.length > 0) {
        expGrid.innerHTML = s.experiences.cards
          .map(function (c) {
            return (
              '<div class="experience-card">' +
              '<img src="' + esc(resolveAsset(c.imageSrc, 'images/gallery-bridge.jpg')) + '" alt="' + esc(c.imageAlt || c.title) + '" class="experience-img" loading="lazy" decoding="async" width="600" height="360">' +
              '<div class="experience-body"><div><h3 class="experience-title">' + esc(c.title) + '</h3><p class="experience-desc">' + esc(c.description || '') + '</p></div>' +
              (c.linkUrl ? '<a href="' + esc(c.linkUrl) + '" class="region-text-link">' + esc(c.linkLabel || 'View Treks →') + '</a>' : '') +
              '</div></div>'
            );
          })
          .join('');
      }
    }

    // 5. 3-Column Region Guide
    var guideGrid = document.querySelector('.region-guide-grid');
    var guideSection = guideGrid ? guideGrid.closest('section') : null;
    if (guideSection && s.guide) {
      toggleSection(guideSection, s.guide.visible !== false);
      var guideCards = guideGrid.querySelectorAll('.region-guide-card');
      if (guideCards[0] && Array.isArray(s.guide.whyItems) && s.guide.whyItems.length > 0) {
        guideCards[0].innerHTML =
          '<div><h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span> <span>' +
          esc(s.guide.whyHeading || 'Why Trek Here?') +
          '</span></h3><ul class="region-checklist">' +
          s.guide.whyItems
            .map(function (item) {
              return '<li><span class="region-check-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span> <span>' + esc(item) + '</span></li>';
            })
            .join('') +
          '</ul></div>' +
          (s.guide.whyLinkLabel && s.guide.whyLinkUrl
            ? '<div><a href="' + esc(s.guide.whyLinkUrl) + '" class="region-text-link">' + esc(s.guide.whyLinkLabel) + '</a></div>'
            : '');
      }
      if (guideCards[1] && Array.isArray(s.guide.seasons) && s.guide.seasons.length > 0) {
        guideCards[1].innerHTML =
          '<div><h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg></span> <span>' +
          esc(s.guide.seasonsHeading || 'Best Time to Trek') +
          '</span></h3><div class="region-season-list">' +
          s.guide.seasons
            .map(function (row) {
              var tone = row.badgeTone === 'good' || row.badgeTone === 'rainy' ? row.badgeTone : 'excellent';
              return '<div class="region-season-row"><div><strong>' + esc(row.label) + '</strong><br><span class="region-season-note">' + esc(row.note || '') + '</span></div><span class="season-badge badge-' + tone + '">' + esc(row.badgeText || '') + '</span></div>';
            })
            .join('') +
          '</div></div>' +
          (s.guide.seasonsLinkLabel && s.guide.seasonsLinkUrl
            ? '<div><a href="' + esc(s.guide.seasonsLinkUrl) + '" class="region-text-link">' + esc(s.guide.seasonsLinkLabel) + '</a></div>'
            : '');
      }
      if (guideCards[2] && Array.isArray(s.guide.altitudeItems) && s.guide.altitudeItems.length > 0) {
        guideCards[2].innerHTML =
          '<div><h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></span> <span>' +
          esc(s.guide.altitudeHeading || 'Altitude & Acclimatization') +
          '</span></h3><ul class="region-checklist">' +
          s.guide.altitudeItems
            .map(function (item) {
              return '<li><span class="region-bullet-dot" aria-hidden="true">•</span> <span>' + esc(item) + '</span></li>';
            })
            .join('') +
          '</ul></div>' +
          (s.guide.altitudeLinkLabel && s.guide.altitudeLinkUrl
            ? '<div><a href="' + esc(s.guide.altitudeLinkUrl) + '" class="region-text-link">' + esc(s.guide.altitudeLinkLabel) + '</a></div>'
            : '');
      }
    }

    // 6. Travel Logistics
    var logGrid = document.querySelector('.region-travel-grid');
    var logSection = logGrid ? logGrid.closest('section') : null;
    if (logSection && s.logistics) {
      toggleSection(logSection, s.logistics.visible !== false);
      var lTitle = logSection.querySelector('.region-section-title');
      if (lTitle && s.logistics.heading) lTitle.textContent = s.logistics.heading;
      var lSub = logSection.querySelector('.region-section-subtitle');
      if (lSub && s.logistics.subtitle !== undefined) lSub.textContent = s.logistics.subtitle;
      if (logGrid && Array.isArray(s.logistics.cards) && s.logistics.cards.length > 0) {
        logGrid.innerHTML = s.logistics.cards
          .map(function (c) {
            var bullets = Array.isArray(c.items) ? c.items.filter(Boolean) : [];
            return (
              '<div class="region-travel-card"><div><h3><span class="region-guide-icon" aria-hidden="true">' +
              logisticsIconSvg(c.icon) +
              '</span><span>' + esc(c.title) + '</span></h3><ul>' +
              bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') +
              '</ul></div>' +
              (c.linkUrl ? '<a href="' + esc(c.linkUrl) + '" class="region-text-link">' + esc(c.linkLabel || 'Learn More →') + '</a>' : '') +
              '</div>'
            );
          })
          .join('');
      }
    }

    // 7. Trust Band
    var trustEl = document.querySelector('.region-trust-band');
    if (trustEl && s.trustBand) {
      toggleSection(trustEl, s.trustBand.visible !== false);
      var tTitle = trustEl.querySelector('.region-trust-title');
      if (tTitle && s.trustBand.title) tTitle.textContent = s.trustBand.title;
      var tDesc = trustEl.querySelector('.region-trust-desc');
      if (tDesc && s.trustBand.description !== undefined) tDesc.textContent = s.trustBand.description;
      var tBtn = trustEl.querySelector('.btn');
      if (tBtn && s.trustBand.ctaLabel) {
        if (s.trustBand.ctaHref) {
          var a = document.createElement('a');
          a.href = s.trustBand.ctaHref;
          a.className = 'btn btn-primary';
          a.textContent = s.trustBand.ctaLabel;
          tBtn.replaceWith(a);
        } else {
          tBtn.textContent = s.trustBand.ctaLabel;
        }
      }
      var pillarsEl = trustEl.querySelector('.region-trust-pillars');
      if (pillarsEl && Array.isArray(s.trustBand.pillars) && s.trustBand.pillars.length > 0) {
        pillarsEl.innerHTML = s.trustBand.pillars
          .map(function (p) {
            return (
              '<div class="region-trust-pillar">' +
              '<span class="trust-pillar-icon" aria-hidden="true">' + trustIconSvg(p.icon) + '</span>' +
              '<div><strong>' + esc(p.title) + '</strong><span>' + esc(p.description || '') + '</span></div>' +
              '</div>'
            );
          })
          .join('');
      }
    }

    // 8. FAQ & Planner Card
    var faqGrid = document.querySelector('.region-faq-grid');
    var faqSection = faqGrid ? faqGrid.closest('section') : null;
    if (faqSection && s.faq) {
      toggleSection(faqSection, s.faq.visible !== false);
      var fTitle = faqSection.querySelector('.region-section-title');
      if (fTitle && s.faq.heading) fTitle.textContent = s.faq.heading;
      var faqFrame = faqSection.querySelector('.faq-frame-container');
      if (faqFrame && Array.isArray(s.faq.items) && s.faq.items.length > 0) {
        faqFrame.innerHTML = s.faq.items
          .map(function (item, idx) {
            return (
              '<div class="faq-accordion-item' + (idx === 0 ? ' active' : '') + '">' +
              '<button type="button" class="faq-accordion-header" aria-expanded="' + (idx === 0 ? 'true' : 'false') + '">' +
              '<span class="faq-header-left"><span class="faq-icon-bubble" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>' +
              '<span class="faq-question-title">' + esc(item.question) + '</span></span>' +
              '<span class="faq-chevron" aria-hidden="true">▼</span></button>' +
              '<div class="faq-accordion-body"><p>' + esc(item.answer) + '</p></div></div>'
            );
          })
          .join('');
        bindFaqContainer(faqFrame);
      }
      var planner = faqSection.querySelector('.region-planner-card');
      if (planner) {
        var pTitle = planner.querySelector('.region-planner-title');
        if (pTitle && s.faq.plannerTitle) pTitle.textContent = s.faq.plannerTitle;
        var pDesc = planner.querySelector('.region-planner-desc');
        if (pDesc && s.faq.plannerDescription !== undefined) pDesc.textContent = s.faq.plannerDescription;
        var pBtn = planner.querySelector('.region-planner-btn');
        if (pBtn && s.faq.plannerCtaLabel) {
          if (s.faq.plannerCtaHref) {
            var pa = document.createElement('a');
            pa.href = s.faq.plannerCtaHref;
            pa.className = 'btn btn-primary region-planner-btn';
            pa.textContent = s.faq.plannerCtaLabel;
            pBtn.replaceWith(pa);
          } else {
            pBtn.textContent = s.faq.plannerCtaLabel;
          }
        }
      }
    }
  }

  async function run() {
    var slug = resolveSlug();
    if (!slug || !window.NhtApi || typeof window.NhtApi.getDestinationBySlug !== 'function') return;
    try {
      var res = await window.NhtApi.getDestinationBySlug(slug);
      var data = res && res.data;
      if (data && data.kind === 'region' && data.sectionsData) {
        hydrateRegion(data);
      }
    } catch (_) {
      // Non-destructive fallback: leave static HTML intact when API is unavailable
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
