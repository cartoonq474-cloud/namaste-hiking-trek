/**
 * Dedicated HTML renderer for the 11 structured Why Us page sections
 * (`layoutStyle: 'why_us_*'`) used when previewing/rendering `why-us` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

function renderWhyUsSvgIcon(icon: string, size = 18, stroke = 'currentColor'): string {
  const base = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (icon) {
    case 'award':
      return `<svg ${base}><circle cx="12" cy="8" r="6"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>`;
    case 'mountain':
      return `<svg ${base}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
    case 'scale':
      return `<svg ${base}><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>`;
    case 'calendar_check':
      return `<svg ${base}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>`;
    case 'compass':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'map_pin':
      return `<svg ${base}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case 'activity':
      return `<svg ${base}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;
    case 'graduation_cap':
      return `<svg ${base}><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`;
    case 'shield':
      return `<svg ${base}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case 'credit_card':
      return `<svg ${base}><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`;
    case 'life_buoy':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/></svg>`;
    case 'shopping_bag':
      return `<svg ${base}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`;
    case 'droplet':
      return `<svg ${base}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
    case 'plane':
      return `<svg ${base}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
    case 'heart':
      return `<svg ${base}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
    case 'trending_up':
      return `<svg ${base}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`;
    case 'clipboard_check':
      return `<svg ${base}><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="m9 14 2 2 4-4"/></svg>`;
    case 'helicopter':
      return `<svg ${base}><line x1="4" y1="6" x2="20" y2="6"/><line x1="12" y1="6" x2="12" y2="10"/><path d="M10 10h6a4 4 0 0 1 4 4v2a1 1 0 0 1-1 1h-7a3 3 0 0 1-3-3v-3a1 1 0 0 1 1-1z"/><path d="M9 12H4l-2-2"/><path d="M10 20h9a2 2 0 0 0 2-1.2"/></svg>`;
    case 'shirt':
      return `<svg ${base}><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`;
    case 'bed':
      return `<svg ${base}><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`;
    case 'briefcase':
      return `<svg ${base}><rect x="3" y="6" width="18" height="15" rx="2"/><path d="M10 6V4a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v2"/><line x1="3" y1="12" x2="21" y2="12"/></svg>`;
    case 'gift':
      return `<svg ${base}><path d="M12 8c-3.3 0-6 2.7-6 6v4h12v-4c0-3.3-2.7-6-6-6z"/><path d="M12 2v6"/><circle cx="12" cy="14" r="2"/></svg>`;
    case 'globe':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    case 'cloud':
      return `<svg ${base}><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`;
    case 'users':
      return `<svg ${base}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
    case 'volume_x':
      return `<svg ${base}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
    case 'package':
      return `<svg ${base}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`;
    case 'shield_check':
    default:
      return `<svg ${base}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`;
  }
}

function renderStatusDot(status: string): string {
  if (status === 'yes') {
    return `<span class="comp-status-icon comp-status-icon--yes" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>`;
  }
  if (status === 'warn') {
    return `<span class="comp-status-icon comp-status-icon--warn" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="8" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>`;
  }
  return `<span class="comp-status-icon comp-status-icon--no" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></span>`;
}

export function renderWhyUsStructuredSection(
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
  if (!style.startsWith('why_us_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'why_us_hero_showcase': {
      const bgUrl = resolveAssetUrl(
        String(data.backgroundImage || data.imageUrl || ''),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const metrics = Array.isArray(data.metrics) ? data.metrics : [];
      return `<section id="${secId}" class="why-hero" style="background: linear-gradient(rgba(7, 29, 54, 0.88), rgba(12, 43, 78, 0.94)), url('${escapeAttr(bgUrl)}') center/cover no-repeat;">
        <div class="container">
          <h1 class="why-hero-title">
            ${escapeHtml(data.titleLead || section.heading || 'Why Namaste Hiking Trek?')}${data.titleAccent ? ` <br><span class="accent">${escapeHtml(data.titleAccent)}</span>` : ''}
          </h1>
          <p class="why-hero-lead">${escapeHtml(data.leadText || section.subheading || '')}</p>
          ${
            metrics.length
              ? `<div class="why-hero-metrics">${metrics
                  .map(
                    (m: any) => `<div class="why-metric-item">
                      <div class="why-metric-icon${m.highlight ? ' why-metric-icon--highlight' : ''}" aria-hidden="true">${renderWhyUsSvgIcon(String(m.icon || 'award'), 20)}</div>
                      <div class="why-metric-val${m.highlight ? ' highlight' : ''}">${escapeHtml(m.value || '')}</div>
                      <div class="why-metric-label">${escapeHtml(m.label || '')}</div>
                    </div>`
                  )
                  .join('')}</div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'why_us_founder_message': {
      const photoUrl = resolveAssetUrl(
        String(data.photoUrl || ''),
        rootPrefix,
        'team images/lal-gurunng.avif'
      );
      const metaItems = Array.isArray(data.metaItems) ? data.metaItems : [];
      return `<section id="${secId}" class="section-padding why-section-light">
        <div class="container">
          <div class="founder-message-box">
            <div class="founder-thumb-wrap">
              <img src="${escapeAttr(photoUrl)}" alt="${escapeAttr(data.photoAlt || data.founderName || 'Founder')}" loading="lazy">
            </div>
            <div>
              <div class="founder-quote-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/></svg>
              </div>
              <blockquote class="founder-quote-text">${escapeHtml(data.quote || data.body || '')}</blockquote>
              <div class="founder-name">${escapeHtml(data.founderName || 'Lal Gurung')}</div>
              ${
                metaItems.length
                  ? `<div class="founder-meta">${metaItems
                      .map(
                        (m: any) => `<span class="founder-meta-item">${renderWhyUsSvgIcon(String(m.icon || 'compass'), 15)}<span>${escapeHtml(m.label || '')}</span></span>`
                      )
                      .join('')}</div>`
                  : ''
              }
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'why_us_comparison_matrix': {
      const cols = Array.isArray(data.columns) && data.columns.length >= 4
        ? data.columns
        : [
            'Key Decision Factor',
            'Overseas Booking Agencies (US / UK / AUS)',
            'Low-Cost Budget Operators',
            'Namaste Hiking Trek',
          ];
      const rows = Array.isArray(data.comparisonRows) ? data.comparisonRows : [];
      return `<section id="${secId}" class="section-padding why-section-alt">
        <div class="container">
          <div class="why-section-header">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="comparison-table-wrapper">
            <table class="comp-table">
              <thead>
                <tr>
                  <th style="width: 22%;">${escapeHtml(cols[0])}</th>
                  <th style="width: 26%;">${escapeHtml(cols[1])}</th>
                  <th style="width: 25%;">${escapeHtml(cols[2])}</th>
                  <th class="brand-col-head" style="width: 27%;"><span class="brand-head-inner">${renderWhyUsSvgIcon('shield_check', 18, '#10B981')}<span>${escapeHtml(cols[3])}</span></span></th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r: any) => `<tr>
                      <td><div class="comp-factor-inner"><span class="comp-factor-icon" aria-hidden="true">${renderWhyUsSvgIcon(String(r.icon || 'map_pin'), 15)}</span><strong>${escapeHtml(r.factor || '')}</strong></div></td>
                      <td><div class="comp-cell-inner">${renderStatusDot(String(r.overseasStatus || 'no'))}<span>${escapeHtml(r.overseasText || '')}</span></div></td>
                      <td><div class="comp-cell-inner">${renderStatusDot(String(r.budgetStatus || 'no'))}<span>${escapeHtml(r.budgetText || '')}</span></div></td>
                      <td class="brand-col-cell"><div class="comp-cell-inner">${renderStatusDot(String(r.brandStatus || 'yes'))}<span><strong>${escapeHtml(r.brandText || '')}</strong></span></div></td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>`;
    }

    case 'why_us_twelve_pillars': {
      const pillars = Array.isArray(data.pillars) ? data.pillars : [];
      return `<section id="${secId}" class="section-padding why-section-light">
        <div class="container">
          <div class="why-section-header">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="pillars-grid">
            ${pillars
              .map((p: any, idx: number) => {
                const isAlpine = p.tone === 'alpine' || (!p.tone && idx % 2 === 1);
                const bullets = Array.isArray(p.bullets) ? p.bullets : [];
                return `<div class="pillar-card">
                  <div class="pillar-icon-box${isAlpine ? ' pillar-icon-box--alpine' : ''}">${renderWhyUsSvgIcon(String(p.icon || 'mountain'), 24)}</div>
                  <h3 class="pillar-title">${escapeHtml(p.title || '')}</h3>
                  <p class="pillar-desc">${escapeHtml(p.description || '')}</p>
                  ${bullets.length ? `<ul class="pillar-bullets">${bullets.map((b: string) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'why_us_safety_system': {
      const steps = Array.isArray(data.steps) ? data.steps : [];
      return `<section id="${secId}" class="section-padding why-section-alt">
        <div class="container">
          <div class="why-section-header">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="safety-timeline-grid">
            ${steps
              .map(
                (s: any) => `<div class="safety-step-card">
                  <div class="safety-step-icon" aria-hidden="true">${renderWhyUsSvgIcon(String(s.icon || 'activity'), 21)}</div>
                  <span class="safety-step-time">${escapeHtml(s.timeLabel || s.marker || '')}</span>
                  <h4 class="safety-step-title">${escapeHtml(s.title || '')}</h4>
                  <p class="safety-step-desc">${escapeHtml(s.description || '')}</p>
                </div>`
              )
              .join('')}
          </div>
          ${
            data.calloutTitle || data.calloutDescription
              ? `<div class="safety-rescue-callout">
                  <div class="pillar-icon-box" style="margin-bottom: 0;">${renderWhyUsSvgIcon(String(data.calloutIcon || 'helicopter'), 24)}</div>
                  <div>
                    <div class="safety-step-title" style="margin-bottom: 4px;">${escapeHtml(data.calloutTitle || '')}</div>
                    <div class="safety-step-desc">${escapeHtml(data.calloutDescription || '')}</div>
                  </div>
                </div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'why_us_porter_charter': {
      const commitments = Array.isArray(data.commitments) ? data.commitments : [];
      const bars = Array.isArray(data.bars) ? data.bars : [];
      const barColors: Record<string, string> = {
        emerald: '#10B981',
        alpine: '#2C82C9',
        slate: '#94A3B8',
        danger: '#B91C1C',
      };
      return `<section id="${secId}" class="section-padding why-section-light">
        <div class="container">
          <div class="porter-charter-grid">
            <div>
              <h2 class="porter-charter-title">${escapeHtml(data.heading || section.heading || '')}</h2>
              ${data.intro || section.subheading ? `<p style="color: var(--color-neutral-600, #475569); font-size: 0.96rem; line-height: 1.75; margin-bottom: 22px;">${escapeHtml(data.intro || section.subheading)}</p>` : ''}
              <div class="porter-check-list">
                ${commitments
                  .map(
                    (c: any) => `<div class="porter-check-item">
                      <div class="porter-check-icon" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div>
                      <div>
                        <strong style="color: var(--color-primary-navy, #0C2B4E); font-size: 0.95rem;">${escapeHtml(c.title || '')}</strong>
                        <span style="color: var(--color-neutral-600, #475569); font-size: 0.9rem; display: block; margin-top: 2px;">${escapeHtml(c.description || '')}</span>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="porter-comparison-panel">
              <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--color-primary-navy, #0C2B4E); margin-bottom: 22px; text-align: center; font-family: var(--font-heading);">${escapeHtml(data.panelTitle || 'Weight Limit Comparison Across Operators')}</h3>
              ${bars
                .map((b: any) => {
                  const tone = String(b.tone || 'slate');
                  const color = barColors[tone] || '#94A3B8';
                  const pct = Math.min(100, Math.max(10, Number(b.percent) || 60));
                  return `<div class="weight-bar-row">
                    <div class="weight-bar-meta${b.highlight ? ' brand' : ''}">
                      <span>${escapeHtml(b.label || '')}</span>
                      <span${tone === 'emerald' ? ' style="color: #059669;"' : tone === 'danger' ? ' style="color: #B91C1C;"' : ''}>${escapeHtml(b.valueLabel || '')}</span>
                    </div>
                    <div class="weight-bar-track">
                      <div class="weight-bar-fill" style="width: ${pct}%; background: ${color};"></div>
                    </div>
                  </div>`;
                })
                .join('')}
              ${data.footnote ? `<p style="font-size: 0.82rem; color: var(--color-neutral-500, #64748B); line-height: 1.55; margin-top: 22px; text-align: center;">${escapeHtml(data.footnote)}</p>` : ''}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'why_us_gear_pack': {
      const cards = Array.isArray(data.cards) ? data.cards : [];
      return `<section id="${secId}" class="section-padding why-section-alt">
        <div class="container">
          <div class="why-section-header">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="gear-grid">
            ${cards
              .map((c: any, idx: number) => {
                const isAlpine = c.tone === 'alpine' || (!c.tone && idx % 2 === 1);
                return `<div class="gear-card">
                  <div class="pillar-icon-box${isAlpine ? ' pillar-icon-box--alpine' : ''}">${renderWhyUsSvgIcon(String(c.icon || 'shirt'), 24)}</div>
                  <h4 class="gear-card-title">${escapeHtml(c.title || '')}</h4>
                  <div class="gear-card-status"${isAlpine ? ' style="color: var(--color-alpine-blue, #2C82C9);"' : ''}>${escapeHtml(c.statusLabel || '')}</div>
                  <p style="font-size: 0.88rem; color: var(--color-neutral-600, #475569); line-height: 1.65; margin: 0;">${escapeHtml(c.description || '')}</p>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'why_us_mountain_leaders': {
      const guides = Array.isArray(data.guides) ? data.guides : [];
      return `<section id="${secId}" class="section-padding why-section-light">
        <div class="container">
          <div class="why-section-header">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="guides-grid">
            ${guides
              .map((g: any) => {
                const imgUrl = resolveAssetUrl(
                  String(g.photoUrl || ''),
                  rootPrefix,
                  'team images/lal-gurunng.avif'
                );
                return `<div class="guide-card">
                  <div class="guide-photo-wrap"><img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(g.photoAlt || g.name || '')}" loading="lazy"></div>
                  <div class="guide-card-body">
                    <div class="guide-role">${renderWhyUsSvgIcon(String(g.roleIcon || 'compass'), 14)}<span>${escapeHtml(g.role || '')}</span></div>
                    <h3 class="guide-name">${escapeHtml(g.name || '')}</h3>
                    <p class="guide-bio">${escapeHtml(g.bio || '')}</p>
                    <div class="guide-specialties">${renderWhyUsSvgIcon(String(g.specialtyIcon || 'shield_check'), 14)}<span><strong>Specialties:</strong> ${escapeHtml(g.specialties || '')}</span></div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          ${
            data.ctaLabel
              ? `<div class="text-center" style="margin-top: 36px;">
                  <a href="${escapeAttr(data.ctaUrl || 'team')}" class="btn btn-primary" style="border-radius: 9999px; padding: 13px 28px;"><span>${escapeHtml(data.ctaLabel)}</span></a>
                </div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'why_us_reviews_hub': {
      const tabs = Array.isArray(data.platformTabs) ? data.platformTabs : [];
      const pills = Array.isArray(data.routePills) ? data.routePills : [];
      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      return `<section id="${secId}" class="section-padding why-section-alt">
        <div class="container">
          <div class="why-section-header">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="interactive-review-container">
            <div class="review-filter-tabs" role="tablist">
              ${tabs
                .map(
                  (t: any, idx: number) => `<button type="button" class="review-tab-btn${idx === 0 ? ' active' : ''}" data-platform="${escapeAttr(t.key || 'all')}">
                    <span>${escapeHtml(t.label || '')}</span>
                    ${t.ratingText ? `<span class="review-tab-rating">${escapeHtml(t.ratingText)} ★</span>` : ''}
                  </button>`
                )
                .join('')}
            </div>
            <div class="review-trek-pills">
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--color-neutral-500, #64748B); margin-right: 4px;">${escapeHtml(data.routeFilterLabel || 'Filter by Route:')}</span>
              ${pills
                .map(
                  (p: any, idx: number) => `<button type="button" class="trek-pill-btn${idx === 0 ? ' active' : ''}" data-trek="${escapeAttr(p.key || 'all')}">${escapeHtml(p.label || '')}</button>`
                )
                .join('')}
            </div>
            <div class="interactive-review-grid" id="reviews-card-container">
              ${reviews
                .map((r: any) => {
                  const isGoogle = r.platform === 'google';
                  return `<div class="interactive-review-card" data-platform="${escapeAttr(r.platform || 'tripadvisor')}" data-trek="${escapeAttr(r.trekKey || 'everest')}">
                    <div>
                      <div class="review-card-top">
                        <span class="review-platform-pill ${isGoogle ? 'review-platform-pill--alpine' : 'review-platform-pill--emerald'}">${escapeHtml(r.platformBadge || '')}</span>
                        <span style="color: ${isGoogle ? '#2C82C9' : '#059669'}; font-size: 0.78rem;">${'★'.repeat(Math.min(5, Math.max(1, Number(r.rating) || 5)))}</span>
                      </div>
                      <h4 class="review-card-title">${escapeHtml(r.title || '')}</h4>
                      <p class="review-card-text">${escapeHtml(r.text || '')}</p>
                    </div>
                    <div class="review-card-author">
                      <div class="review-avatar">${escapeHtml(r.initials || 'TR')}</div>
                      <div>
                        <div style="font-weight: 700; color: var(--color-primary-navy, #0C2B4E); font-size: 0.88rem;">${escapeHtml(r.authorName || '')}</div>
                        <div style="font-size: 0.76rem; color: var(--color-neutral-500, #64748B);">${escapeHtml(r.authorMeta || '')}</div>
                      </div>
                    </div>
                  </div>`;
                })
                .join('')}
              <div id="no-reviews-msg" style="display: none; grid-column: 1 / -1; text-align: center; padding: 48px 24px;">
                <p>${escapeHtml(data.emptyMessage || 'No traveler reviews match both selected filters simultaneously.')}</p>
                <button type="button" id="reset-review-filters-btn" class="btn btn-primary">${escapeHtml(data.resetButtonLabel || 'Show All Verified Reviews')}</button>
              </div>
            </div>
            ${
              data.ctaLabel
                ? `<div class="text-center" style="margin-top: 32px;">
                    <a href="${escapeAttr(data.ctaUrl || 'reviews')}" class="btn btn-primary" style="border-radius: 9999px; padding: 13px 28px;"><span>${escapeHtml(data.ctaLabel)}</span></a>
                  </div>`
                : ''
            }
          </div>
        </div>
      </section>`;
    }

    case 'why_us_certifications_hub': {
      const authorities = Array.isArray(data.authorities) ? data.authorities : [];
      return `<section id="${secId}" class="section-padding why-section-light">
        <div class="container">
          <div class="why-section-header">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="statutory-grid">
            ${authorities
              .map((a: any) => {
                const logoUrl = resolveAssetUrl(
                  String(a.logoUrl || ''),
                  rootPrefix,
                  'images/associations/logo-nepal-gov.svg'
                );
                return `<div class="statutory-card">
                  <div class="statutory-badge-row">
                    <span class="statutory-type">${escapeHtml(a.typeLabel || '')}</span>
                    <img src="${escapeAttr(logoUrl)}" alt="${escapeAttr(a.logoAlt || a.title || '')}" height="28" style="max-height: 28px;">
                  </div>
                  <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--color-primary-navy, #0C2B4E); margin: 0; font-family: var(--font-heading);">${escapeHtml(a.title || '')}</h4>
                  <p style="font-size: 0.86rem; color: var(--color-neutral-600, #475569); line-height: 1.6; margin: 0;">${escapeHtml(a.description || '')}</p>
                </div>`;
              })
              .join('')}
          </div>
          ${
            data.bondedTitle
              ? `<div class="bonded-banner">
                  <div class="bonded-icon-box" aria-hidden="true">${renderWhyUsSvgIcon('shield_check', 28)}</div>
                  <div>
                    <h3 style="font-size: 1.22rem; font-weight: 800; color: var(--color-primary-navy, #0C2B4E); margin: 0 0 6px 0; font-family: var(--font-heading);">${escapeHtml(data.bondedTitle)}</h3>
                    <p style="font-size: 0.92rem; color: var(--color-neutral-600, #475569); line-height: 1.65; margin: 0;">${escapeHtml(data.bondedDescription || '')}</p>
                  </div>
                  ${
                    data.bondedCtaLabel
                      ? `<div><a href="${escapeAttr(data.bondedCtaUrl || 'legal-documents')}" class="btn btn-primary" style="border-radius: 9999px; padding: 12px 24px; font-size: 0.9rem; white-space: nowrap;"><span>${escapeHtml(data.bondedCtaLabel)}</span></a></div>`
                      : ''
                  }
                </div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'why_us_faq_showcase': {
      const items = Array.isArray(data.items) ? data.items : [];
      return `<section id="${secId}" class="section-padding why-section-alt">
        <div class="container" style="max-width: 900px;">
          <div class="why-section-header" style="margin-bottom: 34px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p class="section-desc">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
                      <span class="faq-icon-bubble" aria-hidden="true">?</span>
                      <span class="faq-question-title">${escapeHtml(it.question || '')}</span>
                    </span>
                    <span class="faq-chevron" aria-hidden="true">▼</span>
                  </button>
                  <div class="faq-accordion-body">
                    <p>${escapeHtml(it.answer || '')}</p>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
