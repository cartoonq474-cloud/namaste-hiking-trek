/**
 * Dedicated HTML renderer for the 8 structured `/peak-climbing-nepal` hub page sections
 * (`layoutStyle: 'peak_climbing_*'`) used when previewing/rendering `peak-climbing-nepal` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

export const PEAK_CLIMBING_INLINE_STYLE = `<style>
    #peak-climbing-hero {
      min-height: calc(100vh - var(--header-height, 80px));
      min-height: calc(100svh - var(--header-height, 80px));
      padding: 120px 0;
    }
    @media (max-width: 768px) {
      #peak-climbing-hero {
        min-height: calc(100svh - var(--header-height, 80px));
        padding: 80px 0;
      }
    }
    #compare-peak-climbing-treks .compare-th-inner {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    #compare-peak-climbing-treks .compare-th-icon {
      width: 16px;
      height: 16px;
      color: var(--color-brand-emerald-light);
      flex-shrink: 0;
    }
    #compare-peak-climbing-treks .compare-trek-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    #compare-peak-climbing-treks .compare-trek-icon {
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
    #compare-peak-climbing-treks .compare-challenge-cell {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    #compare-peak-climbing-treks .compare-level-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    #peak-climbing-trust-band .region-trust-pillar {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }
    #peak-climbing-trust-band .trust-pillar-icon {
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
    #peak-climbing-travel-logistics .region-travel-card h3 {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    #peak-climbing-faq .region-section-header {
      margin-left: 150px;
    }
    #peak-climbing-faq .region-faq-grid {
      align-items: stretch;
    }
    #peak-climbing-faq .faq-frame-container {
      max-width: none;
      margin: 0;
    }
    #peak-climbing-faq .region-planner-card {
      position: sticky;
      top: calc(var(--header-height, 80px) + 24px);
    }
    @media (max-width: 900px) {
      #peak-climbing-faq .region-section-header {
        margin-left: 0;
      }
      #peak-climbing-faq .region-planner-card {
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
    case 'peaks':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>';
    case 'snowflake':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/></svg>';
    case 'flag':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>';
    default:
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>';
  }
}

function logisticsIconSvg(icon: string): string {
  switch (icon) {
    case 'lodge':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    case 'flight':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>';
    case 'peak':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>';
    case 'shield':
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';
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
    default:
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>';
  }
}

export function renderPeakClimbingStructuredSection(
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
  if (!style.startsWith('peak_climbing_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;

  switch (style) {
    case 'peak_climbing_hero': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg'),
        rootPrefix,
        'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg'
      );
      const title = String(data.title || section.heading || 'Peak Climbing in Nepal').trim();
      const desc = String(data.description || section.subheading || '').trim();
      const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || 'Explore Peak Climbing Treks ↓').trim();
      const primaryHref = String(data.primaryCtaHref || data.ctaUrl || '#best-treks').trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryHref = String(data.secondaryCtaHref || data.secondaryCtaUrl || '').trim();
      const secondaryIsLink = data.secondaryCtaMode === 'link' && secondaryHref.length > 0;
      const inquiryTitle = String(data.secondaryCtaInquiryTitle || title).trim();

      return `<section id="peak-climbing-hero" class="region-hero" style="--region-hero-image: url('${escapeAttr(bg)}');">
      <div class="container">
        <div class="region-hero-inner">
          <h1 class="region-hero-title">${escapeHtml(title)}</h1>
          ${desc ? `<p class="region-hero-desc">${escapeHtml(desc)}</p>` : ''}
          <div class="region-hero-actions" style="margin-bottom: 0;">
            ${primaryLabel ? `<a href="${escapeAttr(primaryHref)}" class="btn btn-primary">${escapeHtml(primaryLabel)}</a>` : ''}
            ${
              secondaryLabel
                ? secondaryIsLink
                  ? `<a href="${escapeAttr(secondaryHref)}" class="btn btn-hero-ghost">${escapeHtml(secondaryLabel)}</a>`
                  : `<button type="button" class="btn btn-hero-ghost open-inquiry-btn" data-trek-title="${escapeAttr(inquiryTitle)}">${escapeHtml(secondaryLabel)}</button>`
                : ''
            }
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'peak_climbing_expeditions': {
      const heading = String(data.heading || section.heading || 'Best Peak Climbing Expeditions in Nepal').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const cards = Array.isArray(data.cards) ? data.cards : [];
      const starSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

      const cardsHtml = cards
        .map((c: any) => {
          const img = resolveAssetUrl(
            String(c.imageSrc || c.imageUrl || 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg'),
            rootPrefix,
            'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg'
          );
          const title = String(c.title || '').trim();
          const url = String(c.url || 'treks/mera-peak-climbing').trim();
          const tags = Array.isArray(c.tags) ? c.tags : [];
          const stars = starSvg.repeat(Math.min(5, Math.max(1, Number(c.starCount) || 5)));
          return `<article class="trip-card">
            <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(c.imageAlt || title)}" loading="lazy">
            <div class="trip-card-scrim" aria-hidden="true"></div>
            <div class="trip-card-top">
              <span class="trip-card-pill-light"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>${escapeHtml(c.durationLabel || '18 Days')}</span></span>
            </div>
            <div class="trip-card-drawer" aria-hidden="true">
              <div class="drawer-content-stack">
                <div class="drawer-header">
                  <div>
                    <div class="drawer-title">${escapeHtml(title)}</div>
                    <div class="drawer-sub">${escapeHtml(c.subregionLabel || 'Everest Region')}</div>
                  </div>
                  <button type="button" class="drawer-close-btn" aria-label="Close trip details"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
                </div>
                <div class="drawer-tags">${tags.map((t: string) => `<span class="drawer-tag-pill">${escapeHtml(t)}</span>`).join('')}</div>
                <div class="drawer-stats"><span>Max: <strong>${escapeHtml(c.maxAltitude || '6,189 m')}</strong></span><span>•</span><span>Level: <strong>${escapeHtml(c.difficultyLabel || 'Moderate')}</strong></span><span>•</span><span>Duration: <strong>${escapeHtml(c.durationLabel || '18 Days')}</strong></span></div>
                <p class="drawer-summary">${escapeHtml(c.summary || '')}</p>
              </div>
              <div class="drawer-footer-row">
                <span class="drawer-trust-note">${escapeHtml(c.trustNote || '✓ Licensed Local Operator')}</span>
                <a href="${escapeAttr(url)}" class="drawer-itinerary-link">${escapeHtml(c.itineraryLinkLabel || 'View Itinerary →')}</a>
              </div>
            </div>
            <div class="trip-card-body">
              <div class="trip-card-subregion"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span>${escapeHtml(c.subregionLabel || 'Everest Region')}</span></div>
              <h3 class="trip-card-title"><a href="${escapeAttr(url)}" class="card-link-title">${escapeHtml(title)}</a></h3>
              <div class="trip-card-rating"><span class="trip-stars">${stars}</span><span>${escapeHtml(c.ratingText || '5.0 · Verified')}</span></div>
              <button type="button" class="trip-details-trigger" aria-expanded="false">
                <span class="trigger-label">${escapeHtml(c.detailsTriggerLabel || 'Trip highlights & details')}</span>
                <span class="trip-plus-circle"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span>
              </button>
              <div class="trip-card-footer">
                <div class="trip-price-wrap">
                  <span class="trip-price-label">${escapeHtml(c.priceLabel || 'Starting from')}</span>
                  <span class="trip-price-value">${escapeHtml(c.priceText || '$2,280')}</span>
                </div>
                <button type="button" class="trip-card-cta open-inquiry-btn" data-trek-title="${escapeAttr(c.inquiryTitle || title)}">${escapeHtml(c.ctaLabel || 'Inquire Now')}</button>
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
        <div class="region-trip-grid">${cardsHtml}</div>
      </div>
    </section>`;
    }

    case 'peak_climbing_compare': {
      const heading = String(data.heading || section.heading || 'Compare Nepal Peak Climbing Routes').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const colObj = data.columnLabels || {};
      const cols = Array.isArray(data.columns) ? data.columns : [];
      const colTrek = String(colObj.trek || cols[0] || 'Trek');
      const colExp = String(colObj.experience || cols[1] || 'Experience');
      const colChal = String(colObj.challenge || cols[2] || 'Terrain / Challenge');
      const colHigh = String(colObj.highlights || cols[3] || 'Main Highlights');
      const rows = Array.isArray(data.compareRows) ? data.compareRows : [];

      const rowsHtml = rows
        .map((r: any) => {
          const level = Math.min(4, Math.max(1, Number(r.challengeLevel) || 3));
          const color = LEVEL_COLORS[level] || '#EA580C';
          const bars = [
            { x: 1, y: 12, h: 6 },
            { x: 6, y: 9, h: 9 },
            { x: 11, y: 6, h: 12 },
            { x: 16, y: 2, h: 16 },
          ]
            .map((b, i) => `<rect x="${b.x}" y="${b.y}" width="3" height="${b.h}" rx="1" fill="${i < level ? color : '#CBD5E1'}"/>`)
            .join('');
          const nameHtml = r.trekUrl
            ? `<a href="${escapeAttr(r.trekUrl)}" style="color: inherit; text-decoration: none;"><strong>${escapeHtml(r.trekName)}</strong></a>`
            : `<strong>${escapeHtml(r.trekName)}</strong>`;
          return `<tr>
            <td><div class="compare-trek-cell"><span class="compare-trek-icon" aria-hidden="true">${compareIconSvg(String(r.icon || 'mountain'))}</span>${nameHtml}</div></td>
            <td>${escapeHtml(r.experience || '')}</td>
            <td><span class="compare-challenge-cell"><svg class="compare-level-icon" viewBox="0 0 20 20" aria-hidden="true">${bars}</svg><span>${escapeHtml(r.challengeLabel || '')}</span></span></td>
            <td>${escapeHtml(r.highlights || '')}</td>
          </tr>`;
        })
        .join('');

      return `<section id="compare-peak-climbing-treks" class="section-padding region-section--white">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="compare-table-wrapper">
          <table class="compare-table">
            <thead><tr>
              <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg><span>${escapeHtml(colTrek)}</span></span></th>
              <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg><span>${escapeHtml(colExp)}</span></span></th>
              <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg><span>${escapeHtml(colChal)}</span></span></th>
              <th><span class="compare-th-inner"><svg class="compare-th-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg><span>${escapeHtml(colHigh)}</span></span></th>
            </tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    </section>`;
    }

    case 'peak_climbing_experiences': {
      const heading = String(data.heading || section.heading || 'Choose Your Trek by Experience').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const cards = Array.isArray(data.cards) ? data.cards : [];
      const cardsHtml = cards
        .map((c: any) => {
          const img = resolveAssetUrl(String(c.imageSrc || c.imageUrl || 'images/gallery-peak.jpg'), rootPrefix, 'images/gallery-peak.jpg');
          return `<div class="experience-card">
            <img src="${escapeAttr(img)}" alt="${escapeAttr(c.imageAlt || c.title)}" class="experience-img" loading="lazy" decoding="async" width="600" height="360">
            <div class="experience-body">
              <div><h3 class="experience-title">${escapeHtml(c.title || '')}</h3><p class="experience-desc">${escapeHtml(c.description || '')}</p></div>
              ${c.linkLabel ? `<a href="${escapeAttr(c.linkUrl || 'treks/mera-peak-climbing')}" class="region-text-link">${escapeHtml(c.linkLabel)}</a>` : ''}
            </div>
          </div>`;
        })
        .join('\n');

      return `<section id="choose-by-experience" class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="experience-grid">${cardsHtml}</div>
      </div>
    </section>`;
    }

    case 'peak_climbing_guide': {
      const whyItems = Array.isArray(data.whyItems) ? data.whyItems : [];
      const seasons = Array.isArray(data.seasons) ? data.seasons : [];
      const altItems = Array.isArray(data.altitudeItems) ? data.altitudeItems : [];

      return `<section id="climbing-guide" class="section-padding region-section--white">
      <div class="container">
        <div class="region-guide-grid">
          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span> <span>${escapeHtml(data.whyHeading || 'Why Climb Peaks in Nepal?')}</span></h3>
              <ul class="region-checklist">${whyItems.map((it: string) => `<li><span class="region-check-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span> <span>${escapeHtml(it)}</span></li>`).join('')}</ul>
            </div>
            ${data.whyLinkLabel ? `<div><a href="${escapeAttr(data.whyLinkUrl || 'why-us')}" class="region-text-link">${escapeHtml(data.whyLinkLabel)}</a></div>` : ''}
          </div>
          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg></span> <span>${escapeHtml(data.seasonsHeading || 'Best Time to Trek')}</span></h3>
              <div class="region-season-list">${seasons.map((s: any) => `<div class="region-season-row"><div><strong>${escapeHtml(s.label || '')}</strong><br><span class="region-season-note">${escapeHtml(s.note || '')}</span></div><span class="season-badge badge-${escapeAttr(s.badgeTone === 'good' || s.badgeTone === 'rainy' ? s.badgeTone : 'excellent')}">${escapeHtml(s.badgeText || '')}</span></div>`).join('')}</div>
            </div>
            ${data.seasonsLinkLabel ? `<div><a href="${escapeAttr(data.seasonsLinkUrl || 'nepal-travel-guide')}" class="region-text-link">${escapeHtml(data.seasonsLinkLabel)}</a></div>` : ''}
          </div>
          <div class="region-guide-card">
            <div>
              <h3 class="region-guide-heading"><span class="region-guide-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></span> <span>${escapeHtml(data.altitudeHeading || 'Altitude & Safety')}</span></h3>
              <ul class="region-checklist">${altItems.map((it: string) => `<li><span class="region-bullet-dot" aria-hidden="true">•</span> <span>${escapeHtml(it)}</span></li>`).join('')}</ul>
            </div>
            ${data.altitudeLinkLabel ? `<div><a href="${escapeAttr(data.altitudeLinkUrl || 'nepal-travel-guide')}" class="region-text-link">${escapeHtml(data.altitudeLinkLabel)}</a></div>` : ''}
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'peak_climbing_logistics': {
      const heading = String(data.heading || section.heading || 'Essential Travel Logistics').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const cards = Array.isArray(data.cards) ? data.cards : [];
      const cardsHtml = cards
        .map((c: any) => {
          const items = Array.isArray(c.items) ? c.items : [];
          return `<div class="region-travel-card">
            <div>
              <h3><span class="region-guide-icon" aria-hidden="true">${logisticsIconSvg(String(c.icon || 'permit'))}</span><span>${escapeHtml(c.title || '')}</span></h3>
              <ul>${items.map((it: string) => `<li>${escapeHtml(it)}</li>`).join('')}</ul>
            </div>
            ${c.linkLabel ? `<a href="${escapeAttr(c.linkUrl || 'nepal-travel-guide')}" class="region-text-link">${escapeHtml(c.linkLabel)}</a>` : ''}
          </div>`;
        })
        .join('\n');

      return `<section id="peak-climbing-travel-logistics" class="section-padding region-section--snow">
      <div class="container">
        <div class="region-section-header">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="region-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
        <div class="region-travel-grid">${cardsHtml}</div>
      </div>
    </section>`;
    }

    case 'peak_climbing_trust_band': {
      const title = String(data.title || section.heading || 'Experienced Guides. Proven Support. Real Adventures.').trim();
      const desc = String(data.description || data.body || section.subheading || '').trim();
      const ctaLabel = String(data.ctaLabel || 'Request a Custom Itinerary →').trim();
      const ctaHref = String(data.ctaHref || data.ctaUrl || '').trim();
      const ctaIsLink = data.ctaMode === 'link' && ctaHref.length > 0;
      const pillars = Array.isArray(data.pillars) ? data.pillars : [];

      return `<section id="peak-climbing-trust-band" class="region-trust-band">
      <div class="container">
        <div style="text-align: center; max-width: 780px; margin: 0 auto 32px;">
          <h2 class="region-trust-title" style="margin-top: 0;">${escapeHtml(title)}</h2>
          ${desc ? `<p class="region-trust-desc">${escapeHtml(desc)}</p>` : ''}
          ${
            ctaLabel
              ? ctaIsLink
                ? `<a href="${escapeAttr(ctaHref)}" class="btn btn-primary">${escapeHtml(ctaLabel)}</a>`
                : `<button type="button" class="btn btn-primary open-inquiry-btn">${escapeHtml(ctaLabel)}</button>`
              : ''
          }
        </div>
        <div class="region-trust-pillars" style="max-width: 820px; margin: 0 auto;">
          ${pillars
            .map(
              (p: any) => `<div class="region-trust-pillar">
            <span class="trust-pillar-icon" aria-hidden="true">${trustIconSvg(String(p.icon || 'guides'))}</span>
            <div><strong>${escapeHtml(p.title || '')}</strong><span>${escapeHtml(p.description || '')}</span></div>
          </div>`
            )
            .join('\n')}
        </div>
      </div>
    </section>`;
    }

    case 'peak_climbing_faq': {
      const heading = String(data.heading || section.heading || 'Frequently Asked Questions').trim();
      const items = Array.isArray(data.items) ? data.items : [];
      const plannerTitle = String(data.plannerTitle || 'Ready to Plan Your Peak Climbing Trek?').trim();
      const plannerDesc = String(data.plannerDescription || '').trim();
      const plannerCtaLabel = String(data.plannerCtaLabel || 'Talk to a Trek Specialist →').trim();
      const plannerHref = String(data.plannerCtaHref || '').trim();
      const plannerIsLink = data.plannerCtaMode === 'link' && plannerHref.length > 0;

      const itemsHtml = items
        .map(
          (f: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
          <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
            <span class="faq-header-left">
              <span class="faq-icon-bubble" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>
              <span class="faq-question-title">${escapeHtml(f.question || '')}</span>
            </span>
            <span class="faq-chevron" aria-hidden="true">▼</span>
          </button>
          <div class="faq-accordion-body"><p>${escapeHtml(f.answer || '')}</p></div>
        </div>`
        )
        .join('\n');

      return `<section id="peak-climbing-faq" class="section-padding region-section--white">
      <div class="container">
        <div class="region-section-header region-section-header--left">
          <h2 class="region-section-title">${escapeHtml(heading)}</h2>
        </div>
        <div class="region-faq-grid">
          <div><div class="faq-frame-container">${itemsHtml}</div></div>
          <div>
            <div class="region-planner-card">
              <div class="region-planner-icon" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>
              <h3 class="region-planner-title">${escapeHtml(plannerTitle)}</h3>
              ${plannerDesc ? `<p class="region-planner-desc">${escapeHtml(plannerDesc)}</p>` : ''}
              ${
                plannerCtaLabel
                  ? plannerIsLink
                    ? `<a href="${escapeAttr(plannerHref)}" class="btn btn-primary region-planner-btn">${escapeHtml(plannerCtaLabel)}</a>`
                    : `<button type="button" class="btn btn-primary open-inquiry-btn region-planner-btn">${escapeHtml(plannerCtaLabel)}</button>`
                  : ''
              }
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
