/**
 * Dedicated HTML renderer for the 4 structured /fixed-departures hub page sections
 * (`layoutStyle: 'fixed_departures_*'`) used when previewing/rendering `fixed-departures` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

function getTrustIconSvg(icon: string): string {
  switch (icon) {
    case 'users':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
    case 'calendar':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
    case 'star':
      return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    case 'shield':
    default:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>';
  }
}

const CHEVRON_SVG =
  '<svg class="fd-filter-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

const FAQ_BUBBLE_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

export function renderFixedDeparturesStructuredSection(
  section: {
    sectionKey: string;
    blockType: string;
    heading: string | null;
    subheading: string | null;
    contentJson: unknown;
  },
  _rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const style = String(data.layoutStyle || data.heroStyle || '');
  if (!style.startsWith('fixed_departures_')) return null;

  const { escapeHtml, escapeAttr } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'fixed_departures_hero': {
      const breadcrumbHomeLabel = String(data.breadcrumbHomeLabel || 'Home').trim();
      const breadcrumbHomeUrl = String(data.breadcrumbHomeUrl || 'https://www.namastehikingtrek.com/').trim();
      const breadcrumbCurrent = String(data.breadcrumbCurrent || 'Fixed Departures').trim();
      const eyebrow = String(data.eyebrow || data.badge || 'Live 2027–2028 Group Schedule').trim();
      const title = String(data.title || section.heading || 'Fixed Departure Treks in Nepal').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const popularLabel = String(data.popularLabel || 'Popular:').trim();
      const showPopularBar = data.showPopularBar !== false;
      const trustItems: Array<{ icon?: string; label?: string }> = Array.isArray(data.trustItems)
        ? data.trustItems
        : [
            { icon: 'shield', label: 'Guaranteed to Run' },
            { icon: 'users', label: 'Small Groups (Max 12)' },
            { icon: 'calendar', label: 'Hold 24h · No Deposit' },
            { icon: 'star', label: '5.0 Rated Local Operator' },
          ];

      const trustHtml = trustItems
        .filter((it) => String(it?.label || '').trim())
        .map(
          (it) => `<span class="fd-hero-trust-item">
            ${getTrustIconSvg(String(it.icon || 'shield'))}
            ${escapeHtml(it.label)}
          </span>`
        )
        .join('\n          ');

      return `<section id="${secId}" class="fd-hero">
      <div class="fd-container fd-hero-inner">
        <nav aria-label="Breadcrumb" class="breadcrumb-nav breadcrumb-nav-dark">
          <a href="${escapeAttr(breadcrumbHomeUrl)}">${escapeHtml(breadcrumbHomeLabel)}</a><span class="breadcrumb-sep">›</span>
          <span class="breadcrumb-current">${escapeHtml(breadcrumbCurrent)}</span>
        </nav>

        ${
          eyebrow
            ? `<span class="fd-hero-eyebrow">
          <span class="fd-hero-eyebrow-dot" aria-hidden="true"></span>
          ${escapeHtml(eyebrow)}
        </span>`
            : ''
        }

        <h1 class="fd-hero-title">${escapeHtml(title)}</h1>
        ${subtitle ? `<p class="fd-hero-subtitle">${escapeHtml(subtitle)}</p>` : ''}

        ${trustHtml ? `<div class="fd-hero-trust-row">\n          ${trustHtml}\n        </div>` : ''}

        ${
          showPopularBar
            ? `<div class="fd-popular-bar" aria-label="Popular trek shortcuts">
          <span class="fd-popular-label">${escapeHtml(popularLabel)}</span>
          <div id="fd-popular-pills" class="fd-popular-pills"></div>
        </div>`
            : ''
        }
      </div>
    </section>`;
    }

    case 'fixed_departures_workspace': {
      const sidebarTitle = String(data.sidebarTitle || 'Filter Departures').trim();
      const searchPlaceholder = String(data.searchPlaceholder || 'Search trek packages…').trim();
      const seasonLegend = String(data.seasonLegend || 'Peak Nepal Trekking Season (Mar–May & Sep–Nov)').trim();
      const resultsTitle = String(data.resultsTitle || section.heading || 'Upcoming Fixed Departures').trim();
      const resultsSub = String(data.resultsSub || section.subheading || 'Loading available small-group departures…').trim();
      const mobileFilterLabel = String(data.mobileFilterLabel || 'Filter Packages').trim();
      const showAllTreksLabel = String(data.showAllTreksLabel || 'Show all 39 packages').trim();
      const loadMoreLabel = String(data.loadMoreLabel || 'Show More Departures').trim();

      const pb = (data.privateBanner && typeof data.privateBanner === 'object' ? data.privateBanner : {}) as Record<string, any>;
      const showPrivateBanner = pb.enabled !== false;
      const pbHeading = String(pb.heading || "Don't see your ideal departure date?").trim();
      const pbDesc = String(
        pb.description ||
          'Start any of our 39 Nepal treks privately on the exact day you land — tailored to your group size, pace, and lodge comfort.'
      ).trim();
      const pbPrimaryLabel = String(pb.primaryCtaLabel || 'Request Private Date').trim();
      const pbInquiryTitle = String(pb.inquiryTitle || 'Custom Private Departure').trim();
      const pbWhatsappLabel = String(pb.whatsappLabel || 'Chat on WhatsApp').trim();
      const pbWhatsappUrl = String(pb.whatsappUrl || 'https://wa.me/9779849009919').trim();

      return `<!-- Mobile Sticky Filter Trigger Bar -->
    <div id="fd-mobile-filter-bar" class="fd-mobile-filter-bar">
      <button type="button" id="fd-mobile-filter-open" class="fd-mobile-filter-trigger">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/></svg>
        <span>${escapeHtml(mobileFilterLabel)}</span>
        <span id="fd-mobile-count-pill" class="fd-mobile-count-pill" hidden>0</span>
      </button>
      <span id="fd-mobile-result-stat" class="fd-mobile-result-stat">Loading departures…</span>
    </div>

    <!-- Main Two-Column Filter + Departures Workspace -->
    <section id="${secId}" class="fd-layout-section" aria-label="Fixed departure schedule and filters">
      <div class="fd-container">
        <div id="fd-sidebar-backdrop" class="fd-sidebar-backdrop" aria-hidden="true"></div>

        <div id="fd-workspace" class="fd-workspace">
          <!-- LEFT: Sticky Facet Filter Sidebar -->
          <aside id="fd-sidebar" class="fd-sidebar" aria-label="Filter fixed departures">
            <div class="fd-sidebar-header">
              <div class="fd-sidebar-title-row">
                <div class="fd-sidebar-heading-wrap">
                  <h2 class="fd-sidebar-title">${escapeHtml(sidebarTitle)}</h2>
                  <span id="fd-active-count-badge" class="fd-active-count-badge" hidden>0</span>
                </div>
                <div style="display: inline-flex; align-items: center; gap: 8px;">
                  <button type="button" id="fd-sidebar-clear-btn" class="fd-sidebar-clear-btn" hidden>Clear all</button>
                  <button type="button" id="fd-sidebar-close-btn" class="fd-sidebar-close-btn" aria-label="Close filters">&times;</button>
                </div>
              </div>

              <div class="fd-search-box">
                <svg class="fd-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input type="search" id="fd-package-search" class="fd-search-input" placeholder="${escapeAttr(searchPlaceholder)}" aria-label="Search trekking packages">
                <button type="button" id="fd-package-search-clear" class="fd-search-clear-btn" aria-label="Clear search" hidden>&times;</button>
              </div>
            </div>

            <div class="fd-sidebar-scroll">
              <div class="fd-filter-group">
                <button type="button" class="fd-filter-group-toggle" aria-expanded="true" aria-controls="fd-group-packages">
                  <span>Trekking Packages</span>
                  ${CHEVRON_SVG}
                </button>
                <div id="fd-group-packages" class="fd-filter-group-body">
                  <div id="fd-filter-packages" class="fd-check-list"></div>
                  <button type="button" id="fd-toggle-all-treks" class="fd-toggle-all-treks-btn">${escapeHtml(showAllTreksLabel)}</button>
                </div>
              </div>

              <div class="fd-filter-group">
                <button type="button" class="fd-filter-group-toggle" aria-expanded="true" aria-controls="fd-group-regions">
                  <span>Trekking Region</span>
                  ${CHEVRON_SVG}
                </button>
                <div id="fd-group-regions" class="fd-filter-group-body">
                  <div id="fd-filter-regions" class="fd-check-list"></div>
                </div>
              </div>

              <div class="fd-filter-group">
                <button type="button" class="fd-filter-group-toggle" aria-expanded="true" aria-controls="fd-group-statuses">
                  <span>Availability &amp; Offers</span>
                  ${CHEVRON_SVG}
                </button>
                <div id="fd-group-statuses" class="fd-filter-group-body">
                  <div id="fd-filter-statuses" class="fd-check-list"></div>
                </div>
              </div>

              <div class="fd-filter-group">
                <button type="button" class="fd-filter-group-toggle" aria-expanded="false" aria-controls="fd-group-durations">
                  <span>Duration</span>
                  ${CHEVRON_SVG}
                </button>
                <div id="fd-group-durations" class="fd-filter-group-body" hidden>
                  <div id="fd-filter-durations" class="fd-check-list"></div>
                </div>
              </div>

              <div class="fd-filter-group">
                <button type="button" class="fd-filter-group-toggle" aria-expanded="false" aria-controls="fd-group-difficulties">
                  <span>Difficulty Level</span>
                  ${CHEVRON_SVG}
                </button>
                <div id="fd-group-difficulties" class="fd-filter-group-body" hidden>
                  <div id="fd-filter-difficulties" class="fd-check-list"></div>
                </div>
              </div>

              <div class="fd-filter-group">
                <button type="button" class="fd-filter-group-toggle" aria-expanded="false" aria-controls="fd-group-prices">
                  <span>Price Range (Per Person)</span>
                  ${CHEVRON_SVG}
                </button>
                <div id="fd-group-prices" class="fd-filter-group-body" hidden>
                  <div id="fd-filter-prices" class="fd-check-list"></div>
                </div>
              </div>
            </div>

            <div class="fd-sidebar-footer">
              <button type="button" id="fd-sidebar-apply-btn" class="fd-sidebar-apply-btn">Show Departures</button>
            </div>
          </aside>

          <!-- RIGHT: Temporal Filter Bar + Departures Results Feed -->
          <div class="fd-main">
            <div class="fd-time-bar" aria-label="Filter departures by year and month">
              <div class="fd-year-row">
                <div id="fd-year-tabs" class="fd-year-tabs" role="tablist" aria-label="Select year"></div>
                <span class="fd-season-legend">
                  <span class="fd-peak-dot" aria-hidden="true"></span>
                  ${escapeHtml(seasonLegend)}
                </span>
              </div>
              <div id="fd-month-tabs" class="fd-month-tabs" role="tablist" aria-label="Select month"></div>
            </div>

            <div class="fd-controls-bar">
              <div class="fd-results-heading-wrap">
                <h2 id="fd-results-title" class="fd-results-title">${escapeHtml(resultsTitle)}</h2>
                <p id="fd-results-sub" class="fd-results-sub">${escapeHtml(resultsSub)}</p>
              </div>
              <div class="fd-controls-right">
                <div class="fd-sort-wrap">
                  <label for="fd-sort-select" class="fd-sort-label">Sort:</label>
                  <select id="fd-sort-select" class="fd-sort-select">
                    <option value="date-asc">Soonest First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="seats-asc">Fewest Seats Left</option>
                    <option value="duration-asc">Shortest Duration</option>
                  </select>
                </div>
                <div class="fd-view-toggle" role="group" aria-label="Switch departure layout">
                  <button type="button" class="fd-view-btn active" data-view="cards" aria-pressed="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/></svg>
                    Cards
                  </button>
                  <button type="button" class="fd-view-btn" data-view="table" aria-pressed="false">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                    Table
                  </button>
                </div>
              </div>
            </div>

            <div id="fd-active-chips" class="fd-active-chips" aria-live="polite"></div>
            <div id="fd-trek-spotlight" class="fd-trek-spotlight"></div>
            <div id="fd-departures-feed" class="fd-departures-feed" aria-live="polite"></div>

            <div id="fd-load-more-wrap" class="fd-load-more-wrap" hidden>
              <button type="button" id="fd-load-more-btn" class="fd-load-more-btn">${escapeHtml(loadMoreLabel)}</button>
              <span id="fd-load-more-meta" class="fd-load-more-meta"></span>
            </div>

            ${
              showPrivateBanner
                ? `<div class="fd-private-banner">
              <div class="fd-private-banner-copy">
                <h3>${escapeHtml(pbHeading)}</h3>
                <p>${escapeHtml(pbDesc)}</p>
              </div>
              <div class="fd-private-banner-actions">
                <button type="button" class="btn btn-primary open-inquiry-btn" data-trek-title="${escapeAttr(pbInquiryTitle)}">${escapeHtml(pbPrimaryLabel)}</button>
                ${
                  pbWhatsappLabel
                    ? `<a href="${escapeAttr(pbWhatsappUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">${escapeHtml(pbWhatsappLabel)}</a>`
                    : ''
                }
              </div>
            </div>`
                : ''
            }
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'fixed_departures_how_it_works': {
      const heading = String(data.heading || section.heading || 'How Fixed Departures Work').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const steps: Array<{ stepNumber?: string; title?: string; description?: string }> = Array.isArray(data.steps)
        ? data.steps
        : [];

      const stepsHtml = steps
        .filter((s) => String(s?.title || '').trim())
        .map(
          (s, idx) => `<div class="fd-step-card">
            <span class="fd-step-num">${escapeHtml(s.stepNumber || String(idx + 1))}</span>
            <h3>${escapeHtml(s.title)}</h3>
            <p>${escapeHtml(s.description || '')}</p>
          </div>`
        )
        .join('\n          ');

      return `<section id="${secId}" class="fd-how-section">
      <div class="fd-container">
        <div class="fd-section-header">
          <h2 class="fd-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="fd-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>

        <div class="fd-steps-grid">
          ${stepsHtml}
        </div>
      </div>
    </section>`;
    }

    case 'fixed_departures_faq': {
      const heading = String(data.heading || section.heading || 'Fixed Departure FAQs').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const items: Array<{ question?: string; answer?: string }> = Array.isArray(data.items)
        ? data.items
        : [];

      const itemsHtml = items
        .filter((it) => String(it?.question || '').trim())
        .map(
          (it) => `<div class="faq-accordion-item">
            <h3 class="faq-accordion-heading">
              <button type="button" class="faq-accordion-header" aria-expanded="false">
                <span class="faq-header-left">
                  <span class="faq-icon-bubble" aria-hidden="true">${FAQ_BUBBLE_SVG}</span>
                  <span class="faq-question-title">${escapeHtml(it.question)}</span>
                </span>
                <span class="faq-chevron" aria-hidden="true">▼</span>
              </button>
            </h3>
            <div class="faq-accordion-body">
              <p>${escapeHtml(it.answer || '')}</p>
            </div>
          </div>`
        )
        .join('\n\n          ');

      return `<section id="${secId === 'fixed_departures_faq' ? 'faq' : secId}" class="fd-faq-section">
      <div class="fd-container">
        <div class="fd-section-header">
          <h2 class="fd-section-title">${escapeHtml(heading)}</h2>
          ${subtitle ? `<p class="fd-section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>

        <div class="fd-faq-wrap faq-frame-container">
          ${itemsHtml}
        </div>
      </div>
    </section>`;
    }

    default:
      return null;
  }
}
