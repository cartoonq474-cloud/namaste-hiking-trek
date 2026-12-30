/**
 * Dedicated HTML renderer for all 8 structured Recommended Medical Kit sections
 * (`layoutStyle: 'medkit_*'`) mirroring `recommended-medical-kit.html`'s exact CSS classes.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const PILL_CLASS_MAP: Record<string, string> = {
  emerald: 'medkit-pill-emerald',
  blue: 'medkit-pill-blue',
  amber: 'medkit-pill-amber',
  red: 'medkit-pill-red',
  slate: 'medkit-pill-slate',
};

function getHeroIconSvg(icon: unknown): string {
  switch (String(icon || '')) {
    case 'activity':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>';
    case 'first_aid':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 9v6"/><path d="M9 12h6"/></svg>';
    case 'droplet':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>';
    case 'shield_plus':
      return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12h6"/><path d="M12 9v6"/></svg>';
    case 'pill':
    default:
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>';
  }
}

function getNoteIconSvg(icon: unknown): string {
  switch (String(icon || '')) {
    case 'clock':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
    case 'check':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
    case 'alert':
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    case 'info':
    default:
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
  }
}

export function renderMedicalKitStructuredSection(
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
  if (!style.startsWith('medkit_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(String(data.anchorId || section.sectionKey || style).replace(/^#/, ''));

  switch (style) {
    case 'medkit_hero_showcase': {
      const rawBg = String(data.backgroundImageUrl || data.imageUrl || '').trim();
      const customBgStyle =
        rawBg && rawBg !== 'images/hero-himalayas.jpg'
          ? ` style="background: linear-gradient(135deg, rgba(7,29,54,0.88) 0%, rgba(12,43,78,0.92) 55%, rgba(7,29,54,0.95) 100%), url('${escapeAttr(resolveAssetUrl(rawBg, rootPrefix, 'images/hero-himalayas.jpg'))}') center/cover no-repeat;"`
          : '';
      const title = String(data.title || section.heading || 'Recommended Nepal Trekking Medical Kit');
      const desc = String(data.description || section.subheading || '');
      const cards = Array.isArray(data.quickCards) ? data.quickCards : [];

      return `<section class="medkit-hero"${customBgStyle}>
      <div class="container">
        <div class="medkit-hero-inner">
          <h1 class="medkit-hero-title">${escapeHtml(title)}</h1>
          ${desc ? `<p class="medkit-hero-desc">${escapeHtml(desc)}</p>` : ''}
        </div>
        ${
          cards.length
            ? `<div class="medkit-hero-grid" aria-label="Quick section directory">
                ${cards
                  .map(
                    (c: any) => `<a href="${escapeAttr(c.href || '#overview')}" class="medkit-hero-card">
                      <div class="medkit-hero-card-head">
                        <div class="medkit-hero-card-title">${escapeHtml(c.title || '')}</div>
                        ${getHeroIconSvg(c.icon)}
                      </div>
                      <div class="medkit-hero-card-sub">${escapeHtml(c.subtitle || '')}</div>
                    </a>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>
    </section>`;
    }

    case 'medkit_overview_disclaimer': {
      const heading = String(data.heading || section.heading || '');
      const lead = String(data.lead || section.subheading || '');
      const pillars = Array.isArray(data.pillars) ? data.pillars : [];

      return `<section id="${secId}" class="medkit-band medkit-band-white">
      <div class="container">
        <div class="medkit-band-head">
          <div class="medkit-band-head-left">
            <div>
              <h2 class="medkit-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="medkit-section-lead">${escapeHtml(lead)}</p>` : ''}
            </div>
          </div>
        </div>
        <div class="guide-callout guide-callout-warning" style="margin: 0; border-left: none;">
          <div class="guide-callout-icon" style="display: flex; align-items: center; justify-content: center; color: #B45309; margin-top: 2px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          </div>
          <div>
            <h3 style="font-size: 1.05rem; color: #92400E; margin-bottom: 4px; font-weight: 800;">${escapeHtml(data.disclaimerTitle || 'Important Medical Disclaimer')}</h3>
            <p style="font-size: 0.95rem; color: #78350F; margin: 0; line-height: 1.6;">${escapeHtml(data.disclaimerBody || '')}</p>
          </div>
        </div>
        <div class="medkit-overview-grid">
          ${pillars
            .map(
              (p: any) => `<div class="medkit-overview-card">
                <h3>${escapeHtml(p.title || '')}</h3>
                <p>${escapeHtml(p.description || '')}</p>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'medkit_altitude_meds': {
      const heading = String(data.heading || section.heading || '');
      const lead = String(data.lead || section.subheading || '');
      const tiles = Array.isArray(data.detailTiles) ? data.detailTiles : [];
      const drugs = Array.isArray(data.emergencyDrugs) ? data.emergencyDrugs : [];

      return `<section id="${secId}" class="medkit-band medkit-band-soft">
      <div class="container">
        <div class="medkit-band-head">
          <div class="medkit-band-head-left">
            <div>
              <h2 class="medkit-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="medkit-section-lead">${escapeHtml(lead)}</p>` : ''}
            </div>
          </div>
        </div>
        <div class="medkit-altitude-split">
          <div class="medkit-feature-card">
            <div>
              <div class="medkit-feature-header">
                <h3 class="medkit-feature-title">${escapeHtml(data.primaryDrugTitle || 'Acetazolamide (Diamox)')}</h3>
              </div>
              <div class="medkit-detail-grid">
                ${tiles
                  .map(
                    (t: any) => `<div class="medkit-detail-tile${t.fullSpan ? ' full-span' : ''}">
                      <h4 class="medkit-detail-title">${escapeHtml(t.title || '')}</h4>
                      <p class="medkit-detail-text">${escapeHtml(t.text || '')}</p>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="medkit-alert-box">
              ${getNoteIconSvg('alert')}
              <div><strong>${escapeHtml(data.allergyAlertLabel || 'Sulfa Allergy Warning:')}</strong> ${escapeHtml(data.allergyAlertText || '')}</div>
            </div>
          </div>
          <aside class="medkit-guide-panel" aria-label="Emergency altitude drugs carried by lead guide">
            <div>
              <div class="medkit-guide-panel-head">
                <h3 class="medkit-guide-panel-title">${escapeHtml(data.emergencyPanelTitle || 'Emergency Altitude Drugs')}</h3>
              </div>
              <div class="medkit-guide-drug-list">
                ${drugs
                  .map(
                    (d: any) => `<div class="medkit-guide-drug">
                      <div class="medkit-guide-drug-top">
                        <h4>${escapeHtml(d.name || '')}</h4>
                      </div>
                      <p>${escapeHtml(d.description || '')}</p>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>
            ${
              data.guideFooterNote
                ? `<div class="medkit-guide-foot">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    <span>${escapeHtml(data.guideFooterNote)}</span>
                  </div>`
                : ''
            }
          </aside>
        </div>
      </div>
    </section>`;
    }

    case 'medkit_pain_relief':
    case 'medkit_stomach_care':
    case 'medkit_blister_care':
    case 'medkit_water_sanitation': {
      const heading = String(data.heading || section.heading || '');
      const lead = String(data.lead || section.subheading || '');
      const cards = Array.isArray(data.cards) ? data.cards : [];
      const isSoft =
        data.bandTheme === 'soft' ||
        style === 'medkit_stomach_care' ||
        style === 'medkit_water_sanitation';
      const bandClass = isSoft ? 'medkit-band medkit-band-soft' : 'medkit-band medkit-band-white';
      const gridClass =
        cards.length === 2
          ? 'medkit-grid-2'
          : cards.length === 3
            ? 'medkit-grid-3'
            : 'medkit-grid-4';

      return `<section id="${secId}" class="${bandClass}">
      <div class="container">
        <div class="medkit-band-head">
          <div class="medkit-band-head-left">
            <div>
              <h2 class="medkit-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="medkit-section-lead">${escapeHtml(lead)}</p>` : ''}
            </div>
          </div>
        </div>
        <div class="${gridClass}">
          ${cards
            .map((c: any) => {
              const pillCls = PILL_CLASS_MAP[String(c.pillTone || 'emerald')] || 'medkit-pill-emerald';
              const pillHtml = c.pillText
                ? `<span class="medkit-pill ${pillCls}">${escapeHtml(c.pillText)}</span>`
                : '';
              const noteHtml =
                c.noteLabel || c.noteText
                  ? `<div class="medkit-item-note">
                      ${getNoteIconSvg(c.noteIcon)}
                      <span>${c.noteLabel ? `<strong>${escapeHtml(c.noteLabel)}</strong> ` : ''}${escapeHtml(c.noteText || '')}</span>
                    </div>`
                  : '';
              return `<div class="medkit-item-card">
                <div>
                  <div class="medkit-item-top" style="margin-bottom: 12px;">
                    <h3 class="medkit-item-title">${escapeHtml(c.title || '')}</h3>
                    ${pillHtml}
                  </div>
                  <p class="medkit-item-desc">${escapeHtml(c.description || '')}</p>
                </div>
                ${noteHtml}
              </div>`;
            })
            .join('')}
        </div>
      </div>
    </section>`;
    }

    case 'medkit_faq_cta': {
      const heading = String(data.heading || section.heading || 'Health & Medical FAQs');
      const lead = String(data.lead || section.subheading || '');
      const items = Array.isArray(data.items) ? data.items : [];
      const cta = data.cta && typeof data.cta === 'object' ? data.cta : null;
      const bubbleSvg =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

      const ctaHtml =
        cta && cta.visible !== false
          ? `<div class="guide-cta-card">
              <div class="guide-cta-icon-box">${getHeroIconSvg('shield_plus')}</div>
              <div class="guide-cta-content">
                <h3 class="guide-cta-title">${escapeHtml(cta.title || '')}</h3>
                <p class="guide-cta-desc">${escapeHtml(cta.description || '')}</p>
              </div>
              <div class="guide-cta-buttons">
                ${cta.whatsappLabel ? `<a href="${escapeAttr(cta.whatsappUrl || 'https://wa.me/9779849009919')}" target="_blank" rel="noopener" class="btn-guide-wa">${escapeHtml(cta.whatsappLabel)}</a>` : ''}
                ${
                  cta.inquiryLabel
                    ? cta.inquiryActionType === 'link'
                      ? `<a href="${escapeAttr(cta.inquiryUrl || 'contact')}" class="btn-guide-book">${escapeHtml(cta.inquiryLabel)}</a>`
                      : `<button type="button" class="btn-guide-book open-inquiry-btn" style="cursor: pointer;">${escapeHtml(cta.inquiryLabel)}</button>`
                    : ''
                }
              </div>
            </div>`
          : '';

      return `<section id="${secId}" class="medkit-band medkit-band-white" style="border-bottom: none;">
      <div class="container">
        <div class="medkit-band-head">
          <div class="medkit-band-head-left">
            <div>
              <h2 class="medkit-section-title">${escapeHtml(heading)}</h2>
              ${lead ? `<p class="medkit-section-lead">${escapeHtml(lead)}</p>` : ''}
            </div>
          </div>
        </div>
        <div class="faq-frame-container">
          ${items
            .map(
              (item: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                  <span class="faq-header-left">
                    <span class="faq-icon-bubble" aria-hidden="true">${bubbleSvg}</span>
                    <span class="faq-question-title">${escapeHtml(item.question || '')}</span>
                  </span>
                  <span class="faq-chevron" aria-hidden="true">▼</span>
                </button>
                <div class="faq-accordion-body"><p>${escapeHtml(item.answer || '')}</p></div>
              </div>`
            )
            .join('')}
        </div>
        ${ctaHtml}
      </div>
    </section>`;
    }

    default:
      return null;
  }
}
