/**
 * Dedicated HTML renderer for the 9 structured `/nepal-trekking-packages` hub page sections
 * (`layoutStyle: 'treks_hub_*'`) used when previewing/rendering from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

export interface TreksHubTrekItem {
  slug: string;
  title: string;
  shortDescription?: string | null;
  durationDays: number;
  priceAmount: unknown;
  currency?: string | null;
  difficulty?: string | null;
  maxAltitudeM?: number | null;
  bestSeason?: string | null;
  sectionsData?: unknown;
  region?: { name: string; slug: string } | null;
  featuredImage?: { secureUrl: string; altText?: string | null } | null;
}

const CLOCK_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
const PIN_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
const CLOSE_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
const PLUS_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
const STAR_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
const FIVE_STARS_SVG = Array(5).fill(STAR_SVG).join('');

function mapRegionKey(regionSlug: string | null | undefined): string {
  const s = String(regionSlug || '').toLowerCase();
  if (s.includes('everest')) return 'everest';
  if (s.includes('annapurna')) return 'annapurna';
  if (s.includes('langtang')) return 'langtang';
  if (s.includes('manaslu')) return 'manaslu';
  if (s.includes('mustang')) return 'mustang';
  if (s.includes('dolpo')) return 'dolpo';
  if (s.includes('kanchenjunga')) return 'kanchenjunga';
  if (s.includes('makalu')) return 'makalu';
  if (s.includes('dhaulagiri')) return 'dhaulagiri';
  if (s.includes('rolwaling')) return 'rolwaling';
  if (s.includes('ganesh')) return 'ganesh-himal';
  return 'other';
}

function mapDurationKey(days: number): string {
  if (days <= 7) return 'short';
  if (days <= 12) return 'medium';
  return 'long';
}

function mapDifficultyKey(diff: string | null | undefined): string {
  const s = String(diff || 'moderate').toLowerCase();
  if (s.includes('easy')) return 'easy-moderate';
  if (s.includes('strenuous') || s.includes('extreme') || s.includes('challenging')) return 'challenging';
  return 'moderate';
}

function mapSeasonAttr(bestSeason: string | null | undefined): string {
  const raw = String(bestSeason || '').toLowerCase();
  const seasons: string[] = [];
  if (raw.includes('spring') || raw.includes('mar') || raw.includes('apr') || raw.includes('may')) seasons.push('spring');
  if (raw.includes('autumn') || raw.includes('sep') || raw.includes('oct') || raw.includes('nov')) seasons.push('autumn');
  if (raw.includes('winter') || raw.includes('dec') || raw.includes('jan') || raw.includes('feb')) seasons.push('winter');
  if (raw.includes('summer') || raw.includes('monsoon') || raw.includes('jun') || raw.includes('jul') || raw.includes('aug')) seasons.push('summer');
  return seasons.length > 0 ? seasons.join(',') : 'spring,autumn';
}

function formatTrekPrice(currency: string | null | undefined, amount: unknown): string {
  const code = String(currency || 'USD').toUpperCase();
  const num = Number(amount);
  const prefix = code === 'USD' ? '$' : `${code} `;
  if (!Number.isFinite(num) || num <= 0) return '';
  return `${prefix}${Number.isInteger(num) ? num.toLocaleString('en-US') : num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function resolveTrekCardImage(
  trek: TreksHubTrekItem,
  rootPrefix: string,
  resolveAssetUrl: RenderHelpers['resolveAssetUrl']
): string {
  if (trek.featuredImage?.secureUrl) {
    return resolveAssetUrl(trek.featuredImage.secureUrl, rootPrefix, 'images/hero-himalayas.jpg');
  }
  const sd = trek.sectionsData && typeof trek.sectionsData === 'object' ? (trek.sectionsData as Record<string, any>) : null;
  const gallery = sd?.hero?.galleryUrls;
  if (Array.isArray(gallery) && gallery[0]?.src) {
    return resolveAssetUrl(String(gallery[0].src), rootPrefix, 'images/hero-himalayas.jpg');
  }
  return resolveAssetUrl(null, rootPrefix, 'images/hero-himalayas.jpg');
}

export const TREKS_HUB_FILTER_INLINE_SCRIPT = `
  <script id="hub-interactions-script">
  (function () {
    const grid = document.getElementById('treks-container');
    const heading = document.getElementById('treks-count-heading') || (grid && grid.closest('section') && grid.closest('section').querySelector('h2.section-title'));
    const filterRegion = document.getElementById('filter-region');
    const filterDuration = document.getElementById('filter-duration');
    const filterDifficulty = document.getElementById('filter-difficulty');
    const filterSeason = document.getElementById('filter-season');
    const resetBtn = document.getElementById('reset-filters-btn');

    if (grid) {
      let emptyBanner = document.getElementById('treks-empty-msg');
      if (!emptyBanner) {
        emptyBanner = document.createElement('div');
        emptyBanner.id = 'treks-empty-msg';
        emptyBanner.style.cssText = 'display:none; grid-column:1/-1; text-align:center; padding:42px 24px; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:16px;';
        emptyBanner.innerHTML = '<h3 style="margin:0 0 8px 0; color:#0F172A;">No exact treks matched those filters</h3><p style="margin:0 0 16px 0; color:#64748B;">Try resetting filters or contact our team for a custom route.</p><button type="button" class="btn btn-primary" onclick="document.getElementById(\\'reset-filters-btn\\').click();">Show All Treks</button>';
        grid.appendChild(emptyBanner);
      }

      const matchesDifficulty = (cardDiff, selected) => {
        if (selected === 'all') return true;
        if (selected === 'easy-moderate') return cardDiff === 'easy' || cardDiff === 'easy-moderate';
        if (selected === 'challenging') return cardDiff === 'challenging' || cardDiff === 'strenuous' || cardDiff === 'extreme';
        return cardDiff === selected;
      };

      const applyCardFilters = () => {
        const cards = Array.from(grid.querySelectorAll('.trek-item'));
        const r = filterRegion ? filterRegion.value : 'all';
        const d = filterDuration ? filterDuration.value : 'all';
        const df = filterDifficulty ? filterDifficulty.value : 'all';
        const s = filterSeason ? filterSeason.value : 'all';
        let visibleCount = 0;

        cards.forEach(card => {
          const okRegion = (r === 'all' || card.dataset.region === r);
          const okDur = (d === 'all' || card.dataset.duration === d);
          const okDiff = matchesDifficulty(card.dataset.difficulty || '', df);
          const cardSeasons = card.dataset.season || 'spring,autumn';
          const okSeason = (s === 'all' || cardSeasons.includes(s));

          const show = okRegion && okDur && okDiff && okSeason;
          card.style.display = show ? '' : 'none';
          if (show) visibleCount++;
        });

        emptyBanner.style.display = visibleCount === 0 ? 'block' : 'none';
        if (heading) {
          heading.textContent = (r === 'all' && d === 'all' && df === 'all' && s === 'all')
            ? 'Showing All Available Treks (' + cards.length + ')'
            : 'Showing Matching Treks (' + visibleCount + ' of ' + cards.length + ')';
        }
      };

      [filterRegion, filterDuration, filterDifficulty, filterSeason].forEach(sel => {
        if (sel) sel.addEventListener('change', applyCardFilters);
      });

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (filterRegion) filterRegion.value = 'all';
          if (filterDuration) filterDuration.value = 'all';
          if (filterDifficulty) filterDifficulty.value = 'all';
          if (filterSeason) filterSeason.value = 'all';
          applyCardFilters();
        });
      }
    }
  })();
  </script>`;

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
  helpers: RenderHelpers,
  context?: { publishedTreks?: TreksHubTrekItem[] }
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
      const publishedTreks = Array.isArray(context?.publishedTreks) ? context!.publishedTreks : [];
      const totalCount = publishedTreks.length > 0
        ? publishedTreks.length
        : (data.totalCountOverride ? Number(data.totalCountOverride) : 0);
      const countPart = totalCount > 0 ? ` (${totalCount})` : '';
      const sortLabel = String(data.sortLabel || 'Sorted by Popularity').trim();
      const columns = data.columns === 2 ? 'grid-2' : 'grid-3';
      const enableSync = data.enableCmsLiveSync !== false;
      const cardTriggerLabel = String(data.cardTriggerLabel || 'Trip highlights & details').trim();
      const cardTrustNote = String(data.cardTrustNote || '✓ Licensed Local Operator').trim();
      const cardCtaLabel = String(data.cardCtaLabel || 'Inquire Now').trim();

      const cardsHtml = publishedTreks
        .map((trek) => {
          const url = `${rootPrefix}treks/${encodeURIComponent(trek.slug)}`;
          const img = resolveTrekCardImage(trek, rootPrefix, resolveAssetUrl);
          const title = String(trek.title || '').trim();
          if (!title) return '';
          const alt = String(trek.featuredImage?.altText || title).trim();
          const days = Number(trek.durationDays) || 0;
          const daysLabel = days ? `${days} ${days === 1 ? 'Day' : 'Days'}` : 'Custom';
          const regionName = trek.region?.name || 'Nepal Himalaya';
          const regionKey = mapRegionKey(trek.region?.slug || regionName);
          const durationKey = mapDurationKey(days);
          const diffKey = mapDifficultyKey(trek.difficulty);
          const diffLabel = String(trek.difficulty || 'Moderate')
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(/^./, (c) => c.toUpperCase());
          const seasonAttr = mapSeasonAttr(trek.bestSeason);
          const maxAlt = Number(trek.maxAltitudeM);
          const maxAltLabel = Number.isFinite(maxAlt) && maxAlt > 0
            ? `${maxAlt.toLocaleString('en-US')} m`
            : '';
          const priceLabel = formatTrekPrice(trek.currency, trek.priceAmount);
          const summary = String(trek.shortDescription || '').trim().slice(0, 220);

          return `<article class="trip-card trek-item" data-region="${escapeAttr(regionKey)}" data-duration="${escapeAttr(durationKey)}" data-difficulty="${escapeAttr(diffKey)}" data-season="${escapeAttr(seasonAttr)}">
            <img class="trip-card-bg" src="${escapeAttr(img)}" alt="${escapeAttr(alt)}" loading="lazy">
            <div class="trip-card-scrim" aria-hidden="true"></div>
            <div class="trip-card-top">
              <span class="trip-card-pill-light">${CLOCK_SVG}<span>${escapeHtml(daysLabel)}</span></span>
            </div>
            <div class="trip-card-drawer" aria-hidden="true">
              <div class="drawer-content-stack">
                <div class="drawer-header">
                  <div>
                    <div class="drawer-title">${escapeHtml(title)}</div>
                    <div class="drawer-sub">${escapeHtml(regionName)}</div>
                  </div>
                  <button type="button" class="drawer-close-btn" aria-label="Close trip details">${CLOSE_SVG}</button>
                </div>
                <div class="drawer-tags">
                  <span class="drawer-tag-pill">HIMALAYAN TREK</span>
                  <span class="drawer-tag-pill">${escapeHtml(regionName.toUpperCase())}</span>
                  <span class="drawer-tag-pill">${escapeHtml(diffLabel.toUpperCase())}</span>
                </div>
                <div class="drawer-stats">${maxAltLabel ? `<span>Max: <strong>${escapeHtml(maxAltLabel)}</strong></span><span>&bull;</span>` : ''}<span>Level: <strong>${escapeHtml(diffLabel)}</strong></span><span>&bull;</span><span>Duration: <strong>${escapeHtml(daysLabel)}</strong></span></div>
                ${summary ? `<p class="drawer-summary">${escapeHtml(summary)}</p>` : ''}
              </div>
              <div class="drawer-footer-row">
                <span class="drawer-trust-note">${escapeHtml(cardTrustNote)}</span>
                <a href="${escapeAttr(url)}" class="drawer-itinerary-link">View Itinerary →</a>
              </div>
            </div>
            <div class="trip-card-body">
              <div class="trip-card-subregion">${PIN_SVG}<span>${escapeHtml(regionName)}</span></div>
              <h3 class="trip-card-title"><a href="${escapeAttr(url)}" class="card-link-title">${escapeHtml(title)}</a></h3>
              <div class="trip-card-rating">
                <span class="trip-stars">${FIVE_STARS_SVG}</span>
                <span>5.0 · Verified</span>
              </div>
              <button type="button" class="trip-details-trigger" aria-expanded="false">
                <span class="trigger-label">${escapeHtml(cardTriggerLabel)}</span>
                <span class="trip-plus-circle">${PLUS_SVG}</span>
              </button>
              <div class="trip-card-footer">
                <div class="trip-price-wrap">
                  <span class="trip-price-label">Starting from</span>
                  <span class="trip-price-value">${escapeHtml(priceLabel || 'On Request')}</span>
                </div>
                <button type="button" class="trip-inquire-btn" data-inquiry-trigger data-trip-title="${escapeAttr(title)}">${escapeHtml(cardCtaLabel)}</button>
              </div>
            </div>
          </article>`;
        })
        .filter(Boolean)
        .join('\n          ');

      return `<section id="${secId}" class="section-padding">
        <div class="container">
          <div class="hub-treks-header">
            <h2 id="treks-count-heading" class="section-title" style="font-size: 1.8rem; margin-bottom: 0;">${escapeHtml(headingPrefix + countPart)}</h2>
            <span style="color: var(--color-neutral-600); font-weight: 500;">${escapeHtml(sortLabel)}</span>
          </div>
          <div class="grid ${columns}"${enableSync ? ' id="treks-container"' : ''}>
            ${cardsHtml || '<!-- Published Trek Packages populate here via static catalog & js/cms-sync.js -->'}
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
