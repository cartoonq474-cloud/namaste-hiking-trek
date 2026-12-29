/**
 * Dedicated HTML renderer for the structured Travel & Helicopter Insurance page sections
 * (`layoutStyle: 'travel_insurance_*'`) used when previewing/rendering `/travel-insurance`
 * from the Admin Dashboard.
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

interface PageSectionInput {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}

const CALLOUT_TONES: Record<
  string,
  { cls: string; titleColor: string; textColor: string }
> = {
  emergency: {
    cls: 'guide-callout-emergency',
    titleColor: '#991B1B',
    textColor: '#7F1D1D',
  },
  warning: {
    cls: 'guide-callout-warning',
    titleColor: '#92400E',
    textColor: '#78350F',
  },
  info: {
    cls: 'guide-callout-info',
    titleColor: '#1E40AF',
    textColor: '#1E3A8A',
  },
  success: {
    cls: 'guide-callout-success',
    titleColor: '#065F46',
    textColor: '#064E3B',
  },
};

function insIconSvg(name: unknown, size = 18, extraClass = ''): string {
  const s = String(name || 'shield_check');
  const clsAttr = extraClass ? ` class="${extraClass}"` : '';
  const common = `${clsAttr} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (s) {
    case 'shield_plus':
      return `<svg${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`;
    case 'shield':
      return `<svg${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case 'mountain':
      return `<svg${common}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
    case 'mountain_snow':
      return `<svg${common}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>`;
    case 'trees':
      return `<svg${common}><path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/></svg>`;
    case 'dollar_circle':
      return `<svg${common}><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>`;
    case 'hospital':
      return `<svg${common}><path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/></svg>`;
    case 'file_check':
      return `<svg${common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>`;
    case 'alert_triangle':
      return `<svg${common}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'check_square':
      return `<svg${common}><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;
    case 'message_square':
      return `<svg${common}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    case 'compass':
      return `<svg${common}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'activity':
      return `<svg${common}><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`;
    case 'globe':
      return `<svg${common}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    case 'help_circle':
      return `<svg${common}><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'info':
      return `<svg${common}><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    case 'shield_check':
    default:
      return `<svg${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`;
  }
}

function getLayoutStyle(section: PageSectionInput): string {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  return String(data.layoutStyle || data.heroStyle || '');
}

export function renderTravelInsuranceStructuredSection(
  section: PageSectionInput,
  rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const style = getLayoutStyle(section);
  if (!style.startsWith('travel_insurance_')) return null;

  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;

  switch (style) {
    case 'travel_insurance_hero': {
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/himalayan-bg.jpg'),
        rootPrefix,
        'images/himalayan-bg.jpg'
      );
      const title = String(
        data.title || section.heading || 'Nepal Trekking Travel & Helicopter Insurance'
      );
      const desc = String(data.description || section.subheading || '');
      const primaryLabel = String(
        data.primaryCtaLabel || data.ctaLabel || 'Check Policy Requirements'
      );
      const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#coverage');
      const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
      const secondaryAction = String(data.secondaryCtaAction || 'inquiry');
      const secondaryUrl = String(data.secondaryCtaUrl || '/contact');
      const cardTitle = String(
        data.cardTitle || 'Mandatory Trekking Insurance Standard'
      );
      const specs = Array.isArray(data.specs) ? data.specs : [];
      const alertStrong = String(data.alertStrong || '').trim();
      const alertBody = String(data.alertBody || '').trim();

      const secondaryBtnHtml = secondaryLabel
        ? secondaryAction === 'link'
          ? `<a href="${escapeAttr(secondaryUrl)}" class="ins-btn-hero-glass">${insIconSvg('message_square', 17)}<span>${escapeHtml(secondaryLabel)}</span></a>`
          : `<button type="button" class="ins-btn-hero-glass open-inquiry-btn">${insIconSvg('message_square', 17)}<span>${escapeHtml(secondaryLabel)}</span></button>`
        : '';

      const specsHtml = specs
        .map(
          (spec: any) => `<div class="ins-hero-spec-item${spec?.fullSpan ? ' full-span' : ''}">
                <div class="ins-hero-spec-label">
                  ${insIconSvg(spec?.icon || 'shield_check', 14, 'ins-hero-spec-icon')}
                  <span>${escapeHtml(spec?.label || '')}</span>
                </div>
                <div class="ins-hero-spec-value">${escapeHtml(spec?.value || '')}</div>
              </div>`
        )
        .join('\n');

      return `<section class="ins-hero-fullscreen" style="background-image: linear-gradient(105deg, rgba(8, 20, 38, 0.90) 0%, rgba(12, 31, 56, 0.74) 52%, rgba(8, 20, 38, 0.86) 100%), linear-gradient(180deg, rgba(7, 19, 36, 0.55) 0%, rgba(7, 19, 36, 0.15) 45%, rgba(7, 19, 36, 0.82) 100%), url('${escapeAttr(bg)}');">
      <div class="container">
        <div class="ins-hero-grid">
          <div>
            <h1 class="ins-hero-title">${escapeHtml(title)}</h1>
            ${desc ? `<p class="ins-hero-desc">${escapeHtml(desc)}</p>` : ''}
            <div class="ins-hero-actions">
              <a href="${escapeAttr(primaryUrl)}" class="ins-btn-hero-primary">
                ${insIconSvg('check_square', 17)}
                <span>${escapeHtml(primaryLabel)}</span>
              </a>
              ${secondaryBtnHtml}
            </div>
          </div>
          <div class="ins-hero-card">
            <h2 class="ins-hero-card-title">
              ${insIconSvg('shield_check', 20)}
              <span>${escapeHtml(cardTitle)}</span>
            </h2>
            <div class="ins-hero-specs">
              ${specsHtml}
            </div>
            ${
              alertStrong || alertBody
                ? `<div class="ins-hero-alert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0; margin-top: 2px;"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <div>${alertStrong ? `<strong>${escapeHtml(alertStrong)}</strong> ` : ''}${escapeHtml(alertBody)}</div>
            </div>`
                : ''
            }
          </div>
        </div>
      </div>
    </section>`;
    }

    case 'travel_insurance_callout': {
      const tone =
        CALLOUT_TONES[String(data.tone || 'emergency')] || CALLOUT_TONES.emergency;
      const title = String(
        data.title || section.heading || 'The Non-Negotiable 6,000m Altitude Clause'
      );
      const leadText = String(data.leadText || '').trim();
      const highlightClause = String(data.highlightClause || '').trim();
      const trailingText = String(data.trailingText || '').trim();

      return `<div class="guide-callout ${tone.cls}" style="margin-top: 0; border-left: none;">
              <div class="guide-callout-icon-badge">
                ${insIconSvg('alert_triangle', 22)}
              </div>
              <div>
                <h4 style="font-size: 1.12rem; color: ${tone.titleColor}; margin-bottom: 6px; font-weight: 800;">${escapeHtml(title)}</h4>
                <p style="font-size: 0.94rem; color: ${tone.textColor}; margin: 0; line-height: 1.6;">
                  ${escapeHtml(leadText)}${leadText && highlightClause ? ' ' : ''}${highlightClause ? `<strong>${escapeHtml(highlightClause)}</strong>` : ''}${highlightClause && trailingText ? ' ' : ''}${escapeHtml(trailingText)}
                </p>
              </div>
            </div>`;
    }

    case 'travel_insurance_coverage': {
      const anchorId = String(data.anchorId || 'coverage').replace(/^#/, '');
      const heading = String(
        data.heading || section.heading || 'Checklist: What Your Policy Must Include'
      );
      const lead = String(data.lead || section.subheading || '').trim();
      const rawItems = Array.isArray(data.provisions)
        ? data.provisions
        : Array.isArray(data.items)
          ? data.items
          : [];
      const checkSvg =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

      const featured = rawItems.filter((it: any) => it?.featured === true);
      const gridItems = rawItems.filter((it: any) => it?.featured !== true);

      const featuredHtml = featured
        .map(
          (it: any) => `<div class="ins-checklist-featured">
                <div class="ins-check-icon" style="background: #059669; color: #FFFFFF;">
                  ${checkSvg}
                </div>
                <div>
                  <h3 class="ins-check-title">${escapeHtml(it?.title || '')}</h3>
                  <p class="ins-check-desc">${escapeHtml(it?.description || '')}</p>
                </div>
              </div>`
        )
        .join('\n');

      const gridHtml =
        gridItems.length > 0
          ? `<div class="ins-checklist-grid">
                ${gridItems
                  .map(
                    (it: any) => `<div class="ins-check-card">
                  <div class="ins-check-icon">${checkSvg}</div>
                  <div>
                    <h3 class="ins-check-title">${escapeHtml(it?.title || '')}</h3>
                    <p class="ins-check-desc">${escapeHtml(it?.description || '')}</p>
                  </div>
                </div>`
                  )
                  .join('\n')}
              </div>`
          : '';

      return `<div id="${escapeAttr(anchorId)}" class="ins-section">
              <h2 class="ins-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="ins-section-lead">${escapeHtml(lead)}</p>` : ''}
              ${featuredHtml}
              ${gridHtml}
            </div>`;
    }

    case 'travel_insurance_altitude_table': {
      const anchorId = String(data.anchorId || 'altitude-guide').replace(/^#/, '');
      const heading = String(
        data.heading || section.heading || "Match Your Policy to Your Trek's Altitude"
      );
      const lead = String(data.lead || section.subheading || '').trim();
      const headers = Array.isArray(data.columnHeaders)
        ? data.columnHeaders
        : Array.isArray(data.columns)
          ? data.columns
          : ['Trek Category', 'Example Routes', 'Required Altitude Cover'];
      const tierRows = Array.isArray(data.tierRows)
        ? data.tierRows
        : Array.isArray(data.rows)
          ? data.rows.map((r: any) =>
              Array.isArray(r)
                ? { category: r[0], routes: r[1], requiredCover: r[2], icon: 'mountain' }
                : r
            )
          : [];

      const rowsHtml = tierRows
        .map(
          (r: any) => `<tr>
                      <td>
                        <div class="ins-tier-cell">
                          <span class="ins-tier-icon" aria-hidden="true">${insIconSvg(r?.icon || 'mountain', 16)}</span>
                          <strong>${escapeHtml(r?.category || '')}</strong>
                        </div>
                      </td>
                      <td>${escapeHtml(r?.routes || '')}</td>
                      <td>
                        <span class="ins-altitude-cover">
                          ${insIconSvg('shield_check', 15)}
                          <span>${escapeHtml(r?.requiredCover || '')}</span>
                        </span>
                      </td>
                    </tr>`
        )
        .join('\n');

      return `<div id="${escapeAttr(anchorId)}" class="ins-section">
              <h2 class="ins-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="ins-section-lead">${escapeHtml(lead)}</p>` : ''}
              <div class="guide-data-table-wrap">
                <table class="guide-data-table ins-altitude-table">
                  <thead>
                    <tr>
                      ${headers.map((h: any) => `<th>${escapeHtml(h)}</th>`).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${rowsHtml}
                  </tbody>
                </table>
              </div>
            </div>`;
    }

    case 'travel_insurance_providers': {
      const anchorId = String(data.anchorId || 'providers').replace(/^#/, '');
      const heading = String(
        data.heading || section.heading || 'Recommended High-Altitude Travel Insurers'
      );
      const lead = String(data.lead || section.subheading || '').trim();
      const providers = Array.isArray(data.providers)
        ? data.providers
        : Array.isArray(data.items)
          ? data.items
          : [];

      const cardsHtml = providers
        .map(
          (p: any) => `<div class="ins-provider-card">
                  <div class="ins-provider-header">
                    <span class="ins-provider-icon" aria-hidden="true">${insIconSvg(p?.icon || 'shield_check', 19)}</span>
                    <h3 class="ins-provider-name">${escapeHtml(p?.name || p?.title || '')}</h3>
                  </div>
                  <p class="ins-provider-desc">${escapeHtml(p?.description || '')}</p>
                  <div class="ins-provider-meta">
                    <span class="ins-provider-meta-label">
                      ${insIconSvg('globe', 14)}
                      <span>${escapeHtml(p?.availabilityLabel || 'Availability')}</span>
                    </span>
                    <span>${escapeHtml(p?.availabilityValue || p?.badge || 'Worldwide')}</span>
                  </div>
                </div>`
        )
        .join('\n');

      return `<div id="${escapeAttr(anchorId)}" class="ins-section">
              <h2 class="ins-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="ins-section-lead">${escapeHtml(lead)}</p>` : ''}
              <div class="ins-providers-grid">
                ${cardsHtml}
              </div>
            </div>`;
    }

    case 'travel_insurance_rescue_protocol': {
      const anchorId = String(data.anchorId || 'rescue-protocol').replace(/^#/, '');
      const heading = String(
        data.heading || section.heading || 'How Helicopter Evacuation Works in Nepal'
      );
      const lead = String(data.lead || section.subheading || '').trim();
      const steps = Array.isArray(data.steps) ? data.steps : [];

      const stepsHtml = steps
        .map(
          (s: any, idx: number) => `<div class="ins-protocol-step">
                  <div class="ins-step-number">${escapeHtml(s?.stepNumber || String(idx + 1))}</div>
                  <div>
                    <h3 class="ins-step-title">${escapeHtml(s?.title || '')}</h3>
                    <p class="ins-step-desc">${escapeHtml(s?.description || '')}</p>
                  </div>
                </div>`
        )
        .join('\n');

      return `<div id="${escapeAttr(anchorId)}" class="ins-section">
              <h2 class="ins-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="ins-section-lead">${escapeHtml(lead)}</p>` : ''}
              <div class="ins-protocol-timeline">
                ${stepsHtml}
              </div>
            </div>`;
    }

    case 'travel_insurance_faqs': {
      const anchorId = String(data.anchorId || 'faqs').replace(/^#/, '');
      const heading = String(data.heading || section.heading || 'Insurance FAQs');
      const items = Array.isArray(data.items) ? data.items : [];

      const itemsHtml = items
        .map(
          (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
                      <span class="faq-icon-bubble" aria-hidden="true">${insIconSvg('message_square', 15)}</span>
                      <span class="faq-question-title">${escapeHtml(it?.question || '')}</span>
                    </span>
                    <span class="faq-chevron" aria-hidden="true">▼</span>
                  </button>
                  <div class="faq-accordion-body">
                    <p>${escapeHtml(it?.answer || '')}</p>
                  </div>
                </div>`
        )
        .join('\n');

      return `<div id="${escapeAttr(anchorId)}" class="ins-section" style="margin-bottom: 12px;">
              <h2 class="ins-section-title" style="margin-bottom: 20px;">${escapeHtml(heading)}</h2>
              <div class="faq-frame-container">
                ${itemsHtml}
              </div>
            </div>`;
    }

    case 'travel_insurance_sidebar': {
      const title = String(data.title || section.heading || 'Insurance Guide');
      const navLinks = Array.isArray(data.navLinks) ? data.navLinks : [];
      const relatedTitle = String(data.relatedTitle || 'Explore More Guides');
      const relatedGuides = Array.isArray(data.relatedGuides) ? data.relatedGuides : [];
      const verifyVisible = data.verifyCardVisible !== false;
      const verifyTitle = String(data.verifyTitle || 'Unsure if your policy qualifies?');
      const verifyDesc = String(data.verifyDescription || '');
      const verifyPrimaryLabel = String(
        data.verifyPrimaryLabel || 'Ask Our Kathmandu Team'
      );
      const verifyPrimaryAction = String(data.verifyPrimaryAction || 'inquiry');
      const verifyPrimaryUrl = String(data.verifyPrimaryUrl || '/contact');
      const verifyWaLabel = String(data.verifyWhatsappLabel || '').trim();
      const verifyWaUrl = String(
        data.verifyWhatsappUrl || 'https://wa.me/9779849009919'
      );

      const arrowSvg =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0;"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
      const waSvg =
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true" style="flex-shrink: 0;"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

      const primaryCtaHtml =
        verifyPrimaryAction === 'link'
          ? `<a href="${escapeAttr(verifyPrimaryUrl)}" class="btn btn-primary" style="width: 100%; padding: 10px 14px; font-size: 0.88rem; text-align: center;">${escapeHtml(verifyPrimaryLabel)}</a>`
          : `<button type="button" class="btn btn-primary open-inquiry-btn" style="width: 100%; padding: 10px 14px; font-size: 0.88rem;">${escapeHtml(verifyPrimaryLabel)}</button>`;

      return `<aside>
            <div class="guide-sidebar-nav">
              <h3 class="guide-sidebar-title">${escapeHtml(title)}</h3>
              <ul class="guide-sidebar-links">
                ${navLinks
                  .map(
                    (l: any) =>
                      `<li><a href="${escapeAttr(l?.href || '#')}" class="ins-sidebar-link">${insIconSvg(l?.icon || 'check_square', 16)}<span>${escapeHtml(l?.label || '')}</span></a></li>`
                  )
                  .join('\n')}
              </ul>
              ${
                relatedGuides.length > 0
                  ? `<div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #E2E8F0;">
                <h4 style="font-size: 0.95rem; font-weight: 800; color: #0F172A; margin-bottom: 12px;">${escapeHtml(relatedTitle)}</h4>
                ${relatedGuides
                  .map(
                    (g: any) =>
                      `<a href="${escapeAttr(g?.href || '#')}" class="ins-sidebar-guide-link">${arrowSvg}<span>${escapeHtml(g?.label || '')}</span></a>`
                  )
                  .join('\n')}
              </div>`
                  : ''
              }
              ${
                verifyVisible
                  ? `<div class="ins-sidebar-verify-card">
                <h4 class="ins-sidebar-verify-title">${escapeHtml(verifyTitle)}</h4>
                ${verifyDesc ? `<p class="ins-sidebar-verify-desc">${escapeHtml(verifyDesc)}</p>` : ''}
                <div class="ins-sidebar-verify-actions">
                  ${primaryCtaHtml}
                  ${
                    verifyWaLabel
                      ? `<a href="${escapeAttr(verifyWaUrl)}" target="_blank" rel="noopener" class="ins-sidebar-whatsapp-btn">${waSvg}<span>${escapeHtml(verifyWaLabel)}</span></a>`
                      : ''
                  }
                </div>
              </div>`
                  : ''
              }
            </div>
          </aside>`;
    }

    default:
      return null;
  }
}

/**
 * Full-page compositor for `/travel-insurance` so the full-screen split hero
 * sits above `#insurance-guide-content > .container > .guide-layout-split`
 * (left `.guide-body-content` + right sticky `<aside>`).
 */
