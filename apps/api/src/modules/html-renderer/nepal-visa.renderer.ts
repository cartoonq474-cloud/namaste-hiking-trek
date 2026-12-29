/**
 * Dedicated HTML renderer for all 8 structured `/nepal-visa` sections
 * (`layoutStyle: 'nepal_visa_*'`) used when previewing/rendering `nepal-visa`
 * from the Admin CMS.
 *
 * Includes both individual section rendering (`renderNepalVisaStructuredSection`)
 * and full 2-column `.guide-layout-split` page composition
 * (`renderNepalVisaPageComposition`) matching `nepal-visa.html`.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

interface PageSectionLike {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: unknown;
}

function asObj(val: unknown): Record<string, any> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, any>)
    : {};
}

function svgIcon(icon: string, color = 'currentColor', size = 17): string {
  const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink: 0;"`;
  switch (icon) {
    case 'passport':
      return `<svg ${common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
    case 'hotel':
      return `<svg ${common}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
    case 'credit_card':
      return `<svg ${common}><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`;
    case 'plane':
      return `<svg ${common}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
    case 'check_circle':
      return `<svg ${common}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    case 'globe':
      return `<svg ${common}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    case 'alert_triangle':
      return `<svg ${common}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'map_pin':
      return `<svg ${common}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case 'clock':
      return `<svg ${common}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
    case 'file_text':
      return `<svg ${common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
    case 'help_circle':
      return `<svg ${common}><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    case 'shield':
      return `<svg ${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    case 'calendar':
      return `<svg ${common}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
    case 'info':
    default:
      return `<svg ${common}><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  }
}

function renderInnerBodyBlock(
  section: PageSectionLike,
  helpers: RenderHelpers
): string | null {
  const data = asObj(section.contentJson);
  const style = String(data.layoutStyle || data.heroStyle || '');
  const { escapeHtml, escapeAttr } = helpers;

  switch (style) {
    case 'nepal_visa_fees': {
      const anchorId = escapeAttr(String(data.anchorId || 'fees'));
      const heading = String(data.heading || section.heading || 'Official Nepal Tourist Visa on Arrival Fees (2026)').trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const cols: string[] = Array.isArray(data.columns) && data.columns.length >= 4
        ? data.columns.map((c: unknown) => String(c || ''))
        : ['Visa Duration', 'Official Fee (USD)', 'Best Suited For', 'Privilege'];
      const tiers = Array.isArray(data.tiers)
        ? data.tiers
        : Array.isArray(data.rows)
          ? data.rows.map((r: unknown[]) => ({
              duration: String(r[0] || ''),
              fee: String(r[1] || ''),
              bestSuitedFor: String(r[2] || ''),
              privilege: String(r[3] || 'Multiple Entry'),
            }))
          : [];

      const rowsHtml = tiers
        .map(
          (t: any) => `<tr>
            <td><strong>${escapeHtml(t.duration || '')}</strong></td>
            <td><span style="color: #10B981; font-weight: 800; font-size: 1.15rem;">${escapeHtml(t.fee || '')}</span></td>
            <td>${escapeHtml(t.bestSuitedFor || '')}</td>
            <td>${escapeHtml(t.privilege || '')}</td>
          </tr>`
        )
        .join('\n');

      const tone = String(data.calloutTone || 'info');
      const toneClass =
        tone === 'warning' || tone === 'success' || tone === 'emergency'
          ? `guide-callout-${tone}`
          : 'guide-callout-info';
      const calloutTitle = String(data.calloutTitle || '').trim();
      const calloutBody = String(data.calloutBody || '').trim();
      const showCallout = data.showCallout !== false && (calloutTitle || calloutBody);

      const calloutHtml = showCallout
        ? `<div class="guide-callout ${toneClass}" style="border-left: none;">
            <div class="guide-callout-icon" style="display: flex; align-items: center; justify-content: center; color: #1E40AF;">
              ${svgIcon(tone === 'warning' || tone === 'emergency' ? 'alert_triangle' : tone === 'success' ? 'check_circle' : 'info', 'currentColor', 22)}
            </div>
            <div>
              ${calloutTitle ? `<h4 style="font-size: 1rem; color: #1E40AF; margin-bottom: 4px; font-weight: 800;">${escapeHtml(calloutTitle)}</h4>` : ''}
              ${calloutBody ? `<p style="font-size: 0.92rem; color: #1E3A8A; margin: 0; line-height: 1.55;">${escapeHtml(calloutBody)}</p>` : ''}
            </div>
          </div>`
        : '';

      return `<div id="${anchorId}" style="margin-bottom: 44px;">
        <h2 style="font-size: 1.85rem; color: #0F172A; font-weight: 800; margin-bottom: 14px;">${escapeHtml(heading)}</h2>
        ${intro ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.65; margin-bottom: 20px;">${escapeHtml(intro)}</p>` : ''}
        <div class="guide-data-table-wrap">
          <table class="guide-data-table">
            <thead><tr>${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        ${calloutHtml}
      </div>`;
    }

    case 'nepal_visa_airport_steps': {
      const anchorId = escapeAttr(String(data.anchorId || 'airport-procedure'));
      const heading = String(data.heading || section.heading || 'Step-by-Step Arrival Procedure at Kathmandu Airport (KTM)').trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const steps = Array.isArray(data.steps) ? data.steps : [];

      const stepsHtml = steps
        .map((step: any, idx: number) => {
          const num = String(step.stepNumber || idx + 1);
          const linkHtml =
            step.linkLabel && step.linkUrl
              ? ` <a href="${escapeAttr(step.linkUrl)}" target="_blank" rel="noopener" style="color: #10B981; font-weight: 600;">${escapeHtml(step.linkLabel)}</a>.`
              : '';
          const afterLink = step.afterLinkText ? ` ${escapeHtml(step.afterLinkText)}` : '';
          const optB =
            step.secondaryOptionLabel || step.secondaryDescription
              ? `<br>${step.secondaryOptionLabel ? `<strong>${escapeHtml(step.secondaryOptionLabel)}</strong> ` : ''}${escapeHtml(step.secondaryDescription || '')}`
              : '';
          return `<div class="visa-step-card">
            <div class="visa-step-badge">${escapeHtml(num)}</div>
            <div>
              <h3 style="font-size: 1.2rem; color: #0F172A; margin-bottom: 6px;">${escapeHtml(step.title || '')}</h3>
              <p style="font-size: 0.94rem; color: #475569; line-height: 1.6;">
                ${step.primaryOptionLabel ? `<strong>${escapeHtml(step.primaryOptionLabel)}</strong> ` : ''}${escapeHtml(step.description || '')}${linkHtml}${afterLink}${optB}
              </p>
            </div>
          </div>`;
        })
        .join('\n');

      return `<div id="${anchorId}" style="margin-bottom: 44px;">
        <h2 style="font-size: 1.85rem; color: #0F172A; font-weight: 800; margin-bottom: 14px;">${escapeHtml(heading)}</h2>
        ${intro ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.65; margin-bottom: 24px;">${escapeHtml(intro)}</p>` : ''}
        <div style="display: flex; flex-direction: column; gap: 20px;">${stepsHtml}</div>
      </div>`;
    }

    case 'nepal_visa_documents': {
      const anchorId = escapeAttr(String(data.anchorId || 'requirements'));
      const heading = String(data.heading || section.heading || 'Mandatory Entry Documents Checklist').trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const items = Array.isArray(data.items) ? data.items : [];

      const cardsHtml = items
        .map(
          (item: any) => `<div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 18px;">
            <strong style="color: #0F172A; display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              ${svgIcon(String(item.icon || 'file_text'), '#10b981', 17)}
              <span>${escapeHtml(item.title || '')}</span>
            </strong>
            <p style="font-size: 0.88rem; color: #64748B; margin: 0;">${escapeHtml(item.description || '')}</p>
          </div>`
        )
        .join('\n');

      return `<div id="${anchorId}" style="margin-bottom: 44px;">
        <h2 style="font-size: 1.85rem; color: #0F172A; font-weight: 800; margin-bottom: 14px;">${escapeHtml(heading)}</h2>
        ${intro ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.65; margin-bottom: 18px;">${escapeHtml(intro)}</p>` : ''}
        <div class="visa-req-grid">${cardsHtml}</div>
      </div>`;
    }

    case 'nepal_visa_eligibility': {
      const anchorId = escapeAttr(String(data.anchorId || 'eligibility'));
      const heading = String(data.heading || section.heading || 'Nationalities & Visa Exemptions').trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const rules = Array.isArray(data.rules) ? data.rules : [];

      const listHtml = rules
        .map((rule: any) => {
          const color =
            rule.tone === 'restricted'
              ? '#D97706'
              : rule.tone === 'info'
                ? '#2563EB'
                : '#10b981';
          return `<li style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px; font-size: 0.94rem; color: #334155;">
            <span style="display: inline-flex; align-items: center; gap: 7px; vertical-align: middle; margin-right: 4px;">${svgIcon(String(rule.icon || 'check_circle'), color, 16)}<strong>${escapeHtml(rule.label || '')}:</strong></span> ${escapeHtml(rule.description || '')}
          </li>`;
        })
        .join('\n');

      return `<div id="${anchorId}" style="margin-bottom: 44px;">
        <h2 style="font-size: 1.85rem; color: #0F172A; font-weight: 800; margin-bottom: 14px;">${escapeHtml(heading)}</h2>
        ${intro ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.65; margin-bottom: 16px;">${escapeHtml(intro)}</p>` : ''}
        <ul style="list-style: none; display: flex; flex-direction: column; gap: 12px; padding: 0;">${listHtml}</ul>
      </div>`;
    }

    case 'nepal_visa_extension': {
      const anchorId = escapeAttr(String(data.anchorId || 'extension'));
      const heading = String(data.heading || section.heading || 'Extending Your Visa in Nepal').trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const rows = Array.isArray(data.rows) ? data.rows : [];

      const rowsHtml = rows
        .map(
          (row: any, idx: number) => `<p style="color: #475569; font-size: 0.95rem; line-height: 1.6; margin-bottom: ${idx === rows.length - 1 ? '0' : '12px'}; display: flex; align-items: flex-start; gap: 8px;">
            <span style="margin-top: 3px; display: inline-flex;">${svgIcon(String(row.icon || 'info'), '#10b981', 17)}</span>
            <span><strong>${escapeHtml(row.label || '')}:</strong> ${escapeHtml(row.description || '')}</span>
          </p>`
        )
        .join('\n');

      return `<div id="${anchorId}" style="margin-bottom: 44px;">
        <h2 style="font-size: 1.85rem; color: #0F172A; font-weight: 800; margin-bottom: 14px;">${escapeHtml(heading)}</h2>
        ${intro ? `<p style="color: #475569; font-size: 1.05rem; line-height: 1.65; margin-bottom: 16px;">${escapeHtml(intro)}</p>` : ''}
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 24px;">${rowsHtml}</div>
      </div>`;
    }

    case 'nepal_visa_faqs': {
      const anchorId = escapeAttr(String(data.anchorId || 'faqs'));
      const heading = String(data.heading || section.heading || 'Frequently Asked Visa Questions').trim();
      const intro = String(data.intro || section.subheading || '').trim();
      const items = Array.isArray(data.items) ? data.items : [];

      const itemsHtml = items
        .map(
          (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
            <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
              <span class="faq-header-left">
                <span class="faq-icon-bubble" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>
                <span class="faq-question-title">${escapeHtml(it.question || '')}</span>
              </span>
              <span class="faq-chevron" aria-hidden="true">▼</span>
            </button>
            <div class="faq-accordion-body"><p>${escapeHtml(it.answer || '')}</p></div>
          </div>`
        )
        .join('\n');

      return `<div id="${anchorId}" style="margin-bottom: 44px;">
        <h2 style="font-size: 1.85rem; color: #0F172A; font-weight: 800; margin-bottom: 20px;">${escapeHtml(heading)}</h2>
        ${intro ? `<p style="color: #475569; font-size: 1rem; line-height: 1.65; margin-bottom: 18px;">${escapeHtml(intro)}</p>` : ''}
        <div class="faq-frame-container">${itemsHtml}</div>
      </div>`;
    }

    default:
      return null;
  }
}

function renderSidebarAside(section: PageSectionLike, helpers: RenderHelpers): string {
  const data = asObj(section.contentJson);
  const { escapeHtml, escapeAttr } = helpers;
  const title = String(data.title || section.heading || 'Visa Guide Sections').trim();
  const navLinks = Array.isArray(data.navLinks) ? data.navLinks : [];
  const relatedHeading = String(data.relatedHeading || 'Next Travel Guide').trim();
  const relatedLinks = Array.isArray(data.relatedLinks) ? data.relatedLinks : [];

  const navHtml = navLinks
    .map(
      (link: any) =>
        `<li><a href="${escapeAttr(link.href || '#')}" style="display: flex; align-items: center; gap: 8px;">${svgIcon(String(link.icon || 'file_text'), 'currentColor', 16)}<span>${escapeHtml(link.label || '')}</span></a></li>`
    )
    .join('\n');

  const relatedHtml = relatedLinks.length
    ? `<div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #E2E8F0;">
        <h4 style="font-size: 0.95rem; font-weight: 800; color: #0F172A; margin-bottom: 8px;">${escapeHtml(relatedHeading)}</h4>
        ${relatedLinks
          .map(
            (r: any, idx: number) =>
              `<a href="${escapeAttr(r.href || '#')}" style="font-size: 0.88rem; color: #10B981; font-weight: 600; text-decoration: none; display: block;${idx < relatedLinks.length - 1 ? ' margin-bottom: 6px;' : ''}">→ ${escapeHtml(r.label || '')}</a>`
          )
          .join('\n')}
      </div>`
    : '';

  return `<aside>
    <div class="guide-sidebar-nav">
      <h3 class="guide-sidebar-title">${escapeHtml(title)}</h3>
      <ul class="guide-sidebar-links">${navHtml}</ul>
      ${relatedHtml}
    </div>
  </aside>`;
}

export function renderNepalVisaStructuredSection(
  section: PageSectionLike,
  rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const data = asObj(section.contentJson);
  const style = String(data.layoutStyle || data.heroStyle || '');
  if (!style.startsWith('nepal_visa_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;

  if (style === 'nepal_visa_hero') {
    const bg = resolveAssetUrl(
      String(data.backgroundImageUrl || data.imageUrl || 'images/hero-himalayas.jpg'),
      rootPrefix,
      'images/hero-himalayas.jpg'
    );
    const badge = String(data.badge || '').trim();
    const title = String(data.title || section.heading || 'Nepal Tourist Visa Guide (2026)').trim();
    const desc = String(data.description || section.subheading || '').trim();
    const primaryLabel = String(data.primaryCtaLabel || data.ctaLabel || '').trim();
    const primaryUrl = String(data.primaryCtaUrl || data.ctaUrl || '#fees').trim();
    const secondaryLabel = String(data.secondaryCtaLabel || '').trim();
    const secondaryUrl = String(data.secondaryCtaUrl || '#airport-procedure').trim();
    const showScrollCue = data.showScrollCue !== false;
    const scrollCueLabel = String(data.scrollCueLabel || 'Scroll to Visa Fees & Steps').trim();
    const scrollCueUrl = String(data.scrollCueUrl || '#fees').trim();

    return `<section class="guide-hero-section visa-fullscreen-hero" style="background: linear-gradient(160deg, rgba(7, 29, 54, 0.72) 0%, rgba(12, 34, 62, 0.80) 48%, rgba(15, 23, 42, 0.90) 100%), url('${escapeAttr(bg)}') center/cover no-repeat;">
      <div class="visa-hero-body">
        <div class="container">
          ${badge ? `<span class="badge-alpine">${escapeHtml(badge)}</span>` : ''}
          <h1 class="guide-hero-title">${escapeHtml(title)}</h1>
          ${desc ? `<p class="guide-hero-desc">${escapeHtml(desc)}</p>` : ''}
          ${
            primaryLabel || secondaryLabel
              ? `<div class="visa-hero-actions">
                  ${
                    primaryLabel
                      ? `<a href="${escapeAttr(primaryUrl)}" class="visa-hero-btn visa-hero-btn-primary"><span>${escapeHtml(primaryLabel)}</span></a>`
                      : ''
                  }
                  ${
                    secondaryLabel
                      ? `<a href="${escapeAttr(secondaryUrl)}" class="visa-hero-btn visa-hero-btn-secondary"><span>${escapeHtml(secondaryLabel)}</span></a>`
                      : ''
                  }
                </div>`
              : ''
          }
        </div>
      </div>
      ${
        showScrollCue
          ? `<div class="visa-hero-footer-cue"><a href="${escapeAttr(scrollCueUrl)}" class="visa-scroll-cue"><span>${escapeHtml(scrollCueLabel)}</span></a></div>`
          : ''
      }
    </section>`;
  }

  if (style === 'nepal_visa_sidebar') {
    return `<section class="section-padding"><div class="container">${renderSidebarAside(section, helpers)}</div></section>`;
  }

  const inner = renderInnerBodyBlock(section, helpers);
  if (inner === null) return null;
  return `<section class="section-padding"><div class="container">${inner}</div></section>`;
}

/**
 * Composes the full `/nepal-visa` page when structured `nepal_visa_*` sections are present,
 * placing the hero full-bleed on top and grouping body blocks alongside the sticky sidebar
 * inside `.guide-layout-split`.
 */
