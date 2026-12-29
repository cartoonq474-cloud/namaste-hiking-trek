/**
 * Dedicated HTML renderer for all 8 structured Recommended Medical Kit sections
 * (`layoutStyle: 'medkit_*'`) used when previewing/exporting `recommended-medical-kit` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

const PILL_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  emerald: { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' },
  blue: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  amber: { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
  red: { bg: '#FEF2F2', color: '#B91C1C', border: '#FECACA' },
  slate: { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' },
};

function getHeroIconSvg(icon: unknown): string {
  switch (String(icon || '')) {
    case 'activity':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>';
    case 'first_aid':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 9v6"/><path d="M9 12h6"/></svg>';
    case 'droplet':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>';
    case 'shield_plus':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12h6"/><path d="M12 9v6"/></svg>';
    case 'pill':
    default:
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>';
  }
}

function getNoteIconSvg(icon: unknown): string {
  switch (String(icon || '')) {
    case 'clock':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
    case 'check':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
    case 'alert':
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    case 'info':
    default:
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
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
      const bg = resolveAssetUrl(
        String(data.backgroundImageUrl || data.imageUrl || 'images/hero-himalayas.jpg'),
        rootPrefix,
        'images/hero-himalayas.jpg'
      );
      const title = String(data.title || section.heading || 'Recommended Nepal Trekking Medical Kit');
      const desc = String(data.description || section.subheading || '');
      const cards = Array.isArray(data.quickCards) ? data.quickCards : [];

      return `<section class="medkit-hero" style="position:relative;padding:72px 0 64px;color:#FFFFFF;background:linear-gradient(135deg,rgba(7,29,54,0.88) 0%,rgba(12,43,78,0.92) 55%,rgba(7,29,54,0.95) 100%),url('${escapeAttr(bg)}') center/cover no-repeat;">
        <div class="container" style="width:92%;max-width:1280px;margin:0 auto;">
          <div style="text-align:center;max-width:920px;margin:0 auto 36px;">
            <h1 style="font-size:clamp(2.25rem,4.6vw,3.75rem);font-weight:900;color:#FFFFFF;line-height:1.12;margin:0 0 18px;">${escapeHtml(title)}</h1>
            ${desc ? `<p style="font-size:clamp(1.02rem,1.35vw,1.2rem);color:#CBD5E1;line-height:1.7;max-width:760px;margin:0 auto;">${escapeHtml(desc)}</p>` : ''}
          </div>
          ${
            cards.length
              ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
                  ${cards
                    .map(
                      (c: any) => `<a href="${escapeAttr(c.href || '#overview')}" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);border-radius:16px;padding:18px 20px;text-decoration:none;color:#FFFFFF;display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px;">
                          <div style="font-size:1.05rem;font-weight:800;color:#FFFFFF;">${escapeHtml(c.title || '')}</div>
                          ${getHeroIconSvg(c.icon)}
                        </div>
                        <div style="font-size:0.84rem;color:#CBD5E1;line-height:1.45;">${escapeHtml(c.subtitle || '')}</div>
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

      return `<section id="${secId}" style="width:100%;padding:76px 0;background:#FFFFFF;border-bottom:1px solid #E2E8F0;">
        <div class="container" style="width:92%;max-width:1280px;margin:0 auto;">
          <div style="text-align:center;max-width:780px;margin:0 auto 32px;padding-bottom:22px;border-bottom:1px solid #E2E8F0;">
            <h2 style="font-size:clamp(1.65rem,2.5vw,2.2rem);color:#0F172A;font-weight:800;margin:0 0 8px;">${escapeHtml(heading)}</h2>
            ${lead ? `<p style="color:#475569;font-size:1.05rem;line-height:1.65;margin:0;">${escapeHtml(lead)}</p>` : ''}
          </div>
          <div class="guide-callout guide-callout-warning" style="margin:0 0 28px;border-left:none;background:#FFFBEB;border:1px solid #FDE68A;border-radius:16px;padding:22px 26px;display:flex;gap:16px;align-items:flex-start;">
            <div style="color:#B45309;flex-shrink:0;margin-top:2px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            </div>
            <div>
              <h3 style="font-size:1.05rem;color:#92400E;margin:0 0 4px;font-weight:800;">${escapeHtml(data.disclaimerTitle || 'Important Medical Disclaimer')}</h3>
              <p style="font-size:0.95rem;color:#78350F;margin:0;line-height:1.6;">${escapeHtml(data.disclaimerBody || '')}</p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;">
            ${pillars
              .map(
                (p: any) => `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:16px;padding:24px;">
                  <h3 style="font-size:1.12rem;font-weight:800;color:#0F172A;margin:0 0 10px;">${escapeHtml(p.title || '')}</h3>
                  <p style="font-size:0.92rem;color:#475569;line-height:1.6;margin:0;">${escapeHtml(p.description || '')}</p>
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

      return `<section id="${secId}" style="width:100%;padding:76px 0;background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
        <div class="container" style="width:92%;max-width:1280px;margin:0 auto;">
          <div style="text-align:center;max-width:780px;margin:0 auto 32px;padding-bottom:22px;border-bottom:1px solid #E2E8F0;">
            <h2 style="font-size:clamp(1.65rem,2.5vw,2.2rem);color:#0F172A;font-weight:800;margin:0 0 8px;">${escapeHtml(heading)}</h2>
            ${lead ? `<p style="color:#475569;font-size:1.05rem;line-height:1.65;margin:0;">${escapeHtml(lead)}</p>` : ''}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;align-items:stretch;">
            <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:20px;padding:28px;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="padding-bottom:16px;margin-bottom:18px;border-bottom:1px solid #F1F5F9;">
                  <h3 style="font-size:1.38rem;font-weight:800;color:#0F172A;margin:0;">${escapeHtml(data.primaryDrugTitle || 'Acetazolamide (Diamox)')}</h3>
                </div>
                <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;">
                  ${tiles
                    .map(
                      (t: any) => `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px 18px;${t.fullSpan ? 'grid-column:1 / -1;' : ''}">
                        <h4 style="font-size:0.96rem;font-weight:700;color:#0F172A;margin:0 0 6px;">${escapeHtml(t.title || '')}</h4>
                        <p style="font-size:0.94rem;color:#475569;line-height:1.6;margin:0;">${escapeHtml(t.text || '')}</p>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>
              <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;padding:14px 16px;font-size:0.92rem;color:#991B1B;line-height:1.55;display:flex;align-items:flex-start;gap:12px;margin-top:16px;">
                ${getNoteIconSvg('alert')}
                <div><strong>${escapeHtml(data.allergyAlertLabel || 'Sulfa Allergy Warning:')}</strong> ${escapeHtml(data.allergyAlertText || '')}</div>
              </div>
            </div>
            <aside style="background:linear-gradient(155deg,#071D36 0%,#0C2B4E 100%);border-radius:20px;padding:28px;color:#FFFFFF;display:flex;flex-direction:column;justify-content:space-between;gap:18px;">
              <div>
                <div style="padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.14);margin-bottom:16px;">
                  <h3 style="font-size:1.25rem;font-weight:800;color:#FFFFFF;margin:0;">${escapeHtml(data.emergencyPanelTitle || 'Emergency Altitude Drugs')}</h3>
                </div>
                <div style="display:flex;flex-direction:column;gap:14px;">
                  ${drugs
                    .map(
                      (d: any) => `<div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:16px 18px;">
                        <h4 style="font-size:1.05rem;font-weight:800;color:#FFFFFF;margin:0 0 6px;">${escapeHtml(d.name || '')}</h4>
                        <p style="font-size:0.9rem;color:#CBD5E1;line-height:1.55;margin:0;">${escapeHtml(d.description || '')}</p>
                      </div>`
                    )
                    .join('')}
                </div>
              </div>
              ${
                data.guideFooterNote
                  ? `<div style="background:rgba(16,185,129,0.14);border:1px solid rgba(52,211,153,0.3);border-radius:12px;padding:14px 16px;font-size:0.86rem;color:#D1FAE5;line-height:1.55;display:flex;align-items:flex-start;gap:10px;">
                      ${getNoteIconSvg('check')}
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
      const bg = data.bandTheme === 'soft' ? '#F8FAFC' : '#FFFFFF';

      return `<section id="${secId}" style="width:100%;padding:76px 0;background:${bg};border-bottom:1px solid #E2E8F0;">
        <div class="container" style="width:92%;max-width:1280px;margin:0 auto;">
          <div style="text-align:center;max-width:780px;margin:0 auto 32px;padding-bottom:22px;border-bottom:1px solid #E2E8F0;">
            <h2 style="font-size:clamp(1.65rem,2.5vw,2.2rem);color:#0F172A;font-weight:800;margin:0 0 8px;">${escapeHtml(heading)}</h2>
            ${lead ? `<p style="color:#475569;font-size:1.05rem;line-height:1.65;margin:0;">${escapeHtml(lead)}</p>` : ''}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px;">
            ${cards
              .map((c: any) => {
                const pillStyle = PILL_STYLES[String(c.pillTone || 'emerald')] || PILL_STYLES.emerald;
                const pillHtml = c.pillText
                  ? `<span style="display:inline-flex;align-items:center;font-size:0.74rem;font-weight:700;padding:4px 11px;border-radius:9999px;background:${pillStyle.bg};color:${pillStyle.color};border:1px solid ${pillStyle.border};white-space:nowrap;">${escapeHtml(c.pillText)}</span>`
                  : '';
                const noteHtml =
                  c.noteLabel || c.noteText
                    ? `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:12px 14px;font-size:0.87rem;color:#334155;line-height:1.55;display:flex;align-items:flex-start;gap:10px;">
                        ${getNoteIconSvg(c.noteIcon)}
                        <span>${c.noteLabel ? `<strong>${escapeHtml(c.noteLabel)}</strong> ` : ''}${escapeHtml(c.noteText || '')}</span>
                      </div>`
                    : '';
                return `<div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:18px;padding:26px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                  <div>
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px 12px;margin-bottom:10px;">
                      <h3 style="color:#0F172A;font-size:1.15rem;font-weight:800;margin:0;line-height:1.35;">${escapeHtml(c.title || '')}</h3>
                      ${pillHtml}
                    </div>
                    <p style="font-size:0.96rem;color:#475569;margin:0;line-height:1.65;">${escapeHtml(c.description || '')}</p>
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

      const ctaHtml =
        cta && cta.visible !== false
          ? `<div class="guide-cta-card" style="display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;background:linear-gradient(135deg,#0F172A 0%,#1E293B 100%);border-radius:16px;padding:26px 30px;color:#FFFFFF;margin-top:36px;">
              <div style="display:flex;align-items:center;gap:16px;flex:1 1 320px;">
                <div class="guide-cta-icon-box" style="width:52px;height:52px;border-radius:14px;background:rgba(16,185,129,0.16);border:1px solid rgba(52,211,153,0.35);color:#34D399;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  ${getHeroIconSvg('shield_plus')}
                </div>
                <div>
                  <h3 style="margin:0 0 6px;font-size:1.2rem;font-weight:800;color:#FFFFFF;">${escapeHtml(cta.title || '')}</h3>
                  <p style="margin:0;font-size:0.92rem;color:#CBD5E1;line-height:1.55;">${escapeHtml(cta.description || '')}</p>
                </div>
              </div>
              <div style="display:flex;gap:12px;flex-wrap:wrap;">
                ${cta.whatsappLabel ? `<a href="${escapeAttr(cta.whatsappUrl || 'https://wa.me/9779849009919')}" target="_blank" rel="noopener" class="btn-guide-wa" style="background:#25D366;color:#FFFFFF;padding:10px 18px;border-radius:24px;font-weight:700;text-decoration:none;">${escapeHtml(cta.whatsappLabel)}</a>` : ''}
                ${
                  cta.inquiryLabel
                    ? cta.inquiryActionType === 'link'
                      ? `<a href="${escapeAttr(cta.inquiryUrl || '/contact')}" class="btn-guide-book" style="color:#FFFFFF;border:1.5px solid rgba(255,255,255,0.4);padding:9px 18px;border-radius:24px;font-weight:600;text-decoration:none;">${escapeHtml(cta.inquiryLabel)}</a>`
                      : `<button type="button" class="btn-guide-book open-inquiry-btn" style="background:transparent;color:#FFFFFF;border:1.5px solid rgba(255,255,255,0.4);padding:9px 18px;border-radius:24px;font-weight:600;cursor:pointer;">${escapeHtml(cta.inquiryLabel)}</button>`
                    : ''
                }
              </div>
            </div>`
          : '';

      return `<section id="${secId}" style="width:100%;padding:76px 0;background:#FFFFFF;">
        <div class="container" style="width:92%;max-width:1280px;margin:0 auto;">
          <div style="text-align:center;max-width:780px;margin:0 auto 32px;padding-bottom:22px;border-bottom:1px solid #E2E8F0;">
            <h2 style="font-size:clamp(1.65rem,2.5vw,2.2rem);color:#0F172A;font-weight:800;margin:0 0 8px;">${escapeHtml(heading)}</h2>
            ${lead ? `<p style="color:#475569;font-size:1.05rem;line-height:1.65;margin:0;">${escapeHtml(lead)}</p>` : ''}
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (item: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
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
