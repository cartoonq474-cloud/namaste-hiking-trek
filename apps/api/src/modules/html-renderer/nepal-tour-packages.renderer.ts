/**
 * Dedicated HTML renderer for the 2 structured /nepal-tour-packages hub sections
 * (`layoutStyle: 'tour_packages_hero' | 'tour_packages_grid'`) used when
 * previewing or rendering `nepal-tour-packages` from the CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (
    raw: string | null | undefined,
    rootPrefix: string,
    fallback: string
  ) => string;
}

const CLOCK_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
const PIN_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
const CLOSE_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
const PLUS_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
const CHECK_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"/></svg>';
const STAR_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

export function renderNepalTourPackagesStructuredSection(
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
  if (style !== 'tour_packages_hero' && style !== 'tour_packages_grid') {
    return null;
  }

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  if (style === 'tour_packages_hero') {
    const title = String(
      data.title || section.heading || 'Nepal Tour Packages & Sightseeing'
    ).trim();
    const description = String(
      data.description || section.subheading || ''
    ).trim();
    const showBreadcrumb = data.showBreadcrumb !== false;
    const breadcrumbHomeLabel = String(
      data.breadcrumbHomeLabel || 'Home'
    ).trim();
    const breadcrumbHomeUrl = String(
      data.breadcrumbHomeUrl || 'https://www.namastehikingtrek.com/'
    ).trim();
    const breadcrumbCurrentLabel = String(
      data.breadcrumbCurrentLabel || 'Nepal Tour Packages'
    ).trim();
    const compactPadding = data.compactPadding !== false;
    const bgUrl = resolveAssetUrl(
      String(data.backgroundImageUrl || data.imageUrl || 'images/himalayan-bg.jpg'),
      rootPrefix,
      'images/himalayan-bg.jpg'
    );

    const paddingStyle = compactPadding ? 'padding: 44px 0 40px 0;' : 'padding: 80px 0 75px 0;';
    const bgStyle = `background: linear-gradient(135deg, rgba(7, 29, 54, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%), url('${escapeAttr(bgUrl)}') center/cover no-repeat;`;

    return `<section id="${secId}" class="reviews-hero-section" style="${paddingStyle} ${bgStyle}">
      <div class="container">
        <div style="max-width: 820px; margin: 0 auto; text-align: center;">
          ${
            showBreadcrumb
              ? `<nav aria-label="Breadcrumb" class="breadcrumb-nav breadcrumb-nav-dark">
            <a href="${escapeAttr(breadcrumbHomeUrl)}">${escapeHtml(breadcrumbHomeLabel)}</a><span class="breadcrumb-sep">&rsaquo;</span>
            <span class="breadcrumb-current">${escapeHtml(breadcrumbCurrentLabel)}</span>
          </nav>`
              : ''
          }
          <h1 class="reviews-hero-title" style="font-size: clamp(2rem, 3.8vw, 2.75rem); margin-bottom: 10px;">${escapeHtml(title)}</h1>
          ${
            description
              ? `<p class="reviews-hero-desc" style="margin-bottom: 0;">${escapeHtml(description)}</p>`
              : ''
          }
        </div>
      </div>
    </section>`;
  }

  // style === 'tour_packages_grid'
  const heading = String(
    data.heading || section.heading || 'Browse All Nepal Tour Packages'
  ).trim();
  const subheading = String(
    data.subheading || section.subheading || ''
  ).trim();
  const surfaceBg = data.surfaceBg === 'white' ? '#FFFFFF' : '#F8FAFC';
  const gridClass = data.columns === 2 ? 'grid grid-2' : 'grid grid-3';
  const enableCmsLiveSync = data.enableCmsLiveSync !== false;
  const enableInquiryModal = data.enableInquiryModal !== false;
  const cards = Array.isArray(data.cards) ? data.cards : [];

  const cardsHtml = cards
    .map((card: any) => {
      const title = String(card.title || '').trim();
      if (!title) return '';
      const img = resolveAssetUrl(
        String(card.imageUrl || 'images/hero-himalayas.jpg'),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const alt = String(card.imageAlt || title).trim();
      const duration = String(card.duration || '4 Days').trim();
      const subregion = String(card.subregion || 'Cultural & Heritage').trim();
      const ratingScore = Math.min(5, Math.max(1, Math.round(Number(card.ratingScore) || 5)));
      const starsHtml = Array(ratingScore).fill(STAR_SVG).join('');
      const ratingText = String(card.ratingText || '5.0 · Verified').trim();
      const priceLabel = String(card.priceLabel || 'Starting from').trim();
      const priceValue = String(card.priceValue || '$399').trim();
      const ctaLabel = String(card.ctaLabel || 'Inquire Now').trim();
      const inquiryTitle = String(card.inquiryTitle || title).trim();
      const detailsTriggerLabel = String(
        card.detailsTriggerLabel || 'Trip highlights & details'
      ).trim();
      const tags = Array.isArray(card.tags)
        ? card.tags.map((t: unknown) => String(t || '').trim()).filter(Boolean)
        : [];
      const location = String(card.location || subregion).trim();
      const level = String(card.level || 'Easy').trim();
      const summary = String(card.summary || '').trim();
      const highlights = Array.isArray(card.highlights)
        ? card.highlights.map((h: unknown) => String(h || '').trim()).filter(Boolean)
        : [];
      const trustNote = String(card.trustNote || '✓ Licensed Local Operator').trim();
      const itineraryLinkLabel = String(
        card.itineraryLinkLabel || 'View Tour Itinerary →'
      ).trim();
      const href = String(card.href || 'nepal-tour-packages').trim();

      const tagsHtml = tags.length
        ? `<div class="drawer-tags">${tags.map((t: string) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>`
        : '';

      const highlightsHtml = highlights.length
        ? `<div class="drawer-highlights">${highlights.map((h: string) => `<div class="drawer-hl-item">${CHECK_SVG}<span>${escapeHtml(h)}</span></div>`).join('')}</div>`
        : '';

      return `<article class="trip-card">
        <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
        <div class="trip-card-scrim" aria-hidden="true"></div>
        <div class="trip-card-top">
          <span class="trip-card-pill-light">${CLOCK_SVG}<span>${escapeHtml(duration)}</span></span>
        </div>
        <div class="trip-card-drawer" aria-hidden="true">
          <div class="drawer-content-stack">
            <div class="drawer-header">
              <div>
                <div class="drawer-title">${escapeHtml(title)}</div>
                <div class="drawer-sub">${escapeHtml(subregion)}</div>
              </div>
              <button type="button" class="drawer-close-btn" aria-label="Close trip details">${CLOSE_SVG}</button>
            </div>
            ${tagsHtml}
            <div class="drawer-stats"><span>Location: <strong>${escapeHtml(location)}</strong></span><span>&bull;</span><span>Level: <strong>${escapeHtml(level)}</strong></span><span>&bull;</span><span>Duration: <strong>${escapeHtml(duration)}</strong></span></div>
            ${summary ? `<p class="drawer-summary">${escapeHtml(summary)}</p>` : ''}
            ${highlightsHtml}
          </div>
          <div class="drawer-footer-row">
            <span class="drawer-trust-note">${escapeHtml(trustNote)}</span>
            <a href="${escapeAttr(href)}" class="drawer-itinerary-link">${escapeHtml(itineraryLinkLabel)}</a>
          </div>
        </div>
        <div class="trip-card-body">
          <div class="trip-card-subregion">${PIN_SVG}<span>${escapeHtml(subregion)}</span></div>
          <h3 class="trip-card-title"><a href="${escapeAttr(href)}" class="card-link-title">${escapeHtml(title)}</a></h3>
          <div class="trip-card-rating">
            <span class="trip-stars">${starsHtml}</span>
            <span>${escapeHtml(ratingText)}</span>
          </div>
          <button type="button" class="trip-details-trigger" aria-expanded="false">
            <span class="trigger-label">${escapeHtml(detailsTriggerLabel)}</span>
            <span class="trip-plus-circle">${PLUS_SVG}</span>
          </button>
          <div class="trip-card-footer">
            <div class="trip-price-wrap">
              <span class="trip-price-label">${escapeHtml(priceLabel)}</span>
              <span class="trip-price-value">${escapeHtml(priceValue)}</span>
            </div>
            <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(inquiryTitle)}">${escapeHtml(ctaLabel)}</button>
          </div>
        </div>
      </article>`;
    })
    .filter(Boolean)
    .join('\n');

  const modalHeading = String(
    data.inquiryModalHeading || 'Request a Custom Trip Quote'
  ).trim();
  const modalSubtitle = String(
    data.inquiryModalSubtitle ||
      'Tell us your preferences, and our senior trip planner will craft a detailed day-by-day itinerary and pricing options for you.'
  ).trim();
  const modalBtn = String(
    data.inquiryModalButtonLabel || 'Send Custom Inquiry Request'
  ).trim();

  const modalHtml = enableInquiryModal
    ? `\n<div id="inquiry-modal" class="modal-overlay">
      <div class="modal-card">
        <button id="modal-close-btn" class="modal-close" aria-label="Close Modal">&times;</button>
        <h3 id="modal-trek-title" style="font-size: 1.5rem; margin-bottom: 6px;">${escapeHtml(modalHeading)}</h3>
        <p style="color: var(--color-neutral-600); margin-bottom: 24px; font-size: 0.95rem;">${escapeHtml(modalSubtitle)}</p>
        <form id="custom-inquiry-form">
          <div class="form-group">
            <label class="form-label" for="inq-name">Full Name *</label>
            <input type="text" id="inq-name" class="form-input" placeholder="e.g. Alex Smith" required>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%; padding: 14px;">${escapeHtml(modalBtn)}</button>
        </form>
      </div>
    </div>`
    : '';

  return `<section id="${secId}" class="section-padding" style="background: ${surfaceBg};">
    <div class="container">
      <div class="text-center" style="margin-bottom: 36px;">
        <h2 style="font-size: 2.2rem; color: #0F172A;">${escapeHtml(heading)}</h2>
        ${subheading ? `<p style="color: #475569; max-width: 680px; margin: 10px auto 0 auto;">${escapeHtml(subheading)}</p>` : ''}
      </div>
      <div class="${gridClass}"${enableCmsLiveSync ? ' id="tours-container"' : ''}>
        ${cardsHtml}
      </div>
    </div>
  </section>${modalHtml}`;
}
