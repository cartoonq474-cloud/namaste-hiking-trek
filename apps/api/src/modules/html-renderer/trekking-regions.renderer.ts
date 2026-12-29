/**
 * Dedicated HTML renderer for all 9 structured `/trekking-regions-nepal` sections
 * (`layoutStyle: 'regions_hub_*'`) used when previewing/rendering `trekking-regions-nepal` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

function renderRegionHubSvg(icon: string, cls = '', size = 18): string {
  const classAttr = cls ? ` class="${cls}"` : '';
  const base = `${classAttr} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (icon) {
    case 'mountain_snow':
      return `<svg${base}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>`;
    case 'mountain':
      return `<svg${base}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
    case 'trees':
      return `<svg${base}><path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/></svg>`;
    case 'shield':
      return `<svg${base}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case 'shield_check':
      return `<svg${base}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
    case 'sun':
      return `<svg${base}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    case 'tent':
      return `<svg${base}><path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/></svg>`;
    case 'leaf':
      return `<svg${base}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'compass':
      return `<svg${base}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'snowflake':
      return `<svg${base}><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`;
    case 'waves':
      return `<svg${base}><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>`;
    case 'gem':
      return `<svg${base}><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>`;
    case 'flag':
      return `<svg${base}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>`;
    case 'footprints':
      return `<svg${base}><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/></svg>`;
    case 'landmark':
      return `<svg${base}><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`;
    case 'trending_up':
      return `<svg${base}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`;
    case 'calendar':
      return `<svg${base}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`;
    case 'home':
      return `<svg${base}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
    case 'plane':
      return `<svg${base}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
    case 'car':
      return `<svg${base}><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`;
    case 'map':
      return `<svg${base}><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" x2="8" y1="2" y2="18"/><line x1="16" x2="16" y1="6" y2="22"/></svg>`;
    case 'map_pin':
      return `<svg${base}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case 'star':
      return `<svg${base}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
    default:
      return `<svg${base}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
  }
}

function renderDifficultyBarsSvg(level: string): string {
  switch (level) {
    case 'easy_challenging':
      return '<svg class="table-diff-bars" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="13" width="4" height="8" rx="1" fill="#059669"/><rect x="10" y="9" width="4" height="12" rx="1" fill="#D97706"/><rect x="17" y="4" width="4" height="17" rx="1" fill="#DC2626" fill-opacity="0.35"/></svg>';
    case 'moderate':
      return '<svg class="table-diff-bars" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="13" width="4" height="8" rx="1" fill="#D97706"/><rect x="10" y="9" width="4" height="12" rx="1" fill="#D97706"/><rect x="17" y="4" width="4" height="17" rx="1" fill="#CBD5E1"/></svg>';
    case 'challenging':
      return '<svg class="table-diff-bars" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="13" width="4" height="8" rx="1" fill="#DC2626"/><rect x="10" y="9" width="4" height="12" rx="1" fill="#DC2626"/><rect x="17" y="4" width="4" height="17" rx="1" fill="#DC2626"/></svg>';
    case 'technical':
      return '<svg class="table-diff-bars" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="13" width="4" height="8" rx="1" fill="#991B1B"/><rect x="10" y="9" width="4" height="12" rx="1" fill="#991B1B"/><rect x="17" y="4" width="4" height="17" rx="1" fill="#991B1B"/></svg>';
    default:
      return '<svg class="table-diff-bars" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="13" width="4" height="8" rx="1" fill="#D97706"/><rect x="10" y="9" width="4" height="12" rx="1" fill="#D97706"/><rect x="17" y="4" width="4" height="17" rx="1" fill="#DC2626" fill-opacity="0.45"/></svg>';
  }
}

function renderSeasonIcon(tone: string): string {
  switch (tone) {
    case 'spring':
      return '<svg class="table-cell-icon table-cell-icon--spring" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>';
    case 'monsoon':
      return '<svg class="table-cell-icon table-cell-icon--monsoon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/></svg>';
    case 'autumn':
      return '<svg class="table-cell-icon table-cell-icon--autumn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
    case 'winter':
    default:
      return '<svg class="table-cell-icon table-cell-icon--winter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>';
  }
}

export function renderTrekkingRegionsStructuredSection(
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
  if (!style.startsWith('regions_hub_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'regions_hub_hero': {
      const bgImg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || ''),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const pillHtml =
        data.showEyebrowPill && data.eyebrowPill
          ? `<span class="badge pill-copper">${escapeHtml(data.eyebrowPill)}</span>`
          : '';
      const secondaryBtn =
        data.secondaryCtaAction === 'link'
          ? `<a href="${escapeAttr(data.secondaryCtaUrl || '/custom-plan')}" class="btn btn-hero-ghost">${escapeHtml(data.secondaryCtaLabel || 'Talk to a Trekking Expert ↗')}</a>`
          : `<button type="button" class="btn btn-hero-ghost open-inquiry-btn">${escapeHtml(data.secondaryCtaLabel || 'Talk to a Trekking Expert ↗')}</button>`;
      return `<section id="${secId}" class="regions-hero-section regions-hero-fullscreen" style="background-image: linear-gradient(135deg, rgba(7, 29, 54, 0.88) 0%, rgba(12, 43, 78, 0.82) 100%), url('${escapeAttr(bgImg)}');">
        <div class="container">
          ${pillHtml}
          <h1 class="regions-hero-title">${escapeHtml(data.title || section.heading || '')}</h1>
          <p class="regions-hero-desc">${escapeHtml(data.description || section.subheading || '')}</p>
          ${data.subDescription ? `<p class="regions-hero-subdesc">${escapeHtml(data.subDescription)}</p>` : ''}
          <div class="regions-hero-cta-group">
            ${data.primaryCtaLabel ? `<a href="${escapeAttr(data.primaryCtaUrl || '#explore-regions')}" class="btn btn-primary">${escapeHtml(data.primaryCtaLabel)}</a>` : ''}
            ${data.secondaryCtaLabel ? secondaryBtn : ''}
          </div>
        </div>
      </section>`;
    }

    case 'regions_hub_range_explorer': {
      const zones = Array.isArray(data.zones) ? data.zones : [];
      const axis = Array.isArray(data.axisLabels) ? data.axisLabels : [];
      return `<section id="${secId}" class="regions-map-section region-section--snow">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="region-section-subtitle">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="range-explorer-card">
            <div class="range-explorer-visual">
              <svg class="range-explorer-silhouette" viewBox="0 0 1200 180" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,180 L0,120 L90,72 L165,105 L260,42 L345,95 L430,55 L520,100 L620,24 L715,88 L810,36 L905,90 L1000,28 L1100,82 L1200,52 L1200,180 Z" fill="#FFFFFF" />
              </svg>
              <div class="range-zones-grid">
                ${zones
                  .map(
                    (z: any) => `<div class="range-zone-col">
                      <div class="range-zone-title">${escapeHtml(z.title || '')}</div>
                      <div class="range-zone-pins">
                        ${(Array.isArray(z.pins) ? z.pins : [])
                          .map(
                            (p: any) =>
                              `<a href="${escapeAttr(p.href || '#')}" class="range-pin-link"><span class="range-pin-dot" aria-hidden="true"></span> ${escapeHtml(p.label || '')}</a>`
                          )
                          .join('')}
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
              <div class="range-explorer-axis">
                <span>${escapeHtml(axis[0] || '← Far-Western Himalayas')}</span>
                <span>${escapeHtml(axis[1] || 'Central Himalayan Ranges')}</span>
                <span>${escapeHtml(axis[2] || 'Eastern Himalayas →')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'regions_hub_quick_finder': {
      const options = Array.isArray(data.options) ? data.options : [];
      return `<section id="${secId}" class="section-padding region-section--white">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="region-section-subtitle">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="quick-finder-grid">
            ${options
              .map(
                (o: any) => `<a href="${escapeAttr(o.href || '#')}" class="finder-option-card">
                  <div>
                    <div class="finder-label-sub">${escapeHtml(o.subLabel || 'Looking for...')}</div>
                    <div class="finder-label-main">${escapeHtml(o.title || '')}</div>
                  </div>
                  <span class="finder-target-pill">${escapeHtml(o.targetLabel || '')}</span>
                </a>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'regions_hub_comparison_table': {
      const cols = Array.isArray(data.columns) && data.columns.length >= 6
        ? data.columns
        : ['Region', 'Famous Treks', 'Typical Difficulty', 'Best For', 'Access', 'Crowds'];
      const rows = Array.isArray(data.comparisonRows) ? data.comparisonRows : [];
      return `<section id="${secId}" class="section-padding region-section--snow">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="region-section-subtitle">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="region-table-wrapper">
            <table class="region-comp-table">
              <thead>
                <tr>
                  ${cols.map((c: any) => `<th><span class="table-th-inner"><span>${escapeHtml(c)}</span></span></th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map((r: any) => {
                    const crowdLvl = r.crowdLevel === 'high' || r.crowdLevel === 'moderate' ? r.crowdLevel : 'low';
                    const accessSvg = renderRegionHubSvg(
                      r.accessIcon === 'road' ? 'car' : 'plane',
                      'table-cell-icon table-cell-icon--access',
                      16
                    );
                    return `<tr>
                      <td><span class="table-cell-inner">${renderRegionHubSvg(String(r.regionIcon || 'mountain'), 'table-cell-icon table-cell-icon--region', 16)}<strong>${escapeHtml(r.regionName || '')}</strong></span></td>
                      <td>${escapeHtml(r.famousTreks || '')}</td>
                      <td><span class="table-cell-inner">${renderDifficultyBarsSvg(String(r.difficultyLevel || 'moderate'))}<span>${escapeHtml(r.difficultyLabel || '')}</span></span></td>
                      <td>${escapeHtml(r.bestFor || '')}</td>
                      <td><span class="table-cell-inner">${accessSvg}<span>${escapeHtml(r.accessLabel || '')}</span></span></td>
                      <td><span class="badge badge-crowd-${crowdLvl}"><span>${escapeHtml(r.crowdLabel || '')}</span></span></td>
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>`;
    }

    case 'regions_hub_profiles': {
      const regions = Array.isArray(data.regions) ? data.regions : [];
      return `<section id="${escapeAttr(section.sectionKey || 'explore-regions')}" class="section-padding region-section--white">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="region-section-subtitle">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          ${regions
            .map((reg: any, idx: number) => {
              const imgUrl = resolveAssetUrl(String(reg.imageUrl || ''), rootPrefix, 'images/hero-himalayas.jpg');
              const mediaHtml = `<div class="region-card-media"><img loading="lazy" decoding="async" width="800" height="560" src="${escapeAttr(imgUrl)}" alt="${escapeAttr(reg.imageAlt || reg.title || '')}"></div>`;
              const specs = Array.isArray(reg.specs) ? reg.specs : [];
              const treks = Array.isArray(reg.treks) ? reg.treks : [];
              const actions = Array.isArray(reg.actions) ? reg.actions : [];
              const contentHtml = `<div class="region-card-content">
                <div>
                  <h3 class="region-card-title region-card-title--with-icon">
                    <span class="region-title-icon-box" aria-hidden="true">${renderRegionHubSvg(String(reg.icon || 'mountain'), '', 20)}</span>
                    <span>${escapeHtml(reg.title || '')}</span>
                  </h3>
                  <p class="region-card-desc">${escapeHtml(reg.description || '')}</p>
                  ${
                    specs.length
                      ? `<div class="region-spec-grid">${specs
                          .map(
                            (sp: any) =>
                              `<div class="spec-item"><span class="spec-label">${renderRegionHubSvg(String(sp.icon || 'trending_up'), 'spec-label-icon', 13)}<span>${escapeHtml(sp.label || '')}</span></span><span class="spec-val">${escapeHtml(sp.value || '')}</span></div>`
                          )
                          .join('')}</div>`
                      : ''
                  }
                  ${
                    treks.length
                      ? `<div>
                          <span class="region-card-treks-label region-card-treks-label--with-icon"><span>${escapeHtml(reg.treksLabel || 'Popular Treks:')}</span></span>
                          <div class="region-card-treks-pills">${treks
                            .map(
                              (t: any) =>
                                `<a href="${escapeAttr(t.href || '#')}" class="badge badge-trek-link">${escapeHtml(t.label || '')}</a>`
                            )
                            .join('')}</div>
                        </div>`
                      : ''
                  }
                </div>
                ${
                  actions.length
                    ? `<div class="region-card-actions">${actions
                        .map(
                          (a: any) =>
                            `<a href="${escapeAttr(a.href || '#')}" class="btn ${a.variant === 'secondary' ? 'region-btn-secondary' : 'btn-primary'}">${escapeHtml(a.label || '')}</a>`
                        )
                        .join('')}</div>`
                    : ''
                }
              </div>`;
              const mediaRight = reg.mediaPosition === 'right' || (reg.mediaPosition !== 'left' && idx % 2 === 1);
              return `<div id="${escapeAttr(reg.anchorId || `region-${idx + 1}`)}" class="templated-region-card">
                <div class="region-card-split">${mediaRight ? `${contentHtml}${mediaHtml}` : `${mediaHtml}${contentHtml}`}</div>
              </div>`;
            })
            .join('')}
        </div>
      </section>`;
    }

    case 'regions_hub_style_seasons': {
      const styleCards = Array.isArray(data.styleCards) ? data.styleCards : [];
      const seasonCols = Array.isArray(data.seasonColumns) && data.seasonColumns.length >= 4
        ? data.seasonColumns
        : ['Season', 'Months', 'Weather & Trail Conditions', 'Recommended Regions'];
      const seasonRows = Array.isArray(data.seasonRows) ? data.seasonRows : [];
      return `<section id="${secId}" class="section-padding region-section--snow">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.styleHeading || section.heading || '')}</h2>
          </div>
          <div class="hub-style-grid">
            ${styleCards
              .map(
                (c: any) => `<div class="hub-style-card">
                  <span class="hub-style-icon-box" aria-hidden="true">${renderRegionHubSvg(String(c.icon || 'compass'), '', 21)}</span>
                  <h3>${escapeHtml(c.title || '')}</h3>
                  <p>${escapeHtml(c.description || '')}</p>
                  <div class="hub-style-rec">
                    <span><strong>${escapeHtml(c.recommendedPrefix || 'Recommended:')}</strong> ${escapeHtml(c.recommendedText || '')}</span>
                  </div>
                </div>`
              )
              .join('')}
          </div>
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.seasonHeading || 'Best Trekking Regions in Nepal by Season')}</h2>
          </div>
          <div class="region-table-wrapper">
            <table class="region-comp-table">
              <thead>
                <tr>${seasonCols.map((c: any) => `<th><span class="table-th-inner"><span>${escapeHtml(c)}</span></span></th>`).join('')}</tr>
              </thead>
              <tbody>
                ${seasonRows
                  .map(
                    (r: any) => `<tr>
                      <td><span class="table-cell-inner">${renderSeasonIcon(String(r.seasonTone || 'spring'))}<strong>${escapeHtml(r.season || '')}</strong></span></td>
                      <td>${escapeHtml(r.months || '')}</td>
                      <td>${escapeHtml(r.conditions || '')}</td>
                      <td>${r.highlightRecommended ? `<strong class="region-text-link">${escapeHtml(r.recommendedRegions || '')}</strong>` : escapeHtml(r.recommendedRegions || '')}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>`;
    }

    case 'regions_hub_directory_versus': {
      const cols = Array.isArray(data.directoryColumns) ? data.directoryColumns : [];
      const sides = Array.isArray(data.versusSides) ? data.versusSides : [];
      return `<section id="${secId}" class="section-padding region-section--white">
        <div class="container">
          <div class="region-section-header region-section-header--left">
            <h2 class="region-section-title">${escapeHtml(data.directoryHeading || section.heading || '')}</h2>
          </div>
          <div class="hub-directory-grid">
            ${cols
              .map(
                (col: any) => `<div class="hub-directory-card">
                  <h3>${escapeHtml(col.title || '')}</h3>
                  <ul class="hub-directory-list">
                    ${(Array.isArray(col.links) ? col.links : [])
                      .map((l: any) => `<li><a href="${escapeAttr(l.href || '#')}">• ${escapeHtml(l.label || '')}</a></li>`)
                      .join('')}
                  </ul>
                </div>`
              )
              .join('')}
          </div>
          <div class="hub-versus-box">
            <h3>${escapeHtml(data.versusHeading || '')}</h3>
            ${data.versusIntro ? `<p class="hub-versus-intro">${escapeHtml(data.versusIntro)}</p>` : ''}
            <div class="hub-versus-grid">
              ${sides
                .map(
                  (s: any) => `<div class="hub-versus-card">
                    <h4>${escapeHtml(s.title || '')}</h4>
                    <ul>${(Array.isArray(s.points) ? s.points : []).map((pt: any) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'regions_hub_guide_perspectives': {
      const guides = Array.isArray(data.guides) ? data.guides : [];
      return `<section id="${secId}" class="section-padding region-section--snow">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="region-section-subtitle">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="hub-guides-grid">
            ${guides
              .map((g: any) => {
                const avatar = resolveAssetUrl(String(g.avatarUrl || ''), rootPrefix, 'images/team/lal-gurung.avif');
                return `<div class="hub-guide-card">
                  <div class="hub-guide-header">
                    <img loading="lazy" decoding="async" width="56" height="56" src="${escapeAttr(avatar)}" alt="${escapeAttr(g.avatarAlt || g.name || '')}" class="hub-guide-avatar">
                    <div>
                      <span class="hub-guide-name">${escapeHtml(g.name || '')}</span>
                      <span class="hub-guide-role">${escapeHtml(g.role || '')}</span>
                    </div>
                  </div>
                  <p class="hub-guide-quote">${escapeHtml(g.quote || '')}</p>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'regions_hub_faq_cta': {
      const faqs = Array.isArray(data.faqs) ? data.faqs : Array.isArray(data.items) ? data.items : [];
      const ctaPrimary =
        data.ctaPrimaryAction === 'link'
          ? `<a href="${escapeAttr(data.ctaPrimaryUrl || '/custom-plan')}" class="btn btn-primary">${escapeHtml(data.ctaPrimaryLabel || 'Help Me Choose a Trek')}</a>`
          : `<button type="button" class="btn btn-primary open-inquiry-btn">${escapeHtml(data.ctaPrimaryLabel || 'Help Me Choose a Trek')}</button>`;
      return `<section id="${secId}" class="section-padding region-section--white">
        <div class="container">
          <div class="region-section-header">
            <h2 class="region-section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
          </div>
          <div class="faq-frame-container">
            ${faqs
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
              .join('')}
          </div>
          <div class="hub-cta-card">
            <div class="hub-cta-copy">
              <h3>${escapeHtml(data.ctaHeading || '')}</h3>
              <p>${escapeHtml(data.ctaDescription || '')}</p>
            </div>
            <div class="hub-cta-actions">
              ${ctaPrimary}
              ${data.ctaSecondaryLabel ? `<a href="${escapeAttr(data.ctaSecondaryUrl || 'nepal-trekking-packages')}" class="btn region-btn-secondary">${escapeHtml(data.ctaSecondaryLabel)}</a>` : ''}
            </div>
          </div>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
