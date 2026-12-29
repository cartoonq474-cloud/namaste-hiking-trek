/**
 * Dedicated HTML renderer for the 9 structured `/nepal-trekking-packages` hub page sections
 * (`layoutStyle: 'treks_hub_*'`) used when previewing/rendering from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const TONE_MAP: Record<string, { bg: string; color: string }> = {
  emerald: { bg: '#ECFDF5', color: '#047857' },
  amber: { bg: '#FFF7ED', color: '#B45309' },
  teal: { bg: '#F0FDFA', color: '#0F766E' },
  blue: { bg: '#EFF6FF', color: '#1D4ED8' },
  rose: { bg: '#FFF1F2', color: '#BE123C' },
  violet: { bg: '#F5F3FF', color: '#6D28D9' },
};

const CTA_THEME_BG: Record<string, string> = {
  dark_navy: 'var(--color-primary-dark, #071D36)',
  midnight_gradient: 'linear-gradient(135deg, #071D36 0%, #0C2B4E 100%)',
  emerald_deep: 'linear-gradient(135deg, #064E3B 0%, #047857 100%)',
};

export function renderTreksHubStructuredSection(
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
  if (!style.startsWith('treks_hub_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'treks_hub_hero': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/hero-himalayas.jpg'),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const title = String(
        data.title || section.heading || 'Explore All Nepal Trekking Packages'
      ).trim();
      const description = String(data.description || section.subheading || '').trim();
      const showBreadcrumb = data.showBreadcrumb !== false;
      const homeLabel = String(data.breadcrumbHomeLabel || 'Home').trim();
      const homeUrl = String(
        data.breadcrumbHomeUrl || 'https://www.namastehikingtrek.com/'
      ).trim();
      const currentLabel = String(
        data.breadcrumbCurrentLabel || 'Nepal Trekking Packages'
      ).trim();
      const rawOpacity = Number(data.overlayOpacity);
      const opacity =
        Number.isFinite(rawOpacity) && rawOpacity >= 40 && rawOpacity <= 96
          ? rawOpacity
          : 85;
      const topAlpha = Math.max(0.4, (opacity - 5) / 100).toFixed(2);
      const botAlpha = Math.min(0.98, (opacity + 5) / 100).toFixed(2);

      return `<section id="${secId}" style="background: linear-gradient(rgba(7, 29, 54, ${topAlpha}), rgba(7, 29, 54, ${botAlpha})), url('${escapeAttr(bg)}') center/cover no-repeat; color: white; padding: 70px 0; text-align: center;">
        <div class="container">
          ${
            showBreadcrumb
              ? `<nav aria-label="Breadcrumb" class="breadcrumb-nav breadcrumb-nav-dark">
                  <a href="${escapeAttr(homeUrl)}">${escapeHtml(homeLabel)}</a><span class="breadcrumb-sep">›</span>
                  <span class="breadcrumb-current">${escapeHtml(currentLabel)}</span>
                </nav>`
              : ''
          }
          <h1 style="font-size: 2.8rem; color: white; margin-top: 10px;">${escapeHtml(title)}</h1>
          ${
            description
              ? `<p style="font-size: 1.1rem; color: var(--color-neutral-300); max-width: 700px; margin: 15px auto 0 auto;">${escapeHtml(description)}</p>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'treks_hub_filter': {
      const showQuickLinks = data.showQuickLinks !== false;
      const quickLinksTitle = String(
        data.quickLinksTitle || 'Explore Regional & Topical Hub Guides:'
      ).trim();
      const quickLinks = Array.isArray(data.quickLinks) ? data.quickLinks : [];
      const showFilterBar = data.showFilterBar !== false;
      const filterTitle = String(
        data.filterTitle || section.heading || 'Filter Trekking Packages'
      ).trim();

      const renderOptions = (opts: any[], fallback: Array<{ value: string; label: string }>) => {
        const list = Array.isArray(opts) && opts.length > 0 ? opts : fallback;
        return list
          .map(
            (o) =>
              `<option value="${escapeAttr(o.value || 'all')}">${escapeHtml(o.label || o.value || '')}</option>`
          )
          .join('');
      };

      return `<section id="${secId}" class="section-padding" style="padding-top: 40px; padding-bottom: 40px; background: var(--color-neutral-100);">
        <div class="container">
          ${
            showQuickLinks && quickLinks.length > 0
              ? `<div style="background: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-bottom: 24px;">
                  <strong style="display: block; font-size: 0.95rem; color: var(--color-primary-navy); margin-bottom: 12px;">${escapeHtml(quickLinksTitle)}</strong>
                  <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    ${quickLinks
                      .map(
                        (ql: any) =>
                          `<a href="${escapeAttr(ql.href || '#')}" style="background: var(--color-neutral-100); color: var(--color-primary-navy); padding: 6px 14px; border-radius: 20px; text-decoration: none; font-size: 0.85rem; font-weight: 600; border: 1px solid var(--color-neutral-300);">${escapeHtml(ql.label || '')}</a>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
          ${
            showFilterBar
              ? `<div class="trek-finder-box" style="margin-top: 0;">
                  <h2 style="font-size: 1.3rem; color: white; margin-bottom: 16px; text-align: center;">${escapeHtml(filterTitle)}</h2>
                  <div class="filter-grid">
                    <div class="filter-group">
                      <label for="filter-region">${escapeHtml(data.regionLabel || 'Region')}</label>
                      <select id="filter-region" class="filter-select">${renderOptions(data.regionOptions, [{ value: 'all', label: 'All Regions' }])}</select>
                    </div>
                    <div class="filter-group">
                      <label for="filter-duration">${escapeHtml(data.durationLabel || 'Duration')}</label>
                      <select id="filter-duration" class="filter-select">${renderOptions(data.durationOptions, [{ value: 'all', label: 'All Durations' }])}</select>
                    </div>
                    <div class="filter-group">
                      <label for="filter-difficulty">${escapeHtml(data.difficultyLabel || 'Difficulty')}</label>
                      <select id="filter-difficulty" class="filter-select">${renderOptions(data.difficultyOptions, [{ value: 'all', label: 'All Levels' }])}</select>
                    </div>
                    <div class="filter-group">
                      <label for="filter-season">${escapeHtml(data.seasonLabel || 'Best Season')}</label>
                      <select id="filter-season" class="filter-select">${renderOptions(data.seasonOptions, [{ value: 'all', label: 'All Seasons' }])}</select>
                    </div>
                    <div>
                      <button id="reset-filters-btn" class="btn btn-primary" style="width: 100%;">${escapeHtml(data.resetButtonLabel || 'Reset Filters')}</button>
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'treks_hub_listing': {
      const headingPrefix = String(
        data.headingPrefix || 'Showing All Available Treks'
      ).trim();
      const countPart = data.totalCountOverride
        ? ` (${Number(data.totalCountOverride)})`
        : '';
      const sortLabel = String(data.sortLabel || 'Sorted by Popularity').trim();
      const columns = data.columns === 2 ? 'grid-2' : 'grid-3';
      const enableSync = data.enableCmsLiveSync !== false;

      return `<section id="${secId}" class="section-padding">
        <div class="container">
          <div class="hub-treks-header">
            <h2 id="treks-count-heading" class="section-title" style="font-size: 1.8rem; margin-bottom: 0;">${escapeHtml(headingPrefix + countPart)}</h2>
            <span style="color: var(--color-neutral-600); font-weight: 500;">${escapeHtml(sortLabel)}</span>
          </div>
          <div class="grid ${columns}"${enableSync ? ' id="treks-container"' : ''}>
            <!-- Published Trek Packages populate here via static catalog & js/cms-sync.js -->
          </div>
        </div>
      </section>`;
    }

    case 'treks_hub_comparison': {
      const heading = String(
        data.heading || section.heading || 'How to Choose the Right Himalayan Trek in Nepal'
      ).trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const columns = Array.isArray(data.columns) && data.columns.length >= 6
        ? data.columns
        : [
            'Trekking Region',
            'Duration Range',
            'Max Altitude',
            'Key Highlights',
            'Trail & Access',
            'Region Guide',
          ];
      const rows = Array.isArray(data.regionRows) ? data.regionRows : [];

      return `<section id="${secId}" class="section-padding" style="background: #F8FAFC; border-top: 1px solid var(--color-neutral-200);">
        <div class="container">
          <div style="max-width: 780px; margin: 0 auto 32px auto; text-align: center;">
            <h2 class="section-title" style="margin-bottom: 12px; font-size: 2.1rem; color: var(--color-primary-navy);">${escapeHtml(heading)}</h2>
            ${intro ? `<p style="color: var(--color-neutral-600); font-size: 1.02rem; line-height: 1.7;">${escapeHtml(intro)}</p>` : ''}
          </div>
          <div class="hub-compare-wrap">
            <table class="hub-compare-table">
              <thead>
                <tr>${columns.slice(0, 6).map((c: string) => `<th>${escapeHtml(c)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${rows
                  .map((r: any) => {
                    const tone = TONE_MAP[String(r.tone || 'emerald')] || TONE_MAP.emerald;
                    return `<tr>
                      <td><div class="hub-region-cell"><span class="hub-region-icon" style="background: ${tone.bg}; color: ${tone.color};">●</span><strong>${escapeHtml(r.regionName || '')}</strong></div></td>
                      <td>${escapeHtml(r.durationRange || '')}</td>
                      <td>${escapeHtml(r.maxAltitude || '')}</td>
                      <td>${escapeHtml(r.keyHighlights || '')}</td>
                      <td>${escapeHtml(r.trailAccess || '')}</td>
                      <td><a href="${escapeAttr(r.guideUrl || '#')}" class="hub-guide-link">${escapeHtml(r.guideLabel || 'Explore')} →</a></td>
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>`;
    }

    case 'treks_hub_seasons': {
      const heading = String(
        data.heading || section.heading || 'Best Seasons for Trekking in the Nepal Himalayas'
      ).trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const seasons = Array.isArray(data.seasons) ? data.seasons : [];

      return `<section id="${secId}" class="section-padding" style="background: #ffffff;">
        <div class="container">
          <div style="max-width: 780px; margin: 0 auto 32px auto; text-align: center;">
            <h2 class="section-title" style="margin-bottom: 12px; font-size: 2.1rem; color: var(--color-primary-navy);">${escapeHtml(heading)}</h2>
            ${intro ? `<p style="color: var(--color-neutral-600); font-size: 1.02rem; line-height: 1.7;">${escapeHtml(intro)}</p>` : ''}
          </div>
          <div class="hub-seasons-grid">
            ${seasons
              .map((s: any) => {
                const tone = TONE_MAP[String(s.tone || 'emerald')] || TONE_MAP.emerald;
                return `<div class="hub-season-card">
                  <span class="hub-season-badge" style="background: ${tone.bg}; color: ${tone.color};">${escapeHtml(s.badge || '')}</span>
                  <h3 style="font-size: 1.15rem; color: var(--color-primary-navy); margin: 4px 0;">${escapeHtml(s.title || '')}</h3>
                  <p style="font-size: 0.9rem; color: var(--color-neutral-600); line-height: 1.6; margin: 0;">${escapeHtml(s.description || '')}</p>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'treks_hub_preparation': {
      const heading = String(
        data.heading || section.heading || 'Essential Nepal Trekking Preparation & Logistics'
      ).trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const cards = Array.isArray(data.cards) ? data.cards : [];

      return `<section id="${secId}" class="section-padding" style="background: #F8FAFC; border-top: 1px solid var(--color-neutral-200);">
        <div class="container">
          <div class="ebc-highlights-section">
            <div class="ebc-highlights-header">
              <h2 class="ebc-highlights-title">${escapeHtml(heading)}</h2>
            </div>
            ${intro ? `<p class="ebc-highlights-intro-p">${escapeHtml(intro)}</p>` : ''}
            <div class="ebc-highlights-grid">
              ${cards
                .map(
                  (c: any) => `<div class="ebc-highlight-card">
                    <div class="ebc-highlight-top">
                      <h3 class="ebc-highlight-card-title">${escapeHtml(c.title || '')}</h3>
                    </div>
                    <p class="ebc-highlight-body">${escapeHtml(c.description || '')}</p>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'treks_hub_why_book': {
      const heading = String(
        data.heading || section.heading || 'Why Book Your Nepal Trek with Namaste Hiking Trek?'
      ).trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const cards = Array.isArray(data.cards) ? data.cards : [];

      return `<section id="${secId}" class="section-padding" style="background: #F8FAFC;">
        <div class="container">
          <div class="why-book-container">
            <div class="why-book-title-wrapper">
              <h2 class="why-book-title">${escapeHtml(heading)}</h2>
            </div>
            ${intro ? `<p style="color: var(--color-neutral-600); font-size: 1.02rem; margin: 0 auto 24px auto; line-height: 1.65; max-width: 780px; text-align: center;">${escapeHtml(intro)}</p>` : ''}
            <div class="why-book-grid">
              ${cards
                .map(
                  (c: any) => `<div class="why-book-card">
                    <div class="why-book-card-content">
                      <div class="why-book-card-title">${escapeHtml(c.title || '')}</div>
                      <p class="why-book-card-text">${escapeHtml(c.description || '')}</p>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'treks_hub_faq': {
      const headingLead = String(
        data.headingLead || 'Frequently Asked Questions About'
      ).trim();
      const headingHighlight = String(data.headingHighlight || 'Trekking in Nepal').trim();
      const subtitle = String(data.subtitle || section.subheading || '').trim();
      const categories = Array.isArray(data.categories) ? data.categories : [];

      return `<section id="section-faqs" class="faq-section" style="border-top: 1px solid var(--color-neutral-100);">
        <div class="container">
          <div class="text-center" style="margin-bottom: 30px;">
            <h2 class="faq-title-main">${escapeHtml(headingLead)}${headingHighlight ? ` <span>${escapeHtml(headingHighlight)}</span>` : ''}</h2>
            ${subtitle ? `<p class="faq-subtitle-text">${escapeHtml(subtitle)}</p>` : ''}
          </div>
          <div class="faq-categories-bar">
            <div class="faq-pill-nav">
              ${categories
                .map(
                  (cat: any, idx: number) =>
                    `<button type="button" class="faq-category-btn${idx === 0 ? ' active' : ''}" data-faq-cat="${escapeAttr(cat.key || `cat-${idx}`)}">${escapeHtml(cat.label || '')}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="faq-frame-container">
            ${categories
              .map(
                (cat: any, idx: number) => `<div id="faq-cat-${escapeAttr(cat.key || `cat-${idx}`)}" class="faq-category-panel${idx === 0 ? ' active' : ''}">
                  ${(Array.isArray(cat.items) ? cat.items : [])
                    .map(
                      (it: any, qIdx: number) => `<div class="faq-accordion-item${it.defaultOpen || qIdx === 0 ? ' active' : ''}">
                        <button type="button" class="faq-accordion-header" aria-expanded="${it.defaultOpen || qIdx === 0 ? 'true' : 'false'}">
                          <span class="faq-header-left"><span class="faq-question-title">${escapeHtml(it.question || '')}</span></span>
                          <span class="faq-chevron" aria-hidden="true">▼</span>
                        </button>
                        <div class="faq-accordion-body"><p>${escapeHtml(it.answer || '')}</p></div>
                      </div>`
                    )
                    .join('')}
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'treks_hub_custom_cta': {
      const heading = String(
        data.heading || section.heading || "Don't see your dream trekking route?"
      ).trim();
      const description = String(
        data.description || data.body || section.subheading || ''
      ).trim();
      const primaryLabel = String(
        data.primaryCtaLabel || data.ctaLabel || 'Plan A Custom Itinerary'
      ).trim();
      const primaryUrl = String(
        data.primaryCtaUrl || data.ctaUrl || 'custom-plan'
      ).trim();
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryUrl = String(data.secondaryCtaUrl || 'contact').trim();
      const bg = CTA_THEME_BG[String(data.theme || 'dark_navy')] || CTA_THEME_BG.dark_navy;

      return `<section id="${secId}" style="background: ${bg}; color: white; padding: 60px 0; text-align: center;">
        <div class="container">
          <h2 style="font-size: 2rem; color: white; margin-bottom: 12px;">${escapeHtml(heading)}</h2>
          ${description ? `<p style="color: var(--color-neutral-300); max-width: 650px; margin: 0 auto 24px auto;">${escapeHtml(description)}</p>` : ''}
          <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
            ${primaryLabel ? `<a href="${escapeAttr(primaryUrl)}" class="btn btn-primary">${escapeHtml(primaryLabel)}</a>` : ''}
            ${secondaryLabel ? `<a href="${escapeAttr(secondaryUrl)}" class="btn btn-secondary">${escapeHtml(secondaryLabel)}</a>` : ''}
          </div>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
