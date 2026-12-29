/**
 * Dedicated HTML renderer for the 8 structured `/restricted-area-treks-nepal`
 * hub page sections (`layoutStyle: 'restricted_area_*'`).
 *
 * Mirrors `restricted-area-treks-nepal.html` & `index.css` 1-to-1:
 *  1. restricted_area_hero        -> section#restricted-area-hero.region-hero
 *  2. restricted_area_best_treks  -> section#best-treks (.region-trip-grid / .trip-card)
 *  3. restricted_area_compare     -> section#compare-restricted-area-treks (.compare-table)
 *  4. restricted_area_experiences -> .experience-grid (.experience-card)
 *  5. restricted_area_guide       -> .region-guide-grid (Why / Seasons / Altitude)
 *  6. restricted_area_logistics   -> section#restricted-area-travel-logistics (.region-travel-grid)
 *  7. restricted_area_trust_band  -> section#restricted-area-trust-band.region-trust-band
 *  8. restricted_area_faq         -> section#restricted-area-faq (.region-faq-grid + planner card)
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

export const RESTRICTED_AREA_INLINE_STYLE = `<style>
    #restricted-area-hero {
      min-height: calc(100vh - var(--header-height, 80px));
      min-height: calc(100svh - var(--header-height, 80px));
      padding: 120px 0;
    }
    @media (max-width: 768px) {
      #restricted-area-hero {
        min-height: calc(100svh - var(--header-height, 80px));
        padding: 80px 0;
      }
    }
    #compare-restricted-area-treks .compare-th-inner {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    #compare-restricted-area-treks .compare-th-icon {
      width: 16px;
      height: 16px;
      color: var(--color-brand-emerald-light);
      flex-shrink: 0;
    }
    #compare-restricted-area-treks .compare-trek-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    #compare-restricted-area-treks .compare-trek-icon {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: var(--color-brand-emerald-soft);
      border: 1px solid var(--color-brand-emerald-border);
      color: var(--color-brand-emerald);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    #compare-restricted-area-treks .compare-challenge-cell {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    #compare-restricted-area-treks .compare-level-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    #restricted-area-trust-band .region-trust-pillar {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }
    #restricted-area-trust-band .trust-pillar-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: rgba(110, 231, 183, 0.14);
      border: 1px solid rgba(110, 231, 183, 0.3);
      color: var(--color-brand-emerald-light);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    #restricted-area-travel-logistics .region-travel-card h3 {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    #restricted-area-faq .region-section-header {
      margin-left: 150px;
    }
    #restricted-area-faq .region-faq-grid {
      align-items: stretch;
    }
    #restricted-area-faq .faq-frame-container {
      max-width: none;
      margin: 0;
    }
    #restricted-area-faq .region-planner-card {
      position: sticky;
      top: calc(var(--header-height, 80px) + 24px);
    }
    @media (max-width: 900px) {
      #restricted-area-faq .region-section-header {
        margin-left: 0;
      }
      #restricted-area-faq .region-planner-card {
        position: static;
      }
    }
  </style>`;

const LEVEL_COLORS: Record<number, string> = {
  1: '#059669',
  2: '#D97706',
  3: '#EA580C',
  4: '#DC2626',
};

function compareIconSvg(icon: string): string {
  switch (icon) {
    case 'landmark':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>';
    case 'peaks':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>';
    case 'waves':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>';
    case 'map':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></svg>';
    case 'trees':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/></svg>';
    case 'compass':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
    case 'flag':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>';
    case 'mountain':
    default:
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>';
  }
}

function challengeLevelSvg(level: number): string {
  const clamped = Math.min(4, Math.max(1, Math.round(Number(level) || 2)));
  const fill = LEVEL_COLORS[clamped] || '#D97706';
  const bars = [
    { x: 1, y: 12, h: 6 },
    { x: 6, y: 9, h: 9 },
    { x: 11, y: 6, h: 12 },
    { x: 16, y: 2, h: 16 },
  ];
  const rects = bars
    .map(
      (b, idx) =>
        `<rect x="${b.x}" y="${b.y}" width="3" height="${b.h}" rx="1" fill="${idx < clamped ? fill : '#CBD5E1'}"/>`
    )
    .join('');
  return `<svg class="compare-level-icon" viewBox="0 0 20 20" aria-hidden="true">${rects}</svg>`;
}

function logisticsIconSvg(icon: string): string {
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
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>';
    case 'permit':
    default:
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/></svg>';
  }
}

function trustIconSvg(icon: string): string {
  switch (icon) {
    case 'safe':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';
    case 'emergency':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" x2="9.17" y1="4.93" y2="9.17"/><line x1="14.83" x2="19.07" y1="14.83" y2="19.07"/><line x1="14.83" x2="19.07" y1="9.17" y2="4.93"/><line x1="4.93" x2="9.17" y1="19.07" y2="14.83"/></svg>';
    case 'authentic':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>';
    case 'guides':
    default:
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>';
  }
}

export function renderRestrictedAreaStructuredSection(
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
  if (!style.startsWith('restricted_area_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;

  switch (style) {
    case 'restricted_area_hero': {
      const bg = resolveAssetUrl(
        String(
          data.backgroundImageUrl ||
            data.imageUrl ||
            'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg'
        ),
        rootPrefix,
        'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg'
      );
      const title = String(data.title || section.heading || 'Restricted Area Treks in Nepal').trim();
      const description = String(data.description || section.subheading || '').trim();
      const primaryLabel = String(
        data.primaryCtaLabel || data.ctaLabel || 'Explore Restricted Area Treks ↓'
      ).trim();
      const primaryHref = String(data.primaryCtaHref || data.ctaUrl || '#best-treks').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryHref = String(data.secondaryCtaHref || data.secondaryCtaUrl || '').trim();
      const opensModal = data.secondaryCtaOpensModal !== false && !secondaryHref;
      const inquiryTitle = String(data.secondaryCtaInquiryTitle || '').trim();

      const secondaryHtml = secondaryLabel
        ? opensModal
          ? `<button type="button" class="btn btn-hero-ghost open-inquiry-btn"${inquiryTitle ? ` data-trek-title="${escapeAttr(inquiryTitle)}"` : ''}>${escapeHtml(secondaryLabel)}</button>`
          : `<a href="${escapeAttr(secondaryHref)}" class="btn btn-hero-ghost">${escapeHtml(secondaryLabel)}</a>`
        : '';

      return `<section id="restricted-area-hero" class="region-hero" style="--region-hero-image: url('${escapeAttr(bg)}');">
      <div class="container">
        <div class="region-hero-inner">
          <h1 class="region-hero-title">${escapeHtml(title)}</h1>
          ${description ? `<p class="region-hero-desc">${escapeHtml(description)}</p>` : ''}
          <div class="region-hero-actions" style="margin-bottom: 0;">
            ${primaryLabel ? `<a href="${escapeAttr(primaryHref)}" class="btn btn-primary">${escapeHtml(primaryLabel)}</a>` : ''}
            ${secondaryHtml}
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'restricted_area_best_treks': {
      const heading = String(data.heading || section.heading || 'Best Restricted Area Treks in Nepal').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const cards: any[] = Array.isArray(data.cards) ? data.cards : [];
      const starSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

      const cardsHtml = cards
        .map((card) => {
          const img = resolveAssetUrl(
            String(card.imageSrc || card.imageUrl || ''),
            rootPrefix,
            'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg'
          );
          const title = String(card.title || '').trim();
          const alt = String(card.imageAlt || title).trim();
          const url = String(card.url || card.linkUrl || 'treks/').trim();
          const duration = String(card.durationLabel || '').trim();
          const subregion = String(card.subregionLabel || '').trim();
          const ratingText = String(card.ratingText || '5.0 · Verified').trim();
          const stars = Math.min(5, Math.max(1, Number(card.starCount) || 5));
          const priceLabel = String(card.priceLabel || 'Starting from').trim();
          const priceText = String(card.priceText || '').trim();
          const statPrimaryLabel = String(card.statPrimaryLabel || 'Max').trim();
          const statPrimaryValue = String(card.statPrimaryValue || card.maxAltitude || '').trim();
          const difficulty = String(card.difficultyLabel || '').trim();
          const summary = String(card.summary || '').trim();
          const triggerLabel = String(card.detailsTriggerLabel || 'Trip highlights & details').trim();
          const ctaLabel = String(card.ctaLabel || 'Inquire Now').trim();
          const inquiryTitle = String(card.inquiryTitle || title).trim();
          const trustNote = String(card.trustNote || '✓ Licensed Local Operator').trim();
          const itineraryLabel = String(card.itineraryLinkLabel || 'View Itinerary →').trim();
          const tags: string[] = Array.isArray(card.tags) ? card.tags : [];

          return `<article class="trip-card">
            <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
            <div class="trip-card-scrim" aria-hidden="true"></div>
            <div class="trip-card-top">
              <span class="trip-card-pill-light"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>${escapeHtml(duration)}</span></span>
            </div>
            <div class="trip-card-drawer" aria-hidden="true">
              <div class="drawer-content-stack">
                <div class="drawer-header">
                  <div>
                    <div class="drawer-title">${escapeHtml(title)}</div>
                    <div class="drawer-sub">${escapeHtml(subregion)}</div>
                  </div>
                  <button type="button" class="drawer-close-btn" aria-label="Close trip details"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
                </div>
                <div class="drawer-tags">${tags.map((t) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>
                <div class="drawer-stats"><span>${escapeHtml(statPrimaryLabel)}: <strong>${escapeHtml(statPrimaryValue)}</strong></span><span>•</span><span>Level: <strong>${escapeHtml(difficulty)}</strong></span><span>•</span><span>Duration: <strong>${escapeHtml(duration)}</strong></span></div>
                <p class="drawer-summary">${escapeHtml(summary)}</p>
              </div>
              <div class="drawer-footer-row">
                <span class="drawer-trust-note">${escapeHtml(trustNote)}</span>
                <a href="${escapeAttr(url)}" class="drawer-itinerary-link">${escapeHtml(itineraryLabel)}</a>
              </div>
            </div>
            <div class="trip-card-body">
              <div class="trip-card-subregion"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span>${escapeHtml(subregion)}</span></div>
              <h3 class="trip-card-title"><a href="${escapeAttr(url)}" class="card-link-title">${escapeHtml(title)}</a></h3>
              <div class="trip-card-rating">
                <span class="trip-stars">${starSvg.repeat(stars)}</span>
                <span>${escapeHtml(ratingText)}</span>
              </div>
              <button type="button" class="trip-details-trigger" aria-expanded="false">
                <span class="trigger-label">${escapeHtml(triggerLabel)}</span>
                <span class="trip-plus-circle"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span>
              </button>
              <div class="trip-card-footer">
                <div class="trip-price-wrap">
                  <span class="trip-price-label">${escapeHtml(priceLabel)}</span>
                  <span class="trip-price-value">${escapeHtml(priceText)}</span>
                </div>
                <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(inquiryTitle)}">${escapeHtml(ctaLabel)}</button>
              </div>
            </div>
          </article>`;
        })
        .join('\n');

      return `<section id="best-treks" class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="region-trip-grid">
          ${cardsHtml}
        </div>
      </div>
    </section>`;
    }

    case 'restricted_area_compare': {
      const heading = String(data.heading || section.heading || 'Compare Restricted Area Treks').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const colLabels = data.columnLabels || {};
      const colsArr = Array.isArray(data.columns) ? data.columns : [];
      const colTrek = String(colLabels.trek || colsArr[0] || 'Trek').trim();
      const colExp = String(colLabels.experience || colsArr[1] || 'Experience').trim();
      const colChal = String(colLabels.challenge || colsArr[2] || 'Terrain / Challenge').trim();
      const colHigh = String(colLabels.highlights || colsArr[3] || 'Main Highlights').trim();
      const rows: any[] = Array.isArray(data.compareRows) ? data.compareRows : [];

      const rowsHtml = rows
        .map((row) => {
          const name = String(row.trekName || '').trim();
          const nameHtml = row.trekUrl
            ? `<a href="${escapeAttr(row.trekUrl)}" style="color: inherit; text-decoration: none;"><strong>${escapeHtml(name)}</strong></a>`
            : `<strong>${escapeHtml(name)}</strong>`;
          return `<tr>
            <td><div class="compare-trek-cell"><span class="compare-trek-icon" aria-hidden="true">${compareIconSvg(String(row.icon || 'mountain'))}</span>${nameHtml}</div></td>
            <td>${escapeHtml(row.experience || '')}</td>
            <td><span class="compare-challenge-cell">${challengeLevelSvg(row.challengeLevel)}<span>${escapeHtml(row.challengeLabel || '')}</span></span></td>
            <td>${escapeHtml(row.highlights || '')}</td>
          </tr>`;
        })
        .join('');

      return `<section id="compare-restricted-area-treks" class="section-padding region-section--white">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="compare-table-wrapper">
          <table class="compare-table">
            <thead>
              <tr>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg><span>${escapeHtml(colTrek)}</span></span></th>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg><span>${escapeHtml(colExp)}</span></span></th>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg><span>${escapeHtml(colChal)}</span></span></th>
                <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg><span>${escapeHtml(colHigh)}</span></span></th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    </section>`;
    }

    case 'restricted_area_experiences': {
      const heading = String(data.heading || section.heading || 'Choose Your Trek by Experience').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const cards: any[] = Array.isArray(data.cards) ? data.cards : [];

      const cardsHtml = cards
        .map((card) => {
          const img = resolveAssetUrl(
            String(card.imageSrc || card.imageUrl || ''),
            rootPrefix,
            'images/gallery-pass.jpg'
          );
          return `<div class="experience-card">
            <img src="${escapeAttr(img)}" alt="${escapeAttr(card.imageAlt || card.title || '')}" class="experience-img" loading="lazy" decoding="async" width="600" height="360">
            <div class="experience-body">
              <div><h3 class="experience-title">${escapeHtml(card.title || '')}</h3><p class="experience-desc">${escapeHtml(card.description || '')}</p></div>
              <a href="${escapeAttr(card.linkUrl || 'treks/')}" class="region-text-link">${escapeHtml(card.linkLabel || 'View Treks →')}</a>
            </div>
          </div>`;
        })
        .join('\n');

      return `<section class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="experience-grid">
          ${cardsHtml}
        </div>
      </div>
    </section>`;
    }

    case 'restricted_area_guide': {
      const whyHeading = String(data.whyHeading || section.heading || "Why Trek Nepal's Restricted Areas?").trim();
      const whyItems: string[] = Array.isArray(data.whyItems) ? data.whyItems : [];
      const seasonsHeading = String(data.seasonsHeading || 'Best Time to Trek').trim();
      const seasons: any[] = Array.isArray(data.seasons) ? data.seasons : [];
      const altitudeHeading = String(data.altitudeHeading || 'Altitude & Safety').trim();
      const altitudeItems: string[] = Array.isArray(data.altitudeItems) ? data.altitudeItems : [];

      return `<section class="section-padding region-section--white">
      <div class="container">
        <div class="region-guide-grid">
          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span> <span>${escapeHtml(whyHeading)}</span></h3>
              <ul class="region-checklist">
                ${whyItems
                  .map(
                    (it) =>
                      `<li><span class="region-check-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span> <span>${escapeHtml(it)}</span></li>`
                  )
                  .join('\n')}
              </ul>
            </div>
            ${data.whyLinkLabel ? `<div><a href="${escapeAttr(data.whyLinkUrl || 'nepal-travel-guide')}" class="region-text-link">${escapeHtml(data.whyLinkLabel)}</a></div>` : ''}
          </div>

          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg></span> <span>${escapeHtml(seasonsHeading)}</span></h3>
              <div class="region-season-list">
                ${seasons
                  .map((s) => {
                    const tone =
                      s.badgeTone === 'good' || s.badgeTone === 'rainy'
                        ? s.badgeTone
                        : 'excellent';
                    return `<div class="region-season-row">
                      <div><strong>${escapeHtml(s.label || '')}</strong><br><span class="region-season-note">${escapeHtml(s.note || '')}</span></div>
                      <span class="season-badge badge-${tone}">${escapeHtml(s.badgeText || '')}</span>
                    </div>`;
                  })
                  .join('\n')}
              </div>
            </div>
            ${data.seasonsLinkLabel ? `<div><a href="${escapeAttr(data.seasonsLinkUrl || 'nepal-travel-guide')}" class="region-text-link">${escapeHtml(data.seasonsLinkLabel)}</a></div>` : ''}
          </div>

          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></span> <span>${escapeHtml(altitudeHeading)}</span></h3>
              <ul class="region-checklist">
                ${altitudeItems
                  .map(
                    (it) =>
                      `<li><span class="region-bullet-dot" aria-hidden="true">•</span> <span>${escapeHtml(it)}</span></li>`
                  )
                  .join('\n')}
              </ul>
            </div>
            ${data.altitudeLinkLabel ? `<div><a href="${escapeAttr(data.altitudeLinkUrl || 'nepal-travel-guide')}" class="region-text-link">${escapeHtml(data.altitudeLinkLabel)}</a></div>` : ''}
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'restricted_area_logistics': {
      const heading = String(data.heading || section.heading || 'Essential Travel Logistics').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const cards: any[] = Array.isArray(data.cards) ? data.cards : [];

      const cardsHtml = cards
        .map((card) => {
          const items: string[] = Array.isArray(card.items) ? card.items : [];
          return `<div class="region-travel-card">
            <div>
              <h3><span class="region-guide-icon" aria-hidden="true">${logisticsIconSvg(String(card.icon || 'permit'))}</span><span>${escapeHtml(card.title || '')}</span></h3>
              <ul>
                ${items.map((it) => `<li>${escapeHtml(it)}</li>`).join('\n')}
              </ul>
            </div>
            <a href="${escapeAttr(card.linkUrl || 'nepal-travel-guide')}" class="region-text-link">${escapeHtml(card.linkLabel || 'Learn More →')}</a>
          </div>`;
        })
        .join('\n');

      return `<section id="restricted-area-travel-logistics" class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="region-travel-grid">
          ${cardsHtml}
        </div>
      </div>
    </section>`;
    }

    case 'restricted_area_trust_band': {
      const title = String(data.title || section.heading || 'Experienced Guides. Proven Support. Real Adventures.').trim();
      const description = String(data.description || data.body || section.subheading || '').trim();
      const ctaLabel = String(data.ctaLabel || 'Request a Custom Itinerary →').trim();
      const ctaHref = String(data.ctaHref || data.ctaUrl || '').trim();
      const opensModal = data.ctaOpensModal !== false && !ctaHref;
      const inquiryTitle = String(data.ctaInquiryTitle || '').trim();
      const pillars: any[] = Array.isArray(data.pillars) ? data.pillars : [];

      const ctaHtml = ctaLabel
        ? opensModal
          ? `<button type="button" class="btn btn-primary open-inquiry-btn"${inquiryTitle ? ` data-trek-title="${escapeAttr(inquiryTitle)}"` : ''}>${escapeHtml(ctaLabel)}</button>`
          : `<a href="${escapeAttr(ctaHref)}" class="btn btn-primary">${escapeHtml(ctaLabel)}</a>`
        : '';

      const pillarsHtml = pillars
        .map(
          (p) => `<div class="region-trust-pillar">
            <span class="trust-pillar-icon" aria-hidden="true">${trustIconSvg(String(p.icon || 'guides'))}</span>
            <div>
              <strong>${escapeHtml(p.title || '')}</strong>
              <span>${escapeHtml(p.description || '')}</span>
            </div>
          </div>`
        )
        .join('\n');

      return `<section id="restricted-area-trust-band" class="region-trust-band">
      <div class="container">
        <div style="text-align: center; max-width: 780px; margin: 0 auto 32px;">
          <h2 class="region-trust-title" style="margin-top: 0;">${escapeHtml(title)}</h2>
          ${description ? `<p class="region-trust-desc">${escapeHtml(description)}</p>` : ''}
          ${ctaHtml}
        </div>
        <div class="region-trust-pillars" style="max-width: 820px; margin: 0 auto;">
          ${pillarsHtml}
        </div>
      </div>
    </section>`;
    }

    case 'restricted_area_faq': {
      const heading = String(data.heading || section.heading || 'Frequently Asked Questions').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const items: any[] = Array.isArray(data.items) ? data.items : [];
      const plannerTitle = String(data.plannerTitle || 'Ready to Plan Your Restricted Area Trek?').trim();
      const plannerDescription = String(data.plannerDescription || '').trim();
      const plannerCtaLabel = String(data.plannerCtaLabel || 'Talk to a Trek Specialist →').trim();
      const plannerHref = String(data.plannerCtaHref || '').trim();
      const opensModal = data.plannerOpensModal !== false && !plannerHref;
      const plannerInquiryTitle = String(data.plannerInquiryTitle || '').trim();

      const faqHtml = items
        .map((it, idx) => {
          const isFirst = idx === 0;
          return `<div class="faq-accordion-item${isFirst ? ' active' : ''}">
            <button type="button" class="faq-accordion-header" aria-expanded="${isFirst ? 'true' : 'false'}">
              <span class="faq-header-left">
                <span class="faq-icon-bubble" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>
                <span class="faq-question-title">${escapeHtml(it.question || '')}</span>
              </span>
              <span class="faq-chevron" aria-hidden="true">▼</span>
            </button>
            <div class="faq-accordion-body">
              <p>${escapeHtml(it.answer || '')}</p>
            </div>
          </div>`;
        })
        .join('\n');

      const plannerBtnHtml = opensModal
        ? `<button type="button" class="btn btn-primary open-inquiry-btn region-planner-btn"${plannerInquiryTitle ? ` data-trek-title="${escapeAttr(plannerInquiryTitle)}"` : ''}>${escapeHtml(plannerCtaLabel)}</button>`
        : `<a href="${escapeAttr(plannerHref)}" class="btn btn-primary region-planner-btn">${escapeHtml(plannerCtaLabel)}</a>`;

      return `<section id="restricted-area-faq" class="section-padding region-section--white">
      <div class="container">
        <div class="region-section-header region-section-header--left">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="region-faq-grid">
          <div>
            <div class="faq-frame-container">
              ${faqHtml}
            </div>
          </div>
          <div>
            <div class="region-planner-card">
              <div class="region-planner-icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <h3 class="region-planner-title">${escapeHtml(plannerTitle)}</h3>
              ${plannerDescription ? `<p class="region-planner-desc">${escapeHtml(plannerDescription)}</p>` : ''}
              ${plannerBtnHtml}
            </div>
          </div>
        </div>
      </div>
    </section>`;
    }

    default:
      return null;
  }
}
