/**
 * Dedicated HTML renderer for all 7 structured `/reviews` page sections
 * (`layoutStyle: 'reviews_*'`) used when previewing/rendering `reviews` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const GOLD_STAR_SVG_18 =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

const GOLD_STAR_SVG_16 =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

const GOLD_STAR_SVG_13 =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

const GOOGLE_SVG = (size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.1-6.68-4.93H1.41v3.15C3.39 21.32 7.42 24 12 24z"/><path fill="#FBBC05" d="M5.32 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.41C.51 8.37 0 10.13 0 12s.51 3.63 1.41 5.42l3.91-3.15z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.42 0 3.39 2.68 1.41 6.58l3.91 3.15c.94-2.83 3.57-4.98 6.68-4.98z"/></svg>`;

const FACEBOOK_SVG = (size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`;

function renderPlatformIcon(
  platform: string,
  size: number,
  rootPrefix: string,
  resolveAssetUrl: RenderHelpers['resolveAssetUrl']
): string {
  const p = String(platform || '').toLowerCase();
  if (p.includes('tripadvisor')) {
    return `<img src="${resolveAssetUrl('images/recommended/tripadvisor_icon_official.svg', rootPrefix, '')}" alt="TripAdvisor" width="${size}" height="${size}" style="display:inline-block;object-fit:contain;vertical-align:middle;" loading="lazy" decoding="async">`;
  }
  if (p.includes('trustpilot')) {
    return `<img src="${resolveAssetUrl('images/recommended/trustpilot_icon_official.svg', rootPrefix, '')}" alt="Trustpilot" width="${size}" height="${size}" style="display:inline-block;object-fit:contain;vertical-align:middle;" loading="lazy" decoding="async">`;
  }
  if (p.includes('facebook')) {
    return FACEBOOK_SVG(size);
  }
  return GOOGLE_SVG(size);
}

export function renderReviewsPageStructuredSection(
  section: {
    sectionKey: string;
    blockType: string;
    heading: string | null;
    subheading: string | null;
    contentJson: unknown;
  },
  rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const style = String(data.layoutStyle || data.heroStyle || '');
  if (!style.startsWith('reviews_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'reviews_hero_showcase': {
      const bg = resolveAssetUrl(
        data.backgroundImageUrl || data.imageUrl,
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const starCount = Math.min(5, Math.max(1, Number(data.starCount) || 5));
      const bars = Array.isArray(data.ratingBars)
        ? data.ratingBars
        : [
            { stars: 5, percent: 97 },
            { stars: 4, percent: 3 },
            { stars: 3, percent: 0 },
          ];
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'Browse Trekker Reviews');
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#verified-reviews');
      const secondaryLabel = String(data.secondaryCtaLabel || '');
      const secondaryOpensModal = data.secondaryCtaOpensModal !== false;
      const secondaryUrl = String(data.secondaryCtaUrl || '#leave-review-modal');

      const secondaryBtn = secondaryLabel
        ? secondaryOpensModal
          ? `<button type="button" class="btn open-review-modal-btn" style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.15);color:white;border:1px solid rgba(255,255,255,0.3);padding:14px 28px;font-size:1.05rem;"><span>${escapeHtml(secondaryLabel)}</span></button>`
          : `<a href="${escapeAttr(secondaryUrl)}" class="btn" style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.15);color:white;border:1px solid rgba(255,255,255,0.3);padding:14px 28px;font-size:1.05rem;"><span>${escapeHtml(secondaryLabel)}</span></a>`
        : '';

      return `<section id="${secId}" class="reviews-hero-section reviews-hero-fullscreen" style="background-image: linear-gradient(135deg, rgba(7, 29, 54, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%), url('${escapeAttr(bg)}');">
        <div class="container">
          <div style="max-width: 820px; margin: 0 auto; text-align: center;">
            <h1 class="reviews-hero-title">${escapeHtml(data.title || section.heading || '')}</h1>
            <p class="reviews-hero-desc">${escapeHtml(data.description || section.subheading || '')}</p>
          </div>
          <div class="review-scorecard-grid">
            <div class="scorecard-main-stat">
              <div class="big-rating-number">${escapeHtml(data.overallScore || '5.0')}</div>
              <div>
                <div class="rating-stars-gold" aria-label="${starCount} out of 5 stars">${GOLD_STAR_SVG_18.repeat(starCount)}</div>
                <strong style="color:#FFFFFF;font-size:1.1rem;display:flex;align-items:center;gap:7px;">
                  <span>${escapeHtml(data.verifiedCountLabel || '1,200+ Verified Reviews')}</span>
                </strong>
                <span style="color:#94A3B8;font-size:0.88rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px;">
                  ${
                    data.showPlatformIcons !== false
                      ? `<span style="display:inline-flex;align-items:center;gap:5px;" aria-hidden="true">${renderPlatformIcon('tripadvisor', 16, rootPrefix, resolveAssetUrl)}${GOOGLE_SVG(15)}${renderPlatformIcon('trustpilot', 15, rootPrefix, resolveAssetUrl)}${FACEBOOK_SVG(15)}</span>`
                      : ''
                  }
                  <span>${escapeHtml(data.platformsSummary || '')}</span>
                </span>
              </div>
            </div>
            <div class="rating-breakdown-box">
              ${bars
                .map((b: any) => {
                  const pct = Math.min(100, Math.max(0, Number(b?.percent) || 0));
                  return `<div class="rating-bar-row">
                    <span class="rating-bar-label" style="display:inline-flex;align-items:center;gap:5px;width:42px;">${escapeHtml(b?.stars ?? 5)} ${GOLD_STAR_SVG_13}</span>
                    <div class="rating-bar-bg"><div class="rating-bar-fill" style="width:${pct}%;"></div></div>
                    <span class="rating-bar-percent">${pct}%</span>
                  </div>`;
                })
                .join('')}
            </div>
          </div>
          <div style="display:flex;gap:16px;justify-content:center;margin-top:32px;flex-wrap:wrap;">
            <a href="${escapeAttr(primaryUrl)}" class="btn btn-primary" style="display:inline-flex;align-items:center;gap:8px;padding:14px 28px;font-size:1.05rem;"><span>${escapeHtml(primaryLabel)}</span></a>
            ${secondaryBtn}
          </div>
        </div>
      </section>`;
    }

    case 'reviews_platform_badges': {
      const platforms = Array.isArray(data.platforms) ? data.platforms : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding" style="background:#FFFFFF;">
        <div class="container">
          <div class="text-center" style="margin-bottom:36px;">
            <h2 style="font-size:2.2rem;color:#0F172A;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color:#64748B;max-width:680px;margin:8px auto 0 auto;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="platform-badges-grid">
            ${platforms
              .map((p: any) => {
                const stars = Math.min(5, Math.max(1, Number(p?.ratingStars) || 5));
                return `<div class="platform-badge-card">
                  <div class="platform-logo-icon" style="background:transparent;">${renderPlatformIcon(p?.platform || p?.name, 38, rootPrefix, resolveAssetUrl)}</div>
                  <h3 class="platform-logo-title">${escapeHtml(p?.name || '')}</h3>
                  <div class="platform-stars" aria-label="${stars} out of 5 stars">${GOLD_STAR_SVG_16.repeat(stars)}</div>
                  <strong style="color:${escapeAttr(p?.accentColor || '#059669')};font-size:1.15rem;display:block;">${escapeHtml(p?.ratingLabel || '5.0 / 5.0 Rating')}</strong>
                  <span style="color:#64748B;font-size:0.88rem;display:block;margin-top:2px;">${escapeHtml(p?.subtitle || '')}</span>
                  ${p?.linkUrl ? `<a href="${escapeAttr(p.linkUrl)}" target="_blank" rel="noopener noreferrer" class="platform-link-btn">${escapeHtml(p?.linkLabel || 'Read Reviews ↗')}</a>` : ''}
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'reviews_video_stories': {
      const stories = Array.isArray(data.stories) ? data.stories : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding video-stories-section" aria-labelledby="video-stories-heading">
        <div class="container">
          <div class="video-stories-header text-center">
            <h2 id="video-stories-heading">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p class="video-stories-subtitle">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="video-stories-grid">
            ${stories
              .map((s: any) => {
                const poster = resolveAssetUrl(s?.posterUrl, rootPrefix, '');
                const hasVideo = String(s?.videoSrc || '').trim().length > 0;
                return `<div class="video-story-card" role="button" tabindex="0" data-video-src="${escapeAttr(s?.videoSrc || '')}" data-video-poster="${escapeAttr(poster)}" data-video-title="${escapeAttr(s?.modalTitle || s?.author || '')}" data-video-subtitle="${escapeAttr(s?.modalSubtitle || '')}" data-trek-url="${escapeAttr(s?.trekUrl || 'nepal-trekking-packages')}">
                  ${poster ? `<img src="${escapeAttr(poster)}" alt="${escapeAttr(s?.posterAlt || s?.author || '')}" class="video-story-img" loading="lazy" decoding="async">` : ''}
                  <div class="video-story-overlay">
                    <span class="video-play-btn-circle" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 19 12 7 20 7 4"/></svg></span>
                    <div class="video-story-body">
                      <strong class="video-story-author">${escapeHtml(s?.author || '')}</strong>
                      <p class="video-story-quote">&ldquo;${escapeHtml(s?.quote || '')}&rdquo;</p>
                      <div class="video-story-meta">
                        <span class="video-story-guide"><span>${escapeHtml(s?.guideName || '')}</span></span>
                        <span class="video-story-action"><span>${hasVideo ? 'Watch' : 'Preview'}</span></span>
                      </div>
                    </div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>
      <div id="review-video-modal" class="video-modal-overlay" aria-hidden="true">
        <div class="video-modal-card">
          <button type="button" class="video-modal-close-btn" id="review-video-close-btn" aria-label="Close video modal">&times;</button>
          <div class="video-modal-header">
            <h3 id="review-video-title" style="font-size:1.35rem;color:#0F172A;margin:0 0 4px 0;">Trekker Story</h3>
            <p id="review-video-subtitle" style="font-size:0.9rem;color:#64748B;margin:0;"></p>
          </div>
          <div class="video-modal-player-wrapper" id="review-video-player-container"></div>
        </div>
      </div>`;
    }

    case 'reviews_verified_grid': {
      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      const filterTabs = Array.isArray(data.filterTabs) ? data.filterTabs : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      const countFor = (k: string) =>
        k === 'all' ? reviews.length : reviews.filter((r: any) => String(r?.region || '') === k).length;

      return `<section id="verified-reviews" class="section-padding" style="background:#FFFFFF;">
        <div class="container">
          <div class="text-center" style="margin-bottom:30px;">
            <h2 style="font-size:2.2rem;color:#0F172A;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color:#64748B;max-width:680px;margin:8px auto 0 auto;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="reviews-search-filter-wrapper">
            <div class="review-search-box">
              <span class="search-icon-inside" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
              <input type="text" id="review-search-input" class="review-search-input" placeholder="${escapeAttr(data.searchPlaceholder || 'Search reviews...')}">
            </div>
            <div class="reviews-filter-bar">
              ${filterTabs
                .map(
                  (t: any, i: number) =>
                    `<button type="button" class="filter-pill-btn${i === 0 ? ' active' : ''}" data-region="${escapeAttr(t?.key || 'all')}">${escapeHtml(t?.label || '')} (${countFor(String(t?.key || 'all'))})</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="reviews-grid-standalone" id="reviews-grid-container">
            ${reviews
              .map((r: any) => {
                const stars = '&#9733;'.repeat(Math.min(5, Math.max(1, Number(r?.rating) || 5)));
                const photos = Array.isArray(r?.photos) ? r.photos : [];
                return `<div class="review-card-standalone" data-region="${escapeAttr(r?.region || 'everest')}">
                  <div>
                    <div class="review-card-top-bar">
                      <span class="verified-shield-badge">${escapeHtml(r?.verifiedLabel || 'Verified Trekker')}</span>
                      <span class="review-source-tag">${renderPlatformIcon(r?.sourcePlatform || r?.sourceLabel, 16, rootPrefix, resolveAssetUrl)} ${escapeHtml(r?.sourceLabel || '')} <span class="stars-gold">${stars}</span></span>
                    </div>
                    <div class="review-user-header">
                      <div class="review-avatar-circle" style="background:${escapeAttr(r?.avatarGradient || 'linear-gradient(135deg, #10B981, #059669)')};">${escapeHtml(r?.reviewerInitials || 'NH')}</div>
                      <div>
                        <strong style="color:#0F172A;font-size:1.05rem;display:block;">${escapeHtml(r?.reviewerName || '')}</strong>
                        <span style="font-size:0.82rem;color:#64748B;">${escapeHtml(r?.tripDateMeta || '')}</span>
                      </div>
                    </div>
                    <div class="review-tags-row">
                      ${r?.trekLabel ? `<a href="${escapeAttr(r?.trekUrl || '#')}" class="review-trek-link-pill">${escapeHtml(r.trekLabel)}</a>` : ''}
                      ${
                        r?.guideLabel
                          ? `<a href="${escapeAttr(r?.guideUrl || '#')}" class="review-guide-link">${r?.guideAvatarUrl ? `<img src="${escapeAttr(resolveAssetUrl(r.guideAvatarUrl, rootPrefix, ''))}" alt="" class="review-guide-mini-avatar">` : ''}${escapeHtml(r.guideLabel)}</a>`
                          : ''
                      }
                    </div>
                    <h4 style="font-size:1.12rem;color:#0F172A;margin:12px 0 6px 0;">&ldquo;${escapeHtml(r?.headline || '')}&rdquo;</h4>
                    <p style="color:#475569;font-size:0.94rem;line-height:1.6;">&ldquo;${escapeHtml(r?.reviewText || '')}&rdquo;</p>
                    ${
                      photos.length > 0
                        ? `<div class="review-photo-thumb-grid">${photos
                            .map(
                              (p: any) =>
                                `<img src="${escapeAttr(resolveAssetUrl(p?.url, rootPrefix, ''))}" alt="${escapeAttr(p?.alt || '')}" class="review-photo-thumb" loading="lazy">`
                            )
                            .join('')}</div>`
                        : ''
                    }
                  </div>
                  <div style="margin-top:16px;padding-top:14px;border-top:1px dashed #E2E8F0;display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:0.8rem;color:#94A3B8;">${escapeHtml(r?.routeFooterNote || '')}</span>
                    <button type="button" class="review-helpful-btn"><span>Helpful</span> <span class="vote-count">${Number(r?.helpfulCount) || 0}</span></button>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          <div id="reviews-empty-state" style="display:none;text-align:center;padding:48px 20px;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:16px;margin-top:24px;">
            <p style="font-size:1.05rem;font-weight:700;color:#0F172A;margin:0 0 6px 0;">${escapeHtml(data.emptyStateTitle || 'No reviews match that search or filter')}</p>
            <p style="font-size:0.92rem;color:#64748B;margin:0 0 16px 0;">${escapeHtml(data.emptyStateMessage || '')}</p>
            <button type="button" id="reset-reviews-filter-btn" class="btn btn-primary" style="padding:10px 22px;font-size:0.9rem;">${escapeHtml(data.emptyStateButtonLabel || 'Show All Reviews')}</button>
          </div>
        </div>
      </section>
      <div id="review-photo-lightbox" class="video-modal-overlay" aria-hidden="true">
        <div class="video-modal-card" style="max-width:820px;padding:16px;">
          <button type="button" class="video-modal-close-btn" id="review-photo-close-btn" aria-label="Close photo preview">&times;</button>
          <img id="review-lightbox-img" src="" alt="" style="width:100%;max-height:75vh;object-fit:contain;border-radius:12px;display:block;background:#0F172A;">
          <p id="review-lightbox-caption" style="font-size:0.88rem;color:#475569;margin:10px 4px 2px 4px;text-align:center;"></p>
        </div>
      </div>`;
    }

    case 'reviews_guide_leaderboard': {
      const guides = Array.isArray(data.guides) ? data.guides : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      return `<section id="${secId}" class="section-padding" style="background:#F8FAFC;border-top:1px solid #E2E8F0;border-bottom:1px solid #E2E8F0;">
        <div class="container">
          <div class="text-center" style="margin-bottom:40px;">
            <h2 style="font-size:2.2rem;color:#0F172A;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color:#64748B;max-width:700px;margin:8px auto 0 auto;font-size:0.98rem;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="guide-leaderboard-grid">
            ${guides
              .map(
                (g: any) => `<div class="guide-leaderboard-card">
                  <div>
                    ${g?.photoUrl ? `<img src="${escapeAttr(resolveAssetUrl(g.photoUrl, rootPrefix, ''))}" alt="${escapeAttr(g?.name || '')}" class="guide-leaderboard-img">` : ''}
                    <h3 style="font-size:1.25rem;color:#0F172A;margin-bottom:2px;">${escapeHtml(g?.name || '')}</h3>
                    <span style="font-size:0.82rem;color:#64748B;display:block;margin-bottom:8px;">${escapeHtml(g?.role || '')}</span>
                    <div style="color:#F59E0B;font-size:0.9rem;font-weight:700;margin-bottom:10px;">${escapeHtml(g?.statsHighlight || '')}</div>
                    <p style="color:#475569;font-size:0.88rem;line-height:1.5;font-style:italic;margin-bottom:14px;">&ldquo;${escapeHtml(g?.quote || '')}&rdquo;</p>
                  </div>
                  ${g?.profileUrl ? `<a href="${escapeAttr(g.profileUrl)}" class="btn btn-primary" style="padding:8px 16px;font-size:0.84rem;">${escapeHtml(g?.profileLabel || 'View Profile →')}</a>` : ''}
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'reviews_faq_accordion': {
      const items = Array.isArray(data.items) ? data.items : [];
      const sub = String(data.subheading || section.subheading || '').trim();
      const chatSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
      return `<section id="${secId}" class="section-padding" style="background:#FFFFFF;">
        <div class="container">
          <div class="text-center" style="margin-bottom:36px;">
            <h2 style="font-size:2.2rem;color:#0F172A;">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${sub ? `<p style="color:#64748B;max-width:680px;margin:8px auto 0 auto;">${escapeHtml(sub)}</p>` : ''}
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
                      <span class="faq-icon-bubble" aria-hidden="true">${chatSvg}</span>
                      <span class="faq-question-title">${escapeHtml(it?.question || '')}</span>
                    </span>
                    <span class="faq-chevron" aria-hidden="true">▼</span>
                  </button>
                  <div class="faq-accordion-body"><p>${escapeHtml(it?.answer || '')}</p></div>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'reviews_submission_modal': {
      const trekOptions = Array.isArray(data.trekOptions) ? data.trekOptions : [];
      const guideOptions = Array.isArray(data.guideOptions) ? data.guideOptions : [];
      return `<div id="leave-review-modal" class="modal-overlay">
        <div class="careers-modal-card">
          <button type="button" class="modal-close" id="review-modal-close-btn">&times;</button>
          <div style="margin-bottom:20px;">
            <span class="badge badge-alpine" style="margin-bottom:6px;display:inline-block;">${escapeHtml(data.badge || 'Share Your Mountain Journey')}</span>
            <h3 style="font-size:1.6rem;color:#0F172A;margin:0;">${escapeHtml(data.heading || 'Submit Your Trekker Review')}</h3>
            <p style="font-size:0.9rem;color:#64748B;margin-top:4px;">${escapeHtml(data.subtitle || '')}</p>
          </div>
          <form id="leave-review-form">
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-bottom:14px;">
              <div class="form-group">
                <label class="form-label" for="rev-name">${escapeHtml(data.nameLabel || 'Your Full Name *')}</label>
                <input type="text" id="rev-name" class="form-input" required placeholder="${escapeAttr(data.namePlaceholder || '')}">
              </div>
              <div class="form-group">
                <label class="form-label" for="rev-country">${escapeHtml(data.countryLabel || 'Country / City *')}</label>
                <input type="text" id="rev-country" class="form-input" required placeholder="${escapeAttr(data.countryPlaceholder || '')}">
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-bottom:14px;">
              <div class="form-group">
                <label class="form-label" for="rev-trek">${escapeHtml(data.trekLabel || 'Trek Completed *')}</label>
                <select id="rev-trek" class="form-input" style="height:46px;" required>
                  ${trekOptions.map((o: any) => `<option value="${escapeAttr(o)}">${escapeHtml(o)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="rev-guide">${escapeHtml(data.guideLabel || 'Lead Guide Name')}</label>
                <select id="rev-guide" class="form-input" style="height:46px;">
                  ${guideOptions.map((o: any) => `<option value="${escapeAttr(o)}">${escapeHtml(o)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-bottom:14px;">
              <div class="form-group">
                <label class="form-label" for="rev-rating">${escapeHtml(data.ratingLabel || 'Overall Rating *')}</label>
                <select id="rev-rating" class="form-input" style="height:46px;" required>
                  <option value="5">5 / 5 - Excellent</option>
                  <option value="4">4 / 5 - Very Good</option>
                  <option value="3">3 / 5 - Average</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="rev-title">${escapeHtml(data.headlineLabel || 'Review Headline *')}</label>
                <input type="text" id="rev-title" class="form-input" required placeholder="${escapeAttr(data.headlinePlaceholder || '')}">
              </div>
            </div>
            <div class="form-group" style="margin-bottom:20px;">
              <label class="form-label" for="rev-text">${escapeHtml(data.reviewLabel || 'Your Detailed Review *')}</label>
              <textarea id="rev-text" class="form-textarea" rows="4" required placeholder="${escapeAttr(data.reviewPlaceholder || '')}"></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;padding:14px;font-size:1rem;">${escapeHtml(data.submitLabel || 'Publish My Review')}</button>
          </form>
        </div>
      </div>`;
    }

    default:
      return null;
  }
}