export function renderTravelInsurancePageComposition(
  visibleSections: PageSectionInput[],
  rootPrefix: string,
  helpers: RenderHelpers,
  renderFallback: (section: PageSectionInput) => string
): { bodyHtml: string; bodyClass: string } | null {
  const hasInsuranceSections = visibleSections.some((s) =>
    getLayoutStyle(s).startsWith('travel_insurance_')
  );
  if (!hasInsuranceSections) return null;

  const heroBlocks: string[] = [];
  const mainBodyBlocks: string[] = [];
  const sidebarBlocks: string[] = [];

  for (const sec of visibleSections) {
    const style = getLayoutStyle(sec);
    if (style === 'travel_insurance_hero') {
      const h = renderTravelInsuranceStructuredSection(sec, rootPrefix, helpers);
      if (h) heroBlocks.push(h);
    } else if (style === 'travel_insurance_sidebar') {
      const h = renderTravelInsuranceStructuredSection(sec, rootPrefix, helpers);
      if (h) sidebarBlocks.push(h);
    } else if (style.startsWith('travel_insurance_')) {
      const h = renderTravelInsuranceStructuredSection(sec, rootPrefix, helpers);
      if (h) mainBodyBlocks.push(h);
    } else {
      mainBodyBlocks.push(renderFallback(sec));
    }
  }

  const splitHtml =
    mainBodyBlocks.length > 0 || sidebarBlocks.length > 0
      ? `<section id="insurance-guide-content" class="section-padding">
      <div class="container">
        <div class="guide-layout-split">
          <div class="guide-body-content">
            ${mainBodyBlocks.join('\n\n')}
          </div>
          ${sidebarBlocks.join('\n')}
        </div>
      </div>
    </section>`
      : '';

  return {
    bodyHtml: [...heroBlocks, splitHtml].filter(Boolean).join('\n\n'),
    bodyClass: 'ins-fullscreen-page',
  };
}