export function renderNepalVisaPageComposition(
  sections: PageSectionLike[],
  rootPrefix: string,
  helpers: RenderHelpers,
  renderFallback: (section: PageSectionLike) => string
): string | null {
  const hasVisaStructured = sections.some((s) => {
    const d = asObj(s.contentJson);
    return String(d.layoutStyle || d.heroStyle || '').startsWith('nepal_visa_');
  });
  if (!hasVisaStructured) return null;

  const heroSections: PageSectionLike[] = [];
  const sidebarSections: PageSectionLike[] = [];
  const bodySections: PageSectionLike[] = [];

  for (const sec of sections) {
    const d = asObj(sec.contentJson);
    const style = String(d.layoutStyle || d.heroStyle || '');
    if (style === 'nepal_visa_hero') {
      heroSections.push(sec);
    } else if (style === 'nepal_visa_sidebar') {
      sidebarSections.push(sec);
    } else {
      bodySections.push(sec);
    }
  }

  const heroHtml = heroSections
    .map((s) => renderNepalVisaStructuredSection(s, rootPrefix, helpers) || '')
    .join('\n');

  const bodyHtml = bodySections
    .map((s) => {
      const inner = renderInnerBodyBlock(s, helpers);
      if (inner !== null) return inner;
      return renderFallback(s);
    })
    .join('\n');

  const sidebarHtml = sidebarSections
    .map((s) => renderSidebarAside(s, helpers))
    .join('\n');

  if (!bodyHtml && !sidebarHtml) return heroHtml;

  const mainContentSection = sidebarHtml
    ? `<section class="section-padding">
        <div class="container">
          <div class="guide-layout-split">
            <div class="guide-body-content" style="min-width: 0;">${bodyHtml}</div>
            ${sidebarHtml}
          </div>
        </div>
      </section>`
    : `<section class="section-padding">
        <div class="container">
          <div class="guide-body-content" style="min-width: 0;">${bodyHtml}</div>
        </div>
      </section>`;

  return `${heroHtml}\n${mainContentSection}`;
}
